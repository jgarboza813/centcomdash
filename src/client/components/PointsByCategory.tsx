import { useId } from "react";
import type { Task } from "../../domain/daily-plan";
import {
  categoryBreakdown,
  type CategoryBreakdown,
} from "../../domain/category-breakdown";
export function PointsByCategory({ tasks }: { tasks: readonly Task[] }) {
  const id = useId();
  let breakdown: CategoryBreakdown | undefined;
  try {
    breakdown = categoryBreakdown(tasks);
  } catch {
    /* Keep invalid category data local to this informational panel. */
  }
  let offset = 0;
  return (
    <section
      className="panel category-breakdown-panel"
      aria-labelledby={id + "-heading"}
    >
      <h2 id={id + "-heading"}>Points by Category</h2>
      {!breakdown ? (
        <p>Category breakdown unavailable</p>
      ) : breakdown.totalPlannedPoints === 0 ? (
        <p className="category-empty">No points planned</p>
      ) : (
        <>
          <p className="category-measure">Planned points</p>
          <div className="category-breakdown-body">
            <svg
              className="category-donut"
              viewBox="0 0 120 120"
              role="img"
              aria-labelledby={id + "-chart"}
            >
              <title id={id + "-chart"}>
                {breakdown.totalPlannedPoints} planned points by category
              </title>
              <g
                transform="rotate(-90 60 60)"
                fill="none"
                strokeWidth="16"
                aria-hidden="true"
              >
                <circle cx="60" cy="60" r="46" stroke="#202b36" />
                {breakdown.entries.map((e) => {
                  const start = offset;
                  offset += e.sharePercent;
                  return (
                    <circle
                      key={e.key}
                      cx="60"
                      cy="60"
                      r="46"
                      pathLength="100"
                      stroke={e.color}
                      strokeLinecap="butt"
                      strokeDasharray={`${e.sharePercent} ${100 - e.sharePercent}`}
                      strokeDashoffset={-start}
                    />
                  );
                })}
              </g>
              <text
                x="60"
                y="58"
                textAnchor="middle"
                aria-hidden="true"
                className="category-total"
                data-testid="category-total"
              >
                {breakdown.totalPlannedPoints}
              </text>
              <text
                x="60"
                y="73"
                textAnchor="middle"
                aria-hidden="true"
                className="category-total-label"
              >
                planned pts
              </text>
            </svg>
            <ul
              className="category-legend"
              aria-label="Planned category allocations"
            >
              {breakdown.entries.map((e) => (
                <li
                  key={e.key}
                  className="category-entry"
                  data-category-key={e.key}
                  data-color={e.color}
                >
                  <span
                    className="category-swatch"
                    style={{ backgroundColor: e.color }}
                    aria-hidden="true"
                  />
                  <div className="category-name">
                    {e.name}
                    {e.annotation && <small>{e.annotation}</small>}
                  </div>
                  <div className="category-values">
                    <span>{e.plannedPoints} pts</span>
                    <span>{e.displayPercent}%</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <p className="category-rounding">
            Share of planned points. Rounded percentages may not total 100%.
          </p>
        </>
      )}
    </section>
  );
}
