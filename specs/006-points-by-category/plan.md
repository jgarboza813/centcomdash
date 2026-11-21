# Implementation Plan: Points by Category

**Branch**: `main` (actual Git branch; logical feature ID `006-points-by-category`) | **Date**: 2026-11-21 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/006-points-by-category/spec.md`

## Summary

Replace the reserved panel with a client-derived planned-point donut and complete text legend.
Aggregate the selected displayed plan's saved category identities and assigned points, including
Uncategorized, with stable identity colors and explicit shares of planned points. Reuse App's
existing draft/load/save/sync lifecycle. No new endpoint, source call, database field or dependency.

## Technical Context

**Language/Version**: Existing TypeScript 6, React 19 and Node 24 toolchain.

**Primary Dependencies**: Existing React, native SVG and CSS; no chart package or new dependency.

**Storage**: Existing saved Task.category snapshots and weightPoints, unchanged. Derived output only.

**Testing**: Vitest domain cases; Playwright owned source/backend fixtures, request invariance and rendered review.

**Target Platform**: Local browser dashboard at 375px, 800px and 1440px, including narrow tablet right column.

**Project Type**: Existing web application; small client presentation and pure domain calculation.

**Performance Goals**: Within one second of an updated displayed plan; validate at least 100 tasks,
twelve categories and 80-character names. No chart-specific request latency or background work.

**Constraints**: Planned rather than completed points; shares use actual planned total, never fixed 100.
Preserve uncapped allocation, completion score/color/streak rules, task sorting, explicit source access
and historical snapshots. No category management, filters, editing, drill-down or analytics scope.

**Scale/Scope**: One selected day's tasks and categories. One donut/list in the existing supporting panel.

## Constitution Check

*Pre-research and post-design gates: PASS. No exceptions or unresolved decisions.*

| Principle | Design evidence |
| --- | --- |
| I. Specify before coding | Feature 006 spec precedes plan; tasks/analyze precede implementation. |
| II. Commitment model | Sum assigned points unchanged; 96 stays 96, 120 stays 120; shares are composition, not daily score. |
| III. Focused MVP | Exposes allocation across existing project categories without management or recommendations. |
| IV. Historical accuracy | Read existing selected-day snapshots only; no source refresh, backfill or stored totals. |
| V. Simple and verified | One pure helper and presentation component; native SVG; boundary/side-effect/lifecycle tests. |
| VI. Effortless daily use | Complete textual detail, measure label, explicit empty/error behavior and responsive visual review. |

## Project Structure

### Documentation (this feature)

```text
specs/006-points-by-category/
├── spec.md
├── checklists/requirements.md
├── plan.md
├── research.md
├── data-model.md
├── contracts/category-breakdown.md
├── contracts/category-panel.md
└── quickstart.md
```

`tasks.md` is generated in the next phase; `validation.md` records actual implementation checks later.

### Source Code (repository root)

```text
src/domain/category-breakdown.ts               # new pure aggregate/types/identity/color rules
src/client/components/PointsByCategory.tsx     # new SVG + complete accessible legend
src/client/App.tsx                             # replace only category Future with displayed-plan props
src/client/styles.css                          # panel layout and explicit mobile order
src/domain/daily-plan.ts                       # existing Task/category input, unchanged
src/client/hooks/useDailyPlan.ts               # existing displayed-plan lifecycle, unchanged
src/domain/scoring.ts                          # unchanged existing assigned point semantics
src/client/components/ProgressRing.tsx         # unchanged completion/Planned rings
src/server/                                   # unchanged production server/store/source boundaries

tests/unit/category-breakdown.test.ts          # new rules, stable palette, immutability, invalid input
tests/e2e/points-by-category.spec.ts            # new UI/lifecycle/source invariance/layout scenarios
tests/fixtures/things/mock-server.ts           # optional test-only multi-project task fixture
```

**Structure Decision**: App supplies `e.plan.tasks` to `PointsByCategory` within its existing ready
branch, beside Progress and Weight Guide. The component invokes the pure aggregate; no independent
state, timers, fetches, memoization cache or savedTick listener. A local calculation failure renders
an explicit unavailable message without throwing through the task UI. Existing day-load failures
remain handled by App, and existing save status remains the source of pending/failure feedback.

## Design and Delivery

1. Establish pure tests before implementation. Namespaced identity grouping must account for every
   assigned point and preserve input objects. Cover absent/null metadata, exact point denominator,
   96/120 totals, single/zero/tiny groups, duplicates and conflicting saved names. Validate consumed
   numeric/category inputs and aggregate finiteness; invalid input is not an empty-plan success.
2. Derive label annotations, stable ordering and identity-only colors as specified in research and
   contracts. Rank all grouped same-name identities before omitting zero-point entries, retaining
   hidden ranks/counts so point-only changes never renumber peers. Freeze palette/hash fixtures;
   no name-dependent colors, registry writes or raw ID labels.
3. Render native SVG normalized circles from unrounded shares, with a full-circle single group,
   neutral track, no minimum slice sizes/gaps, accessible description and complete semantic legend.
   Label Planned points and total, plus whole-percent rounding explanation. Avoid hover-only detail.
4. Replace the placeholder only. Keep the panel in the day-ready branch and wire directly to visible
   plan tasks. Update mobile ordering from the Future-specific selector to `.category-breakdown-panel`.
   Use an internally wrapping chart/legend grid, bounded responsive donut and min-width:0 on names;
   numeric columns stay readable while long names wrap. The panel can grow vertically for all entries.
5. Exercise real existing lifecycle with owned test fixtures. Extend the mock source's explicit control
   payload with an optional multi-project Today list, resetting to default on ordinary control resets;
   retain its normal default behavior for existing suites. Seed current categories through explicit
   normal sync. For focused historical-presentation/invalid-input cases, intercept only that test's
   day GET with an owned saved-envelope fixture; existing category integration tests continue to verify
   real persistence protections. Do not add a production test-seeding endpoint or touch personal data.
6. Capture source read counts and requests separately. Panel renders/navigation/sorting add no writes
   or source reads. Completion/ordinary edits keep their existing save request; ensure no *additional*
   panel-driven operation. Accepted sync adds only existing source traffic, and failed sync retains data.
7. Verify zero/single/reference/twelve-category layouts at three widths; capture and inspect
   `artifacts/points-by-category/`, including full names, duplicate annotations, empty/unavailable and
   mobile panel order. Run package regression checks and document evidence before marking tasks done.

## Validation Strategy

Use a dedicated ten-task fixture across three projects plus Uncategorized: Work 20+20+20+5=65,
Personal 5+5+5+1=16, Health 10, Uncategorized 5; total 96. Keep the separate named Dating reference
fixture as well. Pure and browser checks must both exercise the ten-task fixture.

Pure fixtures cover grouping by ID rather than title, fallback versus a real Uncategorized project,
first saved name independent of table sorting, exact totals/shares, Math.round labels summing 99,
zero positive groups, single 100% slice, small positive rounded-zero share, stable color/annotation
across point/completion/order changes and reload-equivalent inputs, invalid finite/negative values,
and deep input nonmutation. Cross-check aggregate total with existing result(tasks).plannedPoints.

Browser scenarios cover add/remove/reweight, save pending/failure/retry, accepted explicit category
sync/rename/move and failed sync, history and saved-day reload, completion and sorting invariance,
long/duplicate names, loading/error/empty distinctions and isolated defensive invalid-input handling.
Use temporary databases and owned backend 5237/source 5236 from playwright.config.ts. No personal
backend 3001, Things 5225 or live database walkthrough is needed. Run typecheck/lint/unit/browser/build
and inspect screenshots; actual results go into validation.md during implementation.

## Complexity Tracking

No violations. Native SVG and a pure helper meet the current requirement. New APIs, persisted
aggregates, chart dependencies, category settings and independent fetch lifecycles are unnecessary.
