import { expect, test, type Page } from "@playwright/test";
import {
  createInitialState,
  sealSaveRecord,
} from "../../src/simulation/engine";
import { currentBuildSnapshot } from "../../src/simulation/buildComparison";
import { createInitialDuelMemory } from "../../src/ui/rivalDuels";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const DUEL_KEY = "goldilocks-rival-duels-v1";

async function seed(page: Page) {
  const state = createInitialState(259_902);
  const build = currentBuildSnapshot(state);
  await page.addInitScript(
    ({ saveKey, save, duelKey, memory }) => {
      localStorage.setItem(saveKey, save);
      localStorage.removeItem("goldilocks-pipeline-presets-v2");
      localStorage.setItem(duelKey, JSON.stringify(memory));
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    {
      saveKey: SAVE_KEY,
      save: JSON.stringify(
        sealSaveRecord(state as unknown as Record<string, unknown>),
      ),
      build,
      duelKey: DUEL_KEY,
      memory: createInitialDuelMemory(),
    },
  );
}

async function openMara(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Career", exact: true }).click();
  await page.locator('button[aria-label="Career section 10"]').click();
  await page.locator('summary[aria-label="Show Rival duels"]').click();
  const panel = page.getByTestId("rival-duels-panel");
  await panel.getByTestId("duel-rival-mara").click();
  return panel;
}

test("keeps normal-text Mara replay actions at the 44px target minimum", async ({
  page,
}) => {
  await seed(page);
  const panel = await openMara(page);
  await panel.getByTestId("mara-verification").selectOption("off");
  await panel.getByTestId("duel-start").click();
  await expect(panel.getByTestId("duel-race")).toBeVisible();
  await page.waitForTimeout(7_400);
  await expect(panel.getByTestId("duel-result")).toHaveClass(/lost/);
  await panel.getByTestId("duel-analyze").click();
  const heights = await panel
    .getByTestId("duel-replay-actions")
    .locator("button")
    .evaluateAll((buttons) =>
      buttons.map((button) => button.getBoundingClientRect().height),
    );
  expect(heights.length).toBe(3);
  expect(heights).toEqual([44, 44, 44]);
});
