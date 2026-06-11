# Performance Audit

## Baseline

| Metric / Issue | Baseline Score / Observation | Root Cause Analysis | Proposed Solution Hypothesis |
| --- | --- | --- | --- |
| LCP | Unoptimized hero image at the top of the page with no responsive hints | The image loads as a large, unconstrained asset and can shift the layout | Add `width`, `height`, `srcset`, and keep the hero image eager but dimensioned |
| INP / TBT | 500 story cards rendered directly in the DOM in the slow branch | Every filter or sort interacts with a large, fully mounted list | Virtualize the list and memoize the row component |
| CLS | Hero image has no reserved space in the slow branch | The image can push content down while it loads | Reserve image space with explicit dimensions |
| Bundle size | Full `lodash` import in the slow branch | The whole package is pulled in for a single helper | Switch to cherry-picked imports and add a lazy-loaded panel chunk |
| Network waterfall | Story detail requests happen sequentially in the slow branch | Each request waits for the previous one to finish | Use `Promise.all` to fetch story details in parallel |

## Optimizations Applied

1. Parallel fetching with `Promise.all` replaced the sequential loop, removing the waterfall.
2. `@tanstack/react-virtual` keeps the rendered article count small; the browser check showed 8 mounted story rows in the current viewport.
3. `lodash/sortBy` replaced the full lodash import, and the non-critical insights panel is lazy-loaded into its own chunk.
4. The hero image now includes `width`, `height`, `srcset`, `sizes`, and `fetchpriority` so the browser can allocate space early.
5. The production build generates multiple JavaScript chunks plus a bundle analysis report via `rollup-plugin-visualizer`.

## Verified Browser Results

| Check | Result |
| --- | --- |
| Hero image `width` | `1600` |
| Hero image `height` | `900` |
| Hero image `srcset` | Present with 3 responsive widths |
| Rendered article items in the viewport | `8` |
| Article list container | Present with `data-testid="article-list"` |

## Change Log

### Initial slow baseline

The baseline branch intentionally keeps the app slow so the improvement is measurable and easy to explain.