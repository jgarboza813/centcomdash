# Feature Specification: Points by Category

**Feature Branch**: `main` (logical feature ID: `006-points-by-category`)

**Created**: 2026-11-21

**Status**: Draft

**Input**: User description: "The next feature I would like to implement is the points by category feature. Get it started"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Understand My Planned Allocation (Priority: P1)

Jose sees how the selected day's planned commitment points are distributed among the categories
already shown beneath his tasks, so he can assess where he has allocated his daily capacity.

**Why this priority**: Turns the reserved Points by Category panel into useful feedback using existing task context.

**Independent Test**: Open a day with known categorized task weights and compare the panel's points,
shares and total to the visible plan and Planned summary.

**Acceptance Scenarios**:

1. **Given** Work 65, Personal 16, Health 10 and Dating 5 planned points, **When** the day is viewed,
   **Then** Points by Category shows a donut and matching legend with those points, total 96, and
   rounded shares 68%, 17%, 10% and 5%, explicitly identified as shares of planned points.
2. **Given** some tasks are completed and some are not, **When** completion changes,
   **Then** category allocation stays unchanged because all planned tasks contribute their assigned points.
3. **Given** manual, legacy or no-project tasks, **When** the panel is displayed,
   **Then** their points appear in Uncategorized and remain part of the total.
4. **Given** a 120-point plan, **When** the panel is displayed,
   **Then** the category total remains 120 and shares use 120 as their denominator; no points are capped
   or changed and the daily completion score continues to use its existing fixed 100-point budget.

---

### User Story 2 - Follow Plan Changes and Inspect History (Priority: P2)

Jose sees the breakdown for whichever day he is reviewing, including edits and deliberately corrected
history, without current Things project changes rewriting past allocations.

**Why this priority**: The chart must agree with the visible plan and retain the application's historical accuracy.

**Independent Test**: Edit weights/tasks, sync an eligible category change, navigate dates and reload a
finalized day; compare each breakdown to that day's displayed task snapshots.

**Acceptance Scenarios**:

1. **Given** an editable day, **When** a task is added, removed or reweighted,
   **Then** the panel updates with the visible plan and Planned summary, including during pending saves.
2. **Given** a failed save leaves a draft visible, **When** Jose reviews the panel,
   **Then** it reflects that draft consistently with the rest of the dashboard and does not imply the
   draft was saved; existing pending/failure/retry feedback remains available.
3. **Given** an eligible Things Sync changes a task's saved project membership,
   **When** the accepted result appears, **Then** the breakdown reflects that category change once,
   without extra tasks, extra source reads or changed assigned weights.
4. **Given** a selected historical or finalized day, **When** a Things project is renamed or moved today,
   **Then** the selected day's category names and points remain those preserved with that day.
5. **Given** two distinct projects both named Travel, **When** both have tasks in one plan,
   **Then** their allocations remain separate and their legend entries can be distinguished.
6. **Given** date navigation, a saved-day reload or a failed Things Sync,
   **When** the displayed plan changes or is retained, **Then** the panel agrees with that plan and never
   silently displays another day's breakdown or a partial failed sync result.

---

### User Story 3 - Read the Breakdown on Any Screen (Priority: P3)

Jose can understand every category's allocation on desktop, in the compact tablet layout and on a
phone, with text available regardless of color perception or ability to hover.

**Why this priority**: The panel must stay readable with real project names and more categories than the mockup.

**Independent Test**: Review 375px, 800px and 1440px layouts with long names, duplicate names and many
categories; verify text values, keyboard access to any help and the selected day's empty/error states.

**Acceptance Scenarios**:

1. **Given** at least twelve categories and an 80-character name with emoji or punctuation,
   **When** the panel is viewed at each supported width,
   **Then** every category's full name, planned points and share remains available without overlap or
   horizontal page overflow; legend content may wrap or expand vertically.
2. **Given** a category and its donut segment, **When** tasks are reordered, completed or reweighted,
   **Then** their shared category color remains stable and the legend continues to identify the category
   with text as well as color. The same category retains its color across day navigation and reload.
3. **Given** a day with no allocated points, **When** the panel is viewed,
   **Then** it says "No points planned" and does not show invented slices or divide by zero.
4. **Given** the selected day is loading or cannot be loaded,
   **When** the dashboard presents that state,
   **Then** the panel does not present an old day's values or a fabricated zero; existing day retry
   remains available independently of Things Sync.

### Edge Cases

- A single category owns 100% of planned points, regardless of whether allocation is below or above budget.
- Three equal positive allocations each round to 33%; the chart represents exact shares, while text
  explains rounded shares can sum to 99% or 101%.
- Category identity is independent of its display name; duplicate project names and a real project
  named Uncategorized must remain distinct from the fallback Uncategorized group.
- A saved project may have differing name snapshots within the same day. Group by project identity
  once and use its first occurrence's saved name in the underlying plan order; table sorting must
  not change that chosen name. Show category names as text, never interpreted markup.
- Tasks with absent or explicit no-project metadata join the single fallback Uncategorized group.
  Do not invent category assignments or backfill legacy history.
- A failed source read preserves the last accepted plan/category snapshots. An unsaved manual draft
  remains a draft even if its breakdown is visible.
- Zero-point categories contribute no slices; if the total is zero, show the empty state.
  Compute duplicate-name numbering from all grouped project identities before hiding zero-point
  entries. While group membership/names stay unchanged, a group falling to zero or returning positive
  must not renumber its same-name peers; hidden groups still count in Project N of M.
- Numerous categories may reuse palette colors, so labels and numeric values must identify all groups
  independently of color. No category may disappear into an unexplained Other group.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Replace the reserved Points by Category placeholder with a donut chart and text legend
  for the selected day's displayed plan. Clearly label the measure as planned points.
- **FR-002**: Each task MUST contribute its assigned daily weight points exactly once to its saved
  project category, independent of completion. Missing/no-project category context MUST contribute to
  one fallback Uncategorized group. Planned point totals MUST equal the plan's assigned point total.
- **FR-003**: A category share MUST equal its planned points divided by all planned points for that
  day, multiplied by 100. Legend shares MUST round to the nearest whole percent, with rounding explained;
  donut proportions MUST represent unrounded shares. For example 65/96 displays 68%, not 65%.
- **FR-004**: The feature MUST NOT cap allocations, change assigned weights or normalize plans to a
  100-point total. It MUST NOT alter completed scores, score-color rules, calendar shading or streaks.
- **FR-005**: Category grouping MUST use saved project identity, not name. Same-name groups MUST have
  distinguishable legend labels. The fallback group MUST remain distinct from any named project.
  Conflicting saved names for one identity use the first underlying-plan occurrence's name.
  Compute duplicate-name ranks before omitting zero-point groups, retaining their place/count so
  point-only changes do not renumber peers. Adding/removing identities or changing names may change ranks.
- **FR-006**: Legend entries MUST be ordered by descending planned points, then name, then a stable
  identity tie-breaker; source task table sorting MUST NOT affect the breakdown or its ordering.
- **FR-007**: The panel MUST reflect the same displayed day/draft as the plan and Planned summary.
  Accepted save/load/sync/reopen/correction results MUST be reflected without needing a manual chart
  refresh. Failed saves MUST retain draft consistency and existing failure feedback, without claiming success.
- **FR-008**: Historical/finalized views MUST use that day's saved category names, memberships and
  assigned weights. Rendering, navigation and reload MUST NOT refresh categories from Things, rewrite
  history or backfill missing context. Reopening does not itself change categories.
- **FR-009**: Every positive category MUST have a legend entry with full readable name, planned points,
  share and a matching segment marker. Group identity MUST determine stable color across task reorder,
  point/completion changes, date navigation and page reload. Category colors MUST NOT imply score bands.
- **FR-010**: The complete breakdown MUST be understandable without color or hover alone. Any added
  help/control MUST have an accessible name, visible keyboard focus and keyboard operation. The chart
  MUST have an accessible description of its measure; the legend MUST supply the numeric detail.
- **FR-011**: At 375px, 800px and 1440px, the panel MUST retain the approved right-stack/mobile position,
  fit without horizontal overflow or overlaps, and expose all categories including long and duplicate
  names. No category filtering, drill-down or editing action may be implied unless it is actually available.
- **FR-012**: No-point plans MUST show "No points planned" without fabricated slices or percentages.
  Selected-day loading/failure MUST remain distinguishable from a valid empty plan; no previous-day
  breakdown may masquerade as the selected day's result.
- **FR-013**: Opening or updating this panel MUST cause zero Things reads, plan mutations or category
  writes. Source refresh remains exclusive to existing explicit Things Sync behavior. The feature MUST
  NOT add category management, manual assignment, filtering, analytics recommendations or new navigation.

### Key Entities *(include if feature involves data)*

- **Daily task allocation**: Assigned commitment points and saved project category on a task in the selected plan.
- **Category allocation**: One saved project identity (or fallback Uncategorized), its displayed name,
  summed planned points, share of the plan and stable visual marker.
- **Daily category breakdown**: The selected displayed day's category allocations and total planned
  points; follows the same draft/saved state as the visible plan, with historical snapshots preserved.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: For controlled plans with at least ten tasks spanning three projects and Uncategorized,
  every task contributes once and category points sum exactly to the visible Planned total. Include
  0-, 96- and 120-point plans and verify 65/96 → 68% and equal thirds → 33% each.
- **SC-002**: Add/remove/reweight, accepted category sync and date/reload changes become visible in the
  breakdown within one second of the updated plan appearing. Completion-only and table-sort changes
  leave category points, ordering and colors unchanged.
- **SC-003**: All tested finalized/historical views retain their saved category distribution after
  current source renames/moves; duplicate project names stay separate and legacy tasks stay Uncategorized.
- **SC-004**: At 375px, 800px and 1440px, twelve categories, duplicate names and an 80-character name
  remain fully available with zero page overflow or overlapping values. All numeric information is
  available without hover, and any help is keyboard accessible.
- **SC-005**: Across ten chart/date/sort/completion interactions, panel behavior adds zero Things reads
  and zero writes to saved plans/categories. Explicit source sync and ordinary authorized plan edits
  retain their existing behavior.
- **SC-006**: Empty, initial loading, failed selected-day load, pending save and failed save fixtures
  show the correct distinct state and never substitute stale other-day data or claim an unsaved draft is saved.

## Assumptions

- The approved reference's category allocations total 96 planned points. This draft therefore uses
  planned allocation, rather than completed-only points or category completion rates; that choice is
  explicit for review before planning. The panel is not a second daily completion-score chart.
- Categories are the Things project snapshots introduced in feature 003. Existing source selection,
  explicit sync, completion authority and historical protections remain unchanged.
- The panel follows the displayed plan/draft, matching the existing Planned summary rather than
  independently reading all history. Streaks retain their separate global-today meaning.
- Donut plus legend follows the approved dashboard composition. Exact palette and responsive spacing
  belong to planning/design, subject to stable category identity colors and accessible text.
- This increment makes the existing supporting panel functional. The Categories destination, manual
  category creation/assignment, filters, project consolidation and category completion analytics are follow-up work.
