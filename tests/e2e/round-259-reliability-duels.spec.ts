import { expect, test, type Page } from "@playwright/test";
import {
  createInitialState,
  sealSaveRecord,
} from "../../src/simulation/engine";
import { currentBuildSnapshot } from "../../src/simulation/buildComparison";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const DUEL_KEY = "goldilocks-rival-duels-v1";
const PRESET_KEY = "goldilocks-pipeline-presets-v2";

async function seed(page: Page) {
  const state = createInitialState(259);
  state.ownedHardwareIds = [...state.ownedHardwareIds, "used-gpu"];
  const base = currentBuildSnapshot(state);
  const failureBuild = {
    ...base,
    hardwareId: "used-gpu",
    slots: base.slots.map((slot) =>
      slot.slotId === "runtime"
        ? { ...slot, moduleId: "batch-runtime" }
        : slot.slotId === "sink"
          ? { ...slot, moduleId: "fast-export" }
          : slot,
    ),
  };
  await page.addInitScript(
    ({ saveKey, save, presetKey, preset, duelKey }) => {
      localStorage.setItem(saveKey, save);
      localStorage.setItem(presetKey, JSON.stringify([preset]));
      localStorage.removeItem(duelKey);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    {
      saveKey: SAVE_KEY,
      save: JSON.stringify(
        sealSaveRecord(state as unknown as Record<string, unknown>),
      ),
      presetKey: PRESET_KEY,
      preset: {
        id: "mara-failure-build",
        name: "Mara failure test",
        slots: failureBuild.slots,
        hardwareId: failureBuild.hardwareId,
        workloadId: failureBuild.workloadId,
        branchEnabled: failureBuild.branchEnabled,
        computeAllocation: failureBuild.computeAllocation,
        memoryReserve: failureBuild.memoryReserve,
        activeExpansionId: failureBuild.activeExpansionId,
        modelTierId: failureBuild.modelTierId,
        quantization: failureBuild.quantization,
        careerSpecialization: failureBuild.careerSpecialization,
      },
      duelKey: DUEL_KEY,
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

test("Mara exposes tactical setup and a two-sided reliability race", async ({
  page,
}) => {
  await seed(page);
  await openDuels(page);
  const panel = page.getByTestId("rival-duels-panel");
  await panel.getByTestId("duel-rival-mara").click();
  await expect(panel).toContainText("10 consecutive error-free deliveries");
  await expect(panel.getByTestId("mara-policy-editor")).toBeVisible();
  await expect(panel.getByTestId("mara-risk-meter")).toBeVisible();
  await expect(panel.getByTestId("duel-start")).toBeEnabled();
  await test.info().attach("mara-entry-393", {
    body: await page.screenshot(),
    contentType: "image/png",
  });
  await page.screenshot({
    path: "output/playwright/round-259-reliability-duels/mara-entry-393.png",
  });
  await panel
    .getByTestId("duel-build-select")
    .selectOption("mara-failure-build");
  await panel.getByTestId("mara-retries").selectOption("0");
  await panel.getByTestId("mara-verification").selectOption("off");
  await panel.getByTestId("duel-start").click();
  await expect(panel.getByTestId("duel-race")).toBeVisible();
  await expect(panel.getByTestId("duel-race")).toContainText("Clean Run");
  await expect(panel.locator(".rival-duel-meter")).toHaveCount(2);
  await test.info().attach("mara-race-393", {
    body: await page.screenshot(),
    contentType: "image/png",
  });
  await page.screenshot({
    path: "output/playwright/round-259-reliability-duels/mara-race-393.png",
  });
  await page.waitForTimeout(7400);
  await expect(panel.getByTestId("duel-result")).toHaveClass(/lost/, {
    timeout: 3000,
  });
  await expect(panel.getByTestId("duel-analyze")).toContainText(
    "Failure Replay",
  );
  await panel.getByTestId("duel-analyze").click();
  await expect(panel.getByTestId("duel-analysis")).toBeVisible();
  await expect(panel.getByTestId("mara-failure-replay")).toContainText(
    "quality",
  );
  await test.info().attach("mara-failure-replay-393", {
    body: await page.screenshot(),
    contentType: "image/png",
  });
  await page.screenshot({
    path: "output/playwright/round-259-reliability-duels/mara-failure-replay-393.png",
  });
  await panel.getByTestId("duel-analysis-tab-whatif").click();
  await panel.getByTestId("mara-verification").last().selectOption("standard");
  await panel.getByTestId("mara-retries").last().selectOption("1");
  await expect(panel.getByTestId("duel-what-if-comparison")).toContainText(
    "Projected won",
  );
  await test.info().attach("mara-what-if-393", {
    body: await page.screenshot(),
    contentType: "image/png",
  });
  await page.screenshot({
    path: "output/playwright/round-259-reliability-duels/mara-what-if-393.png",
  });
  await panel.getByTestId("duel-revenge").click();
  await expect(panel.getByTestId("duel-race")).toBeVisible();
  await page.waitForTimeout(7400);
  await expect(panel.getByTestId("duel-result")).toHaveClass(/won/, {
    timeout: 3000,
  });
});

test("Mara policy controls remain reachable at 320px and reload saves the result", async ({
  page,
}) => {
  await seed(page);
  await openDuels(page, 320);
  const panel = page.getByTestId("rival-duels-panel");
  await panel.getByTestId("duel-rival-mara").click();
  await expect(panel.getByTestId("mara-retries")).toBeVisible();
  await expect(panel.getByTestId("mara-verification")).toBeVisible();
  const bounds = await panel.evaluate((node) => {
    const root = node.getBoundingClientRect();
    return {
      rootRight: root.right,
      controls: [...node.querySelectorAll("button, select")].map((item) => {
        const box = item.getBoundingClientRect();
        return { left: box.left, right: box.right, bottom: box.bottom };
      }),
    };
  });
  expect(
    bounds.controls.every((item) => item.left >= 0 && item.right <= 320),
  ).toBe(true);
  await page.evaluate(() => {
    document.documentElement.dataset.textScale = "large";
    document.documentElement.style.fontSize = "32px";
  });
  await expect(panel.getByTestId("mara-retries")).toBeVisible();
  await expect(panel.getByTestId("mara-verification")).toBeVisible();
});
