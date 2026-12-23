import { mkdir } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import {
  createInitialState,
  sealSaveRecord,
} from "../../src/simulation/engine";
import type { SimulationState } from "../../src/simulation/types";
import { dismissQuickStart } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";

test.beforeAll(async () => {
  await mkdir("output/playwright/round-206", { recursive: true });
});

function establishedTeamsState(): SimulationState {
  const initial = createInitialState(206_101);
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

async function openTeams(page: Page, width: number) {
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
          establishedTeamsState() as unknown as Record<string, unknown>,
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
}

test("research teams expose long-horizon targets and complementary lead/support choices", async ({
  page,
}) => {
  await openTeams(page, 393);
  const panel = page.locator(".laboratory-megaprojects");
  await expect(
    panel.getByRole("heading", { name: "Megaprojects" }),
  ).toBeVisible();
  await expect(panel.getByRole("button", { name: /Atlas/ })).toBeVisible();
  await expect(panel.getByText("Evidence Atlas")).toBeVisible();

  const pickers = panel.locator(".laboratory-team-picker");
  await pickers.nth(0).getByRole("button", { name: "Mira Voss" }).click();
  await pickers.nth(1).getByRole("button", { name: "Eli Sato" }).click();
  await expect(panel.getByText(/Team fit/)).toBeVisible();
  await panel.getByRole("button", { name: "Start project" }).click();
  await expect(
    panel.getByText(/Anchor the claim · reproducibility/),
  ).toBeVisible();

  const geometry = await panel.evaluate((element) => ({
    scrollWidth: document.documentElement.scrollWidth,
    viewportWidth: innerWidth,
    panelScrollHeight: element.scrollHeight,
    panelClientHeight: element.clientHeight,
    actionMinHeight: Math.min(
      ...Array.from(element.querySelectorAll<HTMLElement>("button")).map(
        (button) => button.getBoundingClientRect().height,
      ),
    ),
  }));
  expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.viewportWidth);
  expect(geometry.panelScrollHeight).toBeLessThanOrEqual(
    geometry.panelClientHeight,
  );
  expect(geometry.actionMinHeight).toBeGreaterThanOrEqual(44);
  await panel.screenshot({
    path: "output/playwright/round-206/research-teams-393.png",
  });
});

test("large text keeps the team rail compact and the Info disclosure reachable", async ({
  page,
}) => {
  await openTeams(page, 320);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
    document.documentElement.dataset.textScale = "large";
  });
  const panel = page.locator(".laboratory-megaprojects");
  await expect(
    panel.getByRole("heading", { name: "Megaprojects" }),
  ).toBeVisible();
  const info = panel.locator(".laboratory-megaproject-info > summary");
  await info.click();
  await expect(
    panel.getByText(/Lead\/support fit, existing Lab capacity/),
  ).toBeVisible();
  const infoBox = await info.evaluate((element) => {
    const box = element.getBoundingClientRect();
    return { width: box.width, height: box.height, right: box.right };
  });
  expect(infoBox.height).toBeGreaterThanOrEqual(44);
  expect(infoBox.right).toBeLessThanOrEqual(320);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  const panelGeometry = await panel.evaluate((element) => ({
    scrollTop: element.scrollTop,
    scrollHeight: element.scrollHeight,
    clientHeight: element.clientHeight,
  }));
  expect(panelGeometry.scrollTop).toBe(0);
  expect(panelGeometry.scrollHeight).toBeLessThanOrEqual(
    panelGeometry.clientHeight,
  );
  await panel.screenshot({
    path: "output/playwright/round-206/research-teams-320-large.png",
  });
});
