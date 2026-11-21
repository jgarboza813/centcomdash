# Central Command

A local daily commitment dashboard: plan weighted tasks, track your fixed-budget score,
and finalize days for a color-coded historical calendar.

## Run locally

Use Node **24** (`.nvmrc`). With nvm: `nvm install && nvm use`. Then:

```sh
npm ci
npm run dev
```

Open **http://127.0.0.1:5173**. Vite proxies the API to port 3001. Both listeners are local only.
This session provisioned a temporary runtime without replacing system Node; if you need it:

```sh
export PATH="/private/tmp/centcom-node-runtime/node_modules/node/bin:$PATH"
npm run dev
```

The temporary runtime may disappear during system cleanup; use your version manager for a
permanent project runtime. For the built client, `npm run build && npm start`, then open
http://127.0.0.1:3001. Close the dev servers first to free port 3001.

After updating server code, stop and restart `npm start` as well as rebuilding the client.
A browser refresh or client build does not reload a running production backend; new API
routes can otherwise return 404 while the updated dashboard is already visible.

## Rules

XL/L/M/S contribute 20/10/5/1 points. The score is completed points out of a fixed 100, with
no normalization or cap. The shared colors are >=95 bright green, >=85 green, >=65 yellow,
>=45 orange, >0 red; zero/null is neutral. The calendar only shows positive finalized scores
for today or past dates. Reopening hides calendar scores until refinalized. Live daily scores
remain available before finalization.

Use Edit Plan to rename, reweight or remove tasks. Complete tasks directly in table view.
The upper-right day menu contains Finalize Day/Reopen Day. Changes autosave; wait for Saved
before closing. Failed saves preserve session input with Retry; conflicts require a deliberate
reload/discard. Unacknowledged browser input is not guaranteed after browser termination.

## Data and backup

Data is stored in `data/central-command.sqlite`, outside browser storage and ignored by Git.
Set `CENTCOM_DB_PATH` to use a different file. Stop the application before copying the SQLite
file for backup. To restore, stop the server, keep a copy of the existing file, then replace
it with your backup and restart. No backup is uploaded or sent anywhere. Schema startup refuses
unknown versions or failed migrations instead of deleting history.

This is a single-user local application. Authentication, public hosting, timeline, notes and insights are not implemented; their labeled areas retain
the approved composition. Do not expose the server to a public network.

## Validation

```sh
npm run typecheck
npm run lint
npm test
npm run test:e2e
npm run build
```

Browser tests use installed Google Chrome and separate temporary test databases. They do not
open the user database. Test-owned ports 5173/5237/5236 must be free; tests never use the personal backend on 3001 or Things on 5225.
Screenshots are in ignored `artifacts/dashboard/`; failure traces are in `test-results/`.
Specifications, acceptance scenarios, plan, tasks and recorded validation are under
`specs/001-daily-planning-scoring/`.

## Sync with Things

See [local service setup](tools/things-api/README.md). Start the pinned read-only Python service,
then explicitly activate **Sync with Things** on today's editable dashboard. No source reads
occur on startup, reload, focus, timers, ordinary edits or date navigation.

Imports select Today to-dos with the ❗/❗️ tag and exactly one weight tag. Existing decorated
tags are supported: 🔴 XL, 🟠 L, 🟢 M, 🔵 S, with plain XL/L/M/S aliases. Missing/conflicting
weights are skipped and reported. Title text alone does not select a task. Assigned daily
weights are preserved on later syncs. Things controls linked completion on sync, overriding
local checkbox changes; missing/canceled/trashed source tasks remain unresolved rather than
being removed or inferred complete. Source renames refresh linked titles on editable days.

Finalized days remain protected. A failed/uncertain operation never retries automatically;
activate the same button explicitly to retry or recover its saved receipt. Recovery can work
after midnight/finalization without reading Things or modifying plans. See the sync result
for added/updated/unresolved counts and last successful time. Credentials and local backup
files stay in ignored data/, never the browser or repository.

### Task project categories

Things project names appear in blue beneath each task title; the old Things label is removed.
Sync resolves containing projects for tasks under headings and saves category snapshots with
each day. Tasks with no project, manual tasks and pre-feature saved tasks display Uncategorized.
Refresh categories with Sync with Things; ordinary edits retain them, and past/finalized plans
keep their saved project names. Scoring, weights and source completion authority are unchanged.
Restart the repository Things launcher when upgrading: category-capable responses advertise
X-Centcom-Categories: 1. Category filtering and management remain follow-up work; Points by Category is described below.

### Sort Today's Plan

Select Task for A–Z, Weight for XL→S or Status for incomplete-first; select the same header
again to reverse its direction. Reset sort restores the original task order. Tied values
retain their original order in either direction. Sorting is available on finalized/history
views and changes only the display; it does not save or contact Things.

Sort selection follows date navigation in the open page and resets on reload. Edit Plan
pauses sorting and holds rows in place until Done. Date navigation/finalization ends that
local edit session while preserving cached per-day drafts. Keyboard Enter/Space operates
the header buttons; indicators and accessible sort state identify the active column.


### Daily streaks

Finalize a day with a saved completion score of at least 85% to qualify. Current streak counts
consecutive New York calendar days, including weekends. An unfinished today preserves the run
through yesterday; a finalized today below 85% resets current immediately. Missing, editable or
nonqualifying past days break runs. Future days do not count. Best is the longest run across saved
history and can decrease after deliberate historical corrections. Reopening removes qualification;
refinalizing uses the corrected saved score. Receipt replay never adds an extra day.

The summary and sidebar share the same global-today counts, even when viewing a historical day.
The compact sidebar retains the current count; keyboard-operable details explain the rule and best.
Drafts never extend streaks. Successful saves, loads, finalization, reopening and explicit sync
acknowledgments refresh the read-only summary. Streak refresh never reads Things or changes plans.

Foreground date checks run every 30 seconds and fetch only when the New York day changes. Returning
to a visible/focused page refreshes immediately; suspended background timers have no precise timing
guarantee. Reads have a 15-second deadline. Loading/unavailable are distinct from zero; refresh keeps
previous values with Updating feedback, then marks them Stale on failure. Details include the as-of
date and failure; Retry restores fresh data without blocking task controls. See
[streak validation](specs/005-daily-streaks/validation.md) for fixture evidence and limitations.


### Points by Category

The donut and full legend show **planned points** for the selected displayed day, using the saved
project labels beneath tasks. Every assigned point counts, completed or not. Category shares use
actual planned points: Work 65 out of 96 displays 68%; a 120-point plan remains 120. These shares
are separate from the day's completion score, which keeps its fixed 100-point budget.

Manual, legacy and no-project tasks appear under Uncategorized / No project. Projects with the
same name remain separate, with Project N of M annotations; a real project named Uncategorized
is marked Project. Numbering includes zero-point project groups before hiding them, so changing
points alone does not renumber the remaining entries. Identity determines stable colors across
sorting, completion, point changes and reloads. Colors may repeat; full text and values identify groups.

The panel follows visible drafts and existing Pending/Save failed feedback, and updates after
accepted saves, explicit Things Sync, historical navigation and reload. History uses saved category
snapshots. The panel adds no source reads, writes, filters or category management. Empty plans say
No points planned; invalid category calculation shows unavailable without disabling task controls.
Percentages are rounded and may not sum to 100%; segment sizes use unrounded proportions.

For a production preview, run `npm run build` and refresh the dashboard. This client-only feature
requires no migration or source-service restart. See [category validation](specs/006-points-by-category/validation.md)
for executed fixture evidence and limitations.
