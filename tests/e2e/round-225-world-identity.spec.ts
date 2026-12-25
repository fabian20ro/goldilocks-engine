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
  return createInitialState(225_001);
}

function expansionState(): SimulationState {
  const initial = createEstablishedScenarioState(225_002);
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
  const initial = createEstablishedScenarioState(225_003);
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
  const initial = createInitialState(225_004);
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
  await mkdir("output/playwright/round-225", { recursive: true });
});

test("each earned stage has its own local artwork and shell identity", async ({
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
  const accentColors = new Set<string>();

  for (const [id, state] of stages) {
    await seed(page, state, `round-225-stage-${id}`);
    const hero = page.getByTestId("workstation-hero");
    await expect(hero).toHaveAttribute("data-workshop-stage", id);
    const artwork = hero.locator(".workshop-art");
    await expect(artwork).toHaveAttribute("src", /^data:image\/webp;base64,/);
    await expect
      .poll(() =>
        artwork.evaluate((image) => {
          const asset = image as HTMLImageElement;
          return asset.complete && asset.naturalWidth >= 2000;
        }),
      )
      .toBe(true);
    artworkSources.add((await artwork.getAttribute("src")) ?? "");
    accentColors.add(
      await page
        .locator(".app-shell")
        .evaluate((node) =>
          getComputedStyle(node).getPropertyValue("--world-accent"),
        ),
    );
    await expect(hero.locator(".workshop-art-bay")).toBeVisible();
    const sceneTrigger = hero.getByRole("button", {
      name: "Inspect workstation state",
    });
    await sceneTrigger.focus();
    await sceneTrigger.click();
    const viewer = page.getByTestId("workshop-art-viewer");
    await expect(viewer).toBeVisible();
    await expect(viewer.locator("img")).toHaveAttribute(
      "alt",
      /Goldilocks Engine .* scene/,
    );
    await viewer.locator("img").screenshot({
      path: `output/playwright/round-225/world-${id}-art-393.png`,
      animations: "disabled",
    });
    await page.screenshot({
      path: `output/playwright/round-225/world-${id}-viewer-393.png`,
      animations: "disabled",
    });
    if (id === "expansion") {
      await viewer.getByRole("button", { name: "Close full scene" }).click();
    } else if (id === "research") {
      await viewer.click({ position: { x: 1, y: 1 } });
    } else {
      await page.keyboard.press("Escape");
    }
    await expect(viewer).toHaveCount(0);
    await expect(sceneTrigger).toBeFocused();
    await page.screenshot({
      path: `output/playwright/round-225/world-${id}-393.png`,
      animations: "disabled",
    });
  }

  expect(artworkSources.size).toBe(4);
  expect(accentColors.size).toBe(4);
  await page.reload();
  await expect(page.getByTestId("workstation-hero")).toHaveAttribute(
    "data-workshop-stage",
    "laboratory",
  );
});

test("large portrait keeps the earned scene readable with motion reduced", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await seed(page, laboratoryState(), "round-225-laboratory-large");
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
  });
  await expect(page.getByTestId("workstation-hero")).toHaveAttribute(
    "data-workshop-stage",
    "laboratory",
  );
  const hero = page.getByTestId("workstation-hero");
  await expect(hero.locator(".workshop-art")).toBeVisible();
  await expect(hero.locator(".workstation-visual-button")).toBeVisible();
  await expect(hero.locator(".workshop-art-meter")).toBeVisible();
  await expect
    .poll(() =>
      hero.locator(".workshop-art").evaluate((image) => {
        const asset = image as HTMLImageElement;
        return asset.complete && asset.naturalWidth >= 2000;
      }),
    )
    .toBe(true);
  const animationName = await hero
    .locator(".workshop-art")
    .evaluate((node) => getComputedStyle(node).animationName);
  expect(animationName).toBe("none");
  const region = page.locator(".app-scroll-region");
  expect(
    await region.evaluate((node) => node.scrollWidth - node.clientWidth),
  ).toBeLessThanOrEqual(0);
  expect(
    await region.evaluate((node) => node.scrollHeight - node.clientHeight),
  ).toBeLessThanOrEqual(0);
  await page.screenshot({
    path: "output/playwright/round-225/world-laboratory-320-large-reduced.png",
    animations: "disabled",
  });
});

test("stage art is bundled for offline reload and replays its arrival motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page, researchState(), "round-225-research-offline");
  const hero = page.getByTestId("workstation-hero");
  const artwork = hero.locator(".workshop-art");
  await expect(hero).toHaveAttribute("data-workshop-stage", "research");
  await expect(artwork).toHaveAttribute("src", /^data:image\/webp;base64,/);
  await expect
    .poll(() =>
      artwork.evaluate((image) => (image as HTMLImageElement).complete),
    )
    .toBe(true);
  const animationName = await artwork.evaluate(
    (node) => getComputedStyle(node).animationName,
  );
  expect(animationName).toBe("world-stage-arrive");
  await page.reload();
  await expect(page.getByTestId("workstation-hero")).toHaveAttribute(
    "data-workshop-stage",
    "research",
  );
  await expect(
    page.getByTestId("workstation-hero").locator(".workshop-art"),
  ).toHaveAttribute("src", /^data:image\/webp;base64,/);
});
