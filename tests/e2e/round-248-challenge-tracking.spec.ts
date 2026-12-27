import { expect, test, type Page } from "@playwright/test";
import {
  applyCommand,
  createEstablishedScenarioState,
  sealSaveRecord,
  tick,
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

async function seedSettledGreen(page: Page) {
  let state = createEstablishedScenarioState(250);
  state = applyCommand(state, { type: "QUEUE_JOBS", count: 5 });
  state = tick(state, 60);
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
        sealSaveRecord(state as unknown as Record<string, unknown>),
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
  await page.emulateMedia({ reducedMotion: "reduce" });
  await seed(page);
  await openBuildLab(page);
  await expect(page.getByTestId("challenge-tracker")).toContainText(
    "Green computing",
  );
  const pin = page.getByTestId("challenge-panel-pin");
  await pin.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("challenge-tracker")).toContainText(
    "Pinned challenge",
  );
  await page.screenshot({
    path: "output/playwright/round-248-followup-pinned-tracker-393.png",
  });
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
  await page.getByRole("button", { name: "Inspect", exact: true }).click();
  await page
    .getByRole("tab", { name: "Inspect section 5", exact: true })
    .click();
  await page.getByTestId("challenge-panel-pin").click();
  await expect(
    await page.evaluate((key) => localStorage.getItem(key), TRACKING_KEY),
  ).toContain('"trackedChallengeId":null');
  const recommendationsToggle = page.getByTestId(
    "challenge-recommendations-toggle",
  );
  await recommendationsToggle.focus();
  await page.keyboard.press("Space");
  await expect(
    page.getByTestId("challenge-recommendations-toggle"),
  ).toContainText("Recommendations off");
  await expect(page.getByTestId("challenge-panel-track-next")).toHaveCount(0);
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
  const impactPanel = page.getByTestId("challenge-upgrade-impact").first();
  await expect(impactPanel).toContainText("Green computing");
  await expect(impactPanel).toContainText("Power");
  const compactGeometry = await impactPanel.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return {
      width: rect.width,
      fontSize: Number.parseFloat(getComputedStyle(element).fontSize),
    };
  });
  expect(compactGeometry.width).toBeGreaterThanOrEqual(180);
  expect(compactGeometry.fontSize).toBeGreaterThanOrEqual(11);
  const bounds = await impactPanel.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    const pageRect = element
      .closest<HTMLElement>(".upgrade-card")
      ?.getBoundingClientRect();
    return { bottom: rect.bottom, pageBottom: pageRect?.bottom ?? rect.bottom };
  });
  expect(bounds.bottom).toBeLessThanOrEqual(bounds.pageBottom + 1);
  const impactCard = impactPanel.locator(
    "xpath=ancestor::article[contains(@class, 'upgrade-card')]",
  );
  await page.screenshot({
    path: "output/playwright/round-248-followup-upgrade-impact-320.png",
  });
  await impactCard.locator("summary").click();
  const detail = impactCard.getByTestId("challenge-upgrade-impact-detail");
  await expect(detail).toContainText("Observed medal");
  await expect(detail).toContainText("Threshold");
  await expect(detail).toContainText("Purchase");
  const detailGeometry = await detail.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    const body = element.closest<HTMLElement>(".upgrade-details-body");
    const bodyRect = body?.getBoundingClientRect() ?? rect;
    const style = getComputedStyle(element);
    return {
      top: rect.top,
      bottom: rect.bottom,
      bodyTop: bodyRect.top,
      bodyBottom: bodyRect.bottom,
      fontSize: Number.parseFloat(style.fontSize),
    };
  });
  expect(detailGeometry.fontSize).toBeGreaterThanOrEqual(11);
  expect(detailGeometry.top).toBeGreaterThanOrEqual(detailGeometry.bodyTop - 1);
  expect(detailGeometry.bottom).toBeLessThanOrEqual(
    detailGeometry.bodyBottom + 1,
  );
  const closeGeometry = await impactCard
    .getByRole("button", { name: /Close .* details/ })
    .evaluate((element) => {
      const rect = element.getBoundingClientRect();
      const hit = document.elementFromPoint(
        rect.left + rect.width / 2,
        rect.top + rect.height / 2,
      );
      return {
        width: rect.width,
        height: rect.height,
        hitInside: hit === element || element.contains(hit),
      };
    });
  expect(closeGeometry.width).toBeGreaterThanOrEqual(44);
  expect(closeGeometry.height).toBeGreaterThanOrEqual(44);
  expect(closeGeometry.hitInside).toBe(true);
  await page.screenshot({
    path: "output/playwright/round-248-followup-upgrade-detail-320.png",
  });

  await page.locator(".surface-pager-tabs button").nth(3).click();
  const rigImpact = page
    .locator(".rig-store-panel .challenge-upgrade-impact")
    .first();
  await expect(rigImpact).toContainText("Green computing");
  const rigCard = rigImpact.locator(
    "xpath=ancestor::article[contains(@class, 'upgrade-card')]",
  );
  await rigCard.locator("summary").click();
  await expect(
    rigCard.getByTestId("challenge-upgrade-impact-detail"),
  ).toContainText("Purchase");
  await page.screenshot({
    path: "output/playwright/round-248-followup-rig-detail-320.png",
  });
});

test("upgrade details stay reachable at 200% root text", async ({ page }) => {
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
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
  });
  await page.getByRole("button", { name: "Upgrades", exact: true }).click();
  await page.locator(".surface-pager-tabs button").nth(4).click();
  const impactCard = page
    .getByTestId("challenge-upgrade-impact")
    .first()
    .locator("xpath=ancestor::article[contains(@class, 'upgrade-card')]");
  await impactCard.locator("summary").click();
  const detail = impactCard.getByTestId("challenge-upgrade-impact-detail");
  await expect(detail).toBeVisible();
  await expect(detail).toContainText("Threshold");
  const detailBounds = await detail.evaluate((element) => {
    const body = element.closest<HTMLElement>(".upgrade-details-body")!;
    const bodyRect = body.getBoundingClientRect();
    return {
      bodyTop: bodyRect.top,
      bodyBottom: bodyRect.bottom,
      viewportHeight: window.innerHeight,
      scrollHeight: body.scrollHeight,
      clientHeight: body.clientHeight,
    };
  });
  expect(detailBounds.bodyTop).toBeGreaterThanOrEqual(0);
  expect(detailBounds.bodyBottom).toBeLessThanOrEqual(
    detailBounds.viewportHeight + 1,
  );
  expect(detailBounds.scrollHeight).toBeGreaterThan(detailBounds.clientHeight);
  const purchase = detail.getByText("Purchase", { exact: true });
  await purchase.scrollIntoViewIfNeeded();
  const purchaseBounds = await purchase.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    const body = element
      .closest<HTMLElement>(".upgrade-details-body")!
      .getBoundingClientRect();
    return {
      top: rect.top,
      bottom: rect.bottom,
      bodyTop: body.top,
      bodyBottom: body.bottom,
    };
  });
  expect(purchaseBounds.top).toBeGreaterThanOrEqual(purchaseBounds.bodyTop - 1);
  expect(purchaseBounds.bottom).toBeLessThanOrEqual(
    purchaseBounds.bodyBottom + 1,
  );
  await page.screenshot({
    path: "output/playwright/round-248-followup-upgrade-detail-320-200.png",
  });
});

test("settled work updates the pinned tracker with real progress", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seedSettledGreen(page);
  await page.goto("/");
  await page.getByRole("button", { name: "Jobs", exact: true }).click();
  await page
    .locator(".jobs-content .surface-pager-tabs button")
    .first()
    .click();
  const tracker = page.getByTestId("challenge-tracker");
  await expect(tracker).toContainText("Pinned challenge");
  await expect(tracker).toContainText("Green computing");
  await expect(tracker.locator('[role="progressbar"]')).toHaveAttribute(
    "aria-valuenow",
    /[1-9]/,
  );
  await page.screenshot({
    path: "output/playwright/round-248-followup-settled-progress-393.png",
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
  await expect(accept).toContainText("Unpin challenge");
  const nextAction = panel.getByTestId("challenge-panel-track-next");
  await expect(nextAction).toContainText("Track next");
  const nextTitle = (await nextAction.innerText()).replace("Track next · ", "");
  await page.screenshot({
    path: "output/playwright/round-248-followup-next-suggestion-393.png",
  });
  await nextAction.click();
  await expect(page.getByTestId("challenge-tracker")).toContainText(
    "Pinned challenge",
  );
  await expect(page.getByTestId("challenge-tracker")).toContainText(nextTitle);
  await expect(
    await page.evaluate((key) => localStorage.getItem(key), TRACKING_KEY),
  ).not.toContain("green-computing");
});
