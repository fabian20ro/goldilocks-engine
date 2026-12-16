import { mkdir } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import {
  applyCommand,
  createEstablishedScenarioState,
  createInitialState,
  sealSaveRecord,
} from "../../src/simulation/engine";
import type { SimulationState } from "../../src/simulation/types";

const SAVE_KEY = "goldilocks-simulation-save-v4";

function bedroomState(): SimulationState {
  return createInitialState(138_101);
}

function expansionState(): SimulationState {
  const initial = createEstablishedScenarioState(138_102);
  let state: SimulationState = {
    ...initial,
    resources: { ...initial.resources, money: 100 },
  };
  state = applyCommand(state, {
    type: "BUY_EXPANSION",
    expansionId: "workstation-expansion-i",
  });
  return applyCommand(state, { type: "SET_EXPANSION_ACTIVE", active: true });
}

function researchState(): SimulationState {
  const initial = createEstablishedScenarioState(138_103);
  let state: SimulationState = {
    ...initial,
    resources: { ...initial.resources, money: 100, reputation: 0.2 },
    jobs: { ...initial.jobs, completed: 1 },
  };
  for (const command of [
    { type: "SET_RESEARCH_GOAL", text: "Find durable evidence" },
    { type: "INSPECT_RESEARCH_PROJECT", projectId: "context-reconstruction" },
    { type: "RECRUIT_RESEARCHER", researcherId: "mira-voss" },
    { type: "SET_RESEARCH_TEAM", researcherIds: ["mira-voss"] },
    { type: "START_RESEARCH", projectId: "context-reconstruction" },
  ] as const)
    state = applyCommand(state, command);
  return state;
}

function laboratoryState(): SimulationState {
  const initial = createInitialState(138_104);
  return {
    ...initial,
    laboratory: {
      ...initial.laboratory,
      unlocked: true,
      unlockedAtTick: 0,
      scenarioId: "limited-hardware",
      scenarioUnlockIds: ["limited-hardware"],
      scenarioProgress: {
        ...initial.laboratory.scenarioProgress,
        "limited-hardware": 1,
      },
    },
  };
}

async function seed(page: Page, state: SimulationState, marker: string) {
  await page.addInitScript(
    ({ key, marker: seedMarker, serialized }) => {
      if (sessionStorage.getItem(seedMarker) === "1") return;
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem(key, serialized);
      sessionStorage.setItem(seedMarker, "1");
    },
    {
      key: SAVE_KEY,
      marker,
      serialized: JSON.stringify(sealSaveRecord({ ...state })),
    },
  );
  await page.goto("/");
}

test.beforeAll(async () => {
  await mkdir("output/playwright/round-138", { recursive: true });
});

test("earned workshop scenes transition, persist, and stay distinct", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  const stages = [
    ["bedroom", bedroomState()],
    ["expansion", expansionState()],
    ["research", researchState()],
    ["laboratory", laboratoryState()],
  ] as const;
  const artworkSources = new Set<string>();

  for (const [id, state] of stages) {
    await seed(page, state, `round-138-stage-${id}`);
    const hero = page.getByTestId("workstation-hero");
    await expect(hero).toHaveAttribute("data-workshop-stage", id);
    await expect(hero).toHaveAttribute("data-workstation-state", id);
    await expect(
      page.locator(".pipeline-drawer-trigger .semantic-glyph svg"),
    ).toBeVisible();
    await expect(
      page.locator(".pipeline-module-card .module-code small"),
    ).toHaveCount(0);
    const artwork = hero.locator(".workshop-art");
    await expect(artwork).toBeVisible();
    await expect(artwork).toHaveAttribute("src", /^data:image\/webp;base64,/);
    await expect
      .poll(() =>
        artwork.evaluate((image) => {
          const asset = image as HTMLImageElement;
          return asset.complete && asset.naturalWidth > 0;
        }),
      )
      .toBe(true);
    artworkSources.add((await artwork.getAttribute("src")) ?? "");
    await page.screenshot({
      path: `output/playwright/round-138/workshop-${id}-393.png`,
      animations: "disabled",
    });

    const region = page.locator(".app-scroll-region");
    expect(
      await region.evaluate((node) => node.scrollWidth - node.clientWidth),
    ).toBeLessThanOrEqual(0);
    expect(
      await region.evaluate((node) => node.scrollHeight - node.clientHeight),
    ).toBeLessThanOrEqual(0);
  }

  expect(artworkSources.size).toBe(4);

  await page.reload();
  await expect(page.getByTestId("workstation-hero")).toHaveAttribute(
    "data-workshop-stage",
    "laboratory",
  );
});

test("the workshop scene remains readable at 320px and 200% text", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page, expansionState(), "round-138-expansion-320");
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
  });
  await expect
    .poll(() => page.evaluate(() => document.documentElement.dataset.textScale))
    .toBe("large");
  const hero = page.getByTestId("workstation-hero");
  await expect(hero).toHaveAttribute("data-workshop-stage", "expansion");
  await expect(hero.locator(".workshop-art")).toBeVisible();
  await expect(hero.locator(".workshop-art-meter")).toBeVisible();
  await expect(hero.locator(".workstation-visual-button")).toBeVisible();
  await expect(hero.locator(".workstation-readout")).toBeVisible();
  await page.screenshot({
    path: "output/playwright/round-138/workshop-expansion-320-large.png",
    animations: "disabled",
  });
});
