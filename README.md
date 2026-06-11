# React News Performance Optimizer

This project is a Hacker News aggregator built twice: first as an intentionally slow baseline and then as a performance-focused optimized version. It is designed to show how network waterfalls, oversized bundles, unvirtualized lists, and unoptimized images affect loading and responsiveness.

## Run with Docker

```bash
docker compose up --build
```

Then open http://localhost:3000.

## Run The Slow Version

The intentionally slow baseline lives on the `slow-version` branch.

```bash
git checkout slow-version
docker compose up --build
```

Switch back to `main` for the optimized build.

## Local Development

If you have Node.js installed locally:

```bash
npm install
npm run dev
```

## Branches

- `main`: optimized implementation
- `slow-version`: intentionally slow baseline

## What to measure

Use Chrome DevTools and Lighthouse to compare the baseline and optimized versions. The project includes a `PERFORMANCE.md` file for the audit trail.