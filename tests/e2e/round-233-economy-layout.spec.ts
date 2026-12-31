import { expect, test, type Locator, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  createInitialState,
  sealSaveRecord,
  applyCommand,
  tick,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";

function freshMarketScenario() {
  let state = createInitialState(233_101);
  state = applyCommand(state, { type: "QUEUE_JOBS", count: 1 });
  while (state.jobs.completed + state.jobs.failed === 0) state = tick(state, 1);
  return sealSaveRecord({ ...state });
}

function moduleScenario() {
  const state = createEstablishedScenarioState(233_103);
  return sealSaveRecord({
    ...state,
    resources: { ...state.resources, money: 20 },
  });
}

async function seed(page: Page, serialized: unknown) {
  await page.addInitScript(
    ({ key, value }) => {
      localStorage.setItem(key, value);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    { key: SAVE_KEY, value: JSON.stringify(serialized) },
  );
}

async function setTextScale(page: Page, size: number) {
  if (size === 16) return;
  await page.evaluate((rootSize) => {
    document.documentElement.style.fontSize = `${rootSize}px`;
    document.documentElement.dataset.textScale = "large";
  }, size);
}

async function assertRoiTextBounds(card: Locator) {
  await card.scrollIntoViewIfNeeded();
  const report = await card.evaluate((element) => {
    const targetSelectors = [
      ".upgrade-roi-compact-line span",
      ".upgrade-roi-compact-line strong",
    ];
    const action = element.querySelector<HTMLElement>(
      "button.purchase-action, button.equip-action, button.owned-action",
    );
    const actionBox = action?.getBoundingClientRect() ?? null;
    const failures: string[] = [];

    for (const selector of targetSelectors) {
      const target = element.querySelector<HTMLElement>(selector);
      if (!target) {
        failures.push(`${selector}:missing`);
        continue;
      }
      const range = document.createRange();
      range.selectNodeContents(target);
      const rects = [...range.getClientRects()];
      if (rects.length === 0) {
        failures.push(`${selector}:no text rect`);
        continue;
      }
      const textBox = rects.reduce(
        (box, rect) => ({
          top: Math.min(box.top, rect.top),
          right: Math.max(box.right, rect.right),
          bottom: Math.max(box.bottom, rect.bottom),
          left: Math.min(box.left, rect.left),
        }),
        {
          top: Number.POSITIVE_INFINITY,
          right: Number.NEGATIVE_INFINITY,
          bottom: Number.NEGATIVE_INFINITY,
          left: Number.POSITIVE_INFINITY,
        },
      );
      if (actionBox && textBox.bottom > actionBox.top + 0.5) {
        failures.push(`${selector}:below action`);
      }

      let ancestor: HTMLElement | null = target;
      while (ancestor) {
        const style = getComputedStyle(ancestor);
        const clips = [style.overflowX, style.overflowY].some((value) =>
          ["hidden", "clip", "auto", "scroll"].includes(value),
        );
        if (clips) {
          const ancestorBox = ancestor.getBoundingClientRect();
          if (
            textBox.top < ancestorBox.top - 0.5 ||
            textBox.right > ancestorBox.right + 0.5 ||
            textBox.bottom > ancestorBox.bottom + 0.5 ||
            textBox.left < ancestorBox.left - 0.5
          ) {
            failures.push(`${selector}:outside ${ancestor.className}`);
          }
        }
        ancestor = ancestor.parentElement;
      }
    }

    return {
      failures,
      action: actionBox
        ? { top: actionBox.top, bottom: actionBox.bottom }
        : null,
      roiText: element.querySelector(".upgrade-roi-compact-line")?.textContent,
    };
  });
  expect(report.failures, JSON.stringify(report)).toEqual([]);
  expect(report.roiText).toMatch(/(?:payback|No payback|ROI unavailable)/);
}

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  for (const rootSize of [16, 32]) {
    test(`keeps observed metrics, sparkline, and closed Info bounded at ${viewport.width}/${rootSize}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await seed(page, freshMarketScenario());
      await page.goto("/");
      await setTextScale(page, rootSize);
      await page.getByRole("button", { name: "Jobs", exact: true }).click();

      const strip = page.getByTestId("jobs-metric-strip");
      await expect(strip.locator(".economy-dashboard-tabs")).toBeVisible();
      await expect(page.getByTestId("economy-metric-net")).toContainText("Net");
      const metricGeometry = await page
        .getByTestId("economy-metric-net")
        .evaluate((element) => {
          const card = element.getBoundingClientRect();
          const label = element.querySelector<HTMLElement>("small");
          const sparkline =
            element.querySelector<HTMLElement>(".economy-sparkline");
          if (!label || !sparkline) return null;
          const range = document.createRange();
          range.selectNodeContents(label);
          const labelBox = range.getBoundingClientRect();
          const sparklineBox = sparkline.getBoundingClientRect();
          return {
            labelInside:
              labelBox.left >= card.left - 0.5 &&
              labelBox.right <= card.right + 0.5 &&
              labelBox.top >= card.top - 0.5 &&
              labelBox.bottom <= card.bottom + 0.5,
            sparklineInside:
              sparklineBox.left >= card.left - 0.5 &&
              sparklineBox.right <= card.right + 0.5 &&
              sparklineBox.top >= card.top - 0.5 &&
              sparklineBox.bottom <= card.bottom + 0.5,
          };
        });
      expect(metricGeometry).toEqual({
        labelInside: true,
        sparklineInside: true,
      });

      await expect(page.locator(".economy-info-popover")).toHaveCount(0);
      await expect(
        page.locator(".app-scroll-region .economy-info-popover"),
      ).toHaveCount(0);
      await strip.locator(".economy-info > summary").click();
      await expect(page.locator(".economy-info-popover")).toBeVisible();
      await expect(page.locator(".economy-info-popover")).toContainText(
        "Gross / Full cost / Paid cost",
      );
      await expect(page.locator(".economy-info-popover")).toContainText(
        "$0.065",
      );
      await page.getByRole("button", { name: "Close economy details" }).click();
      await expect(page.locator(".economy-info-popover")).toHaveCount(0);
    });

    test(`keeps module and rig ROI text inside every clip at ${viewport.width}/${rootSize}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await seed(page, moduleScenario());
      await page.goto("/");
      await setTextScale(page, rootSize);
      await page.getByRole("button", { name: "Upgrades", exact: true }).click();

      await page
        .getByRole("tab", { name: "Upgrades section 5", exact: true })
        .click();
      const moduleCard = page
        .locator(".upgrade-inventory-section.available .upgrade-card")
        .first();
      await expect(moduleCard).toBeVisible();
      await assertRoiTextBounds(moduleCard);

      await page
        .getByRole("tab", { name: "Upgrades section 4", exact: true })
        .click();
      const rigCard = page
        .locator(".upgrade-card")
        .filter({ hasText: "Used 12 GB GPU" });
      await expect(rigCard).toBeVisible();
      await assertRoiTextBounds(rigCard);
    });
  }
}
