import { describe, it, expect } from 'vitest';
import { detectCycle, selectReadyTaskIds, selectSkipTaskIds } from '../services/legend-engine/graph.js';
import { formatAnchorUserMessage } from '../services/legend-engine/validate.js';

describe('detectCycle', () => {
  it('returns null for a linear cascade', () => {
    expect(detectCycle([
      { id: 'a', depends_on: [] },
      { id: 'b', depends_on: ['a'] },
      { id: 'c', depends_on: ['b'] },
    ])).toBeNull();
  });

  it('returns a path when two tasks depend on each other', () => {
    const cycle = detectCycle([
      { id: 'a', depends_on: ['b'] },
      { id: 'b', depends_on: ['a'] },
    ]);
    expect(cycle).not.toBeNull();
    expect(cycle?.join(' ')).toMatch(/a/);
  });
});

describe('selectReadyTaskIds', () => {
  it('starts only tasks with no unmet dependencies', () => {
    const tasks = [
      { id: 'a', status: 'pending', dependsOn: [] },
      { id: 'b', status: 'pending', dependsOn: ['a'] },
    ];
    expect(selectReadyTaskIds(tasks)).toEqual(['a']);
  });

  it('releases dependents after upstream is done', () => {
    const tasks = [
      { id: 'a', status: 'done', dependsOn: [] },
      { id: 'b', status: 'pending', dependsOn: ['a'] },
      { id: 'c', status: 'pending', dependsOn: ['a'] },
    ];
    expect(selectReadyTaskIds(tasks).sort()).toEqual(['b', 'c']);
  });
});

describe('selectSkipTaskIds', () => {
  it('skips pending tasks blocked by a failed dependency', () => {
    const tasks = [
      { id: 'a', status: 'failed', dependsOn: [] },
      { id: 'b', status: 'pending', dependsOn: ['a'] },
      { id: 'c', status: 'pending', dependsOn: ['b'] },
    ];
    expect(selectSkipTaskIds(tasks).sort()).toEqual(['b', 'c']);
  });
});

describe('formatAnchorUserMessage', () => {
  it('appends upstream outputs to the instruction', () => {
    const text = formatAnchorUserMessage({
      sessionId: 's',
      taskId: 't',
      anchorId: 'a',
      anchorRole: 'writer',
      instruction: 'Write the blog post.',
      projectContext: '',
      relevantMemory: [],
      dependencyOutputs: [
        { taskId: 'r', title: 'Research', anchorId: 'x', output: 'Climate data...' },
      ],
      constraints: { maxTokens: 100, temperature: 0.7, outputFormat: 'text' },
      modelConfig: { provider: 'openai', model: 'gpt-4o' },
    });
    expect(text).toContain('Write the blog post.');
    expect(text).toContain('Climate data...');
    expect(text).toContain('Research');
  });
});
