/**
 * Table sort benchmarks: Data reorder (traditional) vs Index-based sort.
 *
 * - DataReorder: sort by reordering the data array (copy + sort). Multiple
 *   aligned stat arrays would all need reordering → data mutation, consistency risk.
 * - IndexBased: keep data immutable; sort a list of column/row indices and
 *   read via indices at render time. Sorting is cheap and reversible.
 */

import { runBenchmark } from "./runner";
import type { BenchmarkResult, SpaceResult } from "../types";

export interface TableRow {
  id: number;
  name: string;
  score: number;
  count: number;
}

const SIZES = [500, 1000, 5000, 10000, 25000];

function generateRows(count: number): TableRow[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    name: `Row ${i}`,
    score: Math.floor(Math.random() * 10000),
    count: Math.floor(Math.random() * 1000),
  }));
}

function compareByScore(a: TableRow, b: TableRow): number {
  return a.score - b.score;
}

// --- DataReorder: sort by copying and reordering the data array ---
function sortDataReorder(rows: TableRow[]): TableRow[] {
  return rows.slice().sort(compareByScore);
}

// --- IndexBased: keep data immutable, sort only an index array ---
function buildIndices(n: number): number[] {
  return Array.from({ length: n }, (_, i) => i);
}

function sortIndexBased(rows: TableRow[], indices: number[]): number[] {
  return indices.slice().sort((a, b) => compareByScore(rows[a], rows[b]));
}

// Simulate "read at render": iterate in display order and read one value per row
function readDataReorder(rows: TableRow[]): number {
  let sum = 0;
  for (let i = 0; i < rows.length; i++) {
    sum += rows[i].score;
  }
  return sum;
}

function readIndexBased(rows: TableRow[], indices: number[]): number {
  let sum = 0;
  for (let i = 0; i < indices.length; i++) {
    sum += rows[indices[i]].score;
  }
  return sum;
}

// Reverse order: DataReorder = re-sort with reversed comparator (or reverse array)
function reverseDataReorder(rows: TableRow[]): TableRow[] {
  return rows.slice().reverse();
}

function reverseIndexBased(indices: number[]): number[] {
  return indices.slice().reverse();
}

function runSortBenchmarks(): BenchmarkResult[] {
  const results: BenchmarkResult[] = [];

  for (const size of SIZES) {
    const rows = generateRows(size);
    const indices = buildIndices(size);
    const runs = Math.max(200, Math.floor(10000 / size));

    const r1 = runBenchmark(
      `DataReorder-sort-${size}`,
      () => sortDataReorder(rows),
      { runs }
    );
    results.push({
      approach: "DataReorder",
      operation: "sort (copy + sort data)",
      arraySize: size,
      ...r1,
    });

    let indicesCopy = [...indices];
    const r2 = runBenchmark(
      `IndexBased-sort-${size}`,
      () => {
        indicesCopy = sortIndexBased(rows, indicesCopy);
      },
      { runs }
    );
    results.push({
      approach: "IndexBased",
      operation: "sort (copy + sort indices)",
      arraySize: size,
      ...r2,
    });
  }

  return results;
}

function runReadBenchmarks(): BenchmarkResult[] {
  const results: BenchmarkResult[] = [];

  for (const size of SIZES) {
    const rows = generateRows(size);
    const indices = buildIndices(size);
    const runs = Math.max(500, Math.floor(50000 / size));

    const r1 = runBenchmark(
      `DataReorder-read-${size}`,
      () => readDataReorder(rows),
      { runs }
    );
    results.push({
      approach: "DataReorder",
      operation: "read (direct row[i])",
      arraySize: size,
      ...r1,
    });

    const r2 = runBenchmark(
      `IndexBased-read-${size}`,
      () => readIndexBased(rows, indices),
      { runs }
    );
    results.push({
      approach: "IndexBased",
      operation: "read (row[indices[i]])",
      arraySize: size,
      ...r2,
    });
  }

  return results;
}

function runReverseBenchmarks(): BenchmarkResult[] {
  const results: BenchmarkResult[] = [];

  for (const size of SIZES) {
    const rows = generateRows(size);
    const sortedRows = sortDataReorder(rows);
    const indices = buildIndices(size);
    const sortedIndices = sortIndexBased(rows, indices);
    const runs = Math.max(200, Math.floor(15000 / size));

    const r1 = runBenchmark(
      `DataReorder-reverse-${size}`,
      () => reverseDataReorder(sortedRows),
      { runs }
    );
    results.push({
      approach: "DataReorder",
      operation: "reverse order",
      arraySize: size,
      ...r1,
    });

    let ind = [...sortedIndices];
    const r2 = runBenchmark(
      `IndexBased-reverse-${size}`,
      () => {
        ind = reverseIndexBased(ind);
      },
      { runs }
    );
    results.push({
      approach: "IndexBased",
      operation: "reverse order",
      arraySize: size,
      ...r2,
    });
  }

  return results;
}

// One full cycle: sort once, then read entire table in display order (simulate render)
function runSortThenDisplayBenchmarks(): BenchmarkResult[] {
  const results: BenchmarkResult[] = [];

  for (const size of SIZES) {
    const rows = generateRows(size);
    const indices = buildIndices(size);
    const runs = Math.max(150, Math.floor(8000 / size));

    const r1 = runBenchmark(
      `DataReorder-sort+display-${size}`,
      () => {
        const sorted = sortDataReorder(rows);
        readDataReorder(sorted);
      },
      { runs }
    );
    results.push({
      approach: "DataReorder",
      operation: "sort + display (one cycle)",
      arraySize: size,
      ...r1,
    });

    let indicesCopy = [...indices];
    const r2 = runBenchmark(
      `IndexBased-sort+display-${size}`,
      () => {
        indicesCopy = sortIndexBased(rows, indicesCopy);
        readIndexBased(rows, indicesCopy);
      },
      { runs }
    );
    results.push({
      approach: "IndexBased",
      operation: "sort + display (one cycle)",
      arraySize: size,
      ...r2,
    });
  }

  return results;
}

function runSpaceBenchmarks(): SpaceResult[] {
  const results: SpaceResult[] = [];
  for (const size of SIZES) {
    results.push({
      approach: "DataReorder",
      arraySize: size,
      extraBytes: 0,
      spaceComplexity: "O(1) extra (copy only during sort)",
    });
    results.push({
      approach: "IndexBased",
      arraySize: size,
      extraBytes: size * 8,
      spaceComplexity: "O(n) — one index array",
    });
  }
  return results;
}

export function runAllBenchmarksWithTiming(): {
  elapsedMs: number;
  sortThenDisplay: BenchmarkResult[];
  sort: BenchmarkResult[];
  read: BenchmarkResult[];
  reverse: BenchmarkResult[];
  space: SpaceResult[];
} {
  const start = performance.now();
  const sortThenDisplay = runSortThenDisplayBenchmarks();
  const sort = runSortBenchmarks();
  const read = runReadBenchmarks();
  const reverse = runReverseBenchmarks();
  const space = runSpaceBenchmarks();
  const elapsedMs = performance.now() - start;
  return { elapsedMs, sortThenDisplay, sort, read, reverse, space };
}
