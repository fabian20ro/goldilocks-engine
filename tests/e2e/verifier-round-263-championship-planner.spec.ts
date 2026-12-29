import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";

async function seed(page: Page) {
  const state = createEstablishedScenarioState(26331);
  await page.addInitScript(
    ({ saveKey, value }) => {
      localStorage.setItem(saveKey, value);
      localStorage.removeItem("goldilocks-rival-championship-v1");
      localStorage.removeItem("goldilocks-rival-championship-planner-v1");
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    {
      saveKey: SAVE_KEY,
      value: JSON.stringify(
        sealSaveRecord(state as unknown as Record<string, unknown>),
      ),
    },
  );
}

async function openPlanner(page: Page, width: number) {
  await page.setViewportSize({ width, height: 742 });
  await page.goto("/");
  await page.getByRole("button", { name: "Career", exact: true }).click();
  await page.locator('button[aria-label="Career section 10"]').click();
  await page.locator('summary[aria-label="Show Rival duels"]').click();
  await page.getByTestId("rival-championship-toggle").click();
  await page.getByTestId("championship-planner-toggle").click();
  await expect(page.getByTestId("championship-season-preview")).toBeVisible();
}

for (const [width, largeText] of [
  [320, false],
  [393, false],
  [320, true],
  [393, true],
] as const) {
  test(`open planner controls remain above the fixed rail at ${width}px${largeText ? " large text" : ""}`, async ({
    page,
  }) => {
    await seed(page);
    await openPlanner(page, width);
    if (largeText) {
      await page.addStyleTag({
        content: ":root { font-size: 200% !important; }",
      });
      await page.evaluate(() => {
        document.documentElement.dataset.textScale = "large";
      });
    }
    const geometry = await page.evaluate(() => {
      const nav = document
        .querySelector(".bottom-nav")
        ?.getBoundingClientRect();
      const controls = Array.from(
        document.querySelectorAll(
          '[data-testid="championship-planner"] button, [data-testid="championship-planner"] select',
        ),
      )
        .map((element) => {
          const box = element.getBoundingClientRect();
          return {
            name: element.getAttribute("aria-label") ?? element.textContent,
            top: box.top,
            bottom: box.bottom,
            height: box.height,
            width: box.width,
          };
        })
        .filter((control) => control.width > 0 && control.height > 0);
      return {
        navTop: nav?.top ?? Number.NaN,
        controls,
        scrollHeight: document.documentElement.scrollHeight,
        viewportHeight: window.innerHeight,
      };
    });
    expect(geometry.controls.length).toBeGreaterThan(0);
    for (const control of geometry.controls) {
      expect(
        control.height,
        control.name ?? "planner control",
      ).toBeGreaterThanOrEqual(44);
      expect(
        control.bottom,
        control.name ?? "planner control",
      ).toBeLessThanOrEqual(geometry.navTop + 1);
    }
    expect(geometry.scrollHeight).toBeLessThanOrEqual(
      geometry.viewportHeight + 1,
    );
  });
}

test("planner changes and apply remain isolated from the campaign save", async ({
  page,
}) => {
  await seed(page);
  await openPlanner(page, 393);
  const before = await page.evaluate(
    (key) => localStorage.getItem(key),
    SAVE_KEY,
  );
  await page.getByTestId("championship-planner-compare").click();
  await page
    .getByTestId("championship-plan-b-stage-1")
    .selectOption("quick-tune");
  await page.getByTestId("championship-plan-b").click();
  await page.getByTestId("championship-plan-use").click();
  const after = await page.evaluate(
    (key) => localStorage.getItem(key),
    SAVE_KEY,
  );
  const beforeState = JSON.parse(before ?? "null");
  const afterState = JSON.parse(after ?? "null");
  expect(afterState.resources.money).toBe(beforeState.resources.money);
  for (const key of [
    "jobs",
    "autoJobs",
    "autoRouting",
    "autoUpgrades",
    "relationships",
  ]) {
    expect(afterState[key], key).toEqual(beforeState[key]);
  }
});

test("season preview names each concrete stage condition before the first start", async ({
  page,
}) => {
  await seed(page);
  await openPlanner(page, 393);
  const preview = await page
    .getByTestId("championship-season-preview")
    .innerText();
  expect(preview).toContain("20 jobs");
  expect(preview).toContain("net");
  expect(preview).toContain("$25");
  expect(preview).toContain("Clean Run");
});
