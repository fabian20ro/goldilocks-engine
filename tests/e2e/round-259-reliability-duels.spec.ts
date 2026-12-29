import { expect, test, type Locator, type Page } from "@playwright/test";
import {
  createInitialState,
  sealSaveRecord,
} from "../../src/simulation/engine";
import { currentBuildSnapshot } from "../../src/simulation/buildComparison";
import { createInitialDuelMemory } from "../../src/ui/rivalDuels";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const DUEL_KEY = "goldilocks-rival-duels-v1";
const PRESET_KEY = "goldilocks-pipeline-presets-v2";

async function seed(
  page: Page,
  options: { progressed?: boolean; unlockMixedWorkloads?: boolean } = {},
) {
  const state = createInitialState(259);
  state.ownedHardwareIds = [...state.ownedHardwareIds, "used-gpu"];
  const progressed = options.progressed ?? false;
  if (progressed) {
    state.ownedHardwareIds = [...state.ownedHardwareIds, "workstation-gpu"];
    state.ownedModuleIds = [
      ...state.ownedModuleIds,
      "precision-cleaner",
      "efficient-runtime",
    ];
    if (options.unlockMixedWorkloads) {
      state.unlockedWorkloadIds = [
        ...new Set([
          ...state.unlockedWorkloadIds,
          "batch-classification",
          "long-document",
        ]),
      ];
    } else {
      state.unlockedWorkloadIds = [
        "interactive-chat",
        "batch-classification",
        "competition-run",
        "code-generation",
      ];
    }
  }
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
  const progressedBuild = {
    ...base,
    hardwareId: "workstation-gpu",
    slots: base.slots.map((slot) =>
      slot.slotId === "prepare"
        ? { ...slot, moduleId: "precision-cleaner" }
        : slot.slotId === "runtime"
          ? { ...slot, moduleId: "efficient-runtime" }
          : slot,
    ),
  };
  const duelMemory = progressed
    ? {
        ...createInitialDuelMemory(),
        wins: { oren: 0, sana: 0, ivo: 0, mara: 4 },
        clearedLevels: { oren: [], sana: [], ivo: [], mara: [1, 2, 3, 4] },
        trophies: { oren: 0, sana: 0, ivo: 0, mara: 4 },
      }
    : null;
  const toPreset = (id: string, name: string, build: typeof base) => ({
    id,
    name,
    slots: build.slots,
    hardwareId: build.hardwareId,
    workloadId: build.workloadId,
    branchEnabled: build.branchEnabled,
    computeAllocation: build.computeAllocation,
    memoryReserve: build.memoryReserve,
    activeExpansionId: build.activeExpansionId,
    modelTierId: build.modelTierId,
    quantization: build.quantization,
    careerSpecialization: build.careerSpecialization,
  });
  const presets = progressed
    ? [
        toPreset(
          "mara-progressed-build",
          "Mara progressed build",
          progressedBuild,
        ),
        toPreset("mara-failure-build", "Mara failure test", failureBuild),
      ]
    : [toPreset("mara-failure-build", "Mara failure test", failureBuild)];
  await page.addInitScript(
    ({ saveKey, save, presetKey, presets, duelKey, memory }) => {
      if (!sessionStorage.getItem("round-259-mara-seeded")) {
        localStorage.setItem(saveKey, save);
        localStorage.setItem(presetKey, JSON.stringify(presets));
        if (memory) localStorage.setItem(duelKey, JSON.stringify(memory));
        else localStorage.removeItem(duelKey);
        sessionStorage.setItem("round-259-mara-seeded", "true");
      }
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    {
      saveKey: SAVE_KEY,
      save: JSON.stringify(
        sealSaveRecord(state as unknown as Record<string, unknown>),
      ),
      presetKey: PRESET_KEY,
      presets,
      duelKey: DUEL_KEY,
      memory: duelMemory,
    },
  );
}

async function openDuels(page: Page, width = 393, height = 742) {
  await page.setViewportSize({ width, height });
  await page.goto("/");
  await revealDuels(page);
}

async function revealDuels(page: Page) {
  await page.getByRole("button", { name: "Career", exact: true }).click();
  await page.locator('button[aria-label="Career section 10"]').click();
  await page.locator('summary[aria-label="Show Rival duels"]').click();
}

async function applyRoot200(page: Page) {
  await page.addStyleTag({
    content: ":root { font-size: 200% !important; }",
  });
  await page.evaluate(() => {
    document.documentElement.dataset.textScale = "large";
  });
  await expect
    .poll(() =>
      page.evaluate(() => getComputedStyle(document.documentElement).fontSize),
    )
    .toBe("32px");
}

async function applyLargeText(page: Page) {
  await page.evaluate(() => {
    document.documentElement.dataset.textScale = "large";
  });
  await expect
    .poll(() =>
      page.evaluate(() => getComputedStyle(document.documentElement).fontSize),
    )
    .toBe("16px");
}

async function assertDeckBounds(panel: Locator, width: number) {
  const report = await panel.evaluate((node) => {
    const navElement = document.querySelector<HTMLElement>(".bottom-nav");
    const nav = navElement?.getBoundingClientRect();
    const panelControls = [...node.querySelectorAll("button, select, input")]
      .filter((item) => {
        const box = item.getBoundingClientRect();
        return box.width > 0 && box.height > 0;
      })
      .map((control) => ({ control, zone: "panel" as const }));
    const navControls = navElement
      ? [...navElement.querySelectorAll("button, select, input")]
          .filter((item) => {
            const box = item.getBoundingClientRect();
            const navBox = navElement.getBoundingClientRect();
            const centerX = (box.left + box.right) / 2;
            return (
              box.width > 0 &&
              box.height > 0 &&
              centerX >= navBox.left &&
              centerX <= navBox.right
            );
          })
          .map((control) => ({ control, zone: "nav" as const }))
      : [];
    const controls = [...panelControls, ...navControls];
    const violations: string[] = [];
    for (const { control, zone } of controls) {
      const box = control.getBoundingClientRect();
      if (
        box.left < 0 ||
        box.right > window.innerWidth ||
        box.bottom >
          (zone === "panel"
            ? (nav?.top ?? window.innerHeight)
            : window.innerHeight)
      ) {
        violations.push(
          `${control.getAttribute("data-testid") || control.tagName}:${box.left},${box.right},${box.bottom}`,
        );
      }
      const center = document.elementFromPoint(
        (box.left + box.right) / 2,
        (box.top + box.bottom) / 2,
      );
      if (!center || !(control === center || control.contains(center))) {
        violations.push(
          `${control.getAttribute("data-testid") || control.tagName}:center-miss`,
        );
      }
      let ancestor = control.parentElement;
      while (ancestor && ancestor !== node && ancestor !== navElement) {
        const style = getComputedStyle(ancestor);
        if (
          style.overflow === "hidden" ||
          style.overflowY === "hidden" ||
          style.overflowX === "hidden" ||
          style.overflow === "clip" ||
          style.overflowY === "clip" ||
          style.overflowX === "clip"
        ) {
          const ancestorBox = ancestor.getBoundingClientRect();
          if (
            box.left < ancestorBox.left ||
            box.right > ancestorBox.right ||
            box.top < ancestorBox.top ||
            box.bottom > ancestorBox.bottom
          ) {
            violations.push(
              `${control.tagName}:clipped-by-${ancestor.className || ancestor.tagName}`,
            );
          }
        }
        ancestor = ancestor.parentElement;
      }
    }
    const root = node.getBoundingClientRect();
    return {
      violations,
      root: { left: root.left, right: root.right, bottom: root.bottom },
      navTop: nav?.top ?? window.innerHeight,
      navControls: navControls.length,
    };
  });
  expect(report.root.left).toBeGreaterThanOrEqual(0);
  expect(report.root.right).toBeLessThanOrEqual(width);
  expect(report.violations).toEqual([]);
  expect(report.navTop).toBeGreaterThan(0);
  expect(report.navControls).toBeGreaterThan(0);
}

test("Mara exposes tactical setup and a two-sided reliability race", async ({
  page,
}) => {
  await seed(page);
  await openDuels(page);
  await applyRoot200(page);
  const panel = page.getByTestId("rival-duels-panel");
  await panel.getByTestId("duel-rival-mara").click();
  await expect(panel).toContainText("10 consecutive error-free deliveries");
  await expect(panel.getByTestId("mara-policy-editor")).toBeVisible();
  await expect(panel.getByTestId("mara-risk-meter")).toBeVisible();
  await expect(panel.getByTestId("mara-risk-meter")).toContainText(
    "Risk index",
  );
  await expect(panel).not.toContainText("Blocked");
  await expect(panel.getByTestId("duel-start")).toBeEnabled();
  await expect(panel.getByTestId("mara-retries")).toHaveValue("0");
  await assertDeckBounds(panel, 393);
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
  await expect(panel.getByTestId("mara-retries")).toBeDisabled();
  await expect(panel.getByTestId("mara-retry-explanation")).toContainText(
    "do not rescue",
  );
  await panel.getByTestId("mara-verification").selectOption("off");
  await panel.getByTestId("duel-start").click();
  await expect(panel.getByTestId("duel-race")).toBeVisible();
  await expect(panel.getByTestId("duel-race")).toContainText("Clean Run");
  await expect(panel.locator(".rival-duel-meter")).toHaveCount(2);
  await assertDeckBounds(panel, 393);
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
  await assertDeckBounds(panel, 393);
  await test.info().attach("mara-failure-replay-393", {
    body: await page.screenshot(),
    contentType: "image/png",
  });
  await page.screenshot({
    path: "output/playwright/round-259-reliability-duels/mara-failure-replay-393.png",
  });
  await panel.getByTestId("duel-analysis-tab-whatif").click();
  await panel.getByTestId("mara-verification").last().selectOption("strict");
  await expect(panel.getByTestId("duel-what-if-comparison")).toContainText(
    "Projected won",
  );
  await expect(panel.getByTestId("duel-what-if-lock")).toContainText(
    "10 deliveries",
  );
  await assertDeckBounds(panel, 393);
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
  await page.screenshot({
    path: "output/playwright/round-259-reliability-duels/mara-result-393.png",
  });
  await panel.getByTestId("duel-analyze").click();
  await panel.getByTestId("duel-analysis-tab-breakdown").click();
  await expect(panel.getByTestId("duel-breakdown")).toBeVisible();
  await assertDeckBounds(panel, 393);
  await page.screenshot({
    path: "output/playwright/round-259-reliability-duels/mara-breakdown-393.png",
  });
  await page.setViewportSize({ width: 320, height: 742 });
  await page.evaluate(() => {
    document.documentElement.dataset.textScale = "large";
    document.documentElement.style.fontSize = "32px";
  });
  await expect(panel.getByTestId("duel-breakdown")).toBeVisible();
  await assertDeckBounds(panel, 320);
  await page.screenshot({
    path: "output/playwright/round-259-reliability-duels/mara-breakdown-320-200pct.png",
  });
  await panel.getByTestId("duel-analysis-tab-replay").click();
  await expect(panel.getByTestId("duel-replay")).toBeVisible();
  await page.screenshot({
    path: "output/playwright/round-259-reliability-duels/mara-replay-320-200pct.png",
  });
  await assertDeckBounds(panel, 320);
  await panel.getByTestId("duel-analysis-tab-whatif").click();
  await expect(panel.getByTestId("duel-what-if")).toBeVisible();
  await page.screenshot({
    path: "output/playwright/round-259-reliability-duels/mara-what-if-320-200pct.png",
  });
  await assertDeckBounds(panel, 320);
  const analysisBounds = await panel.evaluate((node) => {
    const root = node.getBoundingClientRect();
    return {
      root: { left: root.left, right: root.right, bottom: root.bottom },
      controls: [...node.querySelectorAll("button, select, input")].map(
        (item) => {
          const box = item.getBoundingClientRect();
          return { left: box.left, right: box.right, bottom: box.bottom };
        },
      ),
    };
  });
  expect(analysisBounds.root.left).toBeGreaterThanOrEqual(0);
  expect(analysisBounds.root.right).toBeLessThanOrEqual(320);
  expect(
    analysisBounds.controls.every(
      (item) => item.left >= 0 && item.right <= 320 && item.bottom <= 742,
    ),
  ).toBe(true);
});

test("keeps level five locked before Mara progression", async ({ page }) => {
  await seed(page);
  await openDuels(page, 393);
  await applyRoot200(page);
  const panel = page.getByTestId("rival-duels-panel");
  await panel.getByTestId("duel-rival-mara").click();
  await expect(panel.getByTestId("duel-level-mara-5")).toBeDisabled();
  await expect(panel.getByTestId("duel-level-mara-5")).toHaveAttribute(
    "aria-label",
    /locked/,
  );
  await expect(panel.getByTestId("duel-start")).toBeEnabled();
  await expect(panel.getByTestId("duel-result")).toHaveCount(0);
  await assertDeckBounds(panel, 393);
});

test("keeps replay actions and What If build paging reachable at 320x693 large text", async ({
  page,
}) => {
  test.setTimeout(45_000);
  await seed(page, { progressed: true, unlockMixedWorkloads: true });
  await openDuels(page, 320, 693);
  const panel = page.getByTestId("rival-duels-panel");
  await panel.getByTestId("duel-rival-mara").click();
  await panel.getByTestId("duel-level-mara-4").click();
  await expect(panel.getByTestId("duel-build-select")).toBeVisible();
  await panel
    .getByTestId("duel-build-select")
    .selectOption("mara-failure-build");
  await panel.getByTestId("mara-retries").selectOption("1");
  await panel.getByTestId("mara-verification").selectOption("standard");
  await assertDeckBounds(panel, 320);
  await panel.getByTestId("duel-start").click();
  await expect(panel.getByTestId("duel-race")).toBeVisible();
  await page.waitForTimeout(7400);
  await expect(panel.getByTestId("duel-result")).toHaveClass(/lost/);
  await panel.getByTestId("duel-analyze").click();
  await expect(panel.getByTestId("duel-analysis")).toBeVisible();
  for (const testId of [
    "duel-replay-decisive",
    "mara-jump-failure",
    "duel-replay-toggle",
  ]) {
    await expect(panel.getByTestId(testId)).toBeVisible();
  }
  const openedFailureTime = await panel
    .getByTestId("mara-failure-elapsed")
    .innerText();
  await expect(panel.getByTestId("duel-replay-clock")).toHaveText(
    openedFailureTime,
  );
  await assertDeckBounds(panel, 320);

  const replayToggle = panel.getByTestId("duel-replay-toggle");
  await replayToggle.click();
  await expect(replayToggle).toHaveText("Pause");
  await replayToggle.click();
  await expect(replayToggle).toHaveText("Resume");
  await panel.getByTestId("mara-failure-select").selectOption("0");
  const firstFailureTime = await panel
    .getByTestId("mara-failure-elapsed")
    .innerText();
  await panel.getByTestId("duel-replay-scrubber").fill("1");
  await panel.getByTestId("mara-jump-failure").click();
  await expect(panel.getByTestId("duel-replay-clock")).toHaveText(
    firstFailureTime,
  );
  await panel.getByTestId("duel-replay-decisive").click();

  await applyLargeText(page);
  await expect(panel.getByTestId("duel-replay-decisive")).toBeVisible();
  await expect(panel.getByTestId("mara-jump-failure")).toBeVisible();
  await expect(panel.getByTestId("duel-replay-toggle")).toBeVisible();
  await assertDeckBounds(panel, 320);
  await expect
    .poll(() =>
      panel.getByTestId("mara-failure-replay").evaluate((node) => {
        const nav = document
          .querySelector<HTMLElement>(".bottom-nav")
          ?.getBoundingClientRect();
        return node.getBoundingClientRect().bottom <= (nav?.top ?? Infinity);
      }),
    )
    .toBe(true);
  await page.screenshot({
    path: "output/playwright/round-259-reliability-duels/mara-actions-320-data-large.png",
  });

  await panel.getByTestId("duel-analysis-tab-whatif").click();
  await panel.getByTestId("mara-what-if-build-view").click();
  await expect(panel.getByTestId("duel-what-if-build")).toBeVisible();
  await panel
    .getByTestId("duel-what-if-build")
    .selectOption("mara-failure-build");
  await assertDeckBounds(panel, 320);
  await panel.getByTestId("mara-what-if-policy").click();
  await expect(panel.getByTestId("mara-policy-editor")).toBeVisible();
  await assertDeckBounds(panel, 320);

  await applyRoot200(page);
  await panel.getByTestId("duel-analysis-tab-replay").click();
  for (const testId of [
    "duel-replay-decisive",
    "mara-jump-failure",
    "duel-replay-toggle",
  ]) {
    await expect(panel.getByTestId(testId)).toBeVisible();
  }
  await assertDeckBounds(panel, 320);
  await page.screenshot({
    path: "output/playwright/round-259-reliability-duels/mara-actions-320-root200.png",
  });
  await panel.getByTestId("duel-analysis-tab-whatif").click();
  await panel.getByTestId("mara-what-if-build-view").click();
  await expect(panel.getByTestId("duel-what-if-build")).toBeVisible();
  await panel
    .getByTestId("duel-what-if-build")
    .selectOption("mara-progressed-build");
  await assertDeckBounds(panel, 320);
});

test("Failure Replay navigates every Mara failure and defaults to the decisive cause", async ({
  page,
}) => {
  await seed(page, { progressed: true, unlockMixedWorkloads: true });
  await openDuels(page, 393);
  await applyRoot200(page);
  const panel = page.getByTestId("rival-duels-panel");
  await panel.getByTestId("duel-rival-mara").click();
  await panel.getByTestId("duel-level-mara-4").click();
  await panel
    .getByTestId("duel-build-select")
    .selectOption("mara-failure-build");
  await panel.getByTestId("mara-retries").selectOption("1");
  await panel.getByTestId("mara-verification").selectOption("standard");
  await expect(panel.getByTestId("duel-start")).toBeEnabled();
  await panel.getByTestId("duel-start").click();
  await expect(panel.getByTestId("duel-race")).toBeVisible();
  await page.waitForTimeout(7400);
  await expect(panel.getByTestId("duel-result")).toHaveClass(/lost/);
  await panel.getByTestId("duel-analyze").click();
  await expect(panel.getByTestId("mara-failure-replay")).toBeVisible();

  const failureSelect = panel.getByTestId("mara-failure-select");
  await expect(failureSelect.locator("option")).toHaveCount(5);
  await expect(failureSelect.locator("option:checked")).toContainText(
    "deadline",
  );
  const decisiveCard = panel.getByTestId("mara-failure-replay");
  await expect(decisiveCard).toContainText("unrecovered");
  await expect(decisiveCard).toContainText("attempts");
  await expect(decisiveCard).toContainText("retry delay");
  await expect(decisiveCard).toContainText("cost");
  await expect(decisiveCard).toContainText("deadline");

  await failureSelect.selectOption("0");
  await expect(failureSelect).toHaveValue("0");
  await expect(decisiveCard.locator("strong")).toContainText("Failure 1/5");
  await expect(decisiveCard).toContainText("recovered");
  await expect(decisiveCard).toContainText("job");
  await panel.getByTestId("mara-failure-next").click();
  await expect(failureSelect).toHaveValue("1");
  await panel.getByTestId("mara-failure-prev").click();
  await expect(failureSelect).toHaveValue("0");
  await failureSelect.selectOption("4");
  await expect(failureSelect.locator("option:checked")).toContainText(
    "deadline",
  );
  await expect(decisiveCard.locator("strong")).toContainText("Failure 5/5");
  await assertDeckBounds(panel, 393);
  await page.screenshot({
    path: "output/playwright/round-259-reliability-duels/mara-failure-navigation-393-200pct.png",
  });
});

test("Mara policy controls remain reachable at 320px and reload saves the result", async ({
  page,
  context,
}) => {
  await seed(page);
  await openDuels(page, 320);
  await applyRoot200(page);
  const panel = page.getByTestId("rival-duels-panel");
  await panel.getByTestId("duel-rival-mara").click();
  await expect(panel.getByTestId("mara-retries")).toBeVisible();
  await expect(panel.getByTestId("mara-verification")).toBeVisible();
  await assertDeckBounds(panel, 320);
  await page.screenshot({
    path: "output/playwright/round-259-reliability-duels/mara-entry-320-200pct.png",
  });
  await panel.getByTestId("mara-verification").selectOption("off");
  await panel.getByTestId("duel-start").click();
  await expect(panel.getByTestId("duel-race")).toBeVisible();
  await assertDeckBounds(panel, 320);
  await page.waitForTimeout(7400);
  await expect(panel.getByTestId("duel-result")).toHaveClass(/lost/);
  await panel.getByTestId("duel-analyze").click();
  await expect(panel.getByTestId("duel-analysis")).toBeVisible();
  await context.setOffline(true);
  try {
    await page.reload({ waitUntil: "domcontentloaded" });
    await revealDuels(page);
    await applyRoot200(page);
    const reloaded = page.getByTestId("rival-duels-panel");
    await reloaded.getByTestId("duel-analyze").click();
    await expect(reloaded.getByTestId("duel-replay")).toBeVisible();
    await assertDeckBounds(reloaded, 320);
    await expect(reloaded.getByTestId("mara-replay-final")).toContainText(
      "Final objective",
    );
    await page.screenshot({
      path: "output/playwright/round-259-reliability-duels/mara-reload-replay-320-200pct.png",
    });
  } finally {
    await context.setOffline(false);
  }
});

test("plays all five unlocked Mara trials with the real mixed-workload build", async ({
  page,
}) => {
  test.setTimeout(70_000);
  await seed(page, { progressed: true, unlockMixedWorkloads: true });
  await openDuels(page, 393);
  await applyRoot200(page);
  const panel = page.getByTestId("rival-duels-panel");
  await panel.getByTestId("duel-rival-mara").click();
  const trials = [
    { level: 1, retries: null, verification: "strict", objective: "10/10" },
    { level: 2, retries: "1", verification: "standard", objective: "20/20" },
    { level: 3, retries: null, verification: "standard", objective: "20/20" },
    { level: 4, retries: "1", verification: "standard", objective: "20/20" },
    { level: 5, retries: "2", verification: "strict", objective: "20/20" },
  ] as const;
  for (const trial of trials) {
    if (trial.level > 1) await panel.getByTestId("duel-next-level").click();
    await panel
      .getByTestId("duel-build-select")
      .selectOption(trial.level === 5 ? "mara-progressed-build" : "current");
    await panel
      .getByTestId("mara-verification")
      .selectOption(trial.verification);
    if (trial.retries !== null)
      await panel.getByTestId("mara-retries").selectOption(trial.retries);
    if (trial.level === 1 || trial.level === 3) {
      await expect(panel.getByTestId("mara-retries")).toBeDisabled();
      await expect(panel.getByTestId("mara-retry-explanation")).toContainText(
        "do not rescue",
      );
    }
    await expect(panel.getByTestId("duel-start")).toBeEnabled();
    await assertDeckBounds(panel, 393);
    await panel.getByTestId("duel-start").click();
    await expect(panel.getByTestId("duel-race")).toBeVisible();
    if (trial.level === 5)
      await expect(panel.getByTestId("duel-race")).toContainText(
        "Mission Critical",
      );
    await assertDeckBounds(panel, 393);
    await page.waitForTimeout(7400);
    await expect(panel.getByTestId("duel-result")).toHaveClass(/won/);
    await expect(panel.getByTestId("duel-result")).toContainText(
      `${trial.objective} deliveries`,
    );
    if (trial.level === 5)
      await expect(panel.getByTestId("duel-race")).toHaveCount(0);
  }
  await page.screenshot({
    path: "output/playwright/round-259-reliability-duels/mara-all-levels-393-200pct.png",
  });
});
