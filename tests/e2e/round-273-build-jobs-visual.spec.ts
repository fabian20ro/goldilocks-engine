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
  await seed(page, createInitialState(273_101));
  await page.goto("/");

  await expect(page.locator(".build-mission-card")).toBeVisible();
  await expect(page.locator(".build-pipeline-panel")).toBeVisible();
  await expect(page.locator(".pipeline-dispatch-name")).toContainText(
    "Awaiting dispatch",
  );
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

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  test(`Jobs visual priority survives ${viewport.width}px and 200% text`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await seed(page, createEstablishedScenarioState(273_102));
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
