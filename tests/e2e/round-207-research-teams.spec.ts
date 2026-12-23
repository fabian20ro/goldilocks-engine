import { mkdir } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import {
  applyCommand,
  createInitialState,
  sealSaveRecord,
  sealSimulationState,
} from "../../src/simulation/engine";
import { applyLaboratoryMegaprojectRunProgress } from "../../src/simulation/labMegaprojects";
import type { SimulationState } from "../../src/simulation/types";
import { dismissQuickStart } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";

test.beforeAll(async () => {
  await mkdir("output/playwright/round-207", { recursive: true });
});

function establishedTeamsState(): SimulationState {
  const initial = createInitialState(207_101);
  return {
    ...initial,
    resources: { ...initial.resources, money: 100, reputation: 1 },
    research: {
      ...initial.research,
      availableResearcherIds: [],
      recruitedResearcherIds: ["mira-voss", "noor-adebayo", "eli-sato"],
    },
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
      machines: [
        {
          id: "bench-node",
          acquiredAtTick: 0,
          specialization: "reproducibility",
        },
        { id: "parallel-rack", acquiredAtTick: 0, specialization: "research" },
        { id: "evidence-rig", acquiredAtTick: 0, specialization: "delivery" },
      ],
      pipelines: [
        {
          ...initial.laboratory.pipelines[0]!,
          machineIds: ["bench-node"],
        },
        {
          id: "research",
          machineIds: ["parallel-rack"],
          waitingRuns: 0,
          activeRun: null,
          completedRuns: 0,
          failedRuns: 0,
          lastRunTick: null,
        },
        {
          id: "delivery",
          machineIds: ["evidence-rig"],
          waitingRuns: 0,
          activeRun: null,
          completedRuns: 0,
          failedRuns: 0,
          lastRunTick: null,
        },
      ],
      collaboratorIds: ["mira-voss", "noor-adebayo", "eli-sato"],
      infrastructure: {
        ...(initial.laboratory.infrastructure ?? {
          powerTier: 0,
          coolingTier: 0,
          spaceTier: 0,
          mode: "balanced" as const,
          totalInvestment: 0,
          lastActionTick: null,
        }),
        powerTier: 1,
        coolingTier: 1,
        spaceTier: 1,
        totalInvestment: 18,
      },
    },
  };
}

function projectState(mode: "team" | "active" | "choice"): SimulationState {
  let state = establishedTeamsState();
  if (mode === "team") return sealSimulationState(state);
  state = applyCommand(state, {
    type: "START_LAB_MEGAPROJECT",
    projectId: "evidence-atlas",
    leadResearcherId: "mira-voss",
    supportResearcherIds: ["eli-sato"],
  });
  if (mode === "choice") {
    state = {
      ...state,
      laboratory: {
        ...state.laboratory,
        pipelines: state.laboratory.pipelines.map((pipeline) =>
          pipeline.id === "reproducibility"
            ? {
                ...pipeline,
                completedRuns: pipeline.completedRuns + 1,
                lastRunTick: state.tick,
                settledRuns: [
                  ...(pipeline.settledRuns ?? []),
                  {
                    sequence: pipeline.completedRuns + pipeline.failedRuns + 1,
                    completed: true,
                    startedAtTick: state.tick,
                    finishedAtTick: state.tick,
                  },
                ],
              }
            : pipeline,
        ),
      },
    };
    const progress = applyLaboratoryMegaprojectRunProgress(
      state.laboratory,
      "reproducibility",
      true,
      "reproducibility:1",
    );
    state = sealSimulationState({ ...state, laboratory: progress.laboratory });
  }
  return state;
}

async function openTeams(
  page: Page,
  width: number,
  mode: "team" | "active" | "choice",
) {
  await page.setViewportSize({ width, height: 742 });
  await page.addInitScript(
    ({ key, serialized }) => {
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem(key, serialized);
    },
    {
      key: SAVE_KEY,
      serialized: JSON.stringify(
        sealSaveRecord(
          projectState(mode) as unknown as Record<string, unknown>,
        ),
      ),
    },
  );
  await page.goto("/");
  await dismissQuickStart(page);
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Lab", exact: true })
    .click();
  await page.getByRole("tab", { name: "Research teams" }).click();
  await expect(
    page.getByRole("heading", { name: "Megaprojects" }),
  ).toBeVisible();
}

async function assertControlsFit(page: Page) {
  const panel = page.locator(".laboratory-megaprojects");
  const result = await panel
    .locator("button, summary")
    .evaluateAll((controls) =>
      controls.map((control) => {
        const rect = control.getBoundingClientRect();
        const clippedBy: string[] = [];
        let ancestor = control.parentElement;
        while (ancestor && ancestor !== document.body) {
          const style = getComputedStyle(ancestor);
          if (
            style.overflow === "hidden" ||
            style.overflowX === "hidden" ||
            style.overflowY === "hidden" ||
            style.overflow === "clip"
          ) {
            const box = ancestor.getBoundingClientRect();
            if (
              rect.left < box.left - 0.5 ||
              rect.right > box.right + 0.5 ||
              rect.top < box.top - 0.5 ||
              rect.bottom > box.bottom + 0.5
            ) {
              clippedBy.push(ancestor.className || ancestor.tagName);
            }
          }
          ancestor = ancestor.parentElement;
        }
        return {
          label: (control.textContent ?? "").trim(),
          height: rect.height,
          right: rect.right,
          bottom: rect.bottom,
          clippedBy,
        };
      }),
    );
  const viewport = await page.evaluate(() => ({
    width: innerWidth,
    height: innerHeight,
  }));
  expect(result.length).toBeGreaterThan(0);
  expect(result.every((item) => item.label.length > 0)).toBe(true);
  expect(result.every((item) => item.height >= 44)).toBe(true);
  expect(result.every((item) => item.right <= viewport.width + 0.5)).toBe(true);
  expect(result.every((item) => item.bottom <= viewport.height + 0.5)).toBe(
    true,
  );
  expect(result.every((item) => item.clippedBy.length === 0)).toBe(true);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(viewport.width);
}

test("full-screen team selection keeps collaborator labels and hit areas readable", async ({
  page,
}) => {
  await openTeams(page, 393, "team");
  const panel = page.locator(".laboratory-megaprojects");
  await expect(
    panel.getByRole("button", { name: "Mira Voss" }).first(),
  ).toBeVisible();
  await expect(
    panel.getByRole("button", { name: "Noor Adebayo" }).first(),
  ).toBeVisible();
  await expect(
    panel.getByRole("button", { name: "Eli Sato" }).first(),
  ).toBeVisible();
  await assertControlsFit(page);
  await page.screenshot({
    path: "output/playwright/round-207/research-teams-team-393.png",
    fullPage: true,
  });
});

test("active project shows a readable pause action and phase target", async ({
  page,
}) => {
  await openTeams(page, 393, "active");
  const panel = page.locator(".laboratory-megaprojects");
  await expect(
    panel.getByText(/Anchor the claim · reproducibility/),
  ).toBeVisible();
  const pause = panel.getByRole("button", { name: "Pause project" });
  await expect(pause).toBeVisible();
  await assertControlsFit(page);
  await page.screenshot({
    path: "output/playwright/round-207/research-teams-active-393.png",
    fullPage: true,
  });
});

test("choice state keeps both directions and pause reachable", async ({
  page,
}) => {
  await openTeams(page, 393, "choice");
  const panel = page.locator(".laboratory-megaprojects");
  await expect(panel.getByText("Choose one direction")).toBeVisible();
  await expect(
    panel.getByRole("button", { name: "Keep a small slice" }),
  ).toBeVisible();
  await expect(
    panel.getByRole("button", { name: "Widen the slice" }),
  ).toBeVisible();
  await expect(
    panel.getByRole("button", { name: "Pause project" }),
  ).toBeVisible();
  await assertControlsFit(page);
  await page.screenshot({
    path: "output/playwright/round-207/research-teams-choice-393.png",
    fullPage: true,
  });
});

test("320px enlarged text retains team labels, Info, and unclipped controls", async ({
  page,
}) => {
  await openTeams(page, 320, "team");
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
    document.documentElement.dataset.textScale = "large";
  });
  const panel = page.locator(".laboratory-megaprojects");
  await expect(
    panel.getByRole("button", { name: "Mira Voss" }).first(),
  ).toBeVisible();
  const info = panel.locator(".laboratory-megaproject-info > summary");
  await info.click();
  await expect(panel.getByText(/Fit \+ Lab capacity gate/)).toBeVisible();
  const infoCopy = panel.locator(".laboratory-megaproject-info p");
  const infoGeometry = await infoCopy.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    const clippedBy: string[] = [];
    let ancestor = element.parentElement;
    while (ancestor && ancestor !== document.body) {
      const style = getComputedStyle(ancestor);
      if (
        style.overflow === "hidden" ||
        style.overflowX === "hidden" ||
        style.overflowY === "hidden" ||
        style.overflow === "clip"
      ) {
        const box = ancestor.getBoundingClientRect();
        if (
          rect.left < box.left - 0.5 ||
          rect.right > box.right + 0.5 ||
          rect.top < box.top - 0.5 ||
          rect.bottom > box.bottom + 0.5
        ) {
          clippedBy.push(ancestor.className || ancestor.tagName);
        }
      }
      ancestor = ancestor.parentElement;
    }
    return { height: rect.height, clippedBy };
  });
  expect(infoGeometry.height).toBeGreaterThan(0);
  expect(infoGeometry.clippedBy).toEqual([]);
  await assertControlsFit(page);
  await page.screenshot({
    path: "output/playwright/round-207/research-teams-team-320-large.png",
    fullPage: true,
  });
});
