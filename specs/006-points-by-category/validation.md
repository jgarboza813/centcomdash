# Points by Category validation

Validated 2026-11-21 with Node 24 and Chrome, using owned fixture databases/backend 5237/source 5236.
No personal dashboard, source records or saved history was used or changed. The quality checklist
remained read-only (16 checked, zero unchecked). No extension hooks are registered.

## Calculation and boundary evidence

- Initial domain test failed before implementation (missing module). Initial browser test failed
  before UI implementation (missing category region). Both now pass.
- Ten-task fixture: Work 20+20+20+5=65; Personal 5+5+5+1=16; Health10; no-project5. Total96 and
  displayed shares68/17/10/5 match Planned. A separate named reference uses Dating5. All ten tasks
  contribute once. Completion does not affect distribution. Assigned points, not current label
  defaults, drive totals; allocations are not capped or normalized. A 120-point plan remains120.
- Empty/zero groups yield no entries/slices. A single group yields a full 100% donut. Equal thirds
  round to33/33/33; small positive rounded-zero groups stay listed. Geometry uses exact proportions.
- Distinct same-name projects remain separate. First underlying-plan saved name wins conflicting
  snapshots. Fallback and a real project called Uncategorized have distinct keys and annotations.
- Same-name A20/B10 → A0/B10 → A20/B10 keeps B as Project2of2; hidden A returns as Project1of2.
  Ranks are computed before filtering zero-point groups. Deep comparison proves input nonmutation.
- Identity-only FNV-1a palette fixtures remain stable across reorder, rename, point ranking and
  completion changes; fallback is neutral. Color collisions keep distinct text legend entries.
- Invalid finite/negative points, invalid category identity/name and overflowing sum fail explicitly.
  Browser fixtures verify local Category breakdown unavailable rather than guessed zero/partial data.

## UI, source and lifecycle evidence

- One pure client calculation consumes the same App e.plan.tasks as Planned and the task table.
  No new hook, request, endpoint, source adapter, persistence schema or dependency was introduced.
- The ten-task real fixture sync creates ten tasks and expected categories. Ten subsequent table
  sort actions leave allocations/colors and exact saved day envelope unchanged with zero writes.
  One checkbox change performs its one existing save; the panel adds zero requests. Reload retains
  allocations/colors. Source read count is unchanged across these panel/render/sort/completion/reload actions.
- Add manual L → total106; remove it →96; reweight one XL to L →86, visible within the one-second
  assertion. A deliberately held save displays Pending while breakdown remains86. Failed save
  retains that draft and Save failed feedback; explicit retry persists it without duplicate groups.
- Explicit sync renames Work and moves one task to a new project without resetting assigned weights:
  total stays86, existing Work identity retains color. Failed sync retains the accepted distribution.
- Owned historical-envelope fixtures verify saved names, finalize/reopen display, deliberate saved
  correction/reload, and selected-day behavior during delayed responses. A loading day has no old
  chart; releasing its older response after selecting another day cannot overwrite the selected chart.
  Date/reload presentation causes zero Things reads. Existing category regressions verify real stored
  snapshot protections; the focused historical presentation fixture is not claimed as a new persistence test.
- Initial day-load failure shows existing retry with no fabricated chart. Retry restores genuine empty
  state. Bad numeric/category/overflow inputs remain local to the panel, leaving Edit Plan enabled.
- A 100-task/twelve-category fixture displays the expected total within the one-second assertion.
  Accessible image name identifies planned points/total; legend supplies complete text without hover.
  Unique IDs associate the chart description. Legend/slices add no fake buttons or focus stops.

## Responsive and rendered review

Captured reference, single-category, twelve-category, empty and unavailable states at 375/800/1440px
under ignored artifacts/points-by-category/. Browser assertions check complete names/annotations,
real Uncategorized versus fallback, color collisions, no horizontal page/panel overflow and correct
mobile Plan → Progress → Category → Guide order. Long emoji/markup-like/unbroken names render as text
and wrap without hiding any legend entries. Panel grows vertically for all twelve categories.

Inspected desktop reference, tablet twelve-category, mobile single/empty and tablet error captures,
including final reference/empty/unavailable images after the full run. Native SVG single-circle geometry is intact, segment
colors match legend markers, long names/numeric values fit, and neighboring score/weight rules remain
covered by regression. No extra help control was added; the rounding explanation is inline.

## Checks

- `npm test`: **95 passed**, 10 files (including five new calculation scenario groups).
- `npm run typecheck`: passed.
- `npm run lint`: passed.
- `npm run build`: passed (32 transformed modules).
- Focused category browser run: **6 passed** (17.6 seconds), before final pending-save/reload assertions.
- Full browser regression: **42 passed** (59.9 seconds), including all six category cases with final
  pending-save/reload assertions and every existing planning/category/sorting/sync/streak scenario.

## Requirement coverage

| Requirements | Evidence |
| --- | --- |
| FR-001–004; SC-001 | Ten-task/reference/zero/single/120/thirds and unchanged completed scoring |
| FR-005–006 | Identity/fallback grouping, first saved name, zero-point stable ranks, sort invariance |
| FR-007–008; SC-002–003 | Draft/save retry, accepted/failed sync, history correction/reload and delayed selected-day response |
| FR-009–011; SC-004 | Stable colors, complete text, accessible naming, twelve groups/long names, three widths/mobile order |
| FR-012; SC-006 | Empty, loading, failed day/retry, pending/failed save and local invalid-calculation states |
| FR-013; SC-005 | Ten read-only sort actions, exact saved-envelope comparisons, one authorized completion save and no panel source traffic |

## Limits

Fixture evidence does not verify personal categories/history. Chrome keyboard/accessibility semantics
and rendered appearance were checked; VoiceOver/NVDA and other browser/assistive-technology combinations
were not manually tested. Category colors may repeat by design; names/annotations and values identify
every group. Duplicate numbering may change when identities are added/removed or chosen names change.
No filtering, drill-down, manual category assignment, management or category completion scoring was added.
