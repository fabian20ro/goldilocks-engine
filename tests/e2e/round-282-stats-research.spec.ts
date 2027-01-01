import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  createInitialState,
  sealSaveRecord,
} from "../../src/simulation/engine";
import { dismissQuickStart } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";

async function seed(page: Page, state: unknown, marker: string) {
  await page.addInitScript(
    ({ key, marker, serialized }) => {
      if (localStorage.getItem(marker)) return;
      localStorage.setItem(key, serialized);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem(marker, "1");
    },
    { key: SAVE_KEY, marker, serialized: JSON.stringify(state) },
  );
}

async function openDestination(page: Page, name: "Inspect" | "Research") {
  await dismissQuickStart(page);
  const button = page.getByRole("button", { name, exact: true });
  await button.click();
  await expect(button).toHaveAttribute("aria-current", "page");
}

function establishedState() {
  const base = createEstablishedScenarioState(282_901);
  return sealSaveRecord({
    ...base,
    resources: { ...base.resources, money: 120, reputation: 0.8 },
    jobs: { ...base.jobs, completed: 12 },
    career: {
      ...base.career,
      schedule: { ...base.career.schedule, completedEvenings: 4, day: 5 },
    },
  });
}

function activeResearchState() {
  const base = establishedState();
  return sealSaveRecord({
    ...base,
    research: {
      ...base.research,
      goal: {
        text: "Find the safest useful evidence",
        createdAtTick: 0,
        status: "pending",
      },
      frontier: {
        ...base.research.frontier,
        inspectedProjectIds: ["context-reconstruction"],
      },
      recruitedResearcherIds: ["mira-voss"],
      availableResearcherIds: [],
      teamMemberIds: ["mira-voss"],
      activeProject: {
        projectId: "context-reconstruction",
        startedAtTick: 0,
        elapsedHours: 0.1,
        expectedDurationHours: 0.6,
        committedCost: 0.4,
      },
    },
  });
}

test.describe("Round 282 Stats and Research visual simplification", () => {
  test("Inspect: visual comparison, no-data baseline, Info focus, and persistence", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    await seed(page, establishedState(), "round-282-inspect-seed");
    await page.goto("/");
    await openDestination(page, "Inspect");

    const board = page.getByTestId("inspect-signal-board");
    await expect(board).toBeVisible();
    await expect(board).toContainText("Predicted");
    await expect(board).toContainText("Observed");
    await expect(board).toContainText("No baseline yet");
    await expect(page.getByTestId("inspect-priority")).toContainText(
      "Evidence gap",
    );
    await page.getByRole("tab", { name: "Inspect section 2" }).click();
    await expect(page.getByTestId("destination-decision")).toContainText(
      "Next action",
    );
    await expect(
      page.locator("summary", { hasText: "Open instrument gauges" }),
    ).toBeVisible();
    await page.screenshot({
      path: "output/playwright/round-282-stats-research-after/inspect-metrics-393.png",
    });
    await page.getByRole("tab", { name: "Inspect section 5" }).click();
    await expect(page.getByTestId("inspect-priority")).toHaveCount(0);
    await page.getByRole("tab", { name: "Inspect section 2" }).click();
    await expect(page.getByTestId("inspect-priority")).toBeVisible();
    await page.getByRole("tab", { name: "Inspect section 1" }).click();

    const info = page.getByRole("button", { name: "Open contextual info" });
    await info.focus();
    await info.click();
    await expect(
      page.getByRole("dialog", { name: "Inspect info" }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Close Inspect info details" })
      .click();
    await expect(info).toBeFocused();

    await page.getByRole("button", { name: "Capture", exact: true }).click();
    await expect(board.getByTestId("inspect-baseline-row")).toBeVisible();
    await expect(board.getByTestId("inspect-baseline-empty")).toHaveCount(0);
    await expect
      .poll(() =>
        page.evaluate((key) => {
          const value = JSON.parse(localStorage.getItem(key) ?? "null") as {
            baselineMetrics?: unknown;
          } | null;
          return value?.baselineMetrics ?? null;
        }, SAVE_KEY),
      )
      .not.toBeNull();
    await page.reload();
    await openDestination(page, "Inspect");
    await expect(page.getByTestId("inspect-baseline-row")).toBeVisible();
    await page.screenshot({
      path: "output/playwright/round-282-stats-research-after/inspect-baseline-393.png",
    });
    await page.setViewportSize({ width: 320, height: 693 });
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
    });
    await page.screenshot({
      path: "output/playwright/round-282-stats-research-after/inspect-large-320.png",
    });
  });

  test("Research: locked, active, project cost, blockers, and compact portraits", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 693 });
    await seed(
      page,
      sealSaveRecord({ ...createInitialState(282_902) }),
      "round-282-locked-research-seed",
    );
    await page.goto("/");
    await openDestination(page, "Research");
    const lockedSnapshot = page.getByTestId("research-snapshot");
    await expect(lockedSnapshot).toContainText("LOCKED");
    await expect(lockedSnapshot).toContainText("Recognition gate");
    await page.screenshot({
      path: "output/playwright/round-282-stats-research-after/locked-research-320.png",
    });
    await expect(page.locator(".research-content")).toHaveCSS(
      "overflow-x",
      "hidden",
    );

    const noGoalPage = await page.context().newPage();
    await noGoalPage.setViewportSize({ width: 320, height: 693 });
    await seed(
      noGoalPage,
      establishedState(),
      "round-282-no-goal-research-seed",
    );
    await noGoalPage.goto("/");
    await openDestination(noGoalPage, "Research");
    const noGoalSnapshot = noGoalPage.getByTestId("research-snapshot");
    await expect(
      noGoalSnapshot.getByText("Save a player-authored goal first.", {
        exact: true,
      }),
    ).toHaveCount(1);
    await noGoalPage.screenshot({
      path: "output/playwright/round-282-stats-research-after/research-no-goal-320.png",
    });
    await noGoalPage.close();

    const activePage = await page.context().newPage();
    await activePage.setViewportSize({ width: 320, height: 693 });
    await seed(
      activePage,
      activeResearchState(),
      "round-282-active-research-seed",
    );
    await activePage.goto("/");
    await openDestination(activePage, "Research");
    const snapshot = activePage.getByTestId("research-snapshot");
    await expect(snapshot).toContainText("OPEN");
    await expect(snapshot).toContainText("Measurement progress");
    await expect(snapshot).toContainText("h left");
    await expect(snapshot).toContainText("Committed");
    await activePage.screenshot({
      path: "output/playwright/round-282-stats-research-after/active-research-320.png",
    });
    await activePage.getByRole("tab", { name: "Research section 4" }).click();
    await expect(
      activePage.getByTestId("research-project-context-reconstruction"),
    ).toBeVisible();
    await expect(
      activePage.getByTestId("research-project-metrics-context-reconstruction"),
    ).toBeVisible();
    await expect(
      activePage.getByTestId("research-action-risk-context-reconstruction"),
    ).toContainText("Running:");

    await activePage.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
    });
    await activePage.getByRole("tab", { name: "Research section 1" }).click();
    await expect(
      activePage.getByRole("heading", { name: "Research console" }),
    ).toBeVisible();
    const width = await activePage.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(width).toBeLessThanOrEqual(1);
    await activePage.screenshot({
      path: "output/playwright/round-282-stats-research-after/active-research-large-320.png",
    });
    await activePage.close();
  });
});
