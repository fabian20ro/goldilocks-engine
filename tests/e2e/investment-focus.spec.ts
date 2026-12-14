import { expect, test } from "@playwright/test";
import {
  applyCommand,
  createInitialState,
  sealSaveRecord,
  tick,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  test(`post-module investment goals stay visible, selectable, and reloadable at ${viewport.width}px`, async ({
    browser,
  }) => {
    let state = createInitialState(11_904);
    state = applyCommand(state, { type: "QUEUE_JOBS", count: 1 });
    state = tick(state, 60);
    state = {
      ...state,
      resources: { ...state.resources, money: 4 },
    };
    state = applyCommand(state, {
      type: "BUY_MODULE",
      moduleId: "precision-cleaner",
    });
    state = applyCommand(state, {
      type: "PLACE_MODULE",
      moduleId: "precision-cleaner",
      slotId: "prepare",
    });
    const seeded = sealSaveRecord({
      ...state,
      resources: { ...state.resources, money: 10 },
    });
    const context = await browser.newContext({ viewport });
    await context.addInitScript(
      ({ key, serialized }) => {
        localStorage.setItem(key, serialized);
        localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      },
      { key: SAVE_KEY, serialized: JSON.stringify(seeded) },
    );
    const page = await context.newPage();

    try {
      await page.goto("/");
      await page.getByRole("button", { name: "Upgrades", exact: true }).click();

      const panel = page.getByTestId("investment-focus");
      await expect(panel).toBeVisible();
      const geometry = await page.evaluate(() => ({
        clientWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
        smallButtons: [...document.querySelectorAll("button")].filter(
          (button) => {
            const box = button.getBoundingClientRect();
            const style = getComputedStyle(button);
            return (
              box.width > 0 &&
              box.height > 0 &&
              style.visibility !== "hidden" &&
              style.display !== "none" &&
              (box.width < 44 || box.height < 44)
            );
          },
        ).length,
      }));
      expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.clientWidth);
      expect(geometry.smallButtons).toBe(0);
      await expect(
        panel.getByTestId("investment-focus-expand-pipeline"),
      ).toContainText("Workstation Expansion I");
      await expect(
        panel.getByTestId("investment-focus-raise-capacity"),
      ).toContainText("Used 12 GB GPU");

      const computeGoal = panel.getByTestId("investment-focus-raise-capacity");
      await computeGoal
        .getByRole("button", { name: "Focus this goal" })
        .click();
      await expect(
        computeGoal.getByRole("button", { name: "Focused goal" }),
      ).toBeVisible();

      await page.getByRole("button", { name: "Build", exact: true }).click();
      await expect(
        page.getByLabel("Current objective and bottleneck"),
      ).toContainText("Raise the compute ceiling");

      await page.reload();
      await expect(
        page.getByLabel("Current objective and bottleneck"),
      ).toContainText("Raise the compute ceiling");
    } finally {
      await context.close();
    }
  });
}
