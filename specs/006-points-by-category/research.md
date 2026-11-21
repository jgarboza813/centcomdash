# Research: Points by Category

## 1. Derive from the displayed plan, not another saved-state read

**Decision**: Add a pure `categoryBreakdown(tasks)` calculation and pass `e.plan.tasks` from App to
one presentation component under the existing day-ready branch. Do not add a hook, endpoint, query,
cache, saved totals or migration.

**Rationale/evidence**: `src/client/App.tsx` already calculates the Planned summary from those tasks;
`useDailyPlan.ts` retains visible drafts after failed saves and applies accepted load/sync/correction
results. `src/domain/scoring.ts` sums assigned `weightPoints`, without capping or normalization.
A separate saved-history read would disagree with drafts and introduce unnecessary races. Category
snapshots already live in `Task.category` in `src/domain/daily-plan.ts`. PlanTable sorting derives
its own view array and does not reorder App's original tasks.

**Alternatives considered**: Server aggregation (unnecessary round trip and draft divergence),
completed-only grouping (contradicts approved planned-allocation measure), a new hook/event bus
(unnecessary duplicate state), fetching category names from Things (violates explicit source access).

## 2. Group by identity; label and order deterministically

**Decision**: Use namespaced project identity keys and a separate fallback key. Sum assigned points
across all tasks, completed or not. Choose the first underlying-plan occurrence's saved name for each
identity. Compute duplicate-name ranks/counts over all grouped identities before omitting zero-point
groups from visible entries. A hidden group's rank/count remains reserved while its task identity
and chosen name remain present; changing points alone never renumbers peers. Include all points in the total.
Order by descending points, English numeric case-insensitive name comparison, then raw name/key as
stable tie-breakers. Sort copied aggregate entries, never input tasks.

**Rationale/evidence**: Feature 003 deliberately separates project identity and name and allows absent
legacy metadata. Same-name projects must remain distinct. First occurrence is the spec's chosen name
policy and must not be affected by task-table sorting. Raw identity keys keep fallback distinct even
from a real Things project named Uncategorized.

**Disambiguation**: Preserve the full saved name. Add separate secondary text `Project 1 of 2`, ranked
by identity among matching displayed names, for same-name project groups; label a real project named
Uncategorized as `Project` and fallback as `No project`. For multiple such projects combine Project
N of M with fallback's No project. Do not expose raw source IDs or alter task labels. The annotation
is a separate field, so a real project whose name contains those words does not overwrite an entry.

**Alternatives considered**: Group by title (merges unrelated projects); return raw IDs as labels
(unhelpful implementation detail); first/last after point sorting (label changes when unrelated points
change); automatically consolidate mismatching saved names (rewrites context).

## 3. Stable category colors without a stored palette registry

**Decision**: Map each project key through a fixed FNV-1a 32-bit hash over JavaScript UTF-16 code units
and index a fixed eight-color palette: #60a5fa, #a78bfa, #2dd4bf, #fb923c, #f472b6, #a3e635,
#fbbf24, #818cf8. Use neutral #94a3b8 for fallback. Freeze hash/palette order in a unit fixture.

**Rationale**: Category identity alone determines color across rename, reorder, weight/completion
changes, dates and reloads, without writes. Colors are categorical, not score bands. Collisions are
allowed: legend names/annotations and values carry meaning independently of color. A neutral track
and visible textual list support many categories and color perception differences.

**Alternatives considered**: Sorted array index (color changes as rank changes), random colors
(unstable), persistent category management (out of scope), importing current source colors (unavailable
in saved snapshots and changes historical context).

## 4. Small SVG donut, complete text legend

**Decision**: Follow the existing SVG approach in `ProgressRing.tsx` with a separate donut component,
not by changing the completion ring. Use normalized circle path lengths/dash offsets from exact shares,
butt line caps and no segment gaps. Start at 12 o'clock. A single 100% group renders a full circle.
Legend text uses Math.round(sharePercent) and explicitly explains rounding can total 99% or 101%.
A small positive allocation that rounds to 0% still appears. Zero total shows No points planned.

**Rationale**: Native SVG already exists in the app; no chart package is needed for this static diagram.
Exact proportions must not be distorted by rounding, minimum slice angles or decorative gaps. A
semantic list with name, annotation, points and rounded share supplies every value without hover.
Use one image description and unique `useId` title/description associations; keep decorative segment
nodes out of the accessibility tree and do not create nonfunctional slice/legend buttons.

**Alternatives considered**: A chart dependency (unneeded bundle and interaction surface), conic-gradient
with only a picture (harder accessible association), using completion ProgressRing (wrong cap/color
semantics), tooltips as sole detail source (not usable for keyboard/touch).

## 5. Preserve mobile placement and day failure behavior

**Decision**: Replace only App's Points by Category Future with `PointsByCategory`. Give the panel an
explicit `.category-breakdown-panel` class and replace the mobile category order selector currently
bound to `.right-column > .future:nth-child(2)` with that class, order 3. Retain progress 2, guide 4,
notes 5 and existing layout. Use an internal responsive chart/list grid that stacks when its own
available width is narrow, including the narrow right column at tablet width.

**Rationale/evidence**: `src/client/styles.css` hides column wrappers using display:contents on mobile;
losing the Future class would otherwise send the real panel to an unintended position. App gates day
loading/failure outside the content branch, so this component needs no separate loading/error fetch.
The panel follows current drafts while global pending/failure/retry feedback stays authoritative.

**Alternatives considered**: Retain `.future` class (inherits placeholder layout and misleading
semantics), fixed panel height (clips many/long categories), hide extra entries or fold into Other
(violates complete detail), invent standalone failure state (duplicates existing day lifecycle).

## 6. Validate through existing owned-fixture infrastructure

**Decision**: Vitest for pure grouping/rounding/color/immutability; Playwright for visible edits,
explicit category sync, failure/draft/history/date lifecycle, network invariance and rendered layouts.
Use temporary DB/backend 5237/source mock 5236 from playwright.config.ts, never personal services.
Create a test-only saved category fixture with distinct source identities and long/duplicate names;
manual save input cannot assign categories. Prefer the established mock sync path for actual sync
scenarios. If a seeded historical record is needed, use test-owned SQLite storage, not a production
write route or weakened validation. No new production endpoint for tests.

**Rationale**: Existing tests already cover history preservation and source-trigger rules; feature
checks must prove the chart follows these flows and adds no requests. Completion/ordinary edits
may perform their existing authorized saves; assert the panel adds no extra writes, rather than
incorrectly expecting all completion interactions to be read-only.

**Research review**: A read-only research agent independently inspected App/useDailyPlan/scoring,
PlanTable and responsive CSS and identified the same direct-plan integration and mobile ordering risk.
No new library, external compatibility probe or live source read is required.

## Resolution

All technical decisions have a repository-supported approach. No unresolved clarification or
constitution exception remains. Planned allocation is the adopted measure from the reviewed spec;
the existing fixed-budget completion score is unchanged. Planning adds documentation only.
