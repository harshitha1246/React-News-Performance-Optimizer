# Performance Audit

## Baseline

| Metric / Issue | Baseline Score / Observation | Root Cause Analysis | Proposed Solution Hypothesis |
| --- | --- | --- | --- |
| LCP | Not yet measured in-browser | Large hero image loads without dimensions or optimization | Add width, height, srcset, and a compressed responsive image |
| INP / TBT | Not yet measured in-browser | 500 article cards render at once and rerender on each interaction | Virtualize the list and memoize the row component |
| CLS | Not yet measured in-browser | Hero image pushes layout when it loads | Reserve image space with explicit dimensions |
| Bundle size | Not yet measured in-browser | Full lodash import adds unnecessary code | Replace with cherry-picked imports and code splitting |
| Network waterfall | Not yet measured in-browser | Story details are fetched sequentially | Use Promise.all for parallel fetches |

## Optimization Plan

1. Parallelize Hacker News detail requests with `Promise.all`.
2. Virtualize the article list so the DOM stays small.
3. Replace the full lodash import with cherry-picked imports and add a lazy-loaded secondary panel.
4. Optimize the hero image with `width`, `height`, and `srcset`.
5. Confirm the production build generates multiple chunks and a bundle report.

## Change Log

### Initial slow baseline

The first version intentionally creates a network waterfall, renders all stories directly, and uses an unoptimized hero image so we have a real before state.