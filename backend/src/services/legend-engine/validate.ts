import { RawTask, DecompositionResult } from './decompose.js';
import { AnchorRosterEntry } from './prompt.js';
import { detectCycle } from './graph.js';

export interface DependencyOutput {
  taskId:   string;
  title:    string;
  anchorId: string;
  output:   string;
}

export interface AnchorContextPacket {
  sessionId:         string;
  taskId:            string;
  anchorId:          string;
  anchorRole:        string;
  instruction:       string;
  projectContext:    string;
  relevantMemory:    string[];
  dependencyOutputs: DependencyOutput[];
  constraints: {
    maxTokens:    number;
    temperature:  number;
    outputFormat: 'text' | 'markdown' | 'json' | 'code';
  };
  modelConfig: {
    provider: string;
    model:    string;
    apiKey?:  string;
    baseUrl?: string;
  };
}

export interface ValidationWarning {
  type:    string;
  message: string;
}

export interface ValidatedPlan {
  tasks:    RawTask[];
  warnings: ValidationWarning[];
}

export function validatePlan(result: DecompositionResult, anchors: AnchorRosterEntry[]): ValidatedPlan {
  const warnings: ValidationWarning[] = [];
  const { tasks } = result;

  if (tasks.length > 8) {
    throw new Error(`Legend created ${tasks.length} tasks — maximum is 8. Ask Legend to consolidate.`);
  }

  const cycle = detectCycle(tasks);
  if (cycle) {
    throw new Error(`Task graph contains a cycle: ${cycle.join(' → ')}`);
  }

  for (const task of tasks) {
    if ((task.depends_on ?? []).includes(task.id)) {
      throw new Error(`Task "${task.id}" depends on itself.`);
    }
  }

  if (tasks.length === 1) {
    warnings.push({ type: 'low_parallelism', message: 'Only one task — parallelism is not being used.' });
  }

  const allSequential = tasks.every((t) => t.depends_on && t.depends_on.length > 0);
  if (tasks.length > 1 && allSequential) {
    warnings.push({ type: 'fully_sequential', message: 'All tasks have dependencies — the plan is fully sequential. Consider parallelizing where possible.' });
  }

  for (const task of tasks) {
    const wordCount = task.description.trim().split(/\s+/).length;
    if (wordCount < 20) {
      warnings.push({ type: 'under_specified', message: `Task "${task.id}" description is under-specified (${wordCount} words). Legend should expand it.` });
    }
  }

  const taskIds = new Set(tasks.map((t) => t.id));
  for (const task of tasks) {
    for (const dep of task.depends_on ?? []) {
      if (!taskIds.has(dep)) {
        throw new Error(`Task "${task.id}" depends on "${dep}" which doesn't exist in the plan.`);
      }
    }
  }

  return { tasks, warnings };
}

export function formatAnchorUserMessage(packet: AnchorContextPacket): string {
  if (packet.dependencyOutputs.length === 0) return packet.instruction;

  const upstream = packet.dependencyOutputs
    .map((d) => `### ${d.title}\n${d.output}`)
    .join('\n\n');

  return `${packet.instruction}\n\n---\nUpstream task outputs. Use these as input; do not redo work already completed.\n\n${upstream}`;
}

export function buildContextPackets(
  sessionId:          string,
  tasks:              RawTask[],
  anchors:            AnchorRosterEntry[],
  taskDbIds:          Map<string, string>,
  anchorIds:          Map<string, string>,
  projectDescription: string,
  modelConfigMap:     Map<string, { provider: string; model: string; apiKey?: string; baseUrl?: string; maxTokens?: number; temperature?: number }>,
  dependencyOutputsByTaskId: Map<string, DependencyOutput> = new Map(),
): AnchorContextPacket[] {
  return tasks.map((task) => {
    const anchorId   = anchorIds.get(task.anchor_role) ?? '';
    const taskDbId   = taskDbIds.get(task.id) ?? task.id;
    const modelCfg   = modelConfigMap.get(task.anchor_role);
    const depOutputs = (task.depends_on ?? [])
      .map((dep) => dependencyOutputsByTaskId.get(taskDbIds.get(dep) ?? dep))
      .filter((d): d is DependencyOutput => Boolean(d));

    return {
      sessionId,
      taskId:            taskDbId,
      anchorId,
      anchorRole:        task.anchor_role,
      instruction:       task.description,
      projectContext:    projectDescription,
      relevantMemory:    [],
      dependencyOutputs: depOutputs,
      constraints: {
        maxTokens:    modelCfg?.maxTokens ?? 4096,
        temperature:  modelCfg?.temperature ?? 0.7,
        outputFormat: 'text',
      },
      modelConfig: {
        provider: modelCfg?.provider ?? 'anthropic',
        model:    modelCfg?.model ?? 'claude-haiku-4-5-20251001',
        apiKey:   modelCfg?.apiKey,
        baseUrl:  modelCfg?.baseUrl,
      },
    };
  });
}
