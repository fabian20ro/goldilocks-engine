import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const PERSONAL_GOAL_KEY = "goldilocks-personal-goal-v1";

function establishedSave() {
  const state = createEstablishedScenarioState(146_146);
  return JSON.stringify(
    sealSaveRecord({
      ...state,
      resources: { ...state.resources, money: 20 },
    }),
  );
}

async function seed(page: Page, goal?: string) {
  await page.addInitScript(
    ({ goal, goalKey, save, saveKey }) => {
      localStorage.setItem(saveKey, save);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      if (goal === undefined) localStorage.removeItem(goalKey);
      else localStorage.setItem(goalKey, goal);
    },
    {
      goal,
      goalKey: PERSONAL_GOAL_KEY,
      save: establishedSave(),
      saveKey: SAVE_KEY,
    },
  );
}

test("personal goals preserve the established Upgrades route", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page);
  await page.goto("/");
  await page.getByRole("button", { name: "Upgrades", exact: true }).click();

  const pager = page.getByTestId("surface-pager");
  await expect(pager.getByRole("tab")).toHaveCount(5);
  await expect(page.getByTestId("investment-focus")).toBeVisible();

  await pager.getByRole("tab").nth(2).click();
  await expect(
    page.getByRole("heading", {
      name: "Workstation expansion",
      exact: true,
    }),
  ).toBeVisible();
  await pager.getByRole("tab").nth(3).click();
  await expect(page.getByRole("heading", { name: "Rigs" })).toBeVisible();
  await pager.getByRole("tab").nth(4).click();
  await expect(
    page.getByRole("heading", { name: "Module upgrades" }),
  ).toBeVisible();
});

test("malformed personal-goal preference is ignored without touching the save", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page, "module:not-a-catalogue-id");
  await page.goto("/");

  const saveBefore = await page.evaluate(
    (key) => localStorage.getItem(key),
    SAVE_KEY,
  );
  await page.getByRole("button", { name: "Upgrades", exact: true }).click();
  const pager = page.getByTestId("surface-pager");
  const tabs = pager.getByRole("tab");
  let goalPanelFound = false;
  for (let index = 0; index < (await tabs.count()); index += 1) {
    await tabs.nth(index).click();
    if (await page.getByTestId("personal-goal-panel").count()) {
      goalPanelFound = true;
      break;
    }
  }
  expect(goalPanelFound).toBe(true);
  await expect(
    page.getByTestId("personal-goal-panel").getByLabel("Personal savings goal"),
  ).toHaveValue("");
  expect(
    await page.evaluate((key) => localStorage.getItem(key), SAVE_KEY),
  ).toBe(saveBefore);
  expect(errors).toEqual([]);
});
