import { db } from '../../lib/db.js';
import { emitToSession } from '../../lib/sse.js';
import { decryptKey } from '../../lib/crypto.js';
import { decompose, DecompositionResult } from './decompose.js';
import { validatePlan, buildContextPackets } from './validate.js';
import { mergeResults, MergeStrategy, AssignmentResult } from './merge.js';
import { AnchorRosterEntry } from './prompt.js';
import { agents, sessions, tasks, taskAssignments, projects } from '../../schema/index.js';
import { eq } from 'drizzle-orm';
import { getQueues } from '../../queues/index.js';

export class LegendEngine {
  async run(sessionId: string, userInput: string, projectId: string): Promise<DecompositionResult | { clarify: string }> {
    // Load anchor roster with model configs via relational query
    const projectAgents = await db.query.agents.findMany({
      where: eq(agents.projectId, projectId),
      with:  { modelConfig: true },
    });

    const project = await db.query.projects.findFirst({ where: eq(projects.id, projectId) });

    const anchorRoster: AnchorRosterEntry[] = projectAgents
      .filter((a) => !a.isLegend)
      .map((a) => ({
        id:           a.id,
        name:         a.name,
        role:         a.role,
        model:        a.modelConfig?.model ?? 'unknown',
        provider:     a.modelConfig?.provider ?? 'openrouter',
        systemPrompt: a.systemPrompt,
      }));

    const result = await decompose(userInput, anchorRoster, project?.description ?? undefined);

    if (result.clarificationNeeded) {
      emitToSession(sessionId, { type: 'clarify', question: result.clarificationNeeded });
      await db.update(sessions).set({ status: 'awaiting_clarification' }).where(eq(sessions.id, sessionId));
      return { clarify: result.clarificationNeeded };
    }

    const { tasks: validTasks, warnings } = validatePlan(result, anchorRoster);

    for (const w of warnings) {
      emitToSession(sessionId, { type: 'assumption', text: w.message });
    }

    const anchorIds   = new Map(anchorRoster.map((a) => [a.role, a.id]));
    const modelCfgMap = new Map(
      projectAgents.filter((a) => !a.isLegend).map((a) => [
        a.role,
        {
          provider:    a.modelConfig?.provider ?? 'openrouter',
          model:       a.modelConfig?.model    ?? 'openrouter/free',
          apiKey:      a.modelConfig?.apiKeyEnc
            ? (() => { try { return decryptKey(a.modelConfig!.apiKeyEnc!); } catch { return undefined; } })()
            : undefined,
          baseUrl:     a.modelConfig?.baseUrl ?? undefined,
          maxTokens:   a.modelConfig?.maxTokens ?? 4096,
          temperature: Number(a.modelConfig?.temperature ?? 0.7),
        },
      ])
    );

    const contextPackets = buildContextPackets(
      sessionId, validTasks, anchorRoster, new Map(), anchorIds,
      project?.description ?? '', modelCfgMap,
    );

    // Wrap task + assignment inserts in a transaction — prevents partial state on failure
    const { taskDbIds, assignmentIds } = await db.transaction(async (tx) => {
      const taskDbIds     = new Map<string, string>();
      const assignmentIds = new Map<string, string>();

      for (const t of validTasks) {
        const [inserted] = await tx.insert(tasks).values({
          sessionId,
          title:       t.title,
          description: t.description,
          dependsOn:   t.depends_on as any,
          priority:    t.priority ?? 3,
          status:      'pending',
        }).returning({ id: tasks.id });
        taskDbIds.set(t.id, inserted.id);
      }

      for (const cp of contextPackets) {
        const taskId = taskDbIds.get(cp.taskId) ?? cp.taskId;
        const [inserted] = await tx.insert(taskAssignments).values({
          taskId,
          agentId:     cp.anchorId,
          sessionId,
          instruction: cp.instruction,
          status:      'pending',
        }).returning({ id: taskAssignments.id });
        assignmentIds.set(cp.anchorId, inserted.id);
      }

      await tx.update(sessions)
        .set({ status: 'planning', mergeStrategy: result.mergeStrategy })
        .where(eq(sessions.id, sessionId));

      return { taskDbIds, assignmentIds };
    });

    emitToSession(sessionId, {
      type:  'plan',
      tasks: validTasks.map((t) => ({ ...t, dbId: taskDbIds.get(t.id) })),
    });

    const { flowProducer } = await getQueues();
    await flowProducer.add({
      name:      'legend-merge',
      queueName: 'legend-merge',
      data:      { sessionId, mergeStrategy: result.mergeStrategy, userInput },
      children:  contextPackets.map((cp) => ({
        name:      'anchor-task',
        queueName: 'anchor-tasks',
        data: {
          sessionId,
          anchorId:         cp.anchorId,
          taskAssignmentId: assignmentIds.get(cp.anchorId) ?? '',
          contextPacket:    cp,
        },
        opts: { attempts: 3, backoff: { type: 'exponential', delay: 2000 } },
      })),
    });

    await db.update(sessions)
      .set({ status: 'running', startedAt: new Date() })
      .where(eq(sessions.id, sessionId));

    return result;
  }

  async merge(sessionId: string, mergeStrategy: MergeStrategy, userInput: string): Promise<string> {
    const assignments = await db.query.taskAssignments.findMany({
      where: eq(taskAssignments.sessionId, sessionId),
      with:  { task: true },
    });

    const failed = assignments.filter((a) => a.status === 'failed');
    if (failed.length > 0) {
      emitToSession(sessionId, {
        type:    'warning',
        message: `${failed.length} anchor(s) failed. Merging available results.`,
        failed:  failed.map((f) => ({ anchorId: f.agentId, reason: f.errorMessage ?? 'Unknown' })),
      });
    }

    const results: AssignmentResult[] = assignments.map((a) => ({
      taskId:   a.taskId,
      anchorId: a.agentId,
      title:    (a as any).task?.title ?? 'Task',
      output:   a.output ?? '',
      priority: (a as any).task?.priority ?? 3,
      status:   a.status,
    }));

    const merged = await mergeResults(userInput, results, mergeStrategy);

    await db.update(sessions).set({
      status:       'done',
      mergedOutput: merged,
      completedAt:  new Date(),
    }).where(eq(sessions.id, sessionId));

    emitToSession(sessionId, { type: 'merged', output: merged });

    return merged;
  }
}

export const legendEngine = new LegendEngine();
