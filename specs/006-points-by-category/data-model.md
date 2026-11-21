# Data Model: Points by Category

## Existing daily task input (unchanged)

Use the selected displayed `Task[]`: assigned `weightPoints`, optional/null `category` with sourceId
and saved name, and stable task identity. Ignore `completed` when allocating categories. Sum assigned
points, not `weightLabel` default values. Manual/legacy/no-project tasks share fallback membership.
No stored field, new table, migration, backfill or change to existing save/sync envelopes is added.

Supported scoring input has finite nonnegative assigned points and a finite summed total. Do not
silently coerce malformed points or invent zero for corrupt data. Category object identities/names
remain subject to existing saved/sync validation; undefined/null alone mean fallback. Pure helper
validates consumed numeric/category fields and fails explicit invalid input. During implementation,
handle that failure locally as `Category breakdown unavailable` without inventing allocations or
blocking task controls; test this defensive state separately from valid empty plans.

## Category allocation (derived)

| Field | Meaning/invariant |
| --- | --- |
| key | `project:<sourceId>` or reserved `uncategorized`; unique across groups |
| name | First underlying-plan occurrence's saved project name, or Uncategorized |
| annotation | Separate human-readable duplicate/fallback marker; no raw source IDs |
| plannedPoints | Sum of assigned points in this group, positive for visible entries |
| sharePercent | Exact `plannedPoints / totalPlannedPoints * 100`, uncapped plan denominator |
| displayPercent | `Math.round(sharePercent)`; labels can total 99/101 |
| color | Stable fixed identity-hash palette mapping, neutral fallback |

Keep optional duplicate-name ranks derived from all grouped project identities sorted independently
of points, before filtering zero-point entries. Hidden zero-point identities retain their rank and
count in Project N of M; zero-to-positive or positive-to-zero point changes alone do not renumber peers.
Adding/removing identities or changing their chosen names may change the duplicate-name set/ranks.
Fallback annotation is No project; same-name project groups get Project N of M. A lone real project
named Uncategorized gets Project. Grouping/renaming never mutates task/category objects.

## Category breakdown (derived)

`{ totalPlannedPoints, entries: CategoryAllocation[] }`.

- Total equals sum of every task's assigned points and the existing Planned summary.
- Positive entries sum to total. A zero total has no slices/entries and displays No points planned.
- Entries sorted by descending points, then English numeric/case-insensitive name, raw name/key ties.
- Partial allocations and above-budget plans are preserved. A 120-point plan remains 120.
- Order of input tasks only chooses the specified first saved name when snapshots disagree; task-table
  sorting passes a view array elsewhere and cannot change the input or the chart.
- Exact shares drive visual proportions. Rounded labels are never fed back into point totals or scores.

## Display lifecycle

| Existing state/event | Breakdown behavior |
| --- | --- |
| Day loading/failure | App's existing loading/error branch; no old-day panel |
| Ready editable/finalized/history | Derive selected plan/category snapshots |
| Add/remove/reweight draft | Recompute from visible draft, same as Planned |
| Pending/failed save | Keep visible draft consistency; existing status/retry remains authoritative |
| Accepted save/sync/reload/correction | Recompute from accepted visible plan |
| Completion-only/table sort | Same points, ordering and colors |
| Reopen | Same snapshots until a legitimate plan/category change |
| Empty or zero-point plan | No points planned, no invented slices |
| Invalid calculation input | Local unavailable message; no guessed zero or automatic fetch |

There is no persisted category summary, independent request generation, additional source state or
global-today interpretation. This panel follows the selected day, unlike the global streak summary.
