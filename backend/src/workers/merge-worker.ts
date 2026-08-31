import { Worker } from 'bullmq';
import { bullmqRedis } from '../lib/redis.js';
import { legendEngine } from '../services/legend-engine/index.js';
import { cleanupSession } from '../lib/sse.js';
import type { MergeStrategy } from '../services/legend-engine/merge.js';

export const mergeWorker = new Worker(
  'legend-merge',
  async (job) => {
    const { sessionId, mergeStrategy, userInput }: {
      sessionId:     string;
      mergeStrategy: MergeStrategy;
      userInput:     string;
    } = job.data;

    await legendEngine.merge(sessionId, mergeStrategy, userInput);
    // Release the in-process SSE emitter — session is complete
    cleanupSession(sessionId);
    return { sessionId, merged: true };
  },
  {
    connection:  bullmqRedis,
    concurrency: 2,
  }
);

mergeWorker.on('failed', (job, err) => {
  console.error(`[mergeWorker] Job ${job?.id} failed:`, err.message);
});

export async function closeMergeWorker() {
  await mergeWorker.close();
}
