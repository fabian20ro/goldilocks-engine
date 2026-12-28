import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const DUEL_KEY = "goldilocks-rival-duels-v1";
const PRESET_KEY = "goldilocks-pipeline-presets-v2";

async function seed(page: Page) {
  const state = createEstablishedScenarioState(255);
  const savedState = {
    ...state,
    ownedHardwareIds: [...state.ownedHardwareIds, "used-gpu"],
    ownedModuleIds: [...state.ownedModuleIds, "adaptive-context"],
  };
  const sanaPresetState = {
    ...state,
    hardwareId: "used-gpu",
    slots: state.slots.map((slot) =>
      slot.slotId === "prepare"
        ? { ...slot, moduleId: "adaptive-context" }
        : slot.slotId === "runtime"
          ? { ...slot, moduleId: "batch-runtime" }
          : slot.slotId === "sink"
            ? { ...slot, moduleId: "fast-export" }
            : slot,
    ),
  };
  await page.addInitScript(
    ({ saveKey, duelKey, presetKey, value, presets }) => {
      localStorage.setItem(saveKey, value);
      if (!sessionStorage.getItem("round-255-duel-seeded")) {
        localStorage.removeItem(duelKey);
        sessionStorage.setItem("round-255-duel-seeded", "true");
      }
      localStorage.setItem(presetKey, JSON.stringify(presets));
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    {
      saveKey: SAVE_KEY,
      duelKey: DUEL_KEY,
      presetKey: PRESET_KEY,
      value: JSON.stringify(
        sealSaveRecord(savedState as unknown as Record<string, unknown>),
      ),
      presets: [
        {
          id: "round-255-slow-build",
          name: "Slow test build",
          slots: state.slots,
          hardwareId: state.hardwareId,
          workloadId: state.workloadId,
          branchEnabled: state.branchEnabled,
          computeAllocation: 25,
          memoryReserve: state.memoryReserve,
          activeExpansionId: state.activeExpansionId,
          modelTierId: state.career.activeModelTierId,
          quantization: state.career.quantization,
          careerSpecialization: state.career.specialization,
        },
        {
          id: "round-255-poor-sana-build",
          name: "Sana loss build",
          slots: sanaPresetState.slots,
          hardwareId: sanaPresetState.hardwareId,
          workloadId: sanaPresetState.workloadId,
          branchEnabled: sanaPresetState.branchEnabled,
          computeAllocation: sanaPresetState.computeAllocation,
          memoryReserve: sanaPresetState.memoryReserve,
          activeExpansionId: sanaPresetState.activeExpansionId,
          modelTierId: sanaPresetState.career.activeModelTierId,
          quantization: sanaPresetState.career.quantization,
          careerSpecialization: sanaPresetState.career.specialization,
        },
      ],
    },
  );
}

async function openDuels(page: Page, width = 393) {
  await page.setViewportSize({ width, height: 742 });
  await page.goto("/");
  await page.getByRole("button", { name: "Career", exact: true }).click();
  await page.locator('button[aria-label="Career section 10"]').click();
  await page.locator('summary[aria-label="Show Rival duels"]').click();
}

test("analyzes a loss, scrubs the replay, and starts a fair revenge", async ({
  page,
}) => {
  await seed(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openDuels(page);
  const panel = page.getByTestId("rival-duels-panel");
  await panel
    .getByTestId("duel-build-select")
    .selectOption("round-255-slow-build");
  await panel.getByTestId("duel-start").click();
  await page.waitForTimeout(7400);
  await expect(panel.getByTestId("duel-result")).toBeVisible({ timeout: 3000 });
  await expect(panel.getByTestId("duel-result")).toHaveClass(/lost|tied/);
  await panel.getByTestId("duel-analyze").click();
  await expect(panel.getByTestId("duel-analysis")).toBeVisible();
  const replayToggle = panel.getByTestId("duel-replay-toggle");
  await replayToggle.focus();
  await replayToggle.press("Enter");
  await expect(replayToggle).toContainText("Pause replay");
  await replayToggle.press("Enter");
  await expect(panel.getByTestId("duel-replay-scrubber")).toBeVisible();
  await panel.getByTestId("duel-replay-scrubber").fill("0.35");
  await expect(panel.getByTestId("duel-replay")).toContainText("Replay");
  await panel.getByTestId("duel-analysis-tab-breakdown").click();
  await expect(panel.getByTestId("duel-breakdown")).toBeVisible();
  await expect(panel.getByTestId("duel-breakdown")).toContainText("Failures");
  await expect(panel.getByTestId("duel-breakdown")).toContainText("Cost");
  await expect(panel.getByTestId("duel-analysis-action")).toContainText(
    "Action",
  );
  await panel.getByTestId("duel-analysis-tab-whatif").click();
  await panel.getByTestId("duel-what-if-build").selectOption("quick-tune");
  await expect(panel.getByTestId("duel-what-if")).toContainText(
    "rival unchanged",
  );
  await expect(panel.getByTestId("duel-what-if-lock")).toContainText(
    "20 conditions",
  );
  const normalControls = await panel
    .locator("button, select, input")
    .evaluateAll((elements) =>
      elements.map((element) => {
        const rect = element.getBoundingClientRect();
        return {
          left: rect.left,
          right: rect.right,
          top: rect.top,
          bottom: rect.bottom,
        };
      }),
    );
  const normalViewport = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(normalViewport.scrollWidth).toBeLessThanOrEqual(normalViewport.width);
  for (const rect of normalControls) {
    expect(rect.left).toBeGreaterThanOrEqual(-1);
    expect(rect.right).toBeLessThanOrEqual(normalViewport.width + 1);
  }
  await page.screenshot({
    path: "output/playwright/round-255-duel-analysis-393.png",
  });
  await panel.getByTestId("duel-revenge").click();
  await expect(panel.getByTestId("duel-race")).toBeVisible();
});

test("reopens persisted analysis and keeps controls inside the large-text deck", async ({
  page,
}) => {
  await seed(page);
  await openDuels(page, 320);
  const panel = page.getByTestId("rival-duels-panel");
  await panel.getByTestId("duel-start").click();
  await page.waitForTimeout(7400);
  await expect(panel.getByTestId("duel-result")).toBeVisible({ timeout: 3000 });
  await page.waitForTimeout(300);
  await page.reload();
  await openDuels(page, 320);
  const reloaded = page.getByTestId("rival-duels-panel");
  await reloaded.getByTestId("duel-analyze").click();
  await expect(reloaded.getByTestId("duel-analysis")).toBeVisible();
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
  });
  await expect(reloaded.getByTestId("duel-replay-toggle")).toBeVisible();
  const bounds = await panel.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return { top: rect.top, bottom: rect.bottom, width: rect.width };
  });
  expect(bounds.top).toBeGreaterThanOrEqual(0);
  expect(bounds.bottom).toBeLessThanOrEqual(743);
  expect(bounds.width).toBeLessThanOrEqual(321);
  await reloaded.getByTestId("duel-analysis-tab-breakdown").click();
  await expect(reloaded.getByTestId("duel-breakdown")).toBeVisible();
  const largeControls = await reloaded
    .locator("button, select, input")
    .evaluateAll((elements) =>
      elements.map((element) => {
        const rect = element.getBoundingClientRect();
        return {
          left: rect.left,
          right: rect.right,
          top: rect.top,
          bottom: rect.bottom,
        };
      }),
    );
  const largeViewport = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(largeViewport.scrollWidth).toBeLessThanOrEqual(largeViewport.width);
  for (const rect of largeControls) {
    expect(rect.left).toBeGreaterThanOrEqual(-1);
    expect(rect.right).toBeLessThanOrEqual(largeViewport.width + 1);
  }
  await page.screenshot({
    path: "output/playwright/round-255-duel-analysis-320-large.png",
  });
});

test("runs Sana loss to replay, What If, and same-sequence revenge", async ({
  page,
}) => {
  await seed(page);
  await openDuels(page);
  const panel = page.getByTestId("rival-duels-panel");
  await panel.getByTestId("duel-rival-sana").click();
  await panel
    .getByTestId("duel-build-select")
    .selectOption("round-255-poor-sana-build");
  await panel.getByTestId("duel-start").click();
  await page.waitForTimeout(7400);
  await expect(panel.getByTestId("duel-result")).toBeVisible({ timeout: 3000 });
  await expect(panel.getByTestId("duel-result")).toHaveClass(/lost/);
  const beforeAnalysis = await page.evaluate(
    (key) => localStorage.getItem(key),
    DUEL_KEY,
  );
  await panel.getByTestId("duel-analyze").click();
  await panel.getByTestId("duel-analysis-tab-breakdown").click();
  await expect(panel.getByTestId("duel-breakdown")).toContainText("Gross");
  await panel.getByTestId("duel-analysis-tab-whatif").click();
  await panel.getByTestId("duel-what-if-build").selectOption("current");
  await expect(panel.getByTestId("duel-what-if")).toContainText(
    "Projected won",
  );
  expect(
    await page.evaluate((key) => localStorage.getItem(key), DUEL_KEY),
  ).toBe(beforeAnalysis);
  await panel.getByTestId("duel-revenge").click();
  await expect(panel.getByTestId("duel-race")).toBeVisible();
  await page.waitForTimeout(7400);
  await expect(panel.getByTestId("duel-result")).toBeVisible({ timeout: 3000 });
  await expect(panel.getByTestId("duel-result")).toHaveClass(/won/);
});
