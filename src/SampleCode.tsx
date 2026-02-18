export function SampleCode() {
  const way1 = `type Row = { id: number; name: string; score: number };

const res = await fetch("/api/leaderboard");
const data: Row[] = await res.json();

const [rows, setRows] = useState<Row[]>(data);

function handleSort(key: keyof Row, dir: "asc" | "desc") {
  setRows((prev) =>
    [...prev].sort((a, b) =>
      dir === "asc"
        ? (a[key] as number) - (b[key] as number)
        : (b[key] as number) - (a[key] as number)
    )
  );
}

rows.map((row, i) => <tr key={row.id}>...</tr>);`;

  const way2 = `type Row = { id: number; name: string; score: number };

const res = await fetch("/api/leaderboard");
const data: Row[] = await res.json();

const [rows] = useState<Row[]>(data);
const [indices, setIndices] = useState<number[]>(
  () => data.map((_, i) => i)
);

function handleSort(key: keyof Row, dir: "asc" | "desc") {
  setIndices((prev) =>
    [...prev].sort((a, b) =>
      dir === "asc"
        ? (rows[a][key] as number) - (rows[b][key] as number)
        : (rows[b][key] as number) - (rows[a][key] as number)
    )
  );
}

indices.map((i) => {
  const row = rows[i];
  return <tr key={row.id}>...</tr>;
});`;

  return (
    <section className="samplecode">
      <h2>Sample code</h2>
      <p className="samplecode-lead">
        API returns an array of rows. Below: minimal state + sort + render for each way.
      </p>
      <div className="samplecode-grid">
        <div className="samplecode-block">
          <h3>Way 1: Reorder the data</h3>
          <pre className="samplecode-pre">
            <code>{way1}</code>
          </pre>
        </div>
        <div className="samplecode-block samplecode-preferred">
          <h3>Way 2: Order list (preferred)</h3>
          <pre className="samplecode-pre">
            <code>{way2}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
