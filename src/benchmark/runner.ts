/**
 * Simple benchmark runner using Performance API
 */

export interface BenchmarkConfig {
  warmupRuns?: number;
  runs?: number;
}

const DEFAULT_WARMUP = 100;
const DEFAULT_RUNS = 10000;

export function runBenchmark<T>(
  _name: string,
  fn: () => T,
  config: BenchmarkConfig = {}
): { opsPerSecond: number; meanTimeMs: number; runs: number } {
  const warmupRuns = config.warmupRuns ?? DEFAULT_WARMUP;
  const runs = config.runs ?? DEFAULT_RUNS;

  for (let i = 0; i < warmupRuns; i++) {
    fn();
  }

  const start = performance.now();
  for (let i = 0; i < runs; i++) {
    fn();
  }
  const elapsed = performance.now() - start;
  const meanTimeMs = elapsed / runs;
  const opsPerSecond = 1000 / meanTimeMs;

  return { opsPerSecond, meanTimeMs, runs };
}
