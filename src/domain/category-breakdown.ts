import type { Task } from "./daily-plan";
export interface CategoryAllocation {
  key: string;
  name: string;
  annotation: string;
  plannedPoints: number;
  sharePercent: number;
  displayPercent: number;
  color: string;
}
export interface CategoryBreakdown {
  totalPlannedPoints: number;
  entries: CategoryAllocation[];
}
const palette = [
  "#60a5fa",
  "#a78bfa",
  "#2dd4bf",
  "#fb923c",
  "#f472b6",
  "#a3e635",
  "#fbbf24",
  "#818cf8",
];
const collator = new Intl.Collator("en", {
  numeric: true,
  sensitivity: "base",
});
const raw = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
function color(key: string) {
  if (key === "uncategorized") return "#94a3b8";
  let hash = 2166136261;
  for (let i = 0; i < key.length; i++)
    hash = Math.imul(hash ^ key.charCodeAt(i), 16777619) >>> 0;
  return palette[hash % palette.length];
}
export function categoryBreakdown(tasks: readonly Task[]): CategoryBreakdown {
  const groups = new Map<string, CategoryAllocation>();
  let totalPlannedPoints = 0;
  for (const t of tasks) {
    const c = t.category;
    if (
      !Number.isFinite(t.weightPoints) ||
      t.weightPoints < 0 ||
      (c != null &&
        (typeof c.sourceId !== "string" ||
          !c.sourceId.trim() ||
          typeof c.name !== "string" ||
          !c.name.trim()))
    )
      throw new Error("Invalid category allocation");
    const key = c ? `project:${c.sourceId}` : "uncategorized";
    let group = groups.get(key);
    if (!group) {
      group = {
        key,
        name: c?.name ?? "Uncategorized",
        annotation: "",
        plannedPoints: 0,
        sharePercent: 0,
        displayPercent: 0,
        color: color(key),
      };
      groups.set(key, group);
    }
    group.plannedPoints += t.weightPoints;
    totalPlannedPoints += t.weightPoints;
  }
  if (!Number.isFinite(totalPlannedPoints))
    throw new Error("Invalid category total");
  // Reserve ranks before hiding zero-point entries, independent of point ordering.
  const names = new Map<string, CategoryAllocation[]>();
  for (const g of groups.values())
    if (g.key !== "uncategorized") {
      const peers = names.get(g.name) ?? [];
      peers.push(g);
      names.set(g.name, peers);
    }
  for (const peers of names.values()) {
    peers.sort((a, b) => raw(a.key, b.key));
    peers.forEach((g, i) => {
      g.annotation =
        peers.length > 1
          ? `Project ${i + 1} of ${peers.length}`
          : g.name === "Uncategorized"
            ? "Project"
            : "";
    });
  }
  const fallback = groups.get("uncategorized");
  if (fallback) fallback.annotation = "No project";
  const entries = [...groups.values()].filter((g) => g.plannedPoints > 0);
  for (const g of entries) {
    g.sharePercent = (g.plannedPoints / totalPlannedPoints) * 100;
    g.displayPercent = Math.round(g.sharePercent);
  }
  entries.sort(
    (a, b) =>
      b.plannedPoints - a.plannedPoints ||
      collator.compare(a.name, b.name) ||
      raw(a.name, b.name) ||
      raw(a.key, b.key),
  );
  return { totalPlannedPoints, entries };
}
