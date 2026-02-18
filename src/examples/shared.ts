export interface TableRow {
  id: number;
  name: string;
  score: number;
  count: number;
}

const PLAYER_NAMES = ["Alex", "Sam", "Jordan", "Riley", "Casey", "Jamie", "Morgan", "Quinn"];

export function generateDemoRows(count: number): TableRow[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    name: PLAYER_NAMES[i % PLAYER_NAMES.length],
    score: [1250, 890, 2100, 440, 1680, 720, 950, 3100][i % 8],
    count: [12, 8, 25, 5, 18, 6, 11, 30][i % 8],
  }));
}

export type SortKey = "name" | "score" | "count";
export type SortDir = "asc" | "desc";

export function compareRows(
  a: TableRow,
  b: TableRow,
  key: SortKey,
  dir: SortDir
): number {
  const va = a[key];
  const vb = b[key];
  const cmp =
    typeof va === "string" && typeof vb === "string"
      ? va.localeCompare(vb)
      : (va as number) - (vb as number);
  return dir === "asc" ? cmp : -cmp;
}
