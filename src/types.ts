export interface BenchmarkResult {
  approach: string;
  operation: string;
  arraySize: number;
  opsPerSecond: number;
  meanTimeMs: number;
  runs: number;
}

export interface SpaceResult {
  approach: string;
  arraySize: number;
  extraBytes: number;
  spaceComplexity: string;
}
