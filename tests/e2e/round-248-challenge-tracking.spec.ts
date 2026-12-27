import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const TRACKING_KEY = "goldilocks-challenge-tracking-v1";

async function seed(page: Page) {
  const state = createEstablishedScenarioState(248);
  await page.addInitScript(
    ({ key, value }) => {
      localStorage.setItem(key, value);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    {
      key: SAVE_KEY,
      value: JSON.stringify(
        sealSaveRecord({
          ...state,
          meta: {
            ...state.meta,
            challenges: {
              ...state.meta.challenges!,
              rewardPoints: 1,
              progress: state.meta.challenges!.progress.map((item) =>
                item.id === "budget-genius"
                  ? { ...item, bestValue: 3, currentValue: 0, tier: 1 as const }
                  : item,
              ),
            },
          },
        }),
      ),
    },
  );
}

async function seedGoldGreenWithTracking(page: Page) {
  const state = createEstablishedScenarioState(249);
  await page.addInitScript(
    ({ saveKey, trackingKey, value }) => {
      localStorage.setItem(saveKey, value);
      localStorage.setItem(
        trackingKey,
        JSON.stringify({
          trackedChallengeId: "green-computing",
          recommendationsEnabled: true,
        }),
      );
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    {
      saveKey: SAVE_KEY,
      trackingKey: TRACKING_KEY,
      value: JSON.stringify(
        sealSaveRecord({
          ...state,
          meta: {
            ...state.meta,
            challenges: {
              ...state.meta.challenges!,
              rewardPoints: 3,
              progress: state.meta.challenges!.progress.map((item) =>
                item.id === "green-computing"
                  ? {
                      ...item,
                      bestValue: 25,
                      currentValue: 25,
                      tier: 3 as const,
                    }
                  : item,
              ),
            },
          },
        }),
      ),
    },
  );
}

async function openBuildLab(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Inspect", exact: true }).click();
  await page
    .getByRole("tab", { name: "Inspect section 5", exact: true })
    .click();
}

test("pins a challenge in Build Lab and keeps live tracking after reload", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page);
  await openBuildLab(page);
  await expect(page.getByTestId("challenge-tracker")).toContainText(
    "Green computing",
  );
  await page.getByTestId("challenge-panel-pin").click();
  await expect(page.getByTestId("challenge-tracker")).toContainText(
    "Pinned challenge",
  );
  await page.reload();
  await page.getByRole("button", { name: "Jobs", exact: true }).click();
  await expect(page.getByTestId("challenge-tracker")).toContainText(
    "Pinned challenge",
  );
  await expect(page.getByTestId("challenge-tracker")).toContainText(
    "Green computing",
  );
  await expect(
    await page.evaluate((key) => localStorage.getItem(key), TRACKING_KEY),
  ).toContain("green-computing");
});

test("shows upgrade impact separately from observed challenge progress", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page);
  await page.addInitScript(
    ({ key }) => {
      localStorage.setItem(
        key,
        JSON.stringify({
          trackedChallengeId: "green-computing",
          recommendationsEnabled: true,
        }),
      );
    },
    { key: TRACKING_KEY },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Upgrades", exact: true }).click();
  await expect(page.getByTestId("challenge-tracker")).toContainText(
    "Green computing",
  );
  await page.locator(".surface-pager-tabs button").nth(4).click();
  await expect(
    page.getByTestId("challenge-upgrade-impact").first(),
  ).toContainText("observed");
  const impactPanel = page.getByTestId("challenge-upgrade-impact").first();
  const bounds = await impactPanel.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    const pageRect = element
      .closest<HTMLElement>(".upgrade-card")
      ?.getBoundingClientRect();
    return { bottom: rect.bottom, pageBottom: pageRect?.bottom ?? rect.bottom };
  });
  expect(bounds.bottom).toBeLessThanOrEqual(bounds.pageBottom + 1);
  await page.screenshot({
    path: "output/playwright/round-248-challenge-tracking-320.png",
  });
});

test("suggests and explicitly accepts a fitting next challenge after Gold", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seedGoldGreenWithTracking(page);
  await openBuildLab(page);
  const panel = page.getByTestId("optimization-challenges");
  await expect(panel).toContainText("Next fit");
  const accept = panel.getByTestId("challenge-panel-pin");
  await expect(accept).toContainText("Track next");
  await accept.click();
  await expect(page.getByTestId("challenge-tracker")).toContainText(
    "Pinned challenge",
  );
  await expect(page.getByTestId("challenge-tracker")).toContainText(
    "Speed demon",
  );
  await expect(
    await page.evaluate((key) => localStorage.getItem(key), TRACKING_KEY),
  ).toContain("speed-demon");
});
