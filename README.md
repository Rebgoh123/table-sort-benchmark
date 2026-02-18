# Table Sort — Benchmark Suite

Compare two ways to sort a table, using a **game leaderboard** as the example. **Way 2 (order list) is the preferred approach** in most cases; Way 1 is for when the table is small, sort is rare, or memory is tight.

---

## The example: a game leaderboard

Imagine a high-score table: **Player**, **Score**, **Games played**. Alex has 1250 points and 12 games; Sam has 890 and 8; etc. When you click “Sort by score,” you’re only changing *the order you show them* (e.g. highest first). Same people, same numbers — just a different order on the screen.

**Two ways to do it**

1. **Way 1: Rewrite the list (DataReorder)**  
   Like rewriting the leaderboard on a whiteboard. You erase and write the same names in the new order. The list itself changed. In code: copy the list and sort the copy. If you have separate lists for names, scores, and games, you must reorder all of them the same way. To flip the order, you sort again.

2. **Way 2: Keep the list, change the “order list” (IndexBased)**  
   The leaderboard on the board stays as-is. You have a sticky note: “Show in this order: 3rd, 1st, 2nd, …” To sort, you only rewrite the sticky note. When you draw the table you look up: first row = players[orderList[0]], etc. Reversing is just flipping the sticky note — very fast.

**Trade-off: space**

Way 2 uses **extra memory** — one order list (indices), length = number of rows. Way 1 uses no extra structure; the only cost is the temporary copy during sort.

**Use cases — when to use which**

- **Way 2 (order list) — preferred** — Larger tables and/or frequent sorting, toggle/reverse often, multiple aligned arrays, immutable data, or multiple “views” on the same data.
- **Way 1** — Use when the table is small (&lt; 500 rows), sort is rare, you want the simplest model, or memory is tight.

---

## Run locally

```bash
pnpm install
pnpm dev
```

Open the app and click **Run benchmarks**. The page includes:

- **In plain terms** — Layered explanation and a short glossary (indices, immutable, at render time, aligned stat arrays).
- **Approaches** — Short technical summary.
- **Results** — Sort, read, reverse, and space benchmarks in one place.
- **Interactive demos** — Two small tables: one reorders data, one reorders the “playlist.”

## CLI benchmark

```bash
pnpm run benchmark
```

## Deploy to GitHub Pages

1. Create a new repo on GitHub named `table-sort-benchmark` (empty, no README).
2. Push your code (see below).
3. Run:

```bash
pnpm run deploy
```

The site will be at `https://<your-username>.github.io/table-sort-benchmark/`.

## Scripts

- `pnpm dev` — Dev server
- `pnpm build` — Production build
- `pnpm preview` — Preview build
- `pnpm benchmark` — Node CLI benchmark (DataReorder vs IndexBased sort only)
- `pnpm deploy` — Build and publish `dist` to GitHub Pages (gh-pages branch)
