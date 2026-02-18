import { useState } from "react";
import {
  generateDemoRows,
  compareRows,
  type TableRow,
  type SortKey,
  type SortDir,
} from "./shared";

const ROWS = generateDemoRows(8);

export function DataReorderDemo() {
  const [rows, setRows] = useState<TableRow[]>(() => ROWS);
  const [sortKey, setSortKey] = useState<SortKey | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const handleSort = (key: SortKey) => {
    const nextDir =
      sortKey === key ? (sortDir === "asc" ? "desc" : "asc") : "asc";
    const sorted = rows.slice().sort((a, b) => compareRows(a, b, key, nextDir));
    setRows(sorted);
    setSortKey(key);
    setSortDir(nextDir);
  };

  return (
    <div className="example">
      <h3>Way 1: Reorder the list</h3>
      <p className="example-desc">
        Like rewriting the leaderboard on a whiteboard — the list itself changes. Click a column to sort.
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
          {rows.map((r) => (
            <tr key={r.id}>
              <td>{r.name}</td>
              <td>{r.score}</td>
              <td>{r.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
