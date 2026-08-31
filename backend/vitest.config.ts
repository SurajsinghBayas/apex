import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals:     true,
    environment: 'node',
    testTimeout: 30_000,
    hookTimeout: 30_000,
    // Run test files serially to avoid DB conflicts
    pool:        'forks',
    poolOptions: { forks: { singleFork: true } },
  },
});
