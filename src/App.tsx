import { useState } from "react";
import { runAllBenchmarksWithTiming } from "./benchmark/dataBenchmarks";
import type { BenchmarkResult, SpaceResult } from "./types";
import { DataReorderDemo, IndexBasedDemo } from "./examples";
import { Diagram } from "./Diagram";
import { SampleCode } from "./SampleCode";
import "./App.css";

function BenchmarkLoading() {
  return (
    <div className="benchmark-loading">
      <div className="benchmark-spinner" aria-hidden />
      <p>Running benchmarks…</p>
    </div>
  );
}

function formatOps(n: number): string {
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(2)}K`;
  return n.toFixed(1);
}

function ResultsTable({
  results,
  title,
}: {
  results: BenchmarkResult[];
  title: string;
}) {
  const bySize = new Map<number, BenchmarkResult[]>();
  for (const r of results) {
    const arr = bySize.get(r.arraySize) ?? [];
    arr.push(r);
    bySize.set(r.arraySize, arr);
  }

  const approaches = [...new Set(results.map((r) => r.approach))];
  const sizes = [...bySize.keys()].sort((a, b) => a - b);

  const bestPerSize = new Map<number, string>();
  for (const size of sizes) {
    const arr = bySize.get(size) ?? [];
    const winner = arr.reduce((a, b) =>
      a.opsPerSecond > b.opsPerSecond ? a : b
    );
    bestPerSize.set(size, winner.approach);
  }

  return (
    <div className="table-wrap">
      <h3 className="results-subtitle">{title}</h3>
      <table>
        <thead>
          <tr>
            <th>Approach</th>
            {sizes.map((s) => (
              <th key={s} title="Best for this size highlighted">
                n={s}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {approaches.map((approach) => (
            <tr key={approach}>
              <td className="approach-cell">{approach}</td>
              {sizes.map((size) => {
                const r = bySize.get(size)?.find((x) => x.approach === approach);
                if (!r) return <td key={size}>-</td>;
                const isBest = bestPerSize.get(size) === approach;
                return (
                  <td
                    key={size}
                    className={isBest ? "cell-best" : undefined}
                    title={`${r.meanTimeMs.toFixed(4)}ms mean${isBest ? " — best for this size" : ""}`}
                  >
                    {formatOps(r.opsPerSecond)} ops/s
                    {isBest && " ✓"}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="best-row">
            <td className="approach-cell">Best for size</td>
            {sizes.map((size) => (
              <td key={size} className="best-label">
                {bestPerSize.get(size) ?? "-"}
              </td>
            ))}
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

function formatBytes(n: number): string {
  if (n >= 1024 * 1024) return `${(n / 1024 / 1024).toFixed(2)} MB`;
  if (n >= 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${n} B`;
}

function SpaceTable({ results }: { results: SpaceResult[] }) {
  const bySize = new Map<number, SpaceResult[]>();
  for (const r of results) {
    const arr = bySize.get(r.arraySize) ?? [];
    arr.push(r);
    bySize.set(r.arraySize, arr);
  }
  const approaches = [...new Set(results.map((r) => r.approach))];
  const sizes = [...bySize.keys()].sort((a, b) => a - b);

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Approach</th>
            {sizes.map((s) => (
              <th key={s}>n={s}</th>
            ))}
            <th>Space</th>
          </tr>
        </thead>
        <tbody>
          {approaches.map((approach) => (
            <tr key={approach}>
              <td className="approach-cell">{approach}</td>
              {sizes.map((size) => {
                const r = bySize.get(size)?.find((x) => x.approach === approach);
                if (!r) return <td key={size}>-</td>;
                return (
                  <td key={size} title={r.spaceComplexity}>
                    {formatBytes(r.extraBytes)}
                  </td>
                );
              })}
              <td className="complexity-cell">
                {bySize.get(sizes[0])?.find((x) => x.approach === approach)
                  ?.spaceComplexity ?? "-"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function App() {
  const [sortThenDisplayResults, setSortThenDisplayResults] = useState<
    BenchmarkResult[] | null
  >(null);
  const [sortResults, setSortResults] = useState<BenchmarkResult[] | null>(null);
  const [readResults, setReadResults] = useState<BenchmarkResult[] | null>(null);
  const [reverseResults, setReverseResults] = useState<BenchmarkResult[] | null>(
    null
  );
  const [spaceResults, setSpaceResults] = useState<SpaceResult[] | null>(null);
  const [elapsedMs, setElapsedMs] = useState<number | null>(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runBenchmarks = () => {
    setRunning(true);
    setError(null);
    setSortThenDisplayResults(null);
    setSortResults(null);
    setReadResults(null);
    setReverseResults(null);
    setSpaceResults(null);
    setElapsedMs(null);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        try {
          const {
            elapsedMs: ms,
            sortThenDisplay,
            sort,
            read,
            reverse,
            space,
          } = runAllBenchmarksWithTiming();
          setSortThenDisplayResults(sortThenDisplay);
          setSortResults(sort);
          setReadResults(read);
          setReverseResults(reverse);
          setSpaceResults(space);
          setElapsedMs(ms);
        } catch (e) {
          setError(e instanceof Error ? e.message : String(e));
        } finally {
          setRunning(false);
        }
      });
    });
  };

  return (
    <div className="app">
      <header>
        <h1>Table Sort — Benchmark Suite</h1>
        <p className="subtitle">
          Two ways to sort a table, using a game leaderboard as the example
        </p>
      </header>

      <section className="concepts">
        <h2>The example: a game leaderboard</h2>
        <p className="concepts-lead">
          Imagine a high-score table: <strong>Player</strong>, <strong>Score</strong>, <strong>Games played</strong>. Alex has 1250 points and 12 games; Sam has 890 and 8; and so on. Nobody’s score or game count changes. When you click “Sort by score,” you’re only changing <em>the order you show them</em> (e.g. highest first). Same people, same numbers — just a different order on the screen.
        </p>
        <div className="concept-blocks">
          <div className="concept-block">
            <h3>Way 1: Rewrite the list (DataReorder)</h3>
            <p>
              Like rewriting the leaderboard on a whiteboard. You erase the list and write the same names again in the new order. After you’re done, the first name on the board really is the top scorer, the second is second, and so on. The list itself changed.
            </p>
          </div>
          <div className="concept-block">
            <h3>Way 2: Keep the list, change the “order list” (IndexBased)</h3>
            <p>
              The leaderboard on the whiteboard stays exactly as it is. You have a separate sticky note that says: “Show them in this order: 3rd person, then 1st, then 2nd, …” When you want to sort by score, you only rewrite the sticky note — the main list never moves.
            </p>
          </div>
        </div>
        <Diagram />
        <div className="concept-glossary">
          <h3>Quick reference</h3>
          <dl>
            <dt>Order list (indices)</dt>
            <dd>
              The “sticky note”: e.g. [2, 0, 1] means “show player at position 2 first, then 0, then 1.”
            </dd>
            <dt>Data never moves (immutable)</dt>
            <dd>
              We don’t change the original leaderboard; we only change the order we read it in.
            </dd>
            <dt>When we draw the table (render)</dt>
            <dd>
              We look up each row using the order list: row[orderList[i]].
            </dd>
          </dl>
        </div>
      </section>

      <SampleCode />

      <section className="actions">
        <button onClick={runBenchmarks} disabled={running}>
          {running ? "Running benchmarks…" : "Run benchmarks"}
        </button>
      </section>

      {error && <div className="error">{error}</div>}

      {running && (
        <section className="results">
          <BenchmarkLoading />
        </section>
      )}

      {!running && sortResults && (
        <section className="results">
          <h2>Time complexity (ops/sec — higher is better)</h2>
          {elapsedMs != null && (
            <p className="elapsed">Total benchmark: {elapsedMs.toFixed(1)} ms</p>
          )}

          <div className="results-highlight">
            <ResultsTable
              results={sortThenDisplayResults!}
              title="Overall: sort + display (one full cycle)"
            />
            <p className="note results-highlight-note">
              One cycle = sort once, then read the whole table in display order (simulate render). This combines sort cost and display cost — <strong>higher ops/sec = better for the full workflow</strong>. Use this to see which approach wins end-to-end.
            </p>
          </div>

          <ResultsTable
            results={sortResults}
            title="Sort only: one full sort by column"
          />
          <p className="note">
            How many times per second we can perform one sort. DataReorder:
            copy the row array then sort it. IndexBased: copy the playlist
            (indices) then sort that list.
          </p>

          <ResultsTable
            results={readResults!}
            title="Read: iterate in display order (simulated render)"
          />
          <p className="note">
            How fast we can “walk” the table in display order to draw it.
            DataReorder: read <code>row[i]</code> for i = 0, 1, 2, … IndexBased:
            read <code>row[indices[i]]</code> (one extra lookup per row).
          </p>

          <ResultsTable
            results={reverseResults!}
            title="Reverse: reverse current order"
          />
          <p className="note">
            How fast we can flip the order (e.g. ascending → descending).
            DataReorder: copy the array and reverse it. IndexBased: copy the
            index list and reverse it (much smaller).
          </p>

          <h2>Space (extra memory)</h2>
          {spaceResults && <SpaceTable results={spaceResults} />}
          <p className="note">
            IndexBased needs one extra list of integers (one per row). DataReorder
            needs no extra structure; the “cost” is the temporary copy during sort.
          </p>
        </section>
      )}

      <section className="demos">
        <h2>Try it: two small leaderboards</h2>
        <p className="demos-desc">
          Same 8 players and scores. <strong>Left</strong>: clicking Score or Player rewrites the list (Way 1). <strong>Right</strong>: the list never changes; we only change the “show in this order” list (Way 2). Click any column header to sort.
        </p>
        <div className="demo-grid">
          <DataReorderDemo />
          <IndexBasedDemo />
        </div>
      </section>

      <section className="usecases">
        <h2>Use cases — when to use which</h2>
        <p className="usecases-lead">
          <strong>Way 2 (order list) is the preferred approach</strong> in most cases: cheaper sort, easy reverse, data stays immutable, and the extra memory (one integer per row) is usually worth it. Use Way 1 when the table is small, sort is rare, or memory is tight.
        </p>
        <div className="usecases-grid">
          <div className="usecases-block">
            <h3>Use Way 1 (reorder the data) when…</h3>
            <ul>
              <li>Small tables (e.g. &lt; 500 rows) — copy + sort is cheap enough.</li>
              <li>Sort is rare — user sorts once or twice; no need to optimize sort speed.</li>
              <li>You want the simplest mental model — “row i” is always the i‑th row; no indirection.</li>
              <li>Memory is tight — you’d rather not keep an extra list of indices.</li>
              <li>You need the “canonical” order in memory (e.g. other code expects data already sorted).</li>
            </ul>
          </div>
          <div className="usecases-block usecases-preferred">
            <h3>Way 2 (order list) — preferred</h3>
            <ul>
              <li>Larger tables and/or frequent sorting — reordering only indices is cheaper than reordering full rows.</li>
              <li>You toggle or reverse sort often — flipping the order list is very fast; no full re-sort.</li>
              <li>Multiple aligned arrays (names, scores, games in separate lists) — you avoid reordering every array and keep them in sync by never moving the data.</li>
              <li>You want immutable data — the source list never changes; only the “view” (order list) changes.</li>
              <li>You need multiple “views” (e.g. one sort for display, another for export) — keep one data array and different order lists.</li>
            </ul>
          </div>
        </div>
      </section>

      <footer>
        <h2>Takeaways</h2>
        <ul>
          <li>
            <strong>Way 2 is the preferred approach</strong> — Cheaper sort and reverse, data never moves, works well with aligned arrays and immutability. The extra order list (one int per row) is usually worth it.
          </li>
          <li>
            <strong>Way 1</strong> — Use when the table is small, sort is rare, or you want the simplest model and no extra memory.
          </li>
        </ul>
      </footer>
    </div>
  );
}
