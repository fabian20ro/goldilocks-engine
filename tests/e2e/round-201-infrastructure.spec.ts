import { expect, test } from "@playwright/test";
import {
  createInitialState,
  sealSimulationState,
} from "../../src/simulation/engine";
import type { SimulationState } from "../../src/simulation/types";
import { dismissQuickStart } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";

function infrastructureState(): SimulationState {
  const initial = createInitialState(201_001);
  return {
    ...initial,
    tick: 20,
    laboratory: {
      ...initial.laboratory,
      unlocked: true,
      unlockedAtTick: 10,
      scenarioId: "limited-hardware",
      scenarioUnlockIds: ["limited-hardware"],
      scenarioProgress: {
        ...initial.laboratory.scenarioProgress,
        "limited-hardware": 1,
      },
      machines: [
        { id: "bench-node", acquiredAtTick: 0 },
        { id: "parallel-rack", acquiredAtTick: 1 },
      ],
      pipelines: [
        {
          ...initial.laboratory.pipelines[0],
          machineIds: ["bench-node"],
          activeRun: {
            startedAtTick: 15,
            elapsedHours: 0.1,
            expectedDurationHours: 0.34,
            committedCost: 0.2,
          },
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
      ],
    },
    resources: { ...initial.resources, money: 50 },
  };
}

test("infrastructure shows load, upgrade cost, and no-spend staggered mode", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await page.addInitScript(
    ({ key, serialized }) => {
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem(key, serialized);
    },
    {
      key: SAVE_KEY,
      serialized: JSON.stringify(sealSimulationState(infrastructureState())),
    },
  );
  await page.goto("/");
  await dismissQuickStart(page);
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Lab", exact: true })
    .click();
  await page.getByRole("tab", { name: "Laboratory section 3" }).click();
  const panel = page.getByRole("region", { name: "Infrastructure" });
  await expect(panel).toBeVisible();
  const normalGeometry = await panel.evaluate((node) => {
    const box = node.getBoundingClientRect();
    return {
      right: box.right,
      bottom: box.bottom,
      viewport: innerWidth,
      height: innerHeight,
    };
  });
  expect(normalGeometry.right).toBeLessThanOrEqual(normalGeometry.viewport + 1);
  expect(normalGeometry.bottom).toBeLessThanOrEqual(normalGeometry.height + 1);
  await expect(panel.getByText("Power", { exact: true })).toBeVisible();
  await expect(panel.getByText("Cooling", { exact: true })).toBeVisible();
  await expect(panel.getByText("Space", { exact: true })).toBeVisible();
  await expect(panel.getByText("Info", { exact: true })).toBeVisible();
  const info = panel.getByText("Info", { exact: true });
  await info.click();
  await expect(panel.getByText(/lowers power and heat by 20%/)).toBeVisible();
  await info.click();
  await expect(
    panel.getByText("Upgrade · $6.00", { exact: true }),
  ).toBeVisible();
  const touchHeights = await panel
    .getByRole("button")
    .evaluateAll((buttons) =>
      buttons.map((button) =>
        Math.round(button.getBoundingClientRect().height),
      ),
    );
  expect(Math.min(...touchHeights)).toBeGreaterThanOrEqual(44);
  const powerMetric = panel.locator(".lab-infrastructure-metric").first();
  const balancedPower = await powerMetric.innerText();
  const staggered = panel.getByRole("button", { name: /Staggered/ });
  await staggered.click();
  await expect(staggered).toHaveAttribute("aria-pressed", "true");
  await expect(powerMetric).not.toHaveText(balancedPower);
  const upgrade = panel.getByRole("button", { name: /Power grid/ });
  await expect(upgrade).toBeEnabled();
  await upgrade.click();
  await expect(
    panel.getByText("Power grid · T1", { exact: true }),
  ).toBeVisible();
  await expect(page.getByText("$44.00", { exact: true })).toBeVisible();
  await page.screenshot({
    path: "output/playwright/round-201/infrastructure-393.png",
  });

  await page.getByRole("tab", { name: "Lab room" }).click();
  await page.getByRole("button", { name: /Evidence Rig, available/ }).click();
  await expect(
    page.getByRole("button", { name: /Need floor space/ }),
  ).toBeDisabled();
  await expect(page.getByText(/Rack full: 3\.0 \/ 3\.0 slots/)).toBeVisible();
  await page.getByRole("tab", { name: "Laboratory section 4" }).click();
  await expect(
    page.getByRole("button", { name: /Need floor space/ }).first(),
  ).toBeVisible();
  await page.getByRole("tab", { name: "Laboratory section 5" }).click();
  await expect(
    page.getByRole("button", { name: /Need floor space/ }).first(),
  ).toBeVisible();
});

test("infrastructure remains compact with enlarged text", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await page.addInitScript(
    ({ key, serialized }) => {
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem(key, serialized);
    },
    {
      key: SAVE_KEY,
      serialized: JSON.stringify(sealSimulationState(infrastructureState())),
    },
  );
  await page.goto("/");
  await dismissQuickStart(page);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
    document.documentElement.dataset.textScale = "large";
  });
  await expect(page.locator("html")).toHaveAttribute(
    "data-text-scale",
    "large",
  );
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Lab", exact: true })
    .click();
  await page.getByRole("tab", { name: "Laboratory section 3" }).click();
  const panel = page.getByRole("region", { name: "Infrastructure" });
  await expect(panel).toBeVisible();
  await expect(panel.getByText("Info", { exact: true })).toBeVisible();
  const upperStats = page.locator(".laboratory-meter-grid");
  const upperStatsGeometry = await upperStats.evaluate((node) => ({
    clientWidth: node.clientWidth,
    scrollWidth: node.scrollWidth,
    clientHeight: node.clientHeight,
  }));
  expect(upperStatsGeometry.scrollWidth).toBeLessThanOrEqual(
    upperStatsGeometry.clientWidth,
  );
  expect(upperStatsGeometry.clientHeight).toBeLessThanOrEqual(70);
  await expect(page.getByText("Collaborator continuity")).toBeVisible();
  const accounting = page.locator(".laboratory-accounting");
  await expect(accounting).toContainText("charges once.");
  const accountingGeometry = await accounting.evaluate((node) => ({
    clientHeight: node.clientHeight,
    scrollHeight: node.scrollHeight,
  }));
  expect(accountingGeometry.scrollHeight).toBeLessThanOrEqual(
    accountingGeometry.clientHeight,
  );
  const touchHeights = await panel
    .getByRole("button")
    .evaluateAll((buttons) =>
      buttons.map((button) =>
        Math.round(button.getBoundingClientRect().height),
      ),
    );
  expect(Math.min(...touchHeights)).toBeGreaterThanOrEqual(44);
  await page.screenshot({
    path: "output/playwright/round-201/infrastructure-320-large.png",
  });
  const geometry = await panel.evaluate((node) => {
    const box = node.getBoundingClientRect();
    return {
      right: box.right,
      viewport: innerWidth,
      bottom: box.bottom,
      height: innerHeight,
    };
  });
  expect(geometry.right).toBeLessThanOrEqual(geometry.viewport + 1);
  expect(geometry.bottom).toBeLessThanOrEqual(geometry.height + 1);
});
