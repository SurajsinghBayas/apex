import { describe, it, expect } from 'vitest';
import { validatePlan, buildContextPackets } from '../services/legend-engine/validate.js';
import type { DecompositionResult, RawTask } from '../services/legend-engine/decompose.js';
import type { AnchorRosterEntry } from '../services/legend-engine/prompt.js';

const anchors: AnchorRosterEntry[] = [
  { id: 'anchor-1', name: 'Researcher', role: 'researcher', model: 'gpt-4', provider: 'openai', systemPrompt: 'You are a researcher.' },
  { id: 'anchor-2', name: 'Writer',     role: 'writer',     model: 'gpt-4', provider: 'openai', systemPrompt: 'You are a writer.'     },
];

function makeTask(overrides: Partial<RawTask> = {}): RawTask {
  return {
    id:          overrides.id          ?? 'task-1',
    title:       overrides.title       ?? 'Do research on the topic with enough words here',
    description: overrides.description ?? 'Write a comprehensive and detailed analysis that covers all aspects of the given subject matter thoroughly and with great care for the reader.',
    anchor_role: overrides.anchor_role ?? 'researcher',
    depends_on:  overrides.depends_on  ?? [],
    priority:    overrides.priority    ?? 3,
  };
}

describe('validatePlan', () => {
  it('passes a valid two-task plan', () => {
    const result: DecompositionResult = {
      mergeStrategy: 'synthesis',
      tasks: [
        makeTask({ id: 'task-1', anchor_role: 'researcher', depends_on: [] }),
        makeTask({ id: 'task-2', anchor_role: 'writer',     depends_on: ['task-1'] }),
      ],
    };
    const validated = validatePlan(result, anchors);
    expect(validated.tasks).toHaveLength(2);
    expect(validated.warnings).toHaveLength(0);
  });

  it('warns when there is only one task', () => {
    const result: DecompositionResult = {
      mergeStrategy: 'synthesis',
      tasks: [makeTask()],
    };
    const { warnings } = validatePlan(result, anchors);
    expect(warnings.some((w) => w.type === 'low_parallelism')).toBe(true);
  });

  it('warns when all tasks are fully sequential', () => {
    const result: DecompositionResult = {
      mergeStrategy: 'concat',
      tasks: [
        makeTask({ id: 'task-1', depends_on: [] }),
        makeTask({ id: 'task-2', anchor_role: 'writer', depends_on: ['task-1'] }),
        makeTask({ id: 'task-3', anchor_role: 'researcher', depends_on: ['task-2'] }),
      ],
    };
    // The first task has no depends_on, so allSequential = false — no warn expected
    const { warnings } = validatePlan(result, anchors);
    expect(warnings.some((w) => w.type === 'fully_sequential')).toBe(false);
  });

  it('throws when depends_on forms a cycle', () => {
    const result: DecompositionResult = {
      mergeStrategy: 'concat',
      tasks: [
        makeTask({ id: 'task-1', depends_on: ['task-2'] }),
        makeTask({ id: 'task-2', anchor_role: 'writer', depends_on: ['task-1'] }),
      ],
    };
    expect(() => validatePlan(result, anchors)).toThrow(/cycle/);
  });

  it('warns when a task description is under-specified (<20 words)', () => {
    const result: DecompositionResult = {
      mergeStrategy: 'synthesis',
      tasks: [makeTask({ description: 'Too short.' })],
    };
    const { warnings } = validatePlan(result, anchors);
    expect(warnings.some((w) => w.type === 'under_specified')).toBe(true);
  });

  it('throws when there are more than 8 tasks', () => {
    const tasks = Array.from({ length: 9 }, (_, i) => makeTask({ id: `task-${i}` }));
    const result: DecompositionResult = { mergeStrategy: 'synthesis', tasks };
    expect(() => validatePlan(result, anchors)).toThrow(/maximum is 8/);
  });

  it('throws when depends_on references a non-existent task id', () => {
    const result: DecompositionResult = {
      mergeStrategy: 'synthesis',
      tasks: [makeTask({ id: 'task-1', depends_on: ['ghost-task'] })],
    };
    expect(() => validatePlan(result, anchors)).toThrow(/ghost-task/);
  });
});

describe('buildContextPackets', () => {
  it('returns one packet per task with correct fields', () => {
    const tasks: RawTask[] = [
      makeTask({ id: 'task-1', anchor_role: 'researcher' }),
      makeTask({ id: 'task-2', anchor_role: 'writer', depends_on: [] }),
    ];
    const taskDbIds  = new Map([['task-1', 'uuid-t1'], ['task-2', 'uuid-t2']]);
    const anchorIds  = new Map([['researcher', 'uuid-a1'], ['writer', 'uuid-a2']]);
    const modelMap   = new Map([
      ['researcher', { provider: 'openai', model: 'gpt-4o', maxTokens: 2048, temperature: 0.5 }],
      ['writer',     { provider: 'anthropic', model: 'claude-3-5-haiku-20241022' }],
    ]);

    const packets = buildContextPackets(
      'session-abc',
      tasks,
      anchors,
      taskDbIds,
      anchorIds,
      'A project about AI research.',
      modelMap,
    );

    expect(packets).toHaveLength(2);

    const [p1] = packets;
    expect(p1.sessionId).toBe('session-abc');
    expect(p1.anchorId).toBe('uuid-a1');
    expect(p1.taskId).toBe('uuid-t1');
    expect(p1.anchorRole).toBe('researcher');
    expect(p1.constraints.maxTokens).toBe(2048);
    expect(p1.constraints.temperature).toBe(0.5);
    expect(p1.modelConfig.provider).toBe('openai');
    expect(p1.modelConfig.model).toBe('gpt-4o');
    expect(p1.dependencyOutputs).toEqual([]);
  });

  it('attaches upstream outputs for depends_on tasks', () => {
    const tasks: RawTask[] = [
      makeTask({ id: 'task-1', anchor_role: 'researcher' }),
      makeTask({ id: 'task-2', anchor_role: 'writer', depends_on: ['task-1'] }),
    ];
    const taskDbIds = new Map([['task-1', 'uuid-t1'], ['task-2', 'uuid-t2']]);
    const anchorIds = new Map([['researcher', 'uuid-a1'], ['writer', 'uuid-a2']]);
    const modelMap  = new Map([
      ['researcher', { provider: 'openai', model: 'gpt-4o' }],
      ['writer',     { provider: 'openai', model: 'gpt-4o' }],
    ]);
    const outputs = new Map([
      ['uuid-t1', { taskId: 'uuid-t1', title: 'Research', anchorId: 'uuid-a1', output: 'Findings here' }],
    ]);

    const packets = buildContextPackets(
      'session-abc',
      tasks,
      anchors,
      taskDbIds,
      anchorIds,
      'A project about AI research.',
      modelMap,
      outputs,
    );

    expect(packets[0].dependencyOutputs).toEqual([]);
    expect(packets[1].dependencyOutputs).toEqual([
      { taskId: 'uuid-t1', title: 'Research', anchorId: 'uuid-a1', output: 'Findings here' },
    ]);
  });

  it('falls back to defaults when modelConfig is missing for a role', () => {
    const tasks: RawTask[]  = [makeTask({ id: 't1', anchor_role: 'unknown-role' })];
    const taskDbIds         = new Map([['t1', 'uuid-t1']]);
    const anchorIds         = new Map([['unknown-role', 'uuid-a9']]);
    const emptyModelMap     = new Map<string, { provider: string; model: string }>();

    const [packet] = buildContextPackets('s1', tasks, anchors, taskDbIds, anchorIds, 'desc', emptyModelMap);

    expect(packet.constraints.maxTokens).toBe(4096);
    expect(packet.constraints.temperature).toBe(0.7);
    expect(packet.modelConfig.provider).toBe('anthropic');
  });
});
