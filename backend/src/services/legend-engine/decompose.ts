import { getLegendClient } from '../../lib/legend-client.js';
import { buildLegendSystemPrompt, AnchorRosterEntry } from './prompt.js';

export interface RawTask {
  id:          string;
  title:       string;
  description: string;
  anchor_role: string;
  depends_on?: string[];
  priority?:   number;
}

export interface DecompositionResult {
  mergeStrategy:       'synthesis' | 'cascade' | 'concat' | 'vote' | 'first_valid';
  tasks:               RawTask[];
  clarificationNeeded?: string;
}

async function checkVagueness(userInput: string): Promise<number> {
  const { client, fastModel } = getLegendClient();

  const response = await client.chat.completions.create({
    model:      fastModel,
    max_tokens: 10,
    messages: [{
      role:    'user',
      content: `Rate the actionability of this request on a scale of 0.0 (very specific) to 1.0 (very vague). Reply with ONLY a decimal number, nothing else.\n\nRequest: "${userInput}"`,
    }],
  });

  // Strip Qwen3 <think>...</think> reasoning tokens before parsing
  const raw   = response.choices[0]?.message?.content ?? '0.5';
  const text  = raw.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
  const score = parseFloat(text);
  return isNaN(score) ? 0.5 : Math.min(1, Math.max(0, score));
}

function cleanJson(raw: string): string {
  return raw
    .replace(/<think>[\s\S]*?<\/think>/g, '') // strip Qwen3 thinking tokens
    .replace(/^```(?:json)?\s*/m, '')          // strip opening markdown fence
    .replace(/\s*```\s*$/m, '')                // strip closing markdown fence
    .trim();
}

const JSON_SCHEMA_INSTRUCTIONS = `
Return ONLY a valid JSON object with these exact keys:
{
  "merge_strategy": one of "synthesis" | "cascade" | "concat" | "vote" | "first_valid",
  "tasks": [
    {
      "id": "short-slug",
      "title": "Task title",
      "description": "Detailed description of what this anchor must produce",
      "anchor_role": "which anchor role handles this",
      "depends_on": [],
      "priority": 3
    }
  ],
  "clarification_needed": null or a string question if input is too vague
}
No markdown, no explanation — raw JSON only.`;

export async function decompose(
  userInput:           string,
  anchors:             AnchorRosterEntry[],
  projectDescription?: string,
): Promise<DecompositionResult> {
  const vaguenessScore = await checkVagueness(userInput);

  const { client, model } = getLegendClient();
  const systemPrompt     = buildLegendSystemPrompt(anchors, projectDescription) + JSON_SCHEMA_INSTRUCTIONS;

  // Wrap user input to prevent prompt injection
  const safeUserInput = `<user_request>${userInput}</user_request>`;

  const response = await client.chat.completions.create({
    model,
    max_tokens:      2048,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user',   content: safeUserInput },
    ],
  });

  const raw   = response.choices[0]?.message?.content ?? '{}';
  const input = JSON.parse(cleanJson(raw));

  if (vaguenessScore >= 0.6 && !input.clarification_needed) {
    input.clarification_needed = 'Could you provide more details about what you need?';
  }

  return {
    mergeStrategy:       input.merge_strategy ?? 'synthesis',
    tasks:               input.tasks ?? [],
    clarificationNeeded: input.clarification_needed ?? undefined,
  };
}
