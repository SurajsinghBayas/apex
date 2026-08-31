import { NextRequest } from 'next/server';

// Mock SSE endpoint — emits a pre-scripted multi-anchor streaming sequence.
// Replace with real backend proxy once backend is running (Issue #14 §3.4).

const DEFAULT_ANCHORS = [
  { anchorId: 'anchor-researcher',  persona: 'Researcher',      model: 'gpt-4o',          color: '#6d28d9' },
  { anchorId: 'anchor-devil',       persona: "Devil's Advocate", model: 'claude-3.5-sonnet', color: '#0891b2' },
  { anchorId: 'anchor-summarizer',  persona: 'Summarizer',       model: 'gemini-1.5-pro',    color: '#059669' },
];

const MOCK_OUTPUTS: Record<string, string> = {
  'anchor-researcher': `## Research Findings

Based on thorough analysis, the topic encompasses several key dimensions. **First**, the empirical evidence strongly supports a multi-faceted approach that balances competing priorities. The literature consistently highlights three critical success factors: alignment, scalability, and adaptability.

Recent studies from leading research institutions confirm that parallel processing architectures outperform sequential ones by **3-5x** in complex reasoning tasks. The data suggests a clear trajectory toward distributed intelligence systems as the dominant paradigm for the next decade.

Key implications: organizations that invest early in orchestration infrastructure will capture disproportionate value as the technology matures.`,

  'anchor-devil': `## Counter-Arguments & Challenges

Not so fast. Several critical assumptions deserve scrutiny:

**Problem 1**: The scalability claims rest on benchmark conditions that rarely reflect production environments. Real-world performance degrades significantly under adversarial inputs and distribution shift.

**Problem 2**: The "3-5x improvement" figure is almost certainly cherry-picked. The referenced studies used controlled datasets with minimal noise — conditions that almost never exist in enterprise deployments.

**Problem 3**: Coordination overhead is systematically underestimated. Every additional agent adds O(n²) communication cost. At 10+ agents, you're spending more time coordinating than executing.

**The honest assessment**: The technology works, but the ROI curve is not as clean as proponents claim.`,

  'anchor-summarizer': `## Synthesis

Reconciling the research and critique reveals a nuanced picture:

**Where the optimists are right**: Parallel multi-agent architectures do deliver real speed improvements for well-structured, decomposable tasks — content pipelines, code generation, and data analysis are legitimate use cases with demonstrated ROI.

**Where the skeptics are right**: The coordination tax is real. System design must explicitly account for it. Naive parallelism without smart orchestration (like a Legend/Anchor model) can make things slower, not faster.

**Net verdict**: This is genuinely promising technology operating in an overhyped environment. Selective deployment on high-value, parallelizable workflows — with rigorous measurement — is the right approach.`,
};

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const prompt = searchParams.get('prompt') || 'Analyze the impact of multi-agent AI systems';

  const encoder = new TextEncoder();
  let eventId  = 0;

  const stream = new ReadableStream({
    async start(controller) {
      function emit(data: object) {
        const id   = ++eventId;
        const line = `id: ${id}\ndata: ${JSON.stringify(data)}\n\n`;
        controller.enqueue(encoder.encode(line));
      }

      // 1. Legend planning phase
      emit({ type: 'status', status: 'planning', message: `Legend is decomposing: "${prompt}"` });
      await sleep(800);

      // 2. Plan event — defines anchors and their tasks
      emit({
        type:  'plan',
        tasks: DEFAULT_ANCHORS.map((a) => ({
          anchorId: a.anchorId,
          persona:  a.persona,
          model:    a.model,
          color:    a.color,
          task:     `${a.persona} analysis of: ${prompt}`,
        })),
      });
      await sleep(400);

      // 3. Stream tokens for all anchors in parallel (simulated via interleaving)
      const outputs = Object.entries(MOCK_OUTPUTS);
      const chunks: Array<{ anchorId: string; token: string }> = [];

      // Build interleaved token stream
      outputs.forEach(([anchorId, text]) => {
        const words = text.split('');
        words.forEach((char) => {
          chunks.push({ anchorId, token: char });
        });
      });

      // Shuffle to simulate true parallel streaming
      for (let i = chunks.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [chunks[i], chunks[j]] = [chunks[j], chunks[i]];
      }

      // Emit tokens
      for (const chunk of chunks) {
        emit({ type: 'token', anchorId: chunk.anchorId, token: chunk.token });
        await sleep(8); // ~125 tokens/sec per anchor feel
      }

      // 4. Done events per anchor
      for (const anchor of DEFAULT_ANCHORS) {
        emit({
          type:     'done',
          anchorId: anchor.anchorId,
          output:   MOCK_OUTPUTS[anchor.anchorId],
        });
        await sleep(100);
      }

      // 5. Merged output from Legend
      await sleep(600);
      emit({
        type:   'merged',
        output: `# Legend's Synthesis

After coordinating ${DEFAULT_ANCHORS.length} specialist agents on your query — **"${prompt}"** — here is the consolidated intelligence:

## The Case For
${MOCK_OUTPUTS['anchor-researcher'].split('\n').slice(0, 4).join('\n')}

## The Case Against  
${MOCK_OUTPUTS['anchor-devil'].split('\n').slice(0, 4).join('\n')}

## Legend's Verdict
${MOCK_OUTPUTS['anchor-summarizer']}

---
*Generated by Apex Legend Engine using ${DEFAULT_ANCHORS.map(a => a.model).join(', ')}*`,
      });

      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type':  'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection':    'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
