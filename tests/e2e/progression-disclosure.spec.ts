import { mkdir } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import {
  applyCommand,
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";

test.describe("progressive disclosure and visual progression", () => {
  test.beforeAll(async () => {
    await mkdir("output/playwright/round-214", { recursive: true });
  });

  test("fresh run exposes one next gate and an optional locked preview", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    await page.goto("/");
    await page.getByRole("button", { name: "Dismiss tutorial" }).click();

    const hero = page.getByTestId("workstation-hero");
    await expect(hero).toHaveAttribute("data-workshop-stage", "bedroom");
    await expect(page.getByTestId("next-unlock")).toContainText("Earn");
    await expect(page.getByTestId("next-unlock")).toContainText(
      "0/1 settlement",
    );
    await expect(page.getByTestId("workstation-stage-steps")).toBeVisible();
    await page.screenshot({
      path: "output/playwright/round-214/progression-fresh-393.png",
      animations: "disabled",
      fullPage: true,
    });

    const map = page.getByTestId("feature-unlock-map");
    await expect(map.locator(".progression-feature-locked")).toHaveCount(7);
    await map.locator("summary").click();
    await expect(map.locator(".progression-discovery-popover")).toBeVisible();
    await expect(map).toContainText("Research");
    await expect(map).toContainText("Exit + one research result");
    await page.screenshot({
      path: "output/playwright/round-214/progression-lock-map-393.png",
      animations: "disabled",
      fullPage: true,
    });
    await page.getByRole("button", { name: "Research", exact: true }).click();
    await expect(
      page.getByText("Research is not recognized yet."),
    ).toBeVisible();
    await page.screenshot({
      path: "output/playwright/round-214/progression-research-locked-393.png",
      animations: "disabled",
      fullPage: true,
    });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  });

  test("milestone buttons share one readable requirement panel", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    await page.goto("/");
    await page.getByRole("button", { name: "Dismiss tutorial" }).click();

    const map = page.getByTestId("feature-unlock-map");
    await map.locator("summary").click();
    const milestones = map.locator(".progression-feature-button");
    await expect(milestones).toHaveCount(8);
    await expect(map.getByTestId("selected-unlock-detail")).toContainText(
      "Settle one safe starter job",
    );

    await milestones.filter({ hasText: "Research" }).click();
    await expect(map.getByTestId("selected-unlock-detail")).toContainText(
      "First Recognition",
    );
    await expect(map.locator(".progression-feature-detail")).toHaveCount(1);
    await expect(map.locator(".progression-feature-button")).toHaveCount(8);
  });

  test("first paid module creates a visible earned layer before the expansion", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    const initial = createEstablishedScenarioState(214_100);
    const state = {
      ...initial,
      jobs: { ...initial.jobs, completed: 1 },
      resources: { ...initial.resources, money: 8 },
      ownedModuleIds: [...initial.ownedModuleIds, "precision-cleaner"],
      slots: initial.slots.map((slot) =>
        slot.slotId === "prepare"
          ? { ...slot, moduleId: "precision-cleaner" }
          : slot,
      ),
    };
    await page.addInitScript(
      ({ key, serialized }) => {
        localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
        localStorage.setItem(key, serialized);
      },
      { key: SAVE_KEY, serialized: JSON.stringify(sealSaveRecord(state)) },
    );
    await page.goto("/");
    await expect(page.getByTestId("workstation-hero")).toHaveAttribute(
      "data-workshop-stage",
      "bedroom",
    );
    await expect(page.getByTestId("workstation-hero")).toHaveAttribute(
      "data-workstation-upgrade",
      "true",
    );
    await expect(page.getByTestId("next-unlock")).toContainText(/Expand/i);
    await page.screenshot({
      path: "output/playwright/round-214/progression-first-module-393.png",
      animations: "disabled",
      fullPage: true,
    });
  });

  test("earned expansion keeps the room art, progress rail, and concrete next gate after reload", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 693 });
    const established = createEstablishedScenarioState(214_101);
    let state = {
      ...established,
      resources: { ...established.resources, money: 100 },
    };
    state = applyCommand(state, {
      type: "BUY_EXPANSION",
      expansionId: "workstation-expansion-i",
    });
    state = applyCommand(state, { type: "SET_EXPANSION_ACTIVE", active: true });
    state = applyCommand(state, {
      type: "BUY_MODULE",
      moduleId: "precision-cleaner",
    });
    state = applyCommand(state, {
      type: "PLACE_MODULE",
      moduleId: "precision-cleaner",
      slotId: "process-4",
    });
    state = {
      ...state,
      jobs: { ...state.jobs, completed: 1 },
      resources: { ...state.resources, money: 7 },
    };
    await page.addInitScript(
      ({ key, serialized }) => {
        localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
        localStorage.setItem(key, serialized);
      },
      {
        key: SAVE_KEY,
        serialized: JSON.stringify(
          sealSaveRecord({
            ...state,
            resources: { ...state.resources, money: 7 },
          }),
        ),
      },
    );
    await page.goto("/");
    await expect(page.getByTestId("workstation-hero")).toHaveAttribute(
      "data-workshop-stage",
      "expansion",
    );
    await expect(page.getByTestId("workstation-stage-steps")).toContainText(
      /Bench/i,
    );
    await expect(page.getByTestId("next-unlock")).toContainText(/Research/i);
    await page.screenshot({
      path: "output/playwright/round-214/progression-advanced-320.png",
      animations: "disabled",
      fullPage: true,
    });
    await page.reload();
    await expect(page.getByTestId("workstation-hero")).toHaveAttribute(
      "data-workshop-stage",
      "expansion",
    );
    await expect(page.getByTestId("feature-unlock-map")).toBeVisible();
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "32px";
    });
    await page.getByTestId("feature-unlock-map").locator("summary").click();
    await expect(
      page
        .getByTestId("feature-unlock-map")
        .locator(".progression-discovery-popover"),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  });

  test("late laboratory milestone adds a distinct physical room layer", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    const initial = createEstablishedScenarioState(214_102);
    const state = {
      ...initial,
      hardwareId: "used-gpu",
      ownedHardwareIds: [...initial.ownedHardwareIds, "used-gpu"],
      laboratory: {
        ...initial.laboratory,
        unlocked: true,
        unlockedAtTick: initial.tick,
        scenarioId: "limited-hardware",
        scenarioUnlockIds: ["limited-hardware"],
        scenarioProgress: {
          ...initial.laboratory.scenarioProgress,
          "limited-hardware": 1,
        },
      },
    };
    await page.addInitScript(
      ({ key, serialized }) => {
        localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
        localStorage.setItem(key, serialized);
      },
      { key: SAVE_KEY, serialized: JSON.stringify(sealSaveRecord(state)) },
    );
    await page.goto("/");
    await expect(page.getByTestId("workstation-hero")).toHaveAttribute(
      "data-workshop-stage",
      "laboratory",
    );
    await expect(page.locator(".workstation-stage .rig-layer-lab")).toHaveCSS(
      "display",
      "block",
    );
    await page.screenshot({
      path: "output/playwright/round-214/progression-late-lab-393.png",
      animations: "disabled",
      fullPage: true,
    });
  });
});
