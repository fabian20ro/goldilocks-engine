import { expect, test, type Page } from "@playwright/test";

import {
  createEstablishedScenarioState,
  createInitialAutoJobsState,
  createInitialAutoRoutingState,
  sealSimulationState,
} from "../../src/simulation/engine";
import { openJobsSurface } from "./helpers";

function sixPresetFixture() {
  const initial = createEstablishedScenarioState(177_703);
  const presets = Array.from({ length: 6 }, (_, index) => ({
    id: `preset-${index + 1}`,
    name: `Preset ${index + 1}`,
    slots: initial.slots.map((slot) => ({ ...slot })),
    hardwareId: initial.hardwareId,
    workloadId: initial.workloadId,
    branchEnabled: initial.branchEnabled,
    computeAllocation: initial.computeAllocation,
    memoryReserve: initial.memoryReserve,
    activeExpansionId: initial.activeExpansionId,
  }));
  const state = sealSimulationState({
    ...initial,
    jobs: { ...initial.jobs, completed: 3 },
    resources: { ...initial.resources, money: 20, reputation: 0.2 },
    autoJobs: {
      ...createInitialAutoJobsState(),
      unlocked: true,
      manualCompleted: 3,
      unlockEarnedAtManualCompleted: 3,
      minMarginPercent: 0,
      reserveCash: 1,
    },
    autoRouting: createInitialAutoRoutingState(),
  });
  return { save: JSON.stringify(state), presets };
}

async function seed(page: Page) {
  const fixture = sixPresetFixture();
  await page.addInitScript(({ save, presets }) => {
    localStorage.clear();
    localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    localStorage.setItem("goldilocks-simulation-save-v4", save);
    localStorage.setItem(
      "goldilocks-pipeline-presets-v2",
      JSON.stringify(presets),
    );
  }, fixture);
}

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  test(`six approved presets stay above the navigation rail at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await seed(page);
    await page.goto("/");
    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("button", { name: "Jobs", exact: true })
      .click();
    await openJobsSurface(page, "policy");
    const panel = page.getByTestId("auto-jobs-panel");
    await panel.getByTestId("auto-routing-controls").locator("summary").click();

    const geometry = await page.evaluate(() => {
      const panel = document.querySelector<HTMLElement>(
        "[data-testid=auto-jobs-panel]",
      );
      const nav = document.querySelector<HTMLElement>(".bottom-nav");
      const cards = [
        ...document.querySelectorAll<HTMLElement>(".auto-routing-preset"),
      ];
      return {
        panelBottom: panel?.getBoundingClientRect().bottom ?? -1,
        navTop: nav?.getBoundingClientRect().top ?? innerHeight,
        cardBottoms: cards.map((card) => card.getBoundingClientRect().bottom),
        cardHeights: cards.map((card) => card.getBoundingClientRect().height),
      };
    });
    expect(geometry.panelBottom).toBeLessThanOrEqual(geometry.navTop + 1);
    expect(geometry.cardHeights).toHaveLength(6);
    for (const height of geometry.cardHeights)
      expect(height).toBeGreaterThanOrEqual(44);
    for (const bottom of geometry.cardBottoms)
      expect(bottom).toBeLessThanOrEqual(geometry.navTop + 1);
  });
}
