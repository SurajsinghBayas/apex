import { getLegendClient } from '../../lib/legend-client.js';

export type MergeStrategy = 'synthesis' | 'cascade' | 'concat' | 'vote' | 'first_valid';

export interface AssignmentResult {
  taskId:      string;
  anchorId:    string;
  title:       string;
  output:      string;
  priority:    number;
  status:      string;
  dependsOn?:  string[];
}

function cosineSimilarity(a: string, b: string): number {
  // Simple character n-gram similarity for V1 (replace with embeddings in V2)
  const bigrams = (s: string) => {
    const result = new Map<string, number>();
    for (let i = 0; i < s.length - 1; i++) {
      const bg = s.slice(i, i + 2).toLowerCase();
      result.set(bg, (result.get(bg) ?? 0) + 1);
    }
    return result;
  };
  const aGrams = bigrams(a);
  const bGrams = bigrams(b);
  let dot = 0, magA = 0, magB = 0;
  for (const [k, v] of aGrams) { dot += v * (bGrams.get(k) ?? 0); magA += v * v; }
  for (const v of bGrams.values()) magB += v * v;
  if (magA === 0 || magB === 0) return 0;
  return dot / Math.sqrt(magA * magB);
}

export async function mergeResults(
  userInput:   string,
  assignments: AssignmentResult[],
  strategy:    MergeStrategy,
): Promise<string> {
  const successful = assignments.filter((a) => a.status === 'done' && a.output);

  if (successful.length === 0) return 'All anchor tasks failed — no output to merge.';

  switch (strategy) {
    case 'synthesis': {
      const { client, model } = getLegendClient();
      const anchorOutputs = successful
        .map((a) => `### ${a.title}\n${a.output}`)
        .join('\n\n');

      const response = await client.chat.completions.create({
        model,
        max_tokens: 4096,
        messages: [
          { role: 'system', content: 'You are merging the following anchor outputs into one coherent, unified response for the user. Synthesize all outputs — do not just concatenate them.' },
          { role: 'user',   content: `Original request: ${userInput}\n\nAnchor outputs:\n${anchorOutputs}` },
        ],
      });
      // Strip thinking tokens (Qwen3) from synthesis output
      const raw = response.choices[0]?.message?.content ?? '';
      return raw.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
    }

    case 'concat': {
      return successful
        .sort((a, b) => a.priority - b.priority)
        .map((a) => `## ${a.title}\n\n${a.output}`)
        .join('\n\n---\n\n');
    }

    case 'vote': {
      if (successful.length === 1) return successful[0].output;
      // Find the output most similar to all others (centroid)
      let bestOutput = successful[0].output;
      let bestScore  = -1;
      for (const candidate of successful) {
        const avgSim = successful
          .filter((a) => a !== candidate)
          .reduce((sum, a) => sum + cosineSimilarity(candidate.output, a.output), 0) / (successful.length - 1);
        if (avgSim > bestScore) { bestScore = avgSim; bestOutput = candidate.output; }
      }
      return bestOutput;
    }

    case 'cascade': {
      const sinks = successful.filter(
        (a) => !successful.some((other) => (other.dependsOn ?? []).includes(a.taskId)),
      );
      return (sinks.at(-1) ?? successful.at(-1))!.output;
    }

    case 'first_valid':
      return successful[0].output;

    default:
      return successful.map((a) => a.output).join('\n\n');
  }
}
