import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const GOAL_KEY = "goldilocks-personal-goal-v1";

function saveWithMoney(money = 20): string {
  const state = createEstablishedScenarioState(147_101);
  return JSON.stringify(
    sealSaveRecord({ ...state, resources: { ...state.resources, money } }),
  );
}

async function seed(page: Page, goal: string | null) {
  await page.addInitScript(
    ({ goal, goalKey, save, saveKey }) => {
      localStorage.setItem(saveKey, save);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      if (goal === null) localStorage.removeItem(goalKey);
      else localStorage.setItem(goalKey, goal);
    },
    { goal, goalKey: GOAL_KEY, save: saveWithMoney(), saveKey: SAVE_KEY },
  );
}

async function openUpgrades(page: Page) {
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Upgrades", exact: true })
    .click();
}

test("keeps five established Upgrades routes while exposing the goal inline", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page, null);
  await openUpgrades(page);

  const pager = page.getByTestId("surface-pager");
  await expect(pager.getByRole("tab")).toHaveCount(5);
  await expect(page.getByTestId("investment-focus")).toBeVisible();
  const saveBefore = await page.evaluate(
    (key) => localStorage.getItem(key),
    SAVE_KEY,
  );
  const panel = page.getByTestId("personal-goal-panel");
  await panel
    .getByLabel("Personal savings goal")
    .selectOption("hardware:used-gpu");
  await expect(panel.getByTestId("personal-goal-card")).toContainText(
    "Used 12 GB GPU",
  );
  expect(
    await page.evaluate((key) => localStorage.getItem(key), SAVE_KEY),
  ).toBe(saveBefore);

  for (const [index, heading] of [
    [2, "Workstation expansion"],
    [3, "Rigs"],
    [4, "Module upgrades"],
  ] as const) {
    await pager.getByRole("tab").nth(index).click();
    await expect(
      page.getByRole("heading", { name: heading, exact: true }),
    ).toBeVisible();
  }
});

test("ignores malformed goal storage and stays usable at 320px with 200% text", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page, "module:future-untrusted");
  await openUpgrades(page);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
  });
  await expect(
    page.getByTestId("personal-goal-panel").getByLabel("Personal savings goal"),
  ).toHaveValue("");
  const geometry = await page
    .getByTestId("personal-goal-panel")
    .evaluate((element) => {
      const controls = [...element.querySelectorAll("button, select")].map(
        (node) => {
          const box = node.getBoundingClientRect();
          return { width: box.width, height: box.height, right: box.right };
        },
      );
      return {
        clientWidth: element.clientWidth,
        scrollWidth: element.scrollWidth,
        controls,
      };
    });
  expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.clientWidth + 1);
  expect(
    geometry.controls.every(
      (control) => control.width >= 44 && control.height >= 44,
    ),
  ).toBe(true);
  expect(geometry.controls.every((control) => control.right <= 321)).toBe(true);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  expect(errors).toEqual([]);
});

test("goal preference survives reload and clear without changing save or Jobs route", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page, "expansion:workstation-expansion-i");
  await openUpgrades(page);
  const saveBefore = await page.evaluate(
    (key) => localStorage.getItem(key),
    SAVE_KEY,
  );
  await expect(page.getByTestId("personal-goal-card")).toContainText(
    "Workstation Expansion I",
  );
  await page.reload({ waitUntil: "domcontentloaded" });
  await openUpgrades(page);
  await expect(
    page.getByTestId("personal-goal-panel").getByLabel("Personal savings goal"),
  ).toHaveValue("expansion:workstation-expansion-i");
  await page
    .getByTestId("personal-goal-panel")
    .getByRole("button", { name: "Clear" })
    .click();
  expect(
    await page.evaluate((key) => localStorage.getItem(key), SAVE_KEY),
  ).toBe(saveBefore);
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Jobs", exact: true })
    .click();
  await expect(page.getByTestId("personal-goal-inline")).toHaveCount(0);
});
