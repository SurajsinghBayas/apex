import { db } from '../../lib/db.js';
import { emitToSession } from '../../lib/sse.js';
import { decompose, suggestTaskUpdates, DecompositionResult } from './decompose.js';
import { validatePlan } from './validate.js';
import { mergeResults, MergeStrategy, AssignmentResult } from './merge.js';
import { AnchorRosterEntry } from './prompt.js';
import { enqueueReadyTasks } from './scheduler.js';
import { anchorService } from '../anchor-service/index.js';
import { encryptKey } from '../../lib/crypto.js';
import {
  agents,
  sessions,
  tasks,
  taskAssignments,
  projects,
  messages,
  modelConfigs,
} from '../../schema/index.js';
import { eq } from 'drizzle-orm';

// Default class the Teacher enrolls when a project has no students yet.
// Sessions must work with zero setup — no manual anchor-adding, ever.
const DEFAULT_CLASS: { name: string; role: string; systemPrompt: string }[] = [
  {
    name: 'Researcher',
    role: 'researcher',
    systemPrompt:
      'You are the class Researcher. Find accurate, up-to-date information from your knowledge and summarize it clearly with key facts. Be concise but complete.',
  },
  {
    name: 'Writer',
    role: 'writer',
    systemPrompt:
      'You are the class Writer. Turn research and ideas into clear, engaging prose. Match the tone the task asks for; default to plain, confident English.',
  },
  {
    name: 'Coder',
    role: 'coder',
    systemPrompt:
      'You are the class Coder. Write, review, and debug code. Prefer minimal, correct solutions with brief explanations of the key decisions.',
  },
  {
    name: 'Critic',
    role: 'critic',
    systemPrompt:
      'You are the class Critic. Check the work for holes: wrong facts, weak logic, security issues, edge cases. Be specific and constructive.',
  },
  {
    name: 'Summarizer',
    role: 'summarizer',
    systemPrompt:
      'You are the class Summarizer. Condense long content into short, high-signal bullet points without losing the important details.',
  },
];

async function ensureDefaultModelConfig(userId: string) {
  const existing = await db.query.modelConfigs.findFirst({
    where: eq(modelConfigs.userId, userId),
  });
  if (existing) return existing;

  // Same priority as the Legend client: Groq → OpenRouter → Bedrock.
  let provider = 'groq';
  let model = 'qwen/qwen3.8-27b';
  let apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey && process.env.OPENROUTER_API_KEY?.trim()) {
    provider = 'openrouter';
    model = 'openrouter/free';
    apiKey = process.env.OPENROUTER_API_KEY.trim();
  }
  if (!apiKey && process.env.BEDROCK_API_KEY?.trim()) {
    provider = 'bedrock';
    model = 'anthropic.claude-sonnet-4-20250514-v1:0';
    apiKey = process.env.BEDROCK_API_KEY.trim();
  }
  if (!apiKey) {
    throw new Error(
      'No students can be seated: no model provider is configured. Set GROQ_API_KEY, OPENROUTER_API_KEY, or BEDROCK_API_KEY.'
    );
  }

  const [created] = await db.insert(modelConfigs).values({
    userId,
    name: 'Auto-seat default',
    provider,
    model,
    apiKeyEnc: encryptKey(apiKey),
    baseUrl:
      provider === 'bedrock'
        ? `https://bedrock-mantle.${process.env.BEDROCK_REGION?.trim() || 'us-east-1'}.api.aws/v1`
        : null,
    temperature: '0.7',
    maxTokens: 4096,
  }).returning();
  return created;
}

async function autoSeatProject(projectId: string, userId: string) {
  const cfg = await ensureDefaultModelConfig(userId);
  for (const student of DEFAULT_CLASS) {
    await anchorService.create({
      projectId,
      name: student.name,
      role: student.role,
      systemPrompt: student.systemPrompt,
      modelConfigId: cfg.id,
    });
  }
  return db.query.agents.findMany({
    where: eq(agents.projectId, projectId),
    with: { modelConfig: true },
  });
}

async function decomposeWithRetry(
  userInput: string,
  anchors: AnchorRosterEntry[],
  projectDescription?: string,
  attempts = 3
): Promise<DecompositionResult> {
  let lastErr: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await decompose(userInput, anchors, projectDescription);
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, 1500 * (i + 1)));
    }
  }
  throw lastErr;
}

export class LegendEngine {
  async run(sessionId: string, userInput: string, projectId: string): Promise<DecompositionResult | { clarify: string }> {
    const session = await db.query.sessions.findFirst({ where: eq(sessions.id, sessionId) });

    let projectAgents = await db.query.agents.findMany({
      where: eq(agents.projectId, projectId),
      with:  { modelConfig: true },
    });

    // Auto-seat: a project with no students gets a default class enrolled
    // in the background. The user never has to add anchors by hand.
    if (!projectAgents.some((a) => !a.isLegend)) {
      if (!session?.userId) throw new Error('Session not found — cannot seat students.');
      emitToSession(sessionId, {
        type: 'assumption',
        text: 'Empty classroom — the Teacher is seating students automatically…',
      });
      projectAgents = await autoSeatProject(projectId, session.userId);
    }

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

    const result = await decomposeWithRetry(userInput, anchorRoster, project?.description ?? undefined);

    if (result.clarificationNeeded) {
      emitToSession(sessionId, { type: 'clarify', question: result.clarificationNeeded });
      await db.update(sessions).set({ status: 'awaiting_clarification', clarification: result.clarificationNeeded }).where(eq(sessions.id, sessionId));
      return { clarify: result.clarificationNeeded };
    }

    const { tasks: validTasks, warnings } = validatePlan(result, anchorRoster);

    for (const w of warnings) {
      emitToSession(sessionId, { type: 'assumption', text: w.message });
    }

    const anchorIds = new Map(anchorRoster.map((a) => [a.role, a.id]));

    // Fail fast before writing anything: every task needs a seated student.
    for (const t of validTasks) {
      if (!anchorIds.get(t.anchor_role)) {
        throw new Error(`No anchor with role "${t.anchor_role}" in this project.`);
      }
    }

    // NOTE: neon-http has no transaction support, so writes are sequential
    // with best-effort cleanup (delete created rows) on failure.
    const taskDbIds = new Map<string, string>();
    const createdTaskIds: string[] = [];
    try {
      for (const t of validTasks) {
        const [inserted] = await db.insert(tasks).values({
          sessionId,
          title:       t.title,
          description: t.description,
          dependsOn:   [],
          priority:    t.priority ?? 3,
          status:      'pending',
        }).returning({ id: tasks.id });
        taskDbIds.set(t.id, inserted.id);
        createdTaskIds.push(inserted.id);
      }

      for (const t of validTasks) {
        const dbId = taskDbIds.get(t.id)!;
        const depUuids = (t.depends_on ?? [])
          .map((slug) => taskDbIds.get(slug))
          .filter((id): id is string => Boolean(id));
        await db.update(tasks).set({ dependsOn: depUuids }).where(eq(tasks.id, dbId));
      }

      for (const t of validTasks) {
        await db.insert(taskAssignments).values({
          taskId: taskDbIds.get(t.id)!,
          agentId: anchorIds.get(t.anchor_role)!,
          sessionId,
          instruction: t.description,
          status:      'pending',
        });
      }

      await db.update(sessions)
        .set({ status: 'planning', mergeStrategy: result.mergeStrategy })
        .where(eq(sessions.id, sessionId));
    } catch (err) {
      // Best-effort rollback of this plan's rows
      for (const id of createdTaskIds) {
        await db.delete(taskAssignments).where(eq(taskAssignments.taskId, id)).catch(() => undefined);
        await db.delete(tasks).where(eq(tasks.id, id)).catch(() => undefined);
      }
      throw err;
    }

    emitToSession(sessionId, {
      type: 'plan',
      tasks: validTasks.map((t) => {
        const anchorId = anchorIds.get(t.anchor_role) ?? '';
        const rosterEntry = anchorRoster.find((a) => a.role === t.anchor_role);
        return {
          ...t,
          dbId: taskDbIds.get(t.id),
          dependsOn: (t.depends_on ?? []).map((slug) => taskDbIds.get(slug) ?? slug),
          // Seating info so clients can render desks without extra fetches
          anchorId,
          persona: rosterEntry?.name ?? t.anchor_role,
          role: t.anchor_role,
          model: rosterEntry?.model ?? '',
          provider: rosterEntry?.provider ?? '',
        };
      }),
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
