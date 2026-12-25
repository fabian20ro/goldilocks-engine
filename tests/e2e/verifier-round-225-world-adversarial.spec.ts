import { expect, test, type Page } from "@playwright/test";
import {
  applyCommand,
  createEstablishedScenarioState,
  createInitialState,
  sealSaveRecord,
} from "../../src/simulation/engine";
import type { SimulationState } from "../../src/simulation/types";

const SAVE_KEY = "goldilocks-simulation-save-v4";

function laboratoryState(): SimulationState {
  const initial = createInitialState(225_901);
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

function researchState(): SimulationState {
  const initial = createEstablishedScenarioState(225_902);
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
  ] as const) {
    state = applyCommand(state, command);
  }
  return state;
}

async function seed(page: Page, state: SimulationState) {
  await page.addInitScript(
    ({ key, serialized }) => {
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem(key, serialized);
    },
    { key: SAVE_KEY, serialized: JSON.stringify(sealSaveRecord({ ...state })) },
  );
  await page.goto("/");
}

async function assertNoViewportOverflow(page: Page) {
  const geometry = await page.evaluate(() => ({
    documentWidth: document.documentElement.scrollWidth,
    viewportWidth: window.innerWidth,
    documentHeight: document.documentElement.scrollHeight,
    viewportHeight: window.innerHeight,
  }));
  expect(geometry.documentWidth).toBeLessThanOrEqual(geometry.viewportWidth);
  expect(geometry.documentHeight).toBeLessThanOrEqual(geometry.viewportHeight);
}

test("full-scene viewer stays bounded and returns focus at 320px large text", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await seed(page, laboratoryState());
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
  });

  const trigger = page.getByRole("button", {
    name: "Inspect workstation state",
  });
  await trigger.click();
  const dialog = page.getByTestId("workshop-art-viewer");
  await expect(dialog).toHaveAttribute("aria-modal", "true");
  await expect(
    dialog.getByRole("heading", { name: "Local lab" }),
  ).toBeVisible();
  const close = dialog.getByRole("button", { name: "Close full scene" });
  await expect(close).toBeFocused();
  const card = dialog.locator(".workshop-art-viewer-card");
  const image = dialog.locator("img");
  const [cardBox, imageBox, closeBox] = await Promise.all([
    card.boundingBox(),
    image.boundingBox(),
    close.boundingBox(),
  ]);
  expect(cardBox).not.toBeNull();
  expect(imageBox).not.toBeNull();
  expect(closeBox).not.toBeNull();
  expect(cardBox!.x).toBeGreaterThanOrEqual(0);
  expect(cardBox!.x + cardBox!.width).toBeLessThanOrEqual(320);
  expect(cardBox!.y).toBeGreaterThanOrEqual(0);
  expect(cardBox!.y + cardBox!.height).toBeLessThanOrEqual(693);
  expect(imageBox!.width).toBeGreaterThan(0);
  expect(imageBox!.height).toBeGreaterThan(0);
  expect(closeBox!.width).toBeGreaterThanOrEqual(44);
  expect(closeBox!.height).toBeGreaterThanOrEqual(44);
  expect(
    await dialog
      .locator("img")
      .evaluate((node) => getComputedStyle(node).animationName),
  ).toBe("none");
  await assertNoViewportOverflow(page);

  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await assertNoViewportOverflow(page);
});

test("viewer close paths work at normal portrait size and never create network art dependencies", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  const imageRequests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("workshop-stage"))
      imageRequests.push(request.url());
  });
  await seed(page, researchState());
  const trigger = page.getByRole("button", {
    name: "Inspect workstation state",
  });
  await trigger.click();
  const dialog = page.getByTestId("workshop-art-viewer");
  await expect(
    dialog.getByRole("heading", { name: "Research studio" }),
  ).toBeVisible();
  await expect(dialog.locator("img")).toHaveAttribute(
    "src",
    /^data:image\/webp;base64,/,
  );
  expect(imageRequests).toEqual([]);
  await dialog.click({ position: { x: 1, y: 1 } });
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();

  await trigger.click();
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Close full scene" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await assertNoViewportOverflow(page);
});

test("stage selector does not leak a future scene from partial or malformed progress", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  const initial = createInitialState(225_903);
  const partialResearch: SimulationState = {
    ...initial,
    laboratory: { ...initial.laboratory, unlocked: false },
    research: {
      ...initial.research,
      activeProject: null,
      frontier: { ...initial.research.frontier, completedProjectIds: [] },
    },
    ownedExpansionIds: [],
    activeExpansionId: null,
    hardwareId: "bedroom-cpu",
    ownedHardwareIds: ["bedroom-cpu"],
  };
  await seed(page, partialResearch);
  await expect(page.getByTestId("workstation-hero")).toHaveAttribute(
    "data-workshop-stage",
    "bedroom",
  );
  await page.reload();
  await expect(page.getByTestId("workstation-hero")).toHaveAttribute(
    "data-workshop-stage",
    "bedroom",
  );
  await assertNoViewportOverflow(page);
});

test("offline reload keeps a bundled earned scene available", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page, laboratoryState());
  const workerReady = page.waitForFunction(
    () => Boolean(navigator.serviceWorker?.controller),
    null,
    { timeout: 10_000 },
  );
  await workerReady.catch(() => undefined);
  await page.context().setOffline(true);
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("workstation-hero")).toHaveAttribute(
    "data-workshop-stage",
    "laboratory",
  );
  await expect(
    page.getByTestId("workstation-hero").locator(".workshop-art"),
  ).toHaveAttribute("src", /^data:image\/webp;base64,/);
  await page.context().setOffline(false);
});
