import { mkdir } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  createInitialAutoJobsState,
  createInitialAutoUpgradesState,
  sealSimulationState,
} from "../../src/simulation/engine";
import { chooseSimulationSpeed } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const GOAL_KEY = "goldilocks-personal-goal-v1";
const TUTORIAL_KEY = "goldilocks-quick-start-dismissed-v1";
const CAPTURE_DIR = "output/playwright/round-287-urgent";

function establishedSave(
  money: number,
  award = false,
  receipt = false,
  autoJobsEnabled = true,
  autoUpgradesEnabled = true,
): string {
  const state = createEstablishedScenarioState(287_001);
  const challengeAward = {
    challengeId: "green-computing" as const,
    tier: 2 as const,
    eventId: "settlement:round-287-award",
    rewardPoints: 1,
  };
  const opportunityReceipt = {
    offerId: "opp-287-receipt",
    opportunityId: "urgent-client" as const,
    title: "Urgent client",
    choiceId: "primary" as const,
    choiceLabel: "Take the brief",
    resolvedAtTick: 0,
    summary: "A resolved brief remains in the relationship ledger.",
    stakes: [],
    outcome: { cashDelta: 0 },
  };
  return JSON.stringify(
    sealSimulationState({
      ...state,
      jobs: { ...state.jobs, completed: 6, grossEarned: 100 },
      resources: { ...state.resources, money, reputation: 0.5 },
      autoJobs: {
        ...createInitialAutoJobsState(),
        unlocked: true,
        enabled: autoJobsEnabled,
        manualCompleted: 6,
        unlockEarnedAtManualCompleted: 3,
      },
      autoUpgrades: {
        ...createInitialAutoUpgradesState(),
        unlocked: true,
        manualCompleted: 6,
        unlockEarnedAtManualCompleted: 6,
        enabled: autoUpgradesEnabled,
        reinvestmentPool: money,
      },
      opportunities: receipt
        ? { ...state.opportunities, lastResolution: opportunityReceipt }
        : state.opportunities,
      meta: award
        ? {
            ...state.meta,
            challenges: {
              ...state.meta.challenges!,
              rewardPoints: 2,
              progress: state.meta.challenges!.progress.map((item) =>
                item.id === challengeAward.challengeId
                  ? {
                      ...item,
                      bestValue: 10,
                      currentValue: 10,
                      currentRunId: state.meta.challenges!.runId,
                      tier: 2,
                      lastSettlementEventId: challengeAward.eventId,
                    }
                  : item,
              ),
              recentSettlementEventIds: [challengeAward.eventId],
              lastAward: challengeAward,
              recentAwards: [challengeAward],
            },
          }
        : state.meta,
    }),
  );
}

async function seed(
  page: Page,
  {
    money = 50,
    goal = null,
    award = false,
    receipt = false,
    autoJobsEnabled = true,
    autoUpgradesEnabled = true,
  }: {
    money?: number;
    goal?: string | null;
    award?: boolean;
    receipt?: boolean;
    autoJobsEnabled?: boolean;
    autoUpgradesEnabled?: boolean;
  } = {},
): Promise<void> {
  await page.addInitScript(
    ({ goal, goalKey, save, saveKey, tutorialKey }) => {
      localStorage.clear();
      localStorage.setItem(saveKey, save);
      localStorage.setItem(tutorialKey, "true");
      if (goal === null) localStorage.removeItem(goalKey);
      else localStorage.setItem(goalKey, goal);
    },
    {
      save: establishedSave(
        money,
        award,
        receipt,
        autoJobsEnabled,
        autoUpgradesEnabled,
      ),
      goal,
      goalKey: GOAL_KEY,
      saveKey: SAVE_KEY,
      tutorialKey: TUTORIAL_KEY,
    },
  );
}

async function openUpgrades(page: Page): Promise<void> {
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Upgrades", exact: true })
    .click();
  await expect(page.getByTestId("surface-pager")).toBeVisible();
}

test.beforeAll(async () => {
  await mkdir(CAPTURE_DIR, { recursive: true });
});

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
  { width: 490, height: 852 },
]) {
  test(`Auto drawer stays visible and guarded at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await seed(page);
    await openUpgrades(page);
    await page.getByText("Open Auto Upgrades policy", { exact: true }).click();

    const body = page.locator(".upgrade-details-body");
    const panel = page.getByTestId("auto-upgrades-panel");
    await expect(panel).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Close Auto Upgrades details" }),
    ).toBeFocused();

    const geometry = await page.evaluate(() => {
      const drawer = document.querySelector<HTMLElement>(
        ".upgrade-details[open] > .upgrade-details-body",
      );
      const visibleControls = [
        ...document.querySelectorAll<HTMLElement>(
          "[data-testid=auto-upgrades-panel] button, [data-testid=auto-upgrades-panel] input, [data-testid=auto-upgrades-panel] select, [data-testid=auto-upgrades-panel] summary",
        ),
      ]
        .map((control) => {
          const box = control.getBoundingClientRect();
          return { height: box.height, left: box.left, right: box.right };
        })
        .filter((control) => control.height > 0);
      const box = drawer?.getBoundingClientRect();
      return {
        drawer: box
          ? {
              left: box.left,
              right: box.right,
              top: box.top,
              bottom: box.bottom,
            }
          : null,
        viewport: { width: innerWidth, height: innerHeight },
        scrollWidth: document.documentElement.scrollWidth,
        controls: visibleControls,
      };
    });
    expect(geometry.drawer).not.toBeNull();
    expect(geometry.drawer!.left).toBeGreaterThanOrEqual(0);
    expect(geometry.drawer!.right).toBeLessThanOrEqual(geometry.viewport.width);
    expect(geometry.drawer!.top).toBeGreaterThanOrEqual(0);
    expect(geometry.drawer!.bottom).toBeLessThanOrEqual(
      geometry.viewport.height,
    );
    expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.viewport.width);
    for (const control of geometry.controls) {
      expect(control.height).toBeGreaterThanOrEqual(44);
      expect(control.left).toBeGreaterThanOrEqual(0);
      expect(control.right).toBeLessThanOrEqual(geometry.viewport.width);
    }

    await page.screenshot({
      path: `${CAPTURE_DIR}/auto-${viewport.width}.png`,
    });

    // Outside pointerdown closes the drawer and consumes the gesture; the
    // underlying Jobs control must not receive the same tap.
    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("button", { name: "Jobs", exact: true })
      .click();
    await expect(body).toBeHidden();
    await expect(page.locator(".upgrades-content")).toBeVisible();
  });
}

test("ready personal goal buys Adaptive Context from Goal with exact spend", async ({
  page,
}) => {
  await page.setViewportSize({ width: 490, height: 852 });
  await seed(page, { money: 8.475, goal: "module:adaptive-context" });
  await openUpgrades(page);

  const goal = page.getByTestId("personal-goal-card");
  const buy = page.getByTestId("personal-goal-buy");
  await expect(goal).toContainText("Adaptive Context");
  await expect(buy).toBeVisible();
  await expect(buy).toHaveAccessibleName("Buy Adaptive Context for $8.00");
  await page.screenshot({
    path: `${CAPTURE_DIR}/goal-adaptive-context-ready.png`,
  });
  await buy.click();

  await expect(goal).toContainText("OWNED · PLACE");
  await expect
    .poll(() =>
      page.evaluate((key) => {
        const save = JSON.parse(localStorage.getItem(key) ?? "null") as {
          resources?: { money?: number };
          ownedModuleIds?: string[];
        } | null;
        return {
          money: save?.resources?.money ?? null,
          owned: save?.ownedModuleIds?.includes("adaptive-context") ?? false,
        };
      }, SAVE_KEY),
    )
    .toMatchObject({ money: 0.475, owned: true });
  await page.screenshot({
    path: `${CAPTURE_DIR}/goal-adaptive-context-purchased.png`,
  });
});

test("real settlement reward captures the cash-to-HUD response", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page, { autoJobsEnabled: false, autoUpgradesEnabled: false });
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Jobs", exact: true })
    .click();
  const primary = page.getByRole("tab", {
    name: "Jobs section 1",
    exact: true,
  });
  if (await primary.isVisible()) await primary.click();
  const priorToast = page.getByTestId("progress-toast");
  if (await priorToast.isVisible()) await expect(priorToast).toBeHidden();
  await page.locator("button.queue-one").click();
  await chooseSimulationSpeed(page, "64×");
  const toast = page.getByTestId("progress-toast");
  await expect(toast).toHaveAttribute("data-progress-kind", "settlement", {
    timeout: 15_000,
  });
  await expect(toast.getByTestId("settlement-cash-delta")).toContainText("+");
  await page.screenshot({
    path: `${CAPTURE_DIR}/reward-settlement.png`,
  });
});

test("Auto policy Rules and Info remain reachable inside the drawer", async ({
  page,
}) => {
  await page.setViewportSize({ width: 490, height: 852 });
  await seed(page);
  await openUpgrades(page);
  await page.getByText("Open Auto Upgrades policy", { exact: true }).click();

  const drawer = page.locator(".upgrade-details-body");
  await expect(drawer).toBeVisible();
  await drawer.getByText(/^Rules ·/, { exact: false }).click();
  await expect(page.getByTestId("auto-upgrades-percent")).toBeVisible();
  await page.screenshot({ path: `${CAPTURE_DIR}/auto-rules-open.png` });

  // Rules and Info are intentionally mutually exclusive compact disclosures;
  // close the first before reaching the second at the bottom of the drawer.
  await drawer.getByText(/^Rules ·/, { exact: false }).click();
  const infoDisclosure = drawer.getByText("Info", { exact: true });
  await infoDisclosure.click();
  await expect(drawer).toContainText("Auto Upgrades buys ownership");
  await page.screenshot({ path: `${CAPTURE_DIR}/auto-info-open.png` });
});

test("medal notification hides on its own consumed 44px action", async ({
  page,
}) => {
  await page.setViewportSize({ width: 490, height: 852 });
  await seed(page, { award: true });
  await page.goto("/");
  const toast = page.getByTestId("challenge-award-toast");
  const dismiss = page.getByTestId("challenge-award-dismiss");
  await expect(toast).toBeVisible();
  await expect(dismiss).toHaveAccessibleName("Dismiss medal notification");
  expect((await dismiss.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  await page.screenshot({ path: `${CAPTURE_DIR}/medal-before.png` });
  await dismiss.click();
  await expect(toast).toBeHidden();
  await page.screenshot({ path: `${CAPTURE_DIR}/medal-after.png` });
});

test("resolved opportunity beacon consumes its tap and can be dismissed", async ({
  page,
}) => {
  await page.setViewportSize({ width: 490, height: 852 });
  await seed(page, { receipt: true });
  await page.goto("/");
  const receipt = page.getByTestId("opportunity-receipt");
  await expect(receipt).toBeVisible();
  const receiptBox = await receipt.boundingBox();
  expect(receiptBox?.height).toBeGreaterThanOrEqual(44);
  expect(receiptBox?.width).toBeLessThanOrEqual(60);
  await expect(receipt).toHaveAccessibleName("Dismiss opportunity receipt");
  await page.screenshot({ path: `${CAPTURE_DIR}/opportunity-before.png` });
  await receipt.click();
  await expect(receipt).toBeHidden();
  await page.screenshot({ path: `${CAPTURE_DIR}/opportunity-after.png` });
});

test("medal and receipt share the header without covering either action", async ({
  page,
}) => {
  await page.setViewportSize({ width: 490, height: 852 });
  await seed(page, { award: true, receipt: true });
  await page.goto("/");
  const toast = page.getByTestId("challenge-award-toast");
  const receipt = page.getByTestId("opportunity-receipt");
  await expect(toast).toBeVisible();
  await expect(receipt).toBeVisible();
  await page.screenshot({ path: `${CAPTURE_DIR}/combined-before.png` });

  const overlap = await page.evaluate(() => {
    const first = document
      .querySelector("[data-testid=challenge-award-toast]")
      ?.getBoundingClientRect();
    const second = document
      .querySelector("[data-testid=opportunity-receipt]")
      ?.getBoundingClientRect();
    if (!first || !second) return true;
    return !(
      first.right <= second.left ||
      second.right <= first.left ||
      first.bottom <= second.top ||
      second.bottom <= first.top
    );
  });
  expect(overlap).toBe(false);

  await page.getByTestId("challenge-award-dismiss").click();
  await page.getByTestId("opportunity-receipt").click();
  await expect(toast).toBeHidden();
  await expect(receipt).toBeHidden();
});

test("restored reward receipts auto-dismiss and leave the info control usable", async ({
  page,
}) => {
  test.setTimeout(15_000);
  await page.setViewportSize({ width: 490, height: 852 });
  await seed(page, { award: true, receipt: true });
  await page.goto("/");
  const toast = page.getByTestId("challenge-award-toast");
  const receipt = page.getByTestId("opportunity-receipt");
  await expect(toast).toBeVisible();
  await expect(receipt).toBeVisible();
  await page.screenshot({ path: `${CAPTURE_DIR}/combined-timed-before.png` });
  await expect(toast).toBeHidden({ timeout: 8_000 });
  await expect(receipt).toBeHidden({ timeout: 1_000 });
  await page.screenshot({ path: `${CAPTURE_DIR}/combined-timed-after.png` });

  const info = page.getByRole("button", { name: "Open contextual info" });
  await info.click();
  await expect(page.getByRole("dialog", { name: "Build info" })).toBeVisible();
});

test("Auto drawer keeps its close target at enlarged text", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page);
  await openUpgrades(page);
  await page.getByText("Open Auto Upgrades policy", { exact: true }).click();
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
  });
  await expect
    .poll(() => page.evaluate(() => document.documentElement.dataset.textScale))
    .toBe("large");
  const close = page.getByRole("button", {
    name: "Close Auto Upgrades details",
  });
  await expect(close).toBeVisible();
  expect((await close.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  const drawer = await page.locator(".upgrade-details-body").boundingBox();
  expect(drawer?.x).toBeGreaterThanOrEqual(0);
  expect(drawer ? drawer.x + drawer.width : null).toBeLessThanOrEqual(393);
});
