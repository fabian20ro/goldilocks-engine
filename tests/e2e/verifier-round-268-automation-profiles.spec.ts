import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  createInitialAutoJobsState,
  createInitialAutoUpgradesState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const PROFILE_KEY = "goldilocks-automation-profile-v1";

async function seed(page: Page, unlocked = true, paused = false) {
  const base = createEstablishedScenarioState(268_901);
  const state = sealSaveRecord({
    ...base,
    jobs: {
      ...base.jobs,
      completed: unlocked ? 8 : 0,
      paused,
    },
    resources: { ...base.resources, money: 80, reputation: 0.6 },
    autoJobs: {
      ...createInitialAutoJobsState(),
      unlocked,
      manualCompleted: unlocked ? 8 : 0,
      unlockEarnedAtManualCompleted: unlocked ? 8 : null,
      enabled: unlocked,
      minMarginPercent: 0,
      reserveCash: 1,
    },
    autoUpgrades: {
      ...createInitialAutoUpgradesState(),
      unlocked,
      manualCompleted: unlocked ? 8 : 0,
      unlockEarnedAtManualCompleted: unlocked ? 8 : null,
      enabled: false,
    },
  });
  await page.addInitScript(
    ({ saveKey, save, profileKey }) => {
      if (!sessionStorage.getItem("round-268-verifier-seeded")) {
        localStorage.setItem(saveKey, save);
        localStorage.removeItem(profileKey);
        sessionStorage.setItem("round-268-verifier-seeded", "true");
      }
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    { saveKey: SAVE_KEY, save: JSON.stringify(state), profileKey: PROFILE_KEY },
  );
}

async function openProfiles(page: Page, width = 393) {
  await page.setViewportSize({ width, height: 742 });
  await page.goto("/");
  await page.getByRole("button", { name: "Career", exact: true }).click();
  const disclosures = page
    .locator("summary")
    .filter({ hasText: "Safe freelance-only automation" });
  const tabs = page.getByRole("tab", { name: /Career section/ });
  for (let index = 0; index < (await tabs.count()); index += 1) {
    await tabs.nth(index).click();
    if (await disclosures.count()) {
      await disclosures.click();
      await page.getByTestId("automation-profile-open").click();
      return;
    }
  }
  throw new Error("Automation disclosure not found");
}

test("malformed advisory preference fails closed and previews stay read-only", async ({
  page,
}) => {
  await seed(page, true, true);
  await openProfiles(page);
  await page.evaluate(
    (key) => localStorage.setItem(key, "{broken"),
    PROFILE_KEY,
  );
  await page.reload();
  await openProfiles(page);
  const panel = page.getByTestId("automation-profiles-panel");
  await expect(panel.getByTestId("automation-profile-active")).toHaveText(
    "Cash Flow",
  );
  const before = await page.evaluate((key) => {
    const save = JSON.parse(localStorage.getItem(key) ?? "null");
    return JSON.stringify({
      money: save?.resources?.money,
      reputation: save?.resources?.reputation,
      jobs: save?.jobs,
      offline: save?.career?.offlineAutomation,
    });
  }, SAVE_KEY);
  await panel.getByTestId("automation-forecast-duration-8").click();
  for (const id of ["growth", "reputation", "research", "custom"]) {
    await panel.getByTestId(`automation-profile-${id}`).click();
  }
  const after = await page.evaluate((key) => {
    const save = JSON.parse(localStorage.getItem(key) ?? "null");
    return JSON.stringify({
      money: save?.resources?.money,
      reputation: save?.resources?.reputation,
      jobs: save?.jobs,
      offline: save?.career?.offlineAutomation,
    });
  }, SAVE_KEY);
  expect(after).toBe(before);
});

test("Apply cannot bypass locked automation rails", async ({ page }) => {
  await seed(page, false);
  await openProfiles(page);
  const panel = page.getByTestId("automation-profiles-panel");
  await panel.getByTestId("automation-profile-growth").click();
  await panel.getByTestId("automation-profile-apply").click();
  await expect(panel).toContainText("Applied");
  await expect
    .poll(() =>
      page.evaluate((key) => {
        const save = JSON.parse(localStorage.getItem(key) ?? "null");
        return {
          jobsEnabled: save?.autoJobs?.enabled,
          upgradesEnabled: save?.autoUpgrades?.enabled,
          offlineEnabled: save?.career?.offlineAutomation?.enabled,
        };
      }, SAVE_KEY),
    )
    .toEqual({
      jobsEnabled: false,
      upgradesEnabled: false,
      offlineEnabled: true,
    });
});

for (const width of [320, 393] as const) {
  test(`all profile controls receive pointer input at ${width}px and 200% text`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await seed(page);
    await openProfiles(page, width);
    await page.addStyleTag({
      content: ":root { font-size: 200% !important; }",
    });
    await page.evaluate(() => {
      document.documentElement.dataset.textScale = "large";
    });
    const panel = page.getByTestId("automation-profiles-panel");
    for (const id of [
      "cash-flow",
      "growth",
      "reputation",
      "research",
      "custom",
    ]) {
      await panel.getByTestId(`automation-profile-${id}`).click();
    }
    await panel.getByTestId("automation-forecast-duration-8").click();
    await panel
      .getByTestId("automation-profile-custom")
      .getByLabel("Custom automation margin")
      .fill("45");
    await panel.getByRole("button", { name: "Info" }).click();
    await expect(panel).toContainText("Profiles configure");
    const minTarget = await panel
      .locator("button, input")
      .evaluateAll((items) =>
        Math.min(...items.map((item) => item.getBoundingClientRect().height)),
      );
    expect(minTarget).toBeGreaterThanOrEqual(44);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("automation-profiles-panel")).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}
