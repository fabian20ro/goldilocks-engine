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
  await mkdir("output/playwright/round-208", { recursive: true });
});

function establishedState(): SimulationState {
  const initial = createInitialState(208_101);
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

function projectState(
  mode: "blocked" | "choice" | "paused" | "completed",
): SimulationState {
  let state = establishedState();
  if (mode === "blocked") {
    state = {
      ...state,
      laboratory: {
        ...state.laboratory,
        pipelines: state.laboratory.pipelines.filter(
          (pipeline) => pipeline.id !== "research",
        ),
      },
    };
    return sealSimulationState(state);
  }

  state = applyCommand(state, {
    type: "START_LAB_MEGAPROJECT",
    projectId: "evidence-atlas",
    leadResearcherId: "mira-voss",
    supportResearcherIds: ["eli-sato"],
  });
  if (mode === "paused") {
    state = applyCommand(state, {
      type: "PAUSE_LAB_MEGAPROJECT",
      projectId: "evidence-atlas",
    });
    return state;
  }

  const credit = (pipelineId: "reproducibility" | "research", key: string) => {
    state = {
      ...state,
      laboratory: {
        ...state.laboratory,
        pipelines: state.laboratory.pipelines.map((pipeline) =>
          pipeline.id === pipelineId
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
      pipelineId,
      true,
      key,
    );
    state = sealSimulationState({ ...state, laboratory: progress.laboratory });
  };

  credit("reproducibility", "reproducibility:1");
  if (mode === "choice") return state;
  state = applyCommand(state, {
    type: "CHOOSE_LAB_MEGAPROJECT",
    projectId: "evidence-atlas",
    choiceId: "atlas-small-slice",
  });
  credit("research", "research:1");
  state = applyCommand(state, {
    type: "CHOOSE_LAB_MEGAPROJECT",
    projectId: "evidence-atlas",
    choiceId: "atlas-lock-seed",
  });
  credit("reproducibility", "reproducibility:2");
  state = applyCommand(state, {
    type: "CHOOSE_LAB_MEGAPROJECT",
    projectId: "evidence-atlas",
    choiceId: "atlas-open-protocol",
  });
  return state;
}

async function openTeams(
  page: Page,
  mode: "blocked" | "choice" | "paused" | "completed",
) {
  await page.setViewportSize({ width: 393, height: 742 });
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
  return page.locator(".laboratory-megaprojects");
}

test("blocked prerequisites expose the next actionable blocker", async ({
  page,
}) => {
  const panel = await openTeams(page, "blocked");
  await panel.getByRole("button", { name: /Grid/ }).click();
  await expect(panel.getByText("Next blocker")).toBeVisible();
  await expect(panel.getByText("Next blocker")).toHaveCount(1);
  await expect(panel.getByText(/Add the Research Pipeline/)).toBeVisible();
  await expect(
    panel.getByRole("button", { name: "Cannot start" }),
  ).toBeDisabled();
  await expect(panel.getByRole("button", { name: "Choose team" })).toHaveCount(
    0,
  );
});

test("choice, pause, and resume remain playable from the player UI", async ({
  page,
}) => {
  const panel = await openTeams(page, "choice");
  await expect(panel.getByText("Team fit 100%")).toBeVisible();
  await panel.getByRole("button", { name: "Keep a small slice" }).click();
  await expect(
    panel
      .getByLabel("Evidence Atlas progress")
      .getByText("Map the unknowns", { exact: true }),
  ).toBeVisible();
  await panel.getByRole("button", { name: "Pause project" }).click();
  await expect(
    panel.getByRole("button", { name: "Resume project" }),
  ).toBeVisible();
  await panel.getByRole("button", { name: "Resume project" }).click();
  await expect(
    panel.locator(".laboratory-megaproject-target strong"),
  ).toContainText("Map the unknowns");
  await expect(
    panel.getByRole("button", { name: "Pause project" }),
  ).toBeVisible();
});

test("completed projects keep the final reward and team fit visible", async ({
  page,
}) => {
  const panel = await openTeams(page, "completed");
  await panel.getByRole("button", { name: /Atlas/ }).click();
  await expect(panel.getByText("Final reward")).toBeVisible();
  await expect(panel.getByText("Open protocol · method + trust")).toBeVisible();
  await expect(panel.getByText("Team fit 100%")).toBeVisible();
  await panel.getByRole("button", { name: /Grid/ }).click();
  await expect(panel.getByText("Adaptive Grid")).toBeVisible();
  await panel.getByRole("button", { name: /Atlas/ }).click();
  await expect(panel.getByText("Open protocol · method + trust")).toBeVisible();
  await page.screenshot({
    path: "output/playwright/round-208/research-teams-completed-393.png",
    fullPage: true,
  });
});

test("Info copy stays readable and outside clipping ancestors", async ({
  page,
}) => {
  const panel = await openTeams(page, "completed");
  const info = panel.locator(".laboratory-megaproject-info > summary");
  await info.click();
  const copy = panel.locator(".laboratory-megaproject-info p");
  await expect(copy).toBeVisible();
  await expect(copy).toContainText(
    "failed traces stay visible. Choices are one-shot.",
  );
  const geometry = await copy.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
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
    return {
      display: style.display,
      lineClamp: style.webkitLineClamp,
      height: rect.height,
      clippedBy,
    };
  });
  expect(geometry.height).toBeGreaterThan(0);
  expect(geometry.display).toBe("block");
  expect(geometry.lineClamp).not.toBe("3");
  expect(geometry.clippedBy).toEqual([]);
  await page.screenshot({
    path: "output/playwright/round-208/research-teams-info-393.png",
    fullPage: true,
  });
});
