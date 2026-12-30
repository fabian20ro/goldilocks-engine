import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  createInitialAutoJobsState,
  createInitialAutoUpgradesState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const PROFILE_KEY = "goldilocks-automation-profile-v1";

async function seed(page: Page) {
  const base = createEstablishedScenarioState(268_101);
  const state = sealSaveRecord({
    ...base,
    jobs: { ...base.jobs, completed: 8 },
    resources: { ...base.resources, money: 80, reputation: 0.6 },
    autoJobs: {
      ...createInitialAutoJobsState(),
      unlocked: true,
      manualCompleted: 8,
      unlockEarnedAtManualCompleted: 8,
      enabled: true,
      minMarginPercent: 0,
      reserveCash: 1,
    },
    autoUpgrades: {
      ...createInitialAutoUpgradesState(),
      unlocked: true,
      manualCompleted: 8,
      unlockEarnedAtManualCompleted: 8,
      enabled: false,
    },
  });
  await page.addInitScript(
    ({ saveKey, save, profileKey }) => {
      if (!sessionStorage.getItem("round-268-automation-seeded")) {
        localStorage.setItem(saveKey, save);
        localStorage.removeItem(profileKey);
        sessionStorage.setItem("round-268-automation-seeded", "true");
      }
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    {
      saveKey: SAVE_KEY,
      save: JSON.stringify(sealSaveRecord(state)),
      profileKey: PROFILE_KEY,
    },
  );
}

async function openProfiles(page: Page, width = 393) {
  await page.setViewportSize({ width, height: 742 });
  await page.goto("/");
  await page.getByRole("button", { name: "Career", exact: true }).click();
  const summaries = page
    .locator("summary")
    .filter({ hasText: "Safe freelance-only automation" });
  const sectionTabs = page.getByRole("tab", { name: /Career section/ });
  for (let index = 0; index < (await sectionTabs.count()); index += 1) {
    await sectionTabs.nth(index).click();
    if (await summaries.count()) {
      await summaries.click();
      await page.getByTestId("automation-profile-open").click();
      return;
    }
  }
  throw new Error("Career offline automation disclosure was not found");
}

test("compares all profiles and keeps forecast read-only", async ({ page }) => {
  await seed(page);
  await openProfiles(page);
  const panel = page.getByTestId("automation-profiles-panel");
  await expect(panel).toBeVisible();
  await expect(panel.getByTestId("automation-profile-forecast")).toBeVisible();
  await expect(panel.getByTestId("automation-forecast-1")).toContainText("1h");
  await expect(panel.getByTestId("automation-forecast-4")).toContainText("4h");
  await expect(panel.getByTestId("automation-forecast-8")).toContainText("8h");
  await expect(
    panel.getByTestId("automation-profile-comparison"),
  ).toBeVisible();
  for (const id of [
    "cash-flow",
    "growth",
    "reputation",
    "research",
    "custom",
  ]) {
    await expect(
      panel.getByTestId("automation-comparison-" + id),
    ).toBeVisible();
  }
  await panel.getByTestId("automation-forecast-duration-8").click();
  await expect(
    panel.getByTestId("automation-profile-comparison"),
  ).toHaveAttribute("aria-label", "All profile forecasts at 8 hours");
  const saveSnapshot = () =>
    page.evaluate((key) => {
      const save = JSON.parse(localStorage.getItem(key) ?? "null");
      return {
        money: save?.resources?.money,
        reputation: save?.resources?.reputation,
        completed: save?.jobs?.completed,
        offline: save?.career?.offlineAutomation,
      };
    }, SAVE_KEY);
  const before = await saveSnapshot();
  await panel.getByTestId("automation-profile-growth").click();
  await expect(panel.getByTestId("automation-profile-active")).toContainText(
    "Growth",
  );
  expect(await saveSnapshot()).toEqual(before);
  await panel.getByTestId("automation-profile-apply").click();
  await expect(panel).toContainText("Applied");
  await expect
    .poll(() =>
      page.evaluate(
        (key) =>
          JSON.parse(localStorage.getItem(key) ?? "null")?.career
            ?.offlineAutomation?.enabled,
        SAVE_KEY,
      ),
    )
    .toBe(true);
});

test("custom profile persists and research names its manual boundary", async ({
  page,
}) => {
  await seed(page);
  await openProfiles(page);
  const panel = page.getByTestId("automation-profiles-panel");
  await panel.getByTestId("automation-profile-research").click();
  await expect(panel).toContainText("manual");
  await panel.getByTestId("automation-profile-custom").click();
  await panel.getByLabel("Custom automation margin").fill("45");
  await panel.getByTestId("automation-profile-apply").click();
  await expect(panel).toContainText("Applied");
  await page.reload();
  await openProfiles(page);
  await expect(page.getByTestId("automation-profile-active")).toContainText(
    "Custom",
  );
  await expect(page.getByLabel("Custom automation margin")).toHaveValue("45");
});

for (const [width, largeText] of [
  [320, false],
  [393, false],
  [320, true],
  [393, true],
] as const) {
  test(`keeps Automation Profiles reachable at ${width}px${largeText ? " large text" : ""}`, async ({
    page,
  }) => {
    await seed(page);
    await openProfiles(page, width);
    if (largeText) {
      await page.addStyleTag({
        content: ":root { font-size: 200% !important; }",
      });
      await page.evaluate(() => {
        document.documentElement.dataset.textScale = "large";
      });
    }
    const panel = page.getByTestId("automation-profiles-panel");
    await expect(panel.getByTestId("automation-profile-apply")).toBeVisible();
    const minimum = await panel
      .locator("button, input, summary")
      .evaluateAll((items) =>
        Math.min(...items.map((item) => item.getBoundingClientRect().height)),
      );
    expect(minimum).toBeGreaterThanOrEqual(44);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  });
}
