# Points by Category Presentation Contract

## Integration and lifecycle

App replaces the category Future with `PointsByCategory tasks={e.plan.tasks}` under its existing
ready-day branch. Keep the heading Points by Category, a visible Planned points measure label,
total planned points and a rounded-percentage explanation. Other supporting panels stay in place.
No effects, timers, independent hooks, fetches, saved totals or source access are introduced.

The current draft is authoritative for this view, exactly as for Planned summary. Pending/failed
saves retain draft breakdown and existing save status/retry; do not label that draft saved. Successful
load/save/reopen/correction/sync simply updates props. A failed sync leaves accepted snapshots intact.
Historical navigation uses that day's task snapshots, never global-today history or current source names.

## Chart and text

- Native SVG donut uses one normalized circle per positive category, exact proportions and cumulative
  negative offsets, rotated to start at 12 o'clock. Butt caps and no gaps/minimum angles preserve shares.
- One category is a full ring; no path start/end-coincidence bug. Empty total displays No points planned
  without slices. Small positive entries remain listed even if their displayed share is 0%.
- Semantic legend lists every positive group's full saved name, separate disambiguation annotation,
  matching color marker, assigned point total and rounded whole-percent share, in calculation order.
  No hidden Other bucket or four-entry truncation. All names render as text.
- Category colors come from identity only and never follow completion score bands or XL/L/M/S styles.
  Palette reuse is permitted, so text must convey the complete breakdown independently of color.
- Use a named section and one accessible chart measure/total description with unique per-instance
  associations (React useId). Numeric legend stays accessible; decorative segment children are hidden
  from accessibility. Avoid redundant per-segment focus stops, live announcements and tooltip-only values.
- Legend entries/slices are informational, not buttons or links. Put the short rounding explanation
  inline; no new help control is needed. If implementation adds one, it must work with keyboard and
  touch, expose its name, and show focus. Chart reading must not require it.

## States

| State | Observable outcome |
| --- | --- |
| Valid selected plan | Donut/list/total from that displayed plan |
| Empty/zero total | No points planned; no fabricated percentages |
| Day loading | Existing App loading branch; no previous-day chart |
| Day load failure | Existing day failure/retry branch; no fabricated empty chart |
| Draft/pending/failed save | Chart agrees with visible draft and existing pending/failure feedback |
| Invalid aggregate input | Category breakdown unavailable locally, with no partial data or source retry; tasks remain usable |

The defensive invalid-input state need not add a repair button; reload/recovery remains through the
existing day workflow. It is distinct from a genuine zero and should not take down the dashboard.

## Layout

At desktop the panel remains in the right stack below Today's Progress and above Weight Guide.
At mobile the column wrappers use display:contents; replace the old Future-specific category order
selector with `.category-breakdown-panel { order:3 }` inside the mobile rules. Retain Plan1, Progress2,
Guide4, Notes5, lower-left6 and Insights7. Remove placeholder-specific category selector after replacement.

Use a chart/legend internal grid with wrapping columns based on available panel width rather than
assuming tablet viewport means a wide right panel. Donut stays bounded, names use min-width:0 and
wrap (including unbroken/emoji text), numeric values use readable aligned columns. Every entry remains
available by normal vertical scrolling; panel grows naturally. No fixed height that clips twelve names.

Capture and inspect 375/800/1440px, single/reference/empty/twelve-category plans, 80-character names,
duplicate annotations and fallback, and defensive unavailable state. Verify mobile ordering, donut
bounds, full names, readable values, no overlap/page overflow and unchanged neighboring summaries,
weight colors, score rings, task sorting and keyboard operations.


## Implementation verification

The inline hint reads “Share of planned points. Rounded percentages may not total 100%.” This
includes equal thirds totaling 99% and larger rounding differences possible with many categories.
Panel-width container styling stacks the donut above the complete legend in narrow panels. Actual
fixture tests and rendered review are recorded in [validation.md](../validation.md).
