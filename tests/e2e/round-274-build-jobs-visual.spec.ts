import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  createInitialState,
  sealSaveRecord,
} from "../../src/simulation/engine";
import type { SimulationState } from "../../src/simulation/types";

const SAVE_KEY = "goldilocks-simulation-save-v4";

async function seed(page: Page, state: SimulationState) {
  await page.addInitScript(
    ({ key, serialized }) => {
      localStorage.setItem(key, serialized);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    {
      key: SAVE_KEY,
      serialized: JSON.stringify(
        sealSaveRecord(state as unknown as Record<string, unknown>),
      ),
    },
  );
}

async function openJobsPrimary(page: Page) {
  await page.getByRole("button", { name: "Jobs", exact: true }).click();
  const primary = page.getByRole("tab", {
    name: "Jobs section 1",
    exact: true,
  });
  if (await primary.count()) await primary.click();
}

test.describe.configure({ timeout: 60_000 });
test.use({ hasTouch: true, isMobile: true });

test("Build visual hierarchy keeps stage selection and drawer focus usable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page, createInitialState(274_101));
  await page.goto("/");

  await expect(page.locator(".build-mission-card")).toBeVisible();
  await expect(page.locator(".build-pipeline-panel")).toBeVisible();
  await expect(page.locator(".pipeline-dispatch-name")).toContainText(
    "Awaiting dispatch",
  );
  await expect
    .poll(() =>
      page
        .locator(".pipeline-dispatch-name")
        .evaluate((node) => getComputedStyle(node, "::after").content),
    )
    .toBe('"Idle"');
  await page.getByRole("button", { name: "Select Prepare stage" }).click();
  await expect(page.locator('[data-slot-id="prepare"]')).toHaveClass(
    /selected-stage/,
  );

  const drawerTrigger = page.locator(".pipeline-drawer-trigger");
  await drawerTrigger.click();
  await expect(
    page.getByRole("dialog", { name: "Build module drawer" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Close module drawer" }).click();
  await expect(drawerTrigger).toBeFocused();

  const layout = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
    pipelineScrollHeight: document.querySelector<HTMLElement>(
      "[data-testid=pipeline]",
    )?.scrollHeight,
    pipelineClientHeight: document.querySelector<HTMLElement>(
      "[data-testid=pipeline]",
    )?.clientHeight,
  }));
  expect(layout.scrollWidth).toBeLessThanOrEqual(layout.clientWidth);
  expect(layout.pipelineScrollHeight).toBe(layout.pipelineClientHeight);
});

test("Fresh Jobs makes cost, art, and starter queue the first decision", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page, createInitialState(274_102));
  await page.goto("/");
  await openJobsPrimary(page);

  const panel = page.locator(".jobs-primary-workload-panel");
  const selected = page.locator(".jobs-selected-workload");
  const cue = page.locator(".jobs-empty-signal");
  await expect(panel).toBeVisible();
  await expect(selected).toBeVisible();
  await expect(cue).toContainText("$0.065/job");
  await expect(selected.locator(".workload-art")).toBeVisible();
  await expect(selected.locator("> div:first-child > b")).toBeVisible();

  const queueStarter = selected.locator("button.queue-one");
  await expect(queueStarter).toBeVisible();
  await expect(queueStarter).toContainText("Queue starter");
  const panelBox = await panel.boundingBox();
  const queueBox = await queueStarter.boundingBox();
  expect(queueBox?.width).toBeGreaterThanOrEqual((panelBox?.width ?? 0) * 0.85);
  expect(queueBox?.height).toBeGreaterThanOrEqual(44);

  await queueStarter.tap();
  await expect
    .poll(async () =>
      page.evaluate((key) => {
        const saved = JSON.parse(localStorage.getItem(key) ?? "{}");
        return saved.jobs?.queued ?? 0;
      }, SAVE_KEY),
    )
    .toBeGreaterThan(0);

  const infoSummary = page.locator(".economy-info > summary");
  await infoSummary.click();
  await expect(page.getByTestId("economy-source")).toContainText(
    "Settlements only",
  );
  await page.getByRole("button", { name: "Close economy details" }).click();
  await expect(infoSummary).toBeFocused();
});

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  test(`Jobs visual priority survives ${viewport.width}px and 200% text`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await seed(page, createEstablishedScenarioState(274_103));
    await page.goto("/");
    await openJobsPrimary(page);
    await expect(page.locator(".jobs-primary-workload-panel")).toBeVisible();
    await expect(page.locator(".jobs-selected-workload")).toBeVisible();

    const queueOne = page
      .getByRole("button", { name: "Queue 1", exact: true })
      .first();
    await expect(queueOne).toBeVisible();
    const queueBox = await queueOne.boundingBox();
    expect(queueBox?.width).toBeGreaterThanOrEqual(44);
    expect(queueBox?.height).toBeGreaterThanOrEqual(44);
    const infoSummary = page.locator(".economy-info > summary");
    await infoSummary.click();
    await expect(page.getByTestId("economy-source")).toContainText(
      "Settlements only",
    );
    await page.getByRole("button", { name: "Close economy details" }).click();
    await expect(infoSummary).toBeFocused();

    await queueOne.tap();
    await expect
      .poll(async () =>
        page.evaluate((key) => {
          const saved = JSON.parse(localStorage.getItem(key) ?? "{}");
          return saved.jobs?.queued ?? 0;
        }, SAVE_KEY),
      )
      .toBeGreaterThan(0);

    await page.evaluate(() => {
      document.documentElement.style.fontSize = "32px";
      document.documentElement.dataset.textScale = "large";
    });
    await openJobsPrimary(page);
    await expect(queueOne).toBeVisible();
    const scaledLayout = await page.evaluate(() => ({
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
    }));
    expect(scaledLayout.scrollWidth).toBeLessThanOrEqual(
      scaledLayout.clientWidth,
    );
  });
}

test("Build and Jobs retain the simplified hierarchy on desktop", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await seed(page, createEstablishedScenarioState(274_104));
  await page.goto("/");

  await expect(page.locator(".build-mission-card .bottleneck")).toContainText(
    /compute capacity/i,
  );
  const buildLayout = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(buildLayout.scrollWidth).toBeLessThanOrEqual(buildLayout.clientWidth);

  await openJobsPrimary(page);
  await expect(page.locator(".jobs-selected-workload")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Queue 1", exact: true }).first(),
  ).toBeVisible();
  const jobsLayout = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(jobsLayout.scrollWidth).toBeLessThanOrEqual(jobsLayout.clientWidth);
});
