# Category Breakdown Calculation Contract

## Boundary

`categoryBreakdown(tasks: readonly Task[]): CategoryBreakdown` is pure and synchronous. Inputs are
App's underlying displayed plan tasks, not PlanTable's sorted view. Use existing assigned points and
saved category snapshots. No imports from transport/store/source modules, no dates/clock, no effects.
The types/output shape are described in [data-model.md](../data-model.md).

## Rules

1. Validate finite nonnegative assigned points; validate any present category sourceId/name as
   nonblank strings. Undefined/null category alone maps to fallback. Reject nonfinite summed totals.
2. Group keys are `project:<sourceId>` and reserved `uncategorized`. First project occurrence supplies
   its saved name; do not rewrite objects or choose a name based on displayed table order.
3. Sum all tasks regardless of completed status. Retain actual assigned values even if current weight
   defaults differ. Total must equal existing result(tasks).plannedPoints. Do not cap or rescale points.
4. Omit zero-point groups from visible entries. Total zero produces empty entries and No points planned.
   Positive total yields exact sharePercent = points/total*100 and displayPercent=Math.round(sharePercent).
   No completed/planned completion metric or fixed-100 denominator is introduced.
5. Order positive groups by points descending, English numeric/case-insensitive name comparison,
   then raw name and raw key order as deterministic ties. Never sort the task input.
6. Same-name project annotations rank by raw identity across all grouped projects, before hiding
   zero-point entries. Hidden groups retain their rank/count in Project N of M; changing points alone
   never renumbers peers. Adding/removing identities or changing chosen names may change ranks. Keep name
   and annotation separate: `Project N of M`. Fallback gets `No project`; a lone project literally named
   Uncategorized gets `Project`. Real project names are displayed fully as text, including annotation-like text.
7. Project color is fixed FNV-1a 32-bit hash (UTF-16 code units, Math.imul and unsigned coercion) of its
   namespaced key modulo the eight-entry palette in research.md. Fallback #94a3b8. Freeze fixtures;
   collisions are allowed and never merge entries. No randomness, persisted registry or scoreBand usage.

## Worked expectations

| Inputs | Total / category shares |
| --- | --- |
| Work65, Personal16, Health10, Dating5 | 96 / 68%,17%,10%,5% displayed, exact shares for chart |
| One group with 20 points | 20 / 100%, full donut |
| Three groups of 1 point | 3 / 33%,33%,33%; labels approximate, geometry exact thirds |
| Two groups 80 and 40 | 120 / 67%,33%; actual points unchanged |
| No tasks or only zero-point tasks | 0 / no slices or invented shares |
| Same-name project A20 and B10 | Two distinct entries, stable identity annotations/colors |
| Same-name A20/B10 → A0/B10 → A20/B10 (A sorts before B) | B remains Project 2 of 2 throughout; zero-point A is hidden, then returns as Project 1 of 2 |
| Missing/null category plus project named Uncategorized | Fallback and real project remain distinct |
| Completion toggled or table sort changed | Same points, ordering, names and colors |

Invalid input throws a calculation error; presentation catches it locally as unavailable. It must
not partially display categories, create a guessed zero, fetch a repair or mutate a saved plan.
There is no new API route, persistence contract, source payload or migration for this feature.
