# Quickstart Validation: Points by Category

This is the acceptance guide. Executed results are in [validation.md](validation.md). See
[calculation contract](contracts/category-breakdown.md), [panel contract](contracts/category-panel.md)
and [data model](data-model.md). Actual results belong in validation.md during implementation.

## Prerequisites and commands

Use the existing Node 24 environment and installed repository dependencies. No Things service upgrade,
source read, chart library or migration is needed. With your Node version manager, select Node 24.
The session's optional temporary runtime is /private/tmp/centcom-node-runtime/node_modules/node/bin;
it may disappear during cleanup, so prefer your version manager for a lasting setup.

```sh
npm run typecheck
npm run lint
npm test -- tests/unit/category-breakdown.test.ts
npm run test:e2e -- tests/e2e/points-by-category.spec.ts
npm test
npm run test:e2e
npm run build
```

The focused test files are implemented. Playwright owns temporary storage/backend
5237/source fixture 5236 and frontend 5173. Keep these test ports free. Do not use personal dashboard
3001, source 5225 or real Things records. Rendered captures go in ignored artifacts/points-by-category/.

## Calculation acceptance

1. In addition to the named reference, exercise a ten-task fixture in both pure and browser checks:
   Work 20+20+20+5=65, Personal 5+5+5+1=16, Health 10, Uncategorized 5. Assert ten tasks, three
   projects plus fallback, total96 and 68/17/10/5 rounded shares.
   Verify the reference 65/16/10/5 allocation totals 96 and displays 68/17/10/5 percent. Cross-check
   total with Planned summary; no change to fixed-budget completed score.
2. Verify 120 points stay 120, one category renders 100%, and equal thirds display 33/33/33 with a
   rounding explanation. Tiny positive categories may display 0% but remain present. Zero gives no slices.
3. Missing/null categories group as fallback; distinct same-name source projects remain separate.
   A real project named Uncategorized remains distinct from fallback and is labeled accordingly.
4. Change completion, input task order, table sorting and point ranking. Colors stay with identity;
   duplicate annotations stay with identity; first saved name only depends on underlying plan occurrence.
   For same-name A20/B10 → A0/B10 → A20/B10, B stays Project 2 of 2; hidden A retains its rank/count
   and returns as Project 1 of 2. Adding/removing identities or changing names may change these ranks.
   Deep-compare input before/after and freeze expected palette/hash fixtures.
5. Check invalid numeric/category input and overflow fail explicitly, not as zero or partial categories.

## User-flow acceptance

1. Seed an owned multi-project source fixture through explicit normal sync. Assert every positive
   category, matching segment/legend markers, measure label and total. No extra source requests on render.
2. Add/remove/reweight a task: chart and Planned update together within one second. Delay/fail save,
   verify draft consistency and Pending/Save failed feedback, then retry without duplicate categories.
3. Toggle completion and sort each task column: allocation/names/colors stay unchanged. Existing task
   saves may occur, but the panel adds no requests or mutations. Reset source counters before measuring.
4. Rename/move a source category through the fixture and activate Things Sync. The accepted chart
   updates exactly once. Failed sync retains the previous accepted categories. Ordinary rendering,
   date navigation and reload never contact Things or backfill metadata.
5. Browse an owned historical envelope, finalize/reopen/reload fixtures and deliberate corrections.
   Chart always follows selected saved snapshots; current source changes cannot rewrite historical names.
6. Exercise initial selected-day loading/failure and retry, empty day and defensive malformed input.
   Do not show an old day's breakdown as the newly selected date or block unrelated task controls.

## Rendered and accessibility review

At 375px, 800px and 1440px inspect twelve categories, 80-character/emoji/unbroken names, duplicate
project annotations and Uncategorized. Read every numeric value without hover; verify the chart's
accessible measure, full textual legend, no fake interaction and keyboard focus on any added help.
Confirm panel order on mobile, no overflow/clipping/overlap and unchanged summary/score/weight colors.
Capture artifacts/points-by-category/ and inspect the images, not only layout assertions.

Record exact results, timings, source/write counts, saved-fixture comparisons and any assistive-
technology combinations not manually tested. Do not claim personal history was verified from fixtures.
