import { expect, test, type Page } from "@playwright/test";
import {
  applyCommand,
  createEstablishedScenarioState,
  sealSaveRecord,
  tick,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";

async function seed(page: Page, state: unknown) {
  await page.addInitScript(
    ({ key, value }) => {
      localStorage.setItem(key, value);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    { key: SAVE_KEY, value: JSON.stringify(state) },
  );
}

function establishedState() {
  return sealSaveRecord(
    createEstablishedScenarioState(245) as unknown as Record<string, unknown>,
  );
}

function settledState() {
  let state = createEstablishedScenarioState(245);
  state = applyCommand(state, { type: "QUEUE_JOBS", count: 5 });
  state = tick(state, 60);
  return sealSaveRecord(state as unknown as Record<string, unknown>);
}

function awardedState() {
  let state = createEstablishedScenarioState(246);
  state = applyCommand(state, { type: "QUEUE_JOBS", count: 3 });
  state = tick(state, 30);
  return sealSaveRecord(state as unknown as Record<string, unknown>);
}

function goldState() {
  const state = createEstablishedScenarioState(247);
  const challenges = state.meta.challenges!;
  return sealSaveRecord({
    ...(state as unknown as Record<string, unknown>),
    meta: {
      ...state.meta,
      challenges: {
        ...challenges,
        rewardPoints: 3,
        progress: challenges.progress.map((item) =>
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
  });
}

async function openBuildLab(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Inspect", exact: true }).click();
  await page
    .getByRole("tab", { name: "Inspect section 5", exact: true })
    .click();
}

test("shows progressive challenge unlocks and never awards from a benchmark", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page, establishedState());
  await openBuildLab(page);
  const panel = page.getByTestId("optimization-challenges");
  await expect(panel).toBeVisible();
  await expect(
    panel.getByTestId("challenge-tab-green-computing"),
  ).toBeVisible();
  await expect(
    panel.getByTestId("challenge-tab-budget-genius"),
  ).toHaveAttribute("aria-label", /locked until 1 insight/);
  await page.screenshot({
    path: "output/playwright/round-246-challenge-locked-393.png",
  });
  const pointsBefore = await panel
    .getByTestId("challenge-reward-points")
    .textContent();
  await page.getByText("Compare builds and run a benchmark").click();
  await page.getByTestId("challenge-benchmark-picker").click();
  await page.getByTestId("challenge-benchmark-option-green-computing").click();
  await page.getByTestId("run-build-benchmark").click();
  const rewardAfter = await page.evaluate((key) => {
    const saved = JSON.parse(localStorage.getItem(key) ?? "{}") as {
      meta?: { challenges?: { rewardPoints?: number } };
    };
    return saved.meta?.challenges?.rewardPoints ?? 0;
  }, SAVE_KEY);
  expect(rewardAfter).toBe(Number.parseInt(pointsBefore ?? "0", 10));
  await expect(page.getByTestId("build-benchmark-result")).toBeVisible();
  await expect(page.getByTestId("build-challenge-preview")).toContainText(
    "Green computing",
  );
  await page.screenshot({
    path: "output/playwright/round-245-optimization-challenges-393.png",
  });
});

test("renders observed medals and progress without clipping on portrait large text", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page, settledState());
  await openBuildLab(page);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
    document.documentElement.dataset.textScale = "large";
  });
  const panel = page.getByTestId("optimization-challenges");
  await expect(panel).toBeVisible();
  await expect(panel).toContainText("Optimization challenges");
  await expect(panel).toContainText("Bronze");
  const bounds = await panel.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    const clip = element
      .closest<HTMLElement>(".surface-pager-page")
      ?.getBoundingClientRect();
    return {
      bottom: rect.bottom,
      clipped: clip ? rect.bottom > clip.bottom + 1 : false,
      tabs: [...element.querySelectorAll("[role=tab]")].map((tab) => {
        const tabRect = tab.getBoundingClientRect();
        return tabRect.width >= 44 && tabRect.height >= 44;
      }),
    };
  });
  expect(bounds.clipped).toBe(false);
  expect(bounds.tabs.every(Boolean)).toBe(true);
  await page.screenshot({
    path: "output/playwright/round-245-optimization-challenges-320-large.png",
  });
});

test("keeps the earned medal condition and bonus readable at 200 percent text", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page, awardedState());
  await openBuildLab(page);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
    document.documentElement.dataset.textScale = "large";
  });
  const panel = page.getByTestId("optimization-challenges");
  await expect(panel).toContainText("Bronze 3");
  await expect(panel).toContainText("Silver 10");
  await expect(panel).toContainText("Gold 25");
  await expect(panel).toContainText("Permanent insight bonus");
  await expect(panel).toContainText("3 / 10 this run");
  await expect(panel).toContainText("Next Silver");
  await expect(panel).not.toContainText("Next Gold");
  const bounds = await panel.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    const clip = element
      .closest<HTMLElement>(".surface-pager-page")
      ?.getBoundingClientRect();
    return { bottom: rect.bottom, clipBottom: clip?.bottom ?? rect.bottom };
  });
  expect(bounds.bottom).toBeLessThanOrEqual(bounds.clipBottom + 1);
  await page.screenshot({
    path: "output/playwright/round-246-challenge-award-320-large.png",
  });
});

test("announces a new medal during gameplay outside Build Lab", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page, awardedState());
  await page.goto("/");
  await page.getByRole("button", { name: "Jobs", exact: true }).click();
  await expect(page.getByTestId("challenge-award-toast")).toContainText(
    "Bronze earned",
  );
  await expect(page.getByTestId("challenge-award-toast")).toContainText(
    "Green computing",
  );
  await page.screenshot({
    path: "output/playwright/round-246-challenge-award-toast-393.png",
  });
});

test("shows a completed Gold target instead of a false Next Gold state", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page, goldState());
  await openBuildLab(page);
  const panel = page.getByTestId("optimization-challenges");
  await expect(panel).toContainText("Gold complete");
  await expect(panel).not.toContainText("Next Gold");
});
