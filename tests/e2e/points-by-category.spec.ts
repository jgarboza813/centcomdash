import { test, expect, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { today, shiftDate } from "../../src/domain/dates";
import { emptyPlan, weights, type Task } from "../../src/domain/daily-plan";
import { result } from "../../src/domain/scoring";
const date = today(),
  source = "http://127.0.0.1:5236";
const panel = (p: Page) =>
  p.getByRole("region", { name: "Points by Category", exact: true });
const fixture = () => [
  ...["XL", "XL", "XL", "M"].map((w, i) => wire("w" + i, w, "Work", "w")),
  ...["M", "M", "M", "S"].map((w, i) => wire("p" + i, w, "Personal", "p")),
  wire("h", "L", "Health", "h"),
  wire("none", "M", null, null),
];
function wire(
  id: string,
  w: string,
  name: string | null,
  categoryId: string | null,
) {
  return {
    uuid: id,
    type: "to-do",
    title: "Category task " + id,
    status: "incomplete",
    tags: ["❗", w],
    project_category: name ? { sourceId: categoryId ?? id, name } : null,
  };
}
async function clear(page: Page) {
  let p = (await (await page.request.get(`/api/days/${date}`)).json()).plan;
  if (p.status === "finalized")
    p = (
      await (
        await page.request.post(`/api/days/${date}/reopen`, {
          data: {
            requestId: crypto.randomUUID(),
            expectedRevision: p.revision,
          },
        })
      ).json()
    ).plan;
  await page.request.put(`/api/days/${date}`, {
    data: {
      requestId: crypto.randomUUID(),
      expectedRevision: p.revision,
      tasks: [],
    },
  });
  await page.request.post(source + "/control", { data: { tasks: fixture() } });
}
async function sync(page: Page) {
  await page.getByRole("button", { name: "Things Sync", exact: true }).click();
  await expect(page.locator(".sync-feedback")).toContainText(
    "Last successful sync",
  );
}
const allocations = (p: Page) =>
  panel(p)
    .locator(".category-entry")
    .evaluateAll((es) =>
      es.map((e) => ({
        text: e.textContent,
        color: e.getAttribute("data-color"),
      })),
    );
test("ten tasks show exact planned allocation and add no chart reads", async ({
  page,
}) => {
  await clear(page);
  await page.goto("/");
  await expect(panel(page)).toContainText("No points planned");
  expect(
    (await (await page.request.get(source + "/metrics")).json()).reads,
  ).toBe(0);
  await sync(page);
  await expect(page.locator(".task-row")).toHaveCount(10);
  await expect(panel(page).getByTestId("category-total")).toHaveText("96");
  const entries = panel(page).locator(".category-entry");
  for (const [i, name, points, percent] of [
    [0, "Work", 65, 68],
    [1, "Personal", 16, 17],
    [2, "Health", 10, 10],
    [3, "Uncategorized", 5, 5],
  ] as const) {
    await expect(entries.nth(i)).toContainText(name);
    await expect(entries.nth(i).locator(".category-values")).toHaveText(
      `${points} pts${percent}%`,
    );
  }
  const before = await allocations(page),
    saved = await (await page.request.get(`/api/days/${date}`)).json();
  const reads = (await (await page.request.get(source + "/metrics")).json())
    .reads;
  const requests: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("/api/") && r.method() !== "GET")
      requests.push(r.url());
  });
  for (let i = 0; i < 10; i++)
    await page
      .getByRole("button", {
        name: "Sort by " + ["Task", "Weight", "Status"][i % 3],
        exact: true,
      })
      .click();
  expect(await allocations(page)).toEqual(before);
  expect(requests).toEqual([]);
  expect(await (await page.request.get(`/api/days/${date}`)).json()).toEqual(
    saved,
  );
  await page
    .getByRole("checkbox", { name: "Complete Category task w0", exact: true })
    .check();
  await expect(page.locator(".save-state")).toHaveText("Saved");
  expect(await allocations(page)).toEqual(before);
  expect(requests).toHaveLength(1);
  await page.reload();
  await expect(panel(page).getByTestId("category-total")).toHaveText("96");
  expect(await allocations(page)).toEqual(before);
  expect(
    (await (await page.request.get(source + "/metrics")).json()).reads,
  ).toBe(reads);
});

function planTasks(count = 12): Task[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `fixture-${i}`,
    title: `Fixture ${i}`,
    weightLabel: "S",
    weightPoints: 1,
    completed: false,
    category:
      i % 12 === 11
        ? null
        : {
            sourceId: `project-${i % 12}`,
            name:
              i % 12 < 2
                ? "Travel"
                : i % 12 === 2
                  ? "Long🌍<script>" + "UnbrokenProject".repeat(6)
                  : i % 12 === 3
                    ? "Uncategorized"
                    : `Category ${i % 12}`,
          },
  }));
}
function env(
  day: string,
  tasks: Task[],
  status: "editable" | "finalized" = "editable",
) {
  return {
    plan: { ...emptyPlan(day), tasks, status, revision: 1 },
    result: result(tasks),
  };
}
test("drafts, explicit category sync and failed operations remain consistent", async ({
  page,
}) => {
  await clear(page);
  await page.goto("/");
  await sync(page);
  await page.getByRole("button", { name: "Add task", exact: false }).click();
  await page.getByLabel("Task title").fill("Manual allocation");
  await page.getByLabel("Weight", { exact: true }).selectOption("L");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(panel(page).getByTestId("category-total")).toHaveText("106", {
    timeout: 1000,
  });
  await expect(page.locator(".save-state")).toHaveText("Saved");
  await page.getByRole("button", { name: "Edit Plan", exact: true }).click();
  await page
    .getByRole("button", { name: "Remove Manual allocation", exact: true })
    .click();
  await expect(panel(page).getByTestId("category-total")).toHaveText("96");
  await expect(page.locator(".save-state")).toHaveText("Saved");
  let releaseSave: () => void = () => {};
  let saving = false;
  await page.route("**/api/days/*", async (r) => {
    if (r.request().method() !== "PUT") return r.continue();
    saving = true;
    await new Promise<void>((resolve) => {
      releaseSave = resolve;
    });
    await r.fulfill({
      status: 500,
      json: { error: { message: "Fixture save failure" } },
    });
  });
  await page
    .getByLabel("Weight for Category task w0", { exact: true })
    .selectOption("L");
  await expect(panel(page).getByTestId("category-total")).toHaveText("86", {
    timeout: 1000,
  });
  await expect(page.locator(".save-state")).toHaveText("Pending…");
  await expect.poll(() => saving).toBe(true);
  releaseSave();
  await expect(page.getByText("Fixture save failure")).toBeVisible();
  await page.unroute("**/api/days/*");
  await page.getByRole("button", { name: "Retry save", exact: true }).click();
  await expect(page.locator(".save-state")).toHaveText("Saved");
  await page.getByRole("button", { name: "Done", exact: true }).click();
  const oldColor = await panel(page)
    .locator('[data-category-key="project:w"]')
    .getAttribute("data-color");
  const moved = fixture().map((t, i) =>
    i === 0
      ? { ...t, project_category: { sourceId: "moved", name: "Moved project" } }
      : t.project_category?.sourceId === "w"
        ? { ...t, project_category: { sourceId: "w", name: "Renamed Work" } }
        : t,
  );
  await page.request.post(source + "/control", { data: { tasks: moved } });
  await sync(page);
  await expect(panel(page)).toContainText("Renamed Work");
  await expect(panel(page)).toContainText("Moved project");
  await expect(panel(page).getByTestId("category-total")).toHaveText("86");
  expect(
    await panel(page)
      .locator('[data-category-key="project:w"]')
      .getAttribute("data-color"),
  ).toBe(oldColor);
  const before = await allocations(page);
  await page.request.post(source + "/control", {
    data: { tasks: moved, failure: true },
  });
  await page.getByRole("button", { name: "Things Sync", exact: true }).click();
  await expect(page.locator(".sync-feedback")).toContainText("try again");
  expect(await allocations(page)).toEqual(before);
});
test("history snapshots, corrections, reload and delayed day responses follow the selected day", async ({
  page,
}) => {
  const historic = shiftDate(date, -1),
    older = shiftDate(date, -2);
  let tasks = [
    {
      ...planTasks(1)[0],
      category: { sourceId: "w", name: "Saved historical name" },
    },
  ];
  let status: "editable" | "finalized" = "finalized";
  await page.route(`**/api/days/${historic}`, (r) =>
    r.fulfill({ json: env(historic, tasks, status) }),
  );
  await page.route(`**/api/days/${historic}/*`, (r) => {
    status = r.request().url().endsWith("/reopen") ? "editable" : "finalized";
    return r.fulfill({ json: env(historic, tasks, status) });
  });
  await page.goto("/");
  await page.getByLabel("View day").fill(historic);
  await expect(panel(page)).toContainText("Saved historical name");
  const before = await allocations(page);
  await page.getByRole("button", { name: "Reopen Day", exact: true }).click();
  expect(await allocations(page)).toEqual(before);
  await page.getByRole("button", { name: "Finalize Day", exact: true }).click();
  expect(await allocations(page)).toEqual(before);
  await page.request.post(source + "/control", { data: {} });
  tasks = [
    {
      ...tasks[0],
      weightPoints: 5,
      category: { sourceId: "w", name: "Deliberate saved correction" },
    },
  ];
  await page.reload();
  await page.getByLabel("View day").fill(historic);
  await expect(panel(page)).toContainText("Deliberate saved correction");
  await expect(panel(page).getByTestId("category-total")).toHaveText("5");
  let release: () => void = () => {};
  await page.route(`**/api/days/${older}`, async (r) => {
    await new Promise<void>((resolve) => {
      release = resolve;
    });
    await r.fulfill({ json: env(older, planTasks(12)) });
  });
  await page.getByLabel("View day").fill(older);
  await expect(page.getByText("Loading your day…")).toBeVisible();
  await expect(panel(page)).toHaveCount(0);
  await page.getByLabel("View day").fill(historic);
  release();
  await expect(panel(page)).toContainText("Deliberate saved correction");
  expect(
    (await (await page.request.get(source + "/metrics")).json()).reads,
  ).toBe(0);
});
for (const width of [375, 800, 1440])
  test(`complete accessible chart layouts and states at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    let tasks = planTasks(100);
    let failure = false;
    await page.route(/\/api\/days\/\d{4}-\d{2}-\d{2}$/, (r) =>
      r.fulfill(
        failure
          ? { status: 500, json: { error: { message: "Fixture day failure" } } }
          : { json: env(date, tasks) },
      ),
    );
    await page.goto("/");
    await expect(panel(page).getByTestId("category-total")).toHaveText("100", {
      timeout: 1000,
    });
    await expect(panel(page).locator(".category-entry")).toHaveCount(12);
    await expect(panel(page)).toContainText("Project 1 of 2");
    await expect(panel(page)).toContainText("Project 2 of 2");
    await expect(panel(page)).toContainText("No project");
    await expect(
      panel(page).locator('[data-category-key="project:project-3"]'),
    ).toContainText("UncategorizedProject");
    const titleIds = await panel(page)
      .locator("[id]")
      .evaluateAll((es) => es.map((e) => e.id));
    expect(new Set(titleIds).size).toBe(titleIds.length);
    await expect(panel(page).getByRole("img")).toHaveAccessibleName(
      "100 planned points by category",
    );
    expect(await panel(page).locator("button,a").count()).toBe(0);
    mkdirSync("artifacts/points-by-category", { recursive: true });
    async function capture(name: string) {
      await panel(page).scrollIntoViewIfNeeded();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      expect(
        await panel(page).evaluate((e) => e.scrollWidth <= e.clientWidth),
      ).toBe(true);
      await panel(page).screenshot({
        path: `artifacts/points-by-category/${width}-${name}.png`,
      });
    }
    await capture("many");
    if (width === 375) {
      const positions = await page
        .locator(
          ".plan-panel,.progress-panel,.category-breakdown-panel,.weight-guide",
        )
        .evaluateAll((es) =>
          es.map((e) => ({
            type: e.className,
            y: e.getBoundingClientRect().top + scrollY,
          })),
        );
      const sorted = [...positions].sort((a, b) => a.y - b.y);
      expect(
        sorted.map((e) =>
          e.type
            .split(" ")
            .find((s: string) =>
              [
                "plan-panel",
                "progress-panel",
                "category-breakdown-panel",
                "weight-guide",
              ].includes(s),
            ),
        ),
      ).toEqual([
        "plan-panel",
        "progress-panel",
        "category-breakdown-panel",
        "weight-guide",
      ]);
    }
    tasks = fixture().map((t, i) => ({
      id: `raw-${i}`,
      title: t.title,
      weightLabel: t.tags[1] as keyof typeof weights,
      weightPoints: weights[t.tags[1] as keyof typeof weights],
      completed: false,
      category: t.project_category ?? { sourceId: "d", name: "Dating" },
    }));
    await page.reload();
    await expect(panel(page).getByTestId("category-total")).toHaveText("96");
    await capture("reference");
    tasks = [{ ...planTasks(1)[0], weightPoints: 120 }];
    await page.reload();
    await expect(panel(page).getByTestId("category-total")).toHaveText("120");
    await expect(panel(page).locator(".category-values")).toHaveText(
      "120 pts100%",
    );
    await capture("single");
    tasks = [];
    await page.reload();
    await expect(panel(page)).toContainText("No points planned");
    await expect(panel(page).locator("svg")).toHaveCount(0);
    await capture("empty");
    for (const invalid of [
      { ...planTasks(1)[0], weightPoints: -1 },
      { ...planTasks(1)[0], category: { sourceId: "", name: "Bad" } },
    ]) {
      tasks = [invalid];
      await page.reload();
      await expect(panel(page)).toContainText("Category breakdown unavailable");
      await expect(
        page.getByRole("button", { name: "Edit Plan", exact: true }),
      ).toBeEnabled();
    }
    tasks = [
      { ...planTasks(1)[0], weightPoints: 1e308 },
      { ...planTasks(1)[0], id: "another", weightPoints: 1e308 },
    ];
    await page.reload();
    await expect(panel(page)).toContainText("Category breakdown unavailable");
    await capture("unavailable");
    failure = true;
    await page.reload();
    await expect(page.getByText("Could not load this day.")).toBeVisible();
    await expect(panel(page)).toHaveCount(0);
    failure = false;
    tasks = [];
    await page.getByRole("button", { name: "Retry load", exact: true }).click();
    await expect(panel(page)).toContainText("No points planned");
  });
