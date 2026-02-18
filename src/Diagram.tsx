import { useState, useEffect } from "react";

const DIAGRAM_DATA = [
  { name: "Alex", score: 30 },
  { name: "Sam", score: 50 },
  { name: "Jordan", score: 10 },
  { name: "Riley", score: 40 },
];

const SORTED_ORDER = [2, 0, 3, 1]; // Jordan, Alex, Riley, Sam (by score asc)
const SORTED_DATA = SORTED_ORDER.map((i) => DIAGRAM_DATA[i]);

export function Diagram() {
  const [phase, setPhase] = useState<"before" | "sorting" | "after">("before");

  useEffect(() => {
    if (phase !== "sorting") return;
    const t = setTimeout(() => setPhase("after"), 600);
    return () => clearTimeout(t);
  }, [phase]);

  const runAnimation = () => {
    if (phase !== "before") {
      setPhase("before");
      return;
    }
    setPhase("sorting");
  };

  const isAfter = phase === "after";

  return (
    <div className="diagram">
      <h3 className="diagram-title">How the data and indices change</h3>
      <p className="diagram-desc">
        Sort by score (low → high). Click the button to see before → after.
      </p>
      <button
        type="button"
        className="diagram-btn"
        onClick={runAnimation}
        disabled={phase === "sorting"}
      >
        {phase === "before"
          ? "Sort by score ↑"
          : phase === "sorting"
            ? "Sorting…"
            : "Reset"}
      </button>

      <div className="diagram-grid">
        {/* Way 1 */}
        <div className="diagram-column">
          <div className="diagram-column-label">Way 1: Data array</div>
          <div className="diagram-array diagram-array-way1">
            {(isAfter ? SORTED_DATA : DIAGRAM_DATA).map((row, i) => (
              <div
                key={`${row.name}-${row.score}`}
                className="diagram-cell diagram-cell-data"
                data-phase={phase}
              >
                <span className="diagram-cell-name">{row.name}</span>
                <span className="diagram-cell-score">{row.score}</span>
              </div>
            ))}
          </div>
          <div className="diagram-caption">
            {isAfter
              ? "Array was reordered — cells moved."
              : "Before: original order."}
          </div>
        </div>

        {/* Way 2 */}
        <div className="diagram-column">
          <div className="diagram-column-label">Way 2: Data + order list</div>
          <div className="diagram-row-label">Data (stays put)</div>
          <div className="diagram-array diagram-array-way2-data">
            {DIAGRAM_DATA.map((row, i) => (
              <div
                key={i}
                className="diagram-cell diagram-cell-data diagram-cell-index"
                title={`index ${i}`}
              >
                <span className="diagram-cell-name">{row.name}</span>
                <span className="diagram-cell-score">{row.score}</span>
                <span className="diagram-cell-ix">{i}</span>
              </div>
            ))}
          </div>
          <div className="diagram-row-label">
            Order list {isAfter ? "→ changed" : ""}
          </div>
          <div className="diagram-array diagram-array-indices">
            {(isAfter ? SORTED_ORDER : [0, 1, 2, 3]).map((ix, i) => (
              <div
                key={isAfter ? `a-${i}-${ix}` : `b-${i}`}
                className="diagram-cell diagram-cell-ix-only"
                data-phase={phase}
              >
                {ix}
              </div>
            ))}
          </div>
          <div className="diagram-row-label">Display (what we show)</div>
          <div className="diagram-array diagram-array-way2-display">
            {(isAfter ? SORTED_ORDER : [0, 1, 2, 3]).map((ix, i) => (
              <div
                key={isAfter ? `d-${i}-${ix}` : `e-${i}`}
                className="diagram-cell diagram-cell-data diagram-cell-display"
                data-phase={phase}
              >
                <span className="diagram-cell-name">{DIAGRAM_DATA[ix].name}</span>
                <span className="diagram-cell-score">{DIAGRAM_DATA[ix].score}</span>
              </div>
            ))}
          </div>
          <div className="diagram-caption">
            {isAfter
              ? "Data unchanged; order list changed. Display reads data[order[i]]."
              : "Before: order list [0,1,2,3]. Display = data in that order."}
          </div>
        </div>
      </div>
    </div>
  );
}
