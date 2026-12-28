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

async function assertDeckGeometry(
  page: Page,
  panel: ReturnType<Page["getByTestId"]>,
) {
  const report = await panel.evaluate((element) => {
    const controls = Array.from(
      element.querySelectorAll<HTMLElement>(
        'button, select, input, summary[data-testid="duel-info-record-toggle"], [data-testid="duel-record"], [data-testid^="duel-history-result"]',
      ),
    )
      .filter((control) => {
        const rect = control.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0;
      })
      .map((control) => {
        const rect = control.getBoundingClientRect();
        const hit = document.elementFromPoint(
          rect.left + rect.width / 2,
          rect.top + rect.height / 2,
        );
        return {
          left: rect.left,
          right: rect.right,
          top: rect.top,
          bottom: rect.bottom,
          centeredHit:
            hit === control || (hit instanceof Node && control.contains(hit)),
        };
      });
    let clipper: HTMLElement | null = element as HTMLElement;
    while (clipper) {
      const style = getComputedStyle(clipper);
      if (style.overflowX !== "visible" && style.overflowY !== "visible") break;
      clipper = clipper.parentElement;
    }
    return {
      viewport: {
        width: document.documentElement.clientWidth,
        height: document.documentElement.clientHeight,
        scrollWidth: document.documentElement.scrollWidth,
        scrollHeight: document.documentElement.scrollHeight,
      },
      panel: {
        width: element.clientWidth,
        height: element.clientHeight,
        scrollWidth: element.scrollWidth,
        scrollHeight: element.scrollHeight,
      },
      clipper: clipper
        ? {
            overflowX: getComputedStyle(clipper).overflowX,
            overflowY: getComputedStyle(clipper).overflowY,
          }
        : null,
      controls,
    };
  });
  expect(report.viewport.scrollWidth).toBeLessThanOrEqual(
    report.viewport.width + 1,
  );
  expect(report.viewport.scrollHeight).toBeLessThanOrEqual(
    report.viewport.height + 1,
  );
  expect(report.panel.scrollWidth).toBeLessThanOrEqual(report.panel.width + 1);
  expect(report.panel.scrollHeight).toBeLessThanOrEqual(
    report.panel.height + 1,
  );
  expect(report.clipper).not.toBeNull();
  expect(report.clipper?.overflowX).not.toBe("visible");
  expect(report.clipper?.overflowY).not.toBe("visible");
  for (const control of report.controls) {
    expect(control.left).toBeGreaterThanOrEqual(-1);
    expect(control.right).toBeLessThanOrEqual(report.viewport.width + 1);
    expect(control.top).toBeGreaterThanOrEqual(-1);
    expect(control.bottom).toBeLessThanOrEqual(report.viewport.height + 1);
    expect(control.centeredHit).toBe(true);
  }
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
  await assertDeckGeometry(page, panel);
  await panel.getByTestId("duel-info-record-toggle").click();
  await expect(panel.getByTestId("duel-info-record")).toContainText("streak");
  await panel.getByTestId("duel-info-record-toggle").click();
  await panel.getByTestId("duel-analyze").click();
  await expect(panel.getByTestId("duel-analysis")).toBeVisible();
  await expect(panel.getByTestId("duel-replay-scores")).toContainText("jobs");
  await expect(panel.getByTestId("duel-replay-decisive")).toContainText(
    "Decisive",
  );
  const replayToggle = panel.getByTestId("duel-replay-toggle");
  await replayToggle.focus();
  await replayToggle.press("Enter");
  await expect(replayToggle).toContainText("Pause replay");
  await replayToggle.press("Enter");
  await expect(panel.getByTestId("duel-replay-scrubber")).toBeVisible();
  await panel.getByTestId("duel-replay-scrubber").fill("0.35");
  await panel.getByTestId("duel-replay-decisive").click();
  const decisiveReplayRatio = Number(
    await panel.getByTestId("duel-replay-scrubber").inputValue(),
  );
  expect(decisiveReplayRatio).toBeGreaterThan(0);
  expect(decisiveReplayRatio).toBeLessThanOrEqual(1);
  await expect(panel.getByTestId("duel-replay")).toContainText("Replay");
  await expect(panel.getByTestId("duel-replay")).toContainText("No overtakes");
  await assertDeckGeometry(page, panel);
  await page.screenshot({
    path: "output/playwright/round-255-duel-analysis-replay-393.png",
  });
  await panel.getByTestId("duel-analysis-tab-breakdown").click();
  await expect(panel.getByTestId("duel-breakdown")).toBeVisible();
  await expect(panel.getByTestId("duel-breakdown")).toContainText("Failures");
  await expect(panel.getByTestId("duel-breakdown")).toContainText("Cost");
  await expect(panel.getByTestId("duel-analysis-action")).toContainText(
    "raise compute allocation to cut time",
  );
  await expect(panel.getByTestId("duel-analysis-recommendation")).toContainText(
    "Recommendation",
  );
  await assertDeckGeometry(page, panel);
  await panel.getByTestId("duel-analysis-tab-whatif").click();
  const beforeWhatIf = await page.evaluate(
    (key) => localStorage.getItem(key),
    DUEL_KEY,
  );
  await panel.getByTestId("duel-what-if-build").selectOption("current");
  await expect(panel.getByTestId("duel-what-if-comparison")).toContainText(
    "Original:",
  );
  await expect(panel.getByTestId("duel-what-if-comparison")).toContainText(
    "Delta:",
  );
  await expect(panel.getByTestId("duel-what-if-recommendation")).toContainText(
    "this build beats Oren by",
  );
  await expect(panel.getByTestId("duel-what-if")).toContainText(
    "Projected won",
  );
  await expect(panel.getByTestId("duel-what-if")).toContainText("same rival");
  await expect(panel.getByTestId("duel-what-if-lock")).toContainText(
    "20 conditions",
  );
  expect(
    await page.evaluate((key) => localStorage.getItem(key), DUEL_KEY),
  ).toBe(beforeWhatIf);
  await assertDeckGeometry(page, panel);
  await page.screenshot({
    path: "output/playwright/round-255-duel-analysis-whatif-393.png",
  });
  await panel.getByTestId("duel-revenge").click();
  await expect(panel.getByTestId("duel-race")).toBeVisible();
  await page.waitForTimeout(7400);
  await expect(panel.getByTestId("duel-result")).toHaveClass(/won/);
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
  await assertDeckGeometry(page, panel);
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
  await expect(reloaded.getByTestId("duel-replay-scores")).toBeVisible();
  await expect(reloaded.getByTestId("duel-replay-decisive")).toBeVisible();
  await reloaded.getByTestId("duel-info-record-toggle").click();
  await expect(reloaded.getByTestId("duel-info-record")).toContainText("best");
  await page.screenshot({
    path: "output/playwright/round-255-duel-analysis-info-320-large.png",
  });
  await reloaded.getByTestId("duel-info-record-toggle").click();
  await reloaded.getByTestId("duel-replay-decisive").click();
  await assertDeckGeometry(page, reloaded);
  await reloaded.getByTestId("duel-analysis-tab-breakdown").click();
  await expect(reloaded.getByTestId("duel-breakdown")).toBeVisible();
  await assertDeckGeometry(page, reloaded);
  await page.screenshot({
    path: "output/playwright/round-255-duel-analysis-320-large.png",
  });
  await reloaded.getByTestId("duel-analysis-tab-whatif").click();
  await expect(reloaded.getByTestId("duel-what-if-comparison")).toContainText(
    "Delta:",
  );
  await expect(
    reloaded.getByTestId("duel-what-if-recommendation"),
  ).toContainText("Recommendation");
  await assertDeckGeometry(page, reloaded);
  await page.screenshot({
    path: "output/playwright/round-255-duel-analysis-320-large-whatif.png",
  });
  await reloaded.getByTestId("duel-analysis-close").click();
  await assertDeckGeometry(page, reloaded);
  await reloaded.getByTestId("duel-rival-sana").click();
  await expect(reloaded.getByTestId("duel-record")).toBeVisible();
  await expect(reloaded.getByTestId("duel-history-result")).toBeVisible();
  await assertDeckGeometry(page, reloaded);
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
  await expect(panel.getByTestId("duel-what-if-recommendation")).toContainText(
    "this build nets +$",
  );
  expect(
    await page.evaluate((key) => localStorage.getItem(key), DUEL_KEY),
  ).toBe(beforeAnalysis);
  await panel.getByTestId("duel-revenge").click();
  await expect(panel.getByTestId("duel-race")).toBeVisible();
  await page.waitForTimeout(7400);
  await expect(panel.getByTestId("duel-result")).toBeVisible({ timeout: 3000 });
  await expect(panel.getByTestId("duel-result")).toHaveClass(/won/);
  await panel.getByTestId("duel-rival-oren").click();
  await expect(panel.getByTestId("duel-record")).toContainText("0W · 0L · 0T");
  await expect(panel.getByTestId("duel-history-result")).toBeVisible();
  await expect(panel.getByTestId("duel-history-result-1")).toBeVisible();
  await assertDeckGeometry(page, panel);
  await page.screenshot({
    path: "output/playwright/round-255-duel-analysis-history-393.png",
  });
  await panel.getByTestId("duel-rival-sana").click();
  await expect(panel.getByTestId("duel-record")).toContainText("1W · 1L · 0T");
  await panel.getByTestId("duel-rival-oren").click();
  await panel.getByTestId("duel-history-result-1").click();
  await expect(panel.getByTestId("duel-analysis")).toBeVisible();
  await panel.getByTestId("duel-analysis-tab-whatif").click();
  await expect(panel.getByTestId("duel-what-if-comparison")).toContainText(
    "Original:",
  );
  await expect(panel.getByTestId("duel-what-if-lock")).toContainText("prep +");
});
