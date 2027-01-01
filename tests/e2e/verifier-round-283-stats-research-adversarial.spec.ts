import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  createInitialState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";

test.describe.configure({ timeout: 120_000 });

async function seed(page: Page, state: unknown, marker: string) {
  await page.addInitScript(
    ({ key, marker, serialized }) => {
      localStorage.clear();
      localStorage.setItem(key, serialized);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem(marker, "1");
    },
    { key: SAVE_KEY, marker, serialized: JSON.stringify(state) },
  );
}

async function open(page: Page, destination: "Inspect" | "Research") {
  await page.goto("/");
  await page.getByRole("button", { name: destination, exact: true }).click();
}

async function setLargeText(page: Page) {
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
  });
  await expect
    .poll(() => page.evaluate(() => document.documentElement.dataset.textScale))
    .toBe("large");
}

function establishedState() {
  const base = createEstablishedScenarioState(283_901);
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

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  for (const large of [false, true]) {
    test(`instrument disclosure remains hit-testable ${viewport.width}/${large ? "large" : "normal"}`, async ({
      page,
    }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      await page.setViewportSize(viewport);
      await seed(
        page,
        establishedState(),
        `verifier-283-inspect-${viewport.width}-${large}`,
      );
      await open(page, "Inspect");
      if (large) await setLargeText(page);
      await page.getByRole("tab", { name: "Inspect section 2" }).click();

      const summary = page.locator("summary", {
        hasText: "Open instrument gauges",
      });
      await expect(summary).toBeVisible();
      const geometry = await summary.evaluate((element) => {
        const box = element.getBoundingClientRect();
        const nav = document
          .querySelector<HTMLElement>(".bottom-nav")
          ?.getBoundingClientRect();
        const hit = document.elementFromPoint(
          box.left + box.width / 2,
          box.top + box.height / 2,
        );
        return {
          box: {
            left: box.left,
            right: box.right,
            top: box.top,
            bottom: box.bottom,
            width: box.width,
            height: box.height,
          },
          navTop: nav?.top ?? null,
          hitSummary: hit === element || Boolean(hit && element.contains(hit)),
        };
      });
      expect(geometry.box.left).toBeGreaterThanOrEqual(0);
      expect(geometry.box.right).toBeLessThanOrEqual(viewport.width + 1);
      expect(geometry.box.height).toBeGreaterThanOrEqual(44);
      expect(geometry.navTop).not.toBeNull();
      expect(geometry.box.bottom).toBeLessThanOrEqual(
        (geometry.navTop ?? Infinity) + 1,
      );
      expect(geometry.hitSummary).toBe(true);
      await summary.click();
      await expect(page.getByLabel("Live instrument gauges")).toBeVisible();
      expect(errors).toEqual([]);
    });
  }
}

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  test(`Research first read keeps goal and progress reachable ${viewport.width}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await seed(
      page,
      activeResearchState(),
      `verifier-283-research-${viewport.width}`,
    );
    await open(page, "Research");
    const snapshot = page.getByTestId("research-snapshot");
    await expect(snapshot).toContainText("Context Reconstruction");
    await expect(snapshot).toContainText("Measurement progress");
    await expect(snapshot).toContainText("Committed");
    const title = page.getByRole("heading", { name: "Research console" });
    const navTop = await page
      .locator(".bottom-nav")
      .evaluate((element) => element.getBoundingClientRect().top);
    const titleBox = await title.boundingBox();
    expect(titleBox).not.toBeNull();
    expect(titleBox!.y + titleBox!.height).toBeLessThanOrEqual(navTop + 1);
    await page.getByRole("tab", { name: "Research section 4" }).click();
    await expect(
      page.getByTestId("research-project-context-reconstruction"),
    ).toBeVisible();
    await expect(
      page.getByTestId("research-action-risk-context-reconstruction"),
    ).toContainText("Running:");
  });

  test(`locked Research has one unlock action ${viewport.width}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await seed(
      page,
      sealSaveRecord({ ...createInitialState(283_903) }),
      `verifier-283-locked-${viewport.width}`,
    );
    await open(page, "Research");
    const snapshot = page.getByTestId("research-snapshot");
    await expect(snapshot).toContainText("Unlock progress");
    await expect(
      snapshot.getByText("Queue one starter delivery, then return.", {
        exact: true,
      }),
    ).toHaveCount(1);
    await expect(
      snapshot.getByText("Recognition gate:", { exact: false }),
    ).toHaveCount(1);
  });
}
