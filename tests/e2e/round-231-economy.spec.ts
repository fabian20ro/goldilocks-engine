import { expect, test, type Page } from "@playwright/test";
import {
  applyCommand,
  createEstablishedScenarioState,
  createInitialState,
  sealSaveRecord,
  tick,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";

function settledScenario() {
  let state = createEstablishedScenarioState(231_231);
  state = applyCommand(state, { type: "QUEUE_JOBS", count: 2 });
  state = tick(state, 60);
  return sealSaveRecord({
    ...state,
    resources: { ...state.resources, money: 20 },
  });
}

function freshAfterStarterScenario() {
  let state = createInitialState(231_230);
  state = applyCommand(state, { type: "QUEUE_JOBS", count: 1 });
  while (state.jobs.completed + state.jobs.failed === 0) {
    state = tick(state, 1);
  }
  return sealSaveRecord({ ...state });
}

function positiveRoiScenario() {
  const state = createEstablishedScenarioState(231_232);
  return sealSaveRecord({
    ...state,
    workloadId: "competition-run",
    resources: { ...state.resources, money: 0 },
  });
}

async function openJobsPrimary(page: Page) {
  await page.getByRole("button", { name: "Jobs", exact: true }).click();
  const primary = page.getByRole("tab", {
    name: "Jobs section 1",
    exact: true,
  });
  if (await primary.count()) await primary.click();
}

test.describe("round 231 live economy and ROI", () => {
  for (const viewport of [
    { width: 320, height: 693 },
    { width: 393, height: 742 },
  ]) {
    for (const rootSize of [16, 32]) {
      test(`keeps live economy controls bounded and truthful at ${viewport.width}px/${rootSize}px`, async ({
        page,
      }) => {
        await page.setViewportSize(viewport);
        await page.addInitScript(
          ({ key, serialized }) => {
            localStorage.setItem(key, serialized);
            localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
          },
          {
            key: SAVE_KEY,
            serialized: JSON.stringify(settledScenario()),
          },
        );
        await page.goto("/");
        if (rootSize !== 16)
          await page.evaluate((size) => {
            document.documentElement.style.fontSize = `${size}px`;
            document.documentElement.dataset.textScale = "large";
          }, rootSize);
        await openJobsPrimary(page);

        const strip = page.getByTestId("jobs-metric-strip");
        await expect(strip).toBeVisible();
        for (const label of ["Net", "Delivery", "Success"]) {
          await expect(strip.getByText(label, { exact: true })).toBeVisible();
        }
        for (const control of await strip.locator("button, summary").all()) {
          const box = await control.boundingBox();
          expect(box?.width).toBeGreaterThanOrEqual(44);
          expect(box?.height).toBeGreaterThanOrEqual(44);
        }

        await expect(page.getByTestId("economy-dominant-value")).toHaveText(
          /[+−$]/,
        );
        const sparklinePoints = await strip
          .locator(".economy-sparkline polyline")
          .getAttribute("points");
        expect(sparklinePoints).toBeTruthy();
        expect(sparklinePoints).not.toBe("2,16 58,16");
        await page.screenshot({
          path: `output/playwright/round-231/economy-dashboard-${viewport.width}-${rootSize}.png`,
          animations: "disabled",
        });
        await page.getByTestId("economy-metric-deliveries").click();
        await expect(
          page.getByTestId("economy-metric-deliveries"),
        ).toHaveAttribute("aria-pressed", "true");
        await expect(page.getByTestId("economy-dominant-value")).toHaveText(
          /\/m/,
        );
        await page.locator(".economy-info summary").click();
        await expect(page.getByTestId("economy-source")).toContainText(
          "Settlements only",
        );
        await expect(page.locator(".economy-info-popover")).toContainText(
          "Full cost",
        );
        await expect(page.locator(".economy-info-popover")).toContainText(
          "Paid cost",
        );
        await expect(page.locator(".economy-info-popover")).toContainText(
          "Cash change",
        );
        await expect(page.locator(".economy-info-popover")).toContainText(
          "failed",
        );

        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= window.innerWidth,
          ),
        ).toBe(true);
        await page.screenshot({
          path: `output/playwright/round-231/economy-${viewport.width}-${rootSize}.png`,
          animations: "disabled",
        });

        await page.reload();
        await openJobsPrimary(page);
        await expect(page.getByTestId("jobs-metric-strip")).toBeVisible();
      });
    }
  }

  test("fresh Jobs keeps the live dashboard beside the funding shortcut", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    await page.addInitScript(
      ({ key, serialized }) => {
        localStorage.setItem(key, serialized);
        localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      },
      {
        key: SAVE_KEY,
        serialized: JSON.stringify(freshAfterStarterScenario()),
      },
    );
    await page.goto("/");
    await openJobsPrimary(page);

    await expect(page.getByTestId("jobs-metric-strip")).toBeVisible();
    await expect(page.getByTestId("opening-funding-shortcut")).toBeVisible();
    await expect(page.getByTestId("economy-metric-net")).toBeVisible();
    await expect(page.getByTestId("economy-metric-deliveries")).toBeVisible();
  });

  test("exposes comparable ROI in the module Compare details", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    await page.addInitScript(
      ({ key, serialized }) => {
        localStorage.setItem(key, serialized);
        localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      },
      {
        key: SAVE_KEY,
        serialized: JSON.stringify(settledScenario()),
      },
    );
    await page.goto("/");
    await page.getByRole("button", { name: "Upgrades", exact: true }).click();
    await page
      .getByRole("tab", { name: "Upgrades section 5", exact: true })
      .click();

    const roi = page.getByTestId("upgrade-roi").first();
    await expect(roi).toBeVisible();
    await expect(roi).toContainText(/(?:\+|−)\$.*\/h/);
    await expect(roi).toContainText(/payback|No payback/);

    const card = page
      .locator(".upgrade-inventory-section.available .upgrade-card")
      .first();
    await card
      .getByText("Compare module details and tradeoffs", { exact: true })
      .click();
    const details = card.locator(".upgrade-impact-details");
    await expect(details).toContainText("Net /h");
    await expect(details).toContainText("Price");
    await expect(details).toContainText("current queue quote");
    await expect(details).toContainText("demand");
    await page.screenshot({
      path: "output/playwright/round-231/roi-393.png",
      animations: "disabled",
    });
  });

  for (const viewport of [
    { width: 320, height: 693 },
    { width: 393, height: 742 },
  ]) {
    for (const rootSize of [16, 32]) {
      test(`shows a compact positive ROI cue before affordability at ${viewport.width}px/${rootSize}px`, async ({
        page,
      }) => {
        await page.setViewportSize(viewport);
        await page.addInitScript(
          ({ key, serialized }) => {
            localStorage.setItem(key, serialized);
            localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
          },
          {
            key: SAVE_KEY,
            serialized: JSON.stringify(positiveRoiScenario()),
          },
        );
        await page.goto("/");
        if (rootSize !== 16)
          await page.evaluate((size) => {
            document.documentElement.style.fontSize = `${size}px`;
            document.documentElement.dataset.textScale = "large";
          }, rootSize);
        await page
          .getByRole("button", { name: "Upgrades", exact: true })
          .click();
        await page
          .getByRole("tab", { name: "Upgrades section 4", exact: true })
          .click();

        const rigCard = page.locator(".upgrade-card").filter({
          hasText: "Used 12 GB GPU",
        });
        await expect(rigCard).toBeVisible();
        await expect(rigCard).toHaveClass(/locked/);
        await rigCard.scrollIntoViewIfNeeded();
        const compactRoi = rigCard.getByTestId("upgrade-roi").first();
        await expect(compactRoi).toContainText("payback");
        await expect(compactRoi).toContainText(/(?:\+|−)\$.*\/h/);
        const compare = rigCard.getByText("Compare rig details and tradeoffs", {
          exact: true,
        });
        await expect(compare).toBeVisible();
        await expect(rigCard.locator("details")).toHaveCount(1);
        await expect(rigCard.locator("details")).not.toHaveAttribute("open");
        const purchase = rigCard.getByRole("button", {
          name: /Buy Used 12 GB GPU/,
        });
        for (const control of [compare, purchase]) {
          const box = await control.boundingBox();
          expect(box?.width).toBeGreaterThanOrEqual(44);
          expect(box?.height).toBeGreaterThanOrEqual(44);
        }
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= window.innerWidth,
          ),
        ).toBe(true);
        await page.screenshot({
          path: `output/playwright/round-231/roi-card-${viewport.width}-${rootSize}.png`,
          animations: "disabled",
        });
      });
    }
  }
});
