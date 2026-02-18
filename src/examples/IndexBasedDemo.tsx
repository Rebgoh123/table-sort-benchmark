import { useState } from "react";
import {
  generateDemoRows,
  compareRows,
  type TableRow,
  type SortKey,
  type SortDir,
} from "./shared";

const ROWS = generateDemoRows(8);

function buildIndices(n: number): number[] {
  return Array.from({ length: n }, (_, i) => i);
}

export function IndexBasedDemo() {
  const [rows] = useState<TableRow[]>(() => ROWS);
  const [sortKey, setSortKey] = useState<SortKey | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [indices, setIndices] = useState<number[]>(() => buildIndices(ROWS.length));

  const handleSort = (key: SortKey) => {
    const nextDir =
      sortKey === key ? (sortDir === "asc" ? "desc" : "asc") : "asc";
    const nextIndices = indices
      .slice()
      .sort((a, b) => compareRows(rows[a], rows[b], key, nextDir));
    setIndices(nextIndices);
    setSortKey(key);
    setSortDir(nextDir);
  };

  return (
    <div className="example">
      <h3>Way 2: Reorder the “order list”</h3>
      <p className="example-desc">
        The leaderboard names stay where they are. We only change a separate “show in this order” list. Click a column to sort.
      </p>
      <table>
        <thead>
          <tr>
            <th onClick={() => handleSort("name")}>
              Player {sortKey === "name" ? (sortDir === "asc" ? "↑" : "↓") : ""}
            </th>
            <th onClick={() => handleSort("score")}>
              Score {sortKey === "score" ? (sortDir === "asc" ? "↑" : "↓") : ""}
            </th>
            <th onClick={() => handleSort("count")}>
              Games {sortKey === "count" ? (sortDir === "asc" ? "↑" : "↓") : ""}
            </th>
          </tr>
        </thead>
        <tbody>
          {indices.map((i) => {
            const r = rows[i];
            return (
              <tr key={r.id}>
                <td>{r.name}</td>
                <td>{r.score}</td>
                <td>{r.count}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
