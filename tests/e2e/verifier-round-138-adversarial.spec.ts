import { expect, test, type Page } from "@playwright/test";
import {
  applyCommand,
  createEstablishedScenarioState,
  createInitialState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";

function stageState(
  stage: "bedroom" | "expansion" | "research" | "laboratory",
) {
  if (stage === "bedroom") return createInitialState(138_901);
  if (stage === "laboratory") {
    const initial = createInitialState(138_904);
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
  const initial = createEstablishedScenarioState(138_902);
  let state = {
    ...initial,
    resources: { ...initial.resources, money: 100, reputation: 0.2 },
    jobs: { ...initial.jobs, completed: 1 },
  };
  if (stage === "expansion") {
    state = applyCommand(state, {
      type: "BUY_EXPANSION",
      expansionId: "workstation-expansion-i",
    });
    return applyCommand(state, { type: "SET_EXPANSION_ACTIVE", active: true });
  }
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

async function seed(page: Page, stage: string) {
  await page.addInitScript(
    ({ key, marker, serialized }) => {
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      if (sessionStorage.getItem(marker) !== "1") {
        localStorage.setItem(key, serialized);
        sessionStorage.setItem(marker, "1");
      }
    },
    {
      key: SAVE_KEY,
      marker: `verifier-round-138-${stage}`,
      serialized: JSON.stringify(
        sealSaveRecord({ ...stageState(stage as never) }),
      ),
    },
  );
}

async function assertDeck(page: Page) {
  const geometry = await page.evaluate(() => {
    const region = document.querySelector<HTMLElement>(".app-scroll-region");
    const nav = document.querySelector<HTMLElement>(".bottom-nav");
    const navTop = nav?.getBoundingClientRect().top ?? innerHeight;
    const controls = [
      ...document.querySelectorAll<HTMLElement>(
        ".app-scroll-region button, .app-scroll-region input, .app-scroll-region select, .app-scroll-region summary",
      ),
    ].filter((control) => {
      const style = getComputedStyle(control);
      const box = control.getBoundingClientRect();
      return (
        style.display !== "none" &&
        style.visibility !== "hidden" &&
        box.width > 0 &&
        box.height > 0
      );
    });
    const nestedScrollers = [
      ...document.querySelectorAll<HTMLElement>(".app-scroll-region *"),
    ].filter((element) => {
      const style = getComputedStyle(element);
      return (
        (style.overflowY === "auto" || style.overflowY === "scroll") &&
        element.scrollHeight > element.clientHeight + 1
      );
    });
    return {
      overflowX: region ? region.scrollWidth - region.clientWidth : -1,
      overflowY: region ? region.scrollHeight - region.clientHeight : -1,
      clipped: controls
        .filter(
          (control) => control.getBoundingClientRect().bottom > navTop + 1,
        )
        .map(
          (control) =>
            control.getAttribute("aria-label") || control.textContent?.trim(),
        ),
      nestedScrollers: nestedScrollers.map((element) =>
        String(element.className),
      ),
    };
  });
  expect(geometry.overflowX).toBeLessThanOrEqual(0);
  expect(geometry.overflowY).toBeLessThanOrEqual(0);
  expect(geometry.clipped).toEqual([]);
  expect(geometry.nestedScrollers).toEqual([]);

  const drawer = page.locator(".pipeline-drawer-trigger");
  await expect(drawer).toBeVisible();
  const box = await drawer.boundingBox();
  expect(box?.width).toBeGreaterThanOrEqual(44);
  expect(box?.height).toBeGreaterThanOrEqual(44);
  await expect(drawer.locator(".semantic-glyph svg")).toBeVisible();
  await expect(page.locator(".build-library-trigger")).toBeHidden();
}

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  for (const stage of [
    "bedroom",
    "expansion",
    "research",
    "laboratory",
  ] as const) {
    test(`stage ${stage} keeps the narrow deck truthful after reload at ${viewport.width}px`, async ({
      page,
    }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) =>
        errors.push(`pageerror: ${error.message}`),
      );
      page.on("console", (message) => {
        if (message.type() === "error")
          errors.push(`console: ${message.text()}`);
      });
      await page.setViewportSize(viewport);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await seed(page, stage);
      await page.goto("/");

      const hero = page.getByTestId("workstation-hero");
      await expect(hero).toHaveAttribute("data-workshop-stage", stage);
      await expect(hero).toHaveAttribute("data-workstation-state", stage);
      await expect(hero).toHaveAttribute(
        "aria-label",
        new RegExp(`Interactive workstation, `),
      );
      await expect(hero.locator(".workshop-art")).toBeVisible();
      await expect(hero.locator(".workshop-art")).toHaveAttribute(
        "src",
        /^data:image\/webp;base64,/,
      );
      await assertDeck(page);

      await page.reload();
      await expect(page.getByTestId("workstation-hero")).toHaveAttribute(
        "data-workshop-stage",
        stage,
      );
      await assertDeck(page);
      expect(errors).toEqual([]);
    });
  }
}
