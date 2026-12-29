import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const PLANNER_KEY = "goldilocks-rival-championship-planner-v1";

async function seed(page: Page, planner: unknown = null) {
  const state = createEstablishedScenarioState(26401);
  await page.addInitScript(
    ({ saveKey, value, plannerKey, plannerValue }) => {
      localStorage.setItem(saveKey, value);
      localStorage.removeItem("goldilocks-rival-championship-v1");
      if (plannerValue === null) localStorage.removeItem(plannerKey);
      else localStorage.setItem(plannerKey, JSON.stringify(plannerValue));
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    {
      saveKey: SAVE_KEY,
      value: JSON.stringify(
        sealSaveRecord(state as unknown as Record<string, unknown>),
      ),
      plannerKey: PLANNER_KEY,
      plannerValue: planner,
    },
  );
}

async function openPlanner(page: Page, width: number, largeText: boolean) {
  await page.setViewportSize({ width, height: 742 });
  await page.goto("/");
  await page.getByRole("button", { name: "Career", exact: true }).click();
  await page.locator('button[aria-label="Career section 10"]').click();
  await page.locator('summary[aria-label="Show Rival duels"]').click();
  await page.getByTestId("rival-championship-toggle").click();
  await page.getByTestId("championship-planner-toggle").click();
  if (largeText) {
    await page.addStyleTag({
      content: ":root { font-size: 200% !important; }",
    });
    await page.evaluate(() => {
      document.documentElement.dataset.textScale = "large";
    });
  }
}

for (const [width, largeText] of [
  [320, false],
  [393, false],
  [320, true],
  [393, true],
] as const) {
  test(`every planner tab is reachable at ${width}px${largeText ? " large text" : ""}`, async ({
    page,
  }) => {
    await seed(page);
    await openPlanner(page, width, largeText);
    for (const tab of ["preview", "compare", "odds", "debrief"] as const) {
      await page.getByTestId(`championship-planner-${tab}`).click();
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
        return { navTop: nav?.top ?? Number.NaN, controls };
      });
      expect(geometry.controls.length, tab).toBeGreaterThan(0);
      for (const control of geometry.controls) {
        expect(
          control.height,
          `${tab}: ${control.name}`,
        ).toBeGreaterThanOrEqual(44);
        expect(control.bottom, `${tab}: ${control.name}`).toBeLessThanOrEqual(
          geometry.navTop + 1,
        );
      }
    }
  });
}

test("malformed planner memory fails closed without changing the campaign save", async ({
  page,
}) => {
  await seed(page, {
    version: 1,
    activePlan: "A",
    planA: ["missing"],
    planB: ["missing"],
  });
  await openPlanner(page, 393, false);
  await expect(page.getByTestId("championship-plan-a-stage-0")).toHaveValue(
    "current",
  );
  const save = await page.evaluate(
    (key) => localStorage.getItem(key),
    SAVE_KEY,
  );
  expect(save).toContain('"integrity"');
});
