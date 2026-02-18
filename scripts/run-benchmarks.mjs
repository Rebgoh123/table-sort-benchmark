#!/usr/bin/env node
/**
 * CLI benchmark — DataReorder vs IndexBased table sort
 * Run: pnpm run benchmark
 */

const SIZES = [500, 1000, 5000, 10000, 25000];
const WARMUP = 100;

function generateRows(count) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    name: `Row ${i}`,
    score: Math.floor(Math.random() * 10000),
    count: Math.floor(Math.random() * 1000),
  }));
}

function compareByScore(a, b) {
  return a.score - b.score;
}

function sortDataReorder(rows) {
  return rows.slice().sort(compareByScore);
}

function buildIndices(n) {
  return Array.from({ length: n }, (_, i) => i);
}

function sortIndexBased(rows, indices) {
  return indices.slice().sort((a, b) => compareByScore(rows[a], rows[b]));
}

function runBenchmark(name, fn, runs) {
  for (let i = 0; i < WARMUP; i++) fn();
  const start = performance.now();
  for (let i = 0; i < runs; i++) fn();
  const elapsed = performance.now() - start;
  return { name, opsPerSecond: (runs * 1000) / elapsed };
}

console.log("\nTable Sort Benchmarks — DataReorder vs IndexBased\n");

const runStart = performance.now();

for (const size of SIZES) {
  const rows = generateRows(size);
  const indices = buildIndices(size);
  const runs = Math.max(200, Math.floor(10000 / size));

  const r1 = runBenchmark(
    `DataReorder n=${size}`,
    () => sortDataReorder(rows),
    runs
  );
  let ind = [...indices];
  const r2 = runBenchmark(
    `IndexBased  n=${size}`,
    () => {
      ind = sortIndexBased(rows, ind);
    },
    runs
  );

  const fastest = r1.opsPerSecond > r2.opsPerSecond ? r1 : r2;
  console.log(`  n=${String(size).padStart(5)}:`);
  console.log(
    `    ${r1.name.padEnd(18)} ${r1.opsPerSecond.toFixed(0).padStart(10)} ops/sec${r1 === fastest ? " ✓" : ""}`
  );
  console.log(
    `    ${r2.name.padEnd(18)} ${r2.opsPerSecond.toFixed(0).padStart(10)} ops/sec${r2 === fastest ? " ✓" : ""}`
  );
  console.log("");
}

console.log(`Total: ${((performance.now() - runStart) / 1000).toFixed(2)}s`);
console.log("\nFor interactive benchmarks: pnpm dev\n");
