import { expect, it } from "vitest";
import { categoryBreakdown } from "../../src/domain/category-breakdown";
import { result } from "../../src/domain/scoring";
import type { Task } from "../../src/domain/daily-plan";
const task = (
  points: number,
  id: string | null = "a",
  name = id ?? "Uncategorized",
): Task => ({
  id: crypto.randomUUID(),
  title: "Task",
  weightLabel: "XL",
  weightPoints: points,
  completed: false,
  category: id ? { sourceId: id, name } : null,
});
it("accounts for ten tasks, three projects plus fallback with the planned denominator", () => {
  const tasks = [
    ...[20, 20, 20, 5].map((n) => task(n, "w", "Work")),
    ...[5, 5, 5, 1].map((n) => task(n, "p", "Personal")),
    task(10, "h", "Health"),
    task(5, null),
  ];
  const before = structuredClone(tasks);
  const b = categoryBreakdown(tasks);
  expect(tasks).toHaveLength(10);
  expect(b.totalPlannedPoints).toBe(96);
  expect(b.totalPlannedPoints).toBe(result(tasks).plannedPoints);
  expect(
    b.entries.map((e) => [e.name, e.plannedPoints, e.displayPercent]),
  ).toEqual([
    ["Work", 65, 68],
    ["Personal", 16, 17],
    ["Health", 10, 10],
    ["Uncategorized", 5, 5],
  ]);
  expect(b.entries[0].sharePercent).toBe((65 / 96) * 100);
  expect(tasks).toEqual(before);
  expect(
    categoryBreakdown(tasks.map((t) => ({ ...t, completed: true }))),
  ).toEqual(b);
  const named = categoryBreakdown(
    tasks.map((t) =>
      t.category ? t : { ...t, category: { sourceId: "d", name: "Dating" } },
    ),
  );
  expect(named.entries[3].name).toBe("Dating");
});
it("preserves uncapped assigned values, exact thirds and tiny positive groups", () => {
  expect(categoryBreakdown([task(80), task(40, "b")]).totalPlannedPoints).toBe(
    120,
  );
  expect(categoryBreakdown([task(20)]).entries[0].sharePercent).toBe(100);
  expect(
    categoryBreakdown([task(1), task(1, "b"), task(1, "c")]).entries.map(
      (e) => e.displayPercent,
    ),
  ).toEqual([33, 33, 33]);
  expect(
    categoryBreakdown([task(1000), task(1, "b")]).entries[1].displayPercent,
  ).toBe(0);
  expect(categoryBreakdown([])).toEqual({ totalPlannedPoints: 0, entries: [] });
  expect(categoryBreakdown([task(0)])).toEqual({
    totalPlannedPoints: 0,
    entries: [],
  });
});
it("separates identities, reserves zero-point ranks and preserves first saved name", () => {
  const a = task(20, "a", "Travel"),
    b = task(10, "b", "Travel");
  for (const points of [20, 0, 20]) {
    const r = categoryBreakdown([{ ...a, weightPoints: points }, b]);
    expect(r.entries.find((e) => e.key === "project:b")?.annotation).toBe(
      "Project 2 of 2",
    );
    expect(r.entries.some((e) => e.key === "project:a")).toBe(points > 0);
  }
  const r = categoryBreakdown([
    task(1, null),
    { ...task(2), category: undefined },
    task(5, "uncategorized", "Uncategorized"),
  ]);
  expect(r.entries.map((e) => [e.key, e.annotation])).toEqual([
    ["project:uncategorized", "Project"],
    ["uncategorized", "No project"],
  ]);
  expect(
    categoryBreakdown([
      a,
      { ...a, category: { sourceId: "a", name: "New name" } },
    ]).entries[0].name,
  ).toBe("Travel");
});
it("keeps colors and annotation identities stable across reorder, rename and point ranking", () => {
  const tasks = [
    task(20, "a", "Travel"),
    task(10, "b", "Travel"),
    task(1, null),
  ];
  const colors = Object.fromEntries(
    categoryBreakdown(tasks).entries.map((e) => [e.key, e.color]),
  );
  for (const input of [
    tasks.toReversed(),
    tasks.map((t) => ({ ...t, weightPoints: 100 - t.weightPoints })),
    tasks.map((t) => ({
      ...t,
      category: t.category ? { ...t.category, name: "Renamed" } : null,
    })),
  ]) {
    for (const e of categoryBreakdown(input).entries)
      expect(e.color).toBe(colors[e.key]);
  }
  expect(colors).toEqual({
    "project:a": "#818cf8",
    "project:b": "#2dd4bf",
    uncategorized: "#94a3b8",
  });
  const equal = [
    task(5, "b", "Task 10"),
    task(5, "a", "Task 2"),
    task(5, "c", "Task 2"),
  ];
  expect(categoryBreakdown(equal).entries.map((e) => e.key)).toEqual([
    "project:a",
    "project:c",
    "project:b",
  ]);
});
it("rejects malformed scoring/category inputs and overflowing totals", () => {
  for (const p of [-1, NaN, Infinity])
    expect(() => categoryBreakdown([task(p)])).toThrow();
  for (const category of [
    { sourceId: "", name: "Okay" },
    { sourceId: "a", name: " " },
    false,
  ])
    expect(() =>
      categoryBreakdown([{ ...task(1), category } as Task]),
    ).toThrow();
  expect(() => categoryBreakdown([task(1e308), task(1e308)])).toThrow();
});
