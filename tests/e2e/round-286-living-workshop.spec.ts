import { mkdir } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import {
  applyCommand,
  createEstablishedScenarioState,
  createInitialState,
  sealSaveRecord,
  tick,
} from "../../src/simulation/engine";
import type { SimulationState } from "../../src/simulation/types";
import { chooseSimulationSpeed, dismissQuickStart } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const CAPTURE_DIR = "output/playwright/round-286-living-workshop-after";

async function seed(page: Page, state: unknown) {
  await page.addInitScript(
    ({ key, serialized }) => {
      localStorage.setItem(key, serialized);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    { key: SAVE_KEY, serialized: JSON.stringify(state) },
  );
}

test.describe("round 286 living workshop", () => {
  test.beforeAll(async () => {
    await mkdir(CAPTURE_DIR, { recursive: true });
  });

  test("binds monitors, fan, operator hands, and reward cue to live state", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    const source = createEstablishedScenarioState(286_001);
    await seed(page, sealSaveRecord({ ...source }));
    await page.goto("/");
    await dismissQuickStart(page);

    const hero = page.getByTestId("workstation-hero");
    const life = page.getByTestId("workshop-life");
    await expect(hero).toHaveAttribute("data-workshop-life-state", "idle");
    await expect(life.locator(".workshop-life-monitor")).toHaveCount(1);
    await expect(life.locator(".workshop-life-hands")).toHaveCount(1);
    await expect(
      page.getByTestId("workstation-equipment").locator(".hardware-fan-hub"),
    ).toHaveCount(1);
    await expect
      .poll(() =>
        hero
          .locator(".workshop-art")
          .evaluate((element) =>
            element
              .getAnimations()
              .every((animation) => animation.playState === "finished"),
          ),
      )
      .toBe(true);
    const artworkBox = await hero.locator(".workshop-art").boundingBox();
    const registrationBox = await life
      .locator(".workshop-life-registration")
      .boundingBox();
    expect(artworkBox).not.toBeNull();
    expect(registrationBox).not.toBeNull();
    expect(Math.abs(registrationBox!.x - artworkBox!.x)).toBeLessThan(1);
    expect(Math.abs(registrationBox!.y - artworkBox!.y)).toBeLessThan(1);
    expect(Math.abs(registrationBox!.width - artworkBox!.width)).toBeLessThan(
      1,
    );
    expect(Math.abs(registrationBox!.height - artworkBox!.height)).toBeLessThan(
      1,
    );
    await page.screenshot({
      path: `${CAPTURE_DIR}/idle-bedroom-393.png`,
      animations: "disabled",
    });

    const queued = applyCommand(source, { type: "QUEUE_JOBS", count: 1 });
    const active = tick(queued, 1);
    await seed(page, sealSaveRecord({ ...active }));
    await page.reload();
    await dismissQuickStart(page);
    await expect(hero).toHaveAttribute(
      "data-workshop-life-state",
      "processing",
    );
    await expect(
      page
        .getByTestId("workstation-equipment")
        .locator(".hardware-fan-blades")
        .first(),
    ).toHaveCSS("animation-name", "hardware-fan-spin");
    await expect(life.locator(".workshop-life-hands")).toHaveCSS(
      "animation-name",
      "workshop-life-hands-type",
    );
    await page.screenshot({
      path: `${CAPTURE_DIR}/processing-bedroom-393.png`,
      animations: "disabled",
    });

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    await expect(
      page
        .getByTestId("workstation-equipment")
        .locator(".hardware-fan-blades")
        .first(),
    ).toHaveCSS("animation-name", "none");
    await expect(life.locator(".workshop-life-monitor-main")).toBeVisible();
    await page.screenshot({
      path: `${CAPTURE_DIR}/processing-reduced-393.png`,
      animations: "disabled",
    });
  });

  test("keeps room transformations visible across earned stages", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    const source = createEstablishedScenarioState(286_002);
    let expansionState: SimulationState = {
      ...source,
      resources: { ...source.resources, money: 100 },
    };
    expansionState = applyCommand(expansionState, {
      type: "BUY_EXPANSION",
      expansionId: "workstation-expansion-i",
    });
    expansionState = applyCommand(expansionState, {
      type: "SET_EXPANSION_ACTIVE",
      active: true,
    });
    let researchState: SimulationState = {
      ...createEstablishedScenarioState(286_003),
      resources: { ...source.resources, money: 100, reputation: 0.2 },
      jobs: { ...source.jobs, completed: 1 },
    };
    for (const command of [
      { type: "SET_RESEARCH_GOAL", text: "Find durable evidence" },
      { type: "INSPECT_RESEARCH_PROJECT", projectId: "context-reconstruction" },
      { type: "RECRUIT_RESEARCHER", researcherId: "mira-voss" },
      { type: "SET_RESEARCH_TEAM", researcherIds: ["mira-voss"] },
      { type: "START_RESEARCH", projectId: "context-reconstruction" },
    ] as const)
      researchState = applyCommand(researchState, command);
    const laboratoryInitial = createInitialState(286_004);
    const stages = [
      ["expansion", expansionState],
      ["research", researchState],
      [
        "laboratory",
        {
          ...laboratoryInitial,
          hardwareId: "workstation-gpu",
          ownedHardwareIds: [
            ...laboratoryInitial.ownedHardwareIds,
            "workstation-gpu",
          ],
          laboratory: {
            ...laboratoryInitial.laboratory,
            unlocked: true,
            unlockedAtTick: 0,
            scenarioId: "limited-hardware",
            scenarioUnlockIds: ["limited-hardware"],
            scenarioProgress: {
              ...laboratoryInitial.laboratory.scenarioProgress,
              "limited-hardware": 1,
            },
          },
        },
      ],
    ] as const;

    await seed(
      page,
      sealSaveRecord(stages[0]![1] as unknown as Record<string, unknown>),
    );
    await page.goto("/");
    const appUrl = page.url();
    const browser = page.context().browser();
    if (!browser) throw new Error("Expected a browser for stage captures");
    for (const [stage, state] of stages) {
      const context = await browser.newContext({
        viewport: { width: 393, height: 742 },
      });
      const stagePage = await context.newPage();
      await stagePage.addInitScript(
        ({ key, serialized }) => {
          localStorage.setItem(key, serialized);
          localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
        },
        {
          key: SAVE_KEY,
          serialized: JSON.stringify(
            sealSaveRecord(state as unknown as Record<string, unknown>),
          ),
        },
      );
      await stagePage.goto(appUrl);
      await dismissQuickStart(stagePage);
      const hero = stagePage.getByTestId("workstation-hero");
      await expect(hero).toHaveAttribute("data-workshop-stage", stage);
      await expect(stagePage.getByTestId("workshop-life")).toHaveAttribute(
        "data-workshop-life-state",
        "idle",
      );
      await stagePage.screenshot({
        path: `${CAPTURE_DIR}/${stage}-393.png`,
        animations: "disabled",
      });
      await context.close();
    }

    await page.setViewportSize({ width: 1366, height: 768 });
    await page.screenshot({
      path: `${CAPTURE_DIR}/expansion-1366.png`,
      animations: "disabled",
    });
  });

  test("keeps the life layer inside the narrow large-text deck", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 693 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const state = createEstablishedScenarioState(286_003);
    await seed(page, sealSaveRecord({ ...state }));
    await page.goto("/");
    await dismissQuickStart(page);
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "32px";
      document.documentElement.dataset.textScale = "large";
    });
    const hero = page.getByTestId("workstation-hero");
    const layer = page.getByTestId("workshop-life");
    await expect(layer).toBeVisible();
    const bounds = await layer.evaluate((element) => {
      const parent = element.parentElement!.getBoundingClientRect();
      const box = element.getBoundingClientRect();
      return {
        left: box.left >= parent.left,
        right: box.right <= parent.right,
        top: box.top >= parent.top,
        bottom: box.bottom <= parent.bottom,
      };
    });
    expect(bounds).toEqual({
      left: true,
      right: true,
      top: true,
      bottom: true,
    });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await expect(hero).toHaveAttribute("data-workshop-life-state", "idle");
    await page.screenshot({
      path: `${CAPTURE_DIR}/idle-large-320.png`,
      animations: "disabled",
    });
  });

  test("shows a transient room response after a real settlement", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    const source = createEstablishedScenarioState(285_105);
    await seed(page, sealSaveRecord({ ...source }));
    await page.goto("/");
    await dismissQuickStart(page);
    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("button", { name: "Jobs", exact: true })
      .click();
    await page.locator("button.queue-one").click();
    await chooseSimulationSpeed(page, "64×");
    await expect(page.getByTestId("progress-toast")).toHaveAttribute(
      "data-progress-kind",
      "settlement",
      { timeout: 15_000 },
    );
    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("button", { name: "Build", exact: true })
      .click();
    await expect(page.getByTestId("workshop-life")).toHaveAttribute(
      "data-workshop-life-state",
      "reward",
    );
    await expect(page.locator(".workshop-life-reward-spark")).toHaveCSS(
      "animation-name",
      "workshop-life-reward",
    );
    await page.screenshot({
      path: `${CAPTURE_DIR}/reward-393.png`,
      animations: "disabled",
    });
  });

  test("opens the same live scene in an immersive artwork viewer", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    const source = createEstablishedScenarioState(286_006);
    const active = tick(
      applyCommand(source, { type: "QUEUE_JOBS", count: 1 }),
      1,
    );
    await seed(page, sealSaveRecord({ ...active }));
    await page.goto("/");
    await dismissQuickStart(page);
    const hero = page.getByTestId("workstation-hero");
    const heroBox = await hero.boundingBox();
    await hero
      .getByRole("button", { name: "Inspect workstation state" })
      .click();
    const viewer = page.getByTestId("workshop-art-viewer");
    const scene = page.getByTestId("workshop-art-viewer-scene");
    const life = viewer.getByTestId("workshop-life");
    await expect(viewer).toBeVisible();
    await expect(life).toHaveAttribute(
      "data-workshop-life-state",
      "processing",
    );
    await expect(life.locator(".workshop-life-monitor-main")).toBeVisible();
    const viewerArtworkBox = await scene.locator("img").boundingBox();
    const viewerRegistrationBox = await life
      .locator(".workshop-life-registration")
      .boundingBox();
    expect(viewerArtworkBox).not.toBeNull();
    expect(viewerRegistrationBox).not.toBeNull();
    expect(
      Math.abs(viewerRegistrationBox!.x - viewerArtworkBox!.x),
    ).toBeLessThan(1);
    expect(
      Math.abs(viewerRegistrationBox!.y - viewerArtworkBox!.y),
    ).toBeLessThan(1);
    expect(
      Math.abs(viewerRegistrationBox!.width - viewerArtworkBox!.width),
    ).toBeLessThan(1);
    expect(
      Math.abs(viewerRegistrationBox!.height - viewerArtworkBox!.height),
    ).toBeLessThan(1);
    const sceneBox = await scene.boundingBox();
    expect(heroBox).not.toBeNull();
    expect(sceneBox).not.toBeNull();
    expect(sceneBox!.height).toBeGreaterThan(heroBox!.height * 1.5);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollHeight <= innerHeight,
      ),
    ).toBe(true);
    await page.screenshot({
      path: `${CAPTURE_DIR}/immersive-processing-1366.png`,
      animations: "disabled",
    });
    await page.getByRole("button", { name: "Close full scene" }).click();
    await expect(viewer).toBeHidden();
    await page.setViewportSize({ width: 393, height: 742 });
    await hero
      .getByRole("button", { name: "Inspect workstation state" })
      .click();
    await expect(page.getByTestId("workshop-art-viewer-scene")).toBeVisible();
    await page.screenshot({
      path: `${CAPTURE_DIR}/immersive-processing-393.png`,
      animations: "disabled",
    });
    await page.getByRole("button", { name: "Close full scene" }).click();
  });

  test("records a short rendered animation preview from the viewer", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    const source = createEstablishedScenarioState(286_007);
    const active = tick(
      applyCommand(source, { type: "QUEUE_JOBS", count: 1 }),
      1,
    );
    await seed(page, sealSaveRecord({ ...active }));
    await page.goto("/");
    await dismissQuickStart(page);
    await page
      .getByRole("button", { name: "Inspect workstation state" })
      .click();
    const browser = page.context().browser();
    if (!browser) throw new Error("Expected a browser for animation preview");
    const previewContext = await browser.newContext({
      viewport: { width: 393, height: 742 },
      recordVideo: { dir: `${CAPTURE_DIR}/preview` },
    });
    const previewPage = await previewContext.newPage();
    await previewPage.addInitScript(
      ({ key, serialized }) => {
        localStorage.setItem(key, serialized);
        localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      },
      {
        key: SAVE_KEY,
        serialized: JSON.stringify(sealSaveRecord({ ...active })),
      },
    );
    await previewPage.goto(page.url());
    await dismissQuickStart(previewPage);
    await previewPage
      .getByRole("button", { name: "Inspect workstation state" })
      .click();
    await expect(
      previewPage
        .getByTestId("workshop-art-viewer")
        .getByTestId("workshop-life")
        .locator(".workshop-life-hands"),
    ).toHaveCSS("animation-name", "workshop-life-hands-type");
    await previewPage.waitForTimeout(1200);
    await previewContext.close();
  });
});
