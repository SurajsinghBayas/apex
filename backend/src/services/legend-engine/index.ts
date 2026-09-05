import { db } from '../../lib/db.js';
import { emitToSession } from '../../lib/sse.js';
import { decompose, suggestTaskUpdates, DecompositionResult } from './decompose.js';
import { validatePlan } from './validate.js';
import { mergeResults, MergeStrategy, AssignmentResult } from './merge.js';
import { AnchorRosterEntry } from './prompt.js';
import { enqueueReadyTasks } from './scheduler.js';
import {
  agents,
  sessions,
  tasks,
  taskAssignments,
  projects,
  messages,
} from '../../schema/index.js';
import { eq } from 'drizzle-orm';

export class LegendEngine {
  async run(sessionId: string, userInput: string, projectId: string): Promise<DecompositionResult | { clarify: string }> {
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

    const anchorIds = new Map(anchorRoster.map((a) => [a.role, a.id]));

    const taskDbIds = await db.transaction(async (tx) => {
      const ids = new Map<string, string>();

      for (const t of validTasks) {
        const [inserted] = await tx.insert(tasks).values({
          sessionId,
          title:       t.title,
          description: t.description,
          dependsOn:   [],
          priority:    t.priority ?? 3,
          status:      'pending',
        }).returning({ id: tasks.id });
        ids.set(t.id, inserted.id);
      }

      for (const t of validTasks) {
        const dbId = ids.get(t.id)!;
        const depUuids = (t.depends_on ?? [])
          .map((slug) => ids.get(slug))
          .filter((id): id is string => Boolean(id));
        await tx.update(tasks).set({ dependsOn: depUuids }).where(eq(tasks.id, dbId));
      }

      for (const t of validTasks) {
        const taskId = ids.get(t.id)!;
        const agentId = anchorIds.get(t.anchor_role);
        if (!agentId) {
          throw new Error(`No anchor with role "${t.anchor_role}" in this project.`);
        }
        await tx.insert(taskAssignments).values({
          taskId,
          agentId,
          sessionId,
          instruction: t.description,
          status:      'pending',
        });
      }

      await tx.update(sessions)
        .set({ status: 'planning', mergeStrategy: result.mergeStrategy })
        .where(eq(sessions.id, sessionId));

      return ids;
    });

    emitToSession(sessionId, {
      type:  'plan',
      tasks: validTasks.map((t) => ({
        ...t,
        dbId:     taskDbIds.get(t.id),
        dependsOn: (t.depends_on ?? []).map((slug) => taskDbIds.get(slug) ?? slug),
      })),
    });

    await db.update(sessions)
      .set({ status: 'running', startedAt: new Date() })
      .where(eq(sessions.id, sessionId));

    await enqueueReadyTasks(sessionId);

    return result;
  }

  async notifyInjection(sessionId: string, anchorId: string, content: string): Promise<void> {
    const session = await db.query.sessions.findFirst({ where: eq(sessions.id, sessionId) });
    if (!session) return;

    const agent = await db.query.agents.findFirst({ where: eq(agents.id, anchorId) });

    await db.insert(messages).values({
      sessionId,
      agentId:            anchorId,
      role:               'user',
      content,
      isContextInjection: true,
    });

    emitToSession(sessionId, {
      type:     'injection',
      anchorId,
      message:  `User injected context into ${agent?.name ?? 'anchor'}: ${content.slice(0, 200)}`,
    });

    const sessionTasks = await db.query.tasks.findMany({ where: eq(tasks.sessionId, sessionId) });
    const assignments  = await db.query.taskAssignments.findMany({
      where: eq(taskAssignments.sessionId, sessionId),
    });

    const pending = sessionTasks.filter((t) => t.status === 'pending');
    if (pending.length === 0) return;

    const completed = assignments
      .filter((a) => a.status === 'done' && a.output)
      .map((a) => ({
        title:  sessionTasks.find((t) => t.id === a.taskId)?.title ?? a.taskId,
        output: a.output!,
      }));

    try {
      const suggestion = await suggestTaskUpdates({
        userInput: session.userInput,
        injection: { anchorRole: agent?.role ?? 'unknown', content },
        completed,
        pending: pending.map((t) => ({
          id:          t.id,
          title:       t.title,
          description: t.description,
        })),
      });

      for (const update of suggestion.task_updates) {
        if (!pending.some((t) => t.id === update.task_id) || !update.description) continue;
        await db.update(tasks)
          .set({ description: update.description })
          .where(eq(tasks.id, update.task_id));
        await db.update(taskAssignments)
          .set({ instruction: update.description })
          .where(eq(taskAssignments.taskId, update.task_id));
      }

      emitToSession(sessionId, {
        type:    'replan',
        message: suggestion.note,
      });
    } catch (err) {
      emitToSession(sessionId, {
        type:    'warning',
        message: `Legend could not re-evaluate the plan after injection: ${(err as Error).message}`,
      });
    }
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
      taskId:    a.taskId,
      anchorId:  a.agentId,
      title:     a.task?.title ?? 'Task',
      output:    a.output ?? '',
      priority:  a.task?.priority ?? 3,
      status:    a.status,
      dependsOn: a.task?.dependsOn ?? [],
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
