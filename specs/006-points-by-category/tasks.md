# Tasks: Points by Category

**Input**: [spec](spec.md), [plan](plan.md), [research](research.md), [model](data-model.md),
[calculation contract](contracts/category-breakdown.md), [panel contract](contracts/category-panel.md),
[quickstart](quickstart.md) and constitution v1.0.0.

**Tests**: The approved technical plan and constitution require meaningful calculation, history,
source-independence and rendered validation. Write the behavioral tests before their corresponding
implementation and observe the expected failures. Task markers track completed work, not approval.

**Format**: `- [ ] Tnnn [P?] [USn?] Description with repository-relative paths`.
`[P]` permits independent files after prerequisites; it does not authorize subagents.
Task markers below record verified implementation progress; generation itself executed no tasks.

## Phase 1: Setup

- [X] T001 Review existing displayed-plan/scoring/category/sorting boundaries in `src/client/App.tsx`, `src/client/hooks/useDailyPlan.ts`, `src/domain/scoring.ts`, `src/domain/daily-plan.ts` and `src/client/styles.css`; confirm `playwright.config.ts` owns temporary storage/backend 5237/source mock 5236 and create `specs/006-points-by-category/validation.md`. Record the mobile Future-specific category selector to replace; do not contact personal backend 3001, Things 5225 or real source records.

## Phase 2: Foundation

**Goal**: Establish derived types and owned category fixtures without new production reads or storage.

- [X] T002 [P] Define derived input/output types in `src/domain/category-breakdown.ts` using existing readonly Task input and the fields in `specs/006-points-by-category/data-model.md`: key, name, annotation, plannedPoints, sharePercent, displayPercent, color and totalPlannedPoints. Preserve constraints: “finite nonnegative assigned points and a finite summed total”, undefined/null category alone means fallback, “positive for visible entries”, and “Total equals sum of every task's assigned points and the existing Planned summary.” Add no stored field or Task/save/sync schema change; implement runtime behavior in T006 after failing tests.
- [X] T003 [P] Extend `tests/fixtures/things/mock-server.ts` with an optional test-owned multi-project task list in its explicit control payload; use that list consistently for Today and tracked lookups, support fixture rename/move/completion and preserve existing failure/read-count behavior. Ordinary control resets must restore the existing default task list to prevent cross-test leakage. No production source adapter or test-seeding endpoint changes.

**Checkpoint**: Shared types and resettable source fixture are ready. All user-story work follows this foundation.

## Phase 3: US1 — Understand My Planned Allocation (P1, MVP)

**Goal**: Replace the reserved panel with a real planned-point donut/legend matching the selected plan.

**Independent Test**: Owned 65/16/10/5 groups show 96 total and 68/17/10/5 rounded shares;
empty, single-category and above-budget plans agree with Planned summary, regardless of completion.

- [X] T004 [US1] Add failing pure cases in `tests/unit/category-breakdown.test.ts` for the 96-point reference, 120-point allocation, single category, equal thirds, tiny positive rounded-zero share, no tasks/zero points, absent/null categories, distinct same-name project IDs and a real project named Uncategorized. In addition to the named reference, include exactly ten tasks across three projects plus Uncategorized: Work 20+20+20+5=65, Personal 5+5+5+1=16, Health 10, Uncategorized 5 (96 total); assert ten contributions, all four groups and 68/17/10/5 rounded shares. Cross-check totals with result(tasks).plannedPoints and assert completion is ignored. Include finite/nonnegative points, nonblank category identity/name and nonfinite aggregate rejection; never coerce corrupt inputs into zero.
- [X] T005 [P] [US1] Add failing initial browser acceptance in `tests/e2e/points-by-category.spec.ts`: explicitly sync the owned multi-project fixture, verify reference legend/total/measure, single full donut, empty state and above-budget allocation. Also sync the dedicated ten-task fixture from T004 (three projects plus confirmed no-project membership); assert all ten tasks, Work65/Personal16/Health10/Uncategorized5, total96, 68/17/10/5 shares and agreement with Planned summary. Verify no source read merely from mount/render; record the existing expected explicit sync traffic separately. Keep fixture reset/seeding helpers in this test file and use only test-owned services.
- [X] T006 [US1] Implement pure `categoryBreakdown(tasks)` in `src/domain/category-breakdown.ts`: validate consumed fields/finite sum; group namespaced project IDs separately from fallback, use first underlying-plan saved name, sum all assigned points and omit zero-point groups from visible entries. Use exact planned-total shares and Math.round for labels; order points descending, English numeric/case-insensitive name then raw name/key ties. Compute duplicate-name ranks/counts across all grouped identities before hiding zero-point entries, retaining hidden positions to prevent point-only renumbering. Add separate duplicate/fallback annotations and fixed FNV-1a UTF-16 identity colors/palette from `specs/006-points-by-category/contracts/category-breakdown.md`, neutral fallback #94a3b8. Never mutate tasks or use completed score bands; pass T004.
- [X] T007 [US1] Create `src/client/components/PointsByCategory.tsx` with Points by Category heading, Planned points label, total, complete semantic legend and inline rounding explanation. Render exact-share normalized SVG circles/cumulative offsets at 12 o'clock with butt caps, no gaps/minimum angles, full ring for one group and No points planned for total zero. Include unique accessible chart description and text values without hover; catch invalid calculation locally as Category breakdown unavailable without partial data or disabled task controls.
- [X] T008 [US1] Replace only the category Future in `src/client/App.tsx` with PointsByCategory using `e.plan.tasks` inside the existing ready-day branch. Add base panel/chart/legend styling in `src/client/styles.css` and replace the Future-specific category mobile order selector with `.category-breakdown-panel` order 3, retaining neighboring panel order. Add no hook, fetch, timer, endpoint, saved totals, dependency or ProgressRing changes.
- [X] T009 [US1] Run the focused calculation/browser checks for T004–T008 and inspect an initial reference/empty/single-category capture under `artifacts/points-by-category/`; record exact totals, denominator examples, source counts and results in `specs/006-points-by-category/validation.md`. Correct defects before declaring this increment usable; confirm no chart-specific write or source access.

**Checkpoint**: The MVP panel works with assigned planned points and initial accessible/empty/error semantics.
US2 and US3 extend the same component and are required before feature completion.

## Phase 4: US2 — Follow Plan Changes and Inspect History (P2)

**Goal**: Keep the breakdown consistent with displayed drafts, accepted source updates and selected-day snapshots.

**Independent Test**: Add/remove/reweight, pending/failed save/retry, explicit sync/failed sync,
history browsing and reload all produce the same allocations as the currently displayed plan.

- [X] T010 [US2] Extend `tests/unit/category-breakdown.test.ts` with deep input nonmutation, assigned points differing from current label defaults, conflicting saved names using first underlying-plan occurrence, stable tie ordering, and identity color/duplicate annotation invariance across completion, point ranking and task reorder when names agree. Test same-name A20/B10 → A0/B10 → A20/B10: B remains Project 2 of 2 throughout while A is hidden then returns as Project 1 of 2; group identities and chosen names stay unchanged. Freeze hash/palette fixtures and include identity/fallback key collision attempts. Do not assert unchanged chosen name after deliberately reordering conflicting-name source snapshots; table sorting must not reorder that underlying input.
- [X] T011 [P] [US2] Add browser scenarios in `tests/e2e/points-by-category.spec.ts` for add/remove/reweight updating panel and Planned within one second, delayed/failed save retaining visible draft and status, retry applying accepted data, completion-only and all table sorts retaining allocation/order/colors, and reset sort. Capture existing edit/completion saves and prove the panel adds no extra operations; do not incorrectly expect those authorized saves to be read-only.
- [X] T012 [US2] Add category rename/move, accepted sync and failed sync browser scenarios in `tests/e2e/points-by-category.spec.ts` using the owned mock control. Add isolated historical day-GET envelope fixtures to verify selected snapshot names/points, finalized/reopened display, saved-day reload and deliberate correction, including an old delayed day response during navigation. Keep real persistence protections covered by existing `tests/e2e/task-categories.spec.ts`; do not weaken save validation or create production category assignment routes for fixtures.
- [X] T013 [US2] Run T010–T012 and make only demonstrated integration corrections in `src/domain/category-breakdown.ts`, `src/client/components/PointsByCategory.tsx` or `src/client/App.tsx`; continue deriving from the displayed plan rather than a separate savedTick/history read. Verify successful sync/reload follows accepted props, failed sync preserves accepted categories, pending/failed save never claims success, and historical navigation adds no source reads or backfills.
- [X] T014 [US2] Record exact edit/sync/draft/history sequences, request counts, input/saved-fixture comparisons and accepted-versus-draft behavior in `specs/006-points-by-category/validation.md`. Confirm ordinary lifecycle ownership in `src/client/hooks/useDailyPlan.ts` and existing scoring/streak/source behavior remain unchanged; no production store/schema or source adapter changes are needed.

**Checkpoint**: The chart follows selected-day drafts and saved history without introducing a second state authority.

## Phase 5: US3 — Read the Breakdown on Any Screen (P3)

**Goal**: Keep every category and value understandable at each supported width, without color or hover dependence.

**Independent Test**: Twelve categories, 80-character/emoji/unbroken names, duplicates, fallback,
small slices and empty/error states are readable at 375/800/1440px with correct mobile panel order.

- [X] T015 [US3] Add failing responsive/accessibility checks in `tests/e2e/points-by-category.spec.ts` for 375px/800px/1440px, twelve positive categories, 80-character/emoji/unbroken names, duplicate project annotations, a real Uncategorized project versus fallback, and color collisions. Assert complete numeric/name text without hover, unique accessible associations, informational legend/slices without fake controls, and explicit Plan → Progress → Category → Guide → Notes mobile ordering.
- [X] T016 [US3] Complete responsive wrapping in `src/client/styles.css` and accessible presentation in `src/client/components/PointsByCategory.tsx`: adapt internal chart/legend columns to available panel width (including narrow tablet right column), bound the donut, use min-width:0/wrapping names and readable numeric columns, and allow natural vertical growth without truncation/Other buckets. Preserve stable identity colors, inline rounding help, visible focus for any actual help control and existing score/weight styling.
- [X] T017 [US3] Add and run loading, failed selected-day load/retry, genuine empty/zero, local invalid numeric/category input and overflowing-total browser fixtures in `tests/e2e/points-by-category.spec.ts`. Ensure no prior-day chart or guessed zero is substituted and unrelated task controls remain usable in the defensive local-error case. Assert a 100-task/twelve-category displayed update meets the one-second target; record results in `specs/006-points-by-category/validation.md`.
- [X] T018 [US3] Run source/write invariance browser checks across at least ten render/date/sort/completion interactions in `tests/e2e/points-by-category.spec.ts`; distinguish existing authorized edit saves from panel-added writes, reset mock source counts, compare saved fixture plans before/after strictly read-only interactions, and verify categories/navigation do not call Things or silently backfill history. Recheck all lifecycle/race cases with the responsive presentation in place.
- [X] T019 [US3] Capture and inspect `artifacts/points-by-category/` reference, single, twelve-category, empty and unavailable views at 375px/800px/1440px; check full names/annotations, values, donut bounds, no clipping/overlap/page overflow, mobile position and neighboring summary/weight/score panels. Record rendered/keyboard evidence and untested assistive-technology combinations in `specs/006-points-by-category/validation.md`, iterating on `src/client/styles.css` only where review exposes a defect.

**Checkpoint**: All three stories meet accessible, responsive, source-independent selected-day behavior.

## Phase 6: Regression and Documentation

- [X] T020 Run typecheck/lint/unit/integration/browser/build commands from `package.json`, including existing planning/scoring/category/sorting/sync/streak regressions. Record actual results in `specs/006-points-by-category/validation.md`; investigate any changed totals, category persistence, source trigger behavior or runtime failure before completion. Tests must remain isolated from personal services/data.
- [X] T021 Update `README.md`, `specs/006-points-by-category/quickstart.md` and feature contracts with verified measure/denominator, rounding, duplicate/fallback behavior, stable colors, draft/history semantics, responsive states and accurate limitations. Record that this is planned allocation, not category completion scoring; document required client build/reload for production preview without claiming a live personal-data walkthrough occurred.
- [X] T022 Reconcile FR-001–013 and SC-001–006 evidence in `specs/006-points-by-category/validation.md`, check implementation against spec/plan/contracts and mark only verified tasks complete in `specs/006-points-by-category/tasks.md`. Report completed behavior, actual checks and remaining limitations; do not commit or publish unless requested.

## Dependencies & Execution Order

```text
T001 setup
  → T002 types + T003 owned source fixtures (independent files)
  → US1: T004/T005 failing tests → T006 calculation → T007 component → T008 integration → T009 checkpoint
  → US2: T010/T011 behavioral tests → T012 source/history cases → T013 corrections → T014 evidence
  → US3: T015 cases → T016 layout → T017 states/performance → T018 invariance → T019 rendered review
  → T020 full regressions → T021 docs → T022 reconciliation
```

US2/US3 share the same aggregate/component and extend the US1 increment; execute in priority order
without simultaneous edits to shared files. Each story has its own isolated acceptance fixtures and
checkpoint. No server endpoint, database migration, dependency install or live Things probe belongs here.

## Parallel Opportunities and Examples

- Foundation: T002 types in `src/domain/category-breakdown.ts` and T003 source controls in
  `tests/fixtures/things/mock-server.ts` can be authored independently after T001.
- US1: T004 pure calculation cases and T005 initial browser cases are separate files; both precede
  their implementation. T006/T007/T008 remain sequential dependencies, not parallel tasks.
- US2: T010 domain stability tests and T011 UI edit cases are independent files after the MVP. T012
  appends to the same browser file as T011 and must follow it; fixture controls remain shared state.
- US3: capture design can be prepared while reviewing text accessibility, but browser assertions,
  component/CSS changes and final rendered review remain sequential where they touch the same files.

`[P]` is a dependency/file annotation only; do not infer permission to spawn agents from it.

## Implementation Strategy

US1 is the smallest visible MVP: reference/empty/single/over-budget breakdown in the existing panel,
with correct planned denominator and no new source/storage boundary. Validate that increment first,
then complete US2 lifecycle/history and US3 exhaustive accessibility/responsive cases. All are part of
the requested feature; an MVP checkpoint is not permission to leave the rest unfinished.

Run the Spec Kit analyze step before implementation and resolve actionable findings across these
artifacts. During implementation, write meaningful behavioral tests before their corresponding code,
use owned fixtures, inspect rendered captures, and mark boxes only after verification. Task markers record completed work, not review approval; only verified tasks are checked.

## Requirement Coverage

| Requirement | Primary tasks |
| --- | --- |
| FR-001: panel/donut/planned measure | T005–T009 |
| FR-002: assigned sums and fallback | T002, T004, T006, T010 |
| FR-003: planned denominator and rounding | T004–T007, T009 |
| FR-004: uncapped allocation, unchanged scores/colors/streaks | T004, T006, T014, T019–T020 |
| FR-005: project identity/labels/first saved name | T004, T006, T010, T012, T015 |
| FR-006: stable aggregate order, table-sort independence | T006, T010–T011 |
| FR-007: visible drafts and accepted results | T008, T011–T014, T017 |
| FR-008: selected history and no source/backfill | T012–T014, T018 |
| FR-009: complete entries and stable categorical colors | T006–T007, T010, T015–T016, T019 |
| FR-010: text/description/keyboard accessibility | T007, T015–T016, T019 |
| FR-011: responsive placement/full names/no fake interaction | T008, T015–T016, T019 |
| FR-012: empty/loading/failure distinctions | T004–T009, T017 |
| FR-013: source/write independence and bounded scope | T001, T008, T014, T018, T020 |
| SC-001: exact allocation examples | T004–T006, T009 |
| SC-002: timely plan updates and invariance | T010–T013, T017 |
| SC-003: history/same-name/legacy accuracy | T004, T010, T012–T014 |
| SC-004: full accessible responsive detail | T015–T016, T019 |
| SC-005: ten interactions, no panel side effects | T018, T020 |
| SC-006: loading/empty/draft/failure correctness | T011–T013, T017 |
