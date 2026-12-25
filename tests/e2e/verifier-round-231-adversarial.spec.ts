import { expect, test, type Page } from "@playwright/test";
import {
  applyCommand,
  createEstablishedScenarioState,
  sealSaveRecord,
  tick,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";

function settledScenario() {
  let state = createEstablishedScenarioState(231_241);
  state = applyCommand(state, { type: "QUEUE_JOBS", count: 2 });
  state = tick(state, 60);
  return sealSaveRecord({
    ...state,
    resources: { ...state.resources, money: 20 },
  });
}

async function openJobs(page: Page) {
  await page.getByRole("button", { name: "Jobs", exact: true }).click();
  const primary = page.getByRole("tab", {
    name: "Jobs section 1",
    exact: true,
  });
  if (await primary.count()) await primary.click();
}

test("economy disclosures remain bounded and retain exact accounting at 200% text", async ({
  page,
}) => {
  const browserErrors: string[] = [];
  page.on("pageerror", (error) => browserErrors.push(`page: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error")
      browserErrors.push(`console: ${message.text()}`);
  });
  await page.setViewportSize({ width: 320, height: 693 });
  await page.addInitScript(
    ({ key, serialized }) => {
      localStorage.setItem(key, serialized);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    { key: SAVE_KEY, serialized: JSON.stringify(settledScenario()) },
  );
  await page.goto("/");
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
    document.documentElement.dataset.textScale = "large";
  });
  await openJobs(page);

  const strip = page.getByTestId("jobs-metric-strip");
  await strip.locator(".economy-info summary").click();
  const popover = page.locator(".economy-info-popover");
  await expect(popover).toBeVisible();
  await expect(popover).toContainText("Gross / Full cost / Paid cost");
  await expect(popover).toContainText("Economic net / Cash change");
  const infoGeometry = await popover.evaluate((node) => {
    const rect = node.getBoundingClientRect();
    return {
      top: rect.top,
      bottom: rect.bottom,
      viewportHeight: window.innerHeight,
      scrollHeight: document.documentElement.scrollHeight,
      clientHeight: document.documentElement.clientHeight,
      horizontalOverflow:
        document.documentElement.scrollWidth > window.innerWidth,
    };
  });
  expect(infoGeometry.top).toBeGreaterThanOrEqual(0);
  expect(infoGeometry.bottom).toBeLessThanOrEqual(infoGeometry.viewportHeight);
  expect(infoGeometry.scrollHeight).toBeLessThanOrEqual(
    infoGeometry.clientHeight,
  );
  expect(infoGeometry.horizontalOverflow).toBe(false);

  await page.reload();
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
    document.documentElement.dataset.textScale = "large";
  });
  await page.getByRole("button", { name: "Upgrades", exact: true }).click();
  await page
    .getByRole("tab", { name: "Upgrades section 4", exact: true })
    .click();
  const rigCard = page.locator(".upgrade-card").filter({
    hasText: "Used 12 GB GPU",
  });
  await rigCard.scrollIntoViewIfNeeded();
  await rigCard
    .getByText("Compare rig details and tradeoffs", { exact: true })
    .click();
  const details = rigCard.locator(".upgrade-details-body");
  await expect(details).toBeVisible();
  await expect(details).toContainText("Net /h");
  await expect(details).toContainText("Price");
  const actionGeometry = await rigCard
    .locator("summary, button")
    .evaluateAll((nodes) =>
      nodes.map((node) => {
        const rect = node.getBoundingClientRect();
        return { width: rect.width, height: rect.height };
      }),
    );
  expect(
    actionGeometry.every((rect) => rect.width >= 44 && rect.height >= 44),
  ).toBe(true);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  expect(browserErrors).toEqual([]);
});
