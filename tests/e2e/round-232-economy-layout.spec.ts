import { expect, test, type Page } from "@playwright/test";
import {
  applyCommand,
  createEstablishedScenarioState,
  createInitialState,
  sealSaveRecord,
  tick,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";

function freshMarketScenario() {
  let state = createInitialState(232_230);
  state = applyCommand(state, { type: "QUEUE_JOBS", count: 1 });
  while (state.jobs.completed + state.jobs.failed === 0) state = tick(state, 1);
  return sealSaveRecord({ ...state });
}

function positiveRoiScenario() {
  const state = createEstablishedScenarioState(232_231);
  return sealSaveRecord({
    ...state,
    workloadId: "competition-run",
    resources: { ...state.resources, money: 0 },
  });
}

function moduleScenario() {
  const state = createEstablishedScenarioState(232_232);
  return sealSaveRecord({
    ...state,
    resources: { ...state.resources, money: 20 },
  });
}

async function seed(page: Page, serialized: string) {
  await page.addInitScript(
    ({ key, value }) => {
      localStorage.setItem(key, value);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    { key: SAVE_KEY, value: serialized },
  );
}

async function setTextScale(page: Page, size: number) {
  if (size === 16) return;
  await page.evaluate((rootSize) => {
    document.documentElement.style.fontSize = `${rootSize}px`;
    document.documentElement.dataset.textScale = "large";
  }, size);
}

async function openJobs(page: Page) {
  await page.getByRole("button", { name: "Jobs", exact: true }).click();
  const primary = page.getByRole("tab", {
    name: "Jobs section 1",
    exact: true,
  });
  if (await primary.count()) await primary.click();
}

test.describe("round 232 economy layout contract", () => {
  for (const viewport of [
    { width: 320, height: 693 },
    { width: 393, height: 742 },
  ]) {
    for (const rootSize of [16, 32]) {
      test(`keeps market-choice dashboard and actions in one deck at ${viewport.width}px/${rootSize}px`, async ({
        page,
      }) => {
        await page.setViewportSize(viewport);
        await seed(page, JSON.stringify(freshMarketScenario()));
        await page.goto("/");
        await setTextScale(page, rootSize);
        await openJobs(page);

        const panel = page.locator(".workload-panel.market-choice-deck");
        await expect(panel).toBeVisible();
        const strip = page.getByTestId("jobs-metric-strip");
        await expect(strip).toBeVisible();
        const geometry = await page.evaluate(() => {
          const box = (selector: string) => {
            const element = document.querySelector<HTMLElement>(selector);
            if (!element) return null;
            const rect = element.getBoundingClientRect();
            return { top: rect.top, bottom: rect.bottom, height: rect.height };
          };
          return {
            strip: box(".jobs-metric-strip"),
            market: box(".market-choice-panel"),
            actions: box(".job-actions"),
            nav: box(".bottom-nav"),
            queue: box(".job-actions .queue-one"),
          };
        });
        expect(geometry.strip?.bottom).toBeLessThanOrEqual(
          (geometry.market?.top ?? 0) + 0.5,
        );
        expect(geometry.actions?.bottom).toBeLessThanOrEqual(
          (geometry.nav?.top ?? 0) - 8,
        );
        expect(geometry.queue?.height).toBeGreaterThanOrEqual(44);
        for (const control of await strip.locator("button, summary").all()) {
          const rect = await control.boundingBox();
          expect(rect?.width).toBeGreaterThanOrEqual(44);
          expect(rect?.height).toBeGreaterThanOrEqual(44);
        }

        await page.screenshot({
          path: `output/playwright/round-232/jobs-market-${viewport.width}-${rootSize}.png`,
          animations: "disabled",
        });
        await strip.locator(".economy-info > summary").click();
        await expect(page.locator(".economy-info-popover")).toBeVisible();
        await page.screenshot({
          path: `output/playwright/round-232/jobs-market-info-${viewport.width}-${rootSize}.png`,
          animations: "disabled",
        });
        await page
          .getByRole("button", { name: "Close economy details" })
          .click();
        await expect(page.locator(".economy-info-popover")).toBeHidden();
      });
    }
  }

  for (const viewport of [
    { width: 320, height: 693 },
    { width: 393, height: 742 },
  ]) {
    for (const rootSize of [16, 32]) {
      test(`keeps compact ROI and actions visible at ${viewport.width}px/${rootSize}px`, async ({
        page,
      }) => {
        await page.setViewportSize(viewport);
        await seed(page, JSON.stringify(positiveRoiScenario()));
        await page.goto("/");
        await setTextScale(page, rootSize);
        await page
          .getByRole("button", { name: "Upgrades", exact: true })
          .click();
        await page
          .getByRole("tab", { name: "Upgrades section 4", exact: true })
          .click();

        const card = page
          .locator(".upgrade-card")
          .filter({ hasText: "Used 12 GB GPU" });
        await expect(card).toBeVisible();
        await card.scrollIntoViewIfNeeded();
        const roi = card.getByTestId("upgrade-roi").first();
        await expect(roi).toContainText("payback");
        await expect(roi).toContainText(/(?:\+|−)\$.*\/h/);
        await expect(card.locator(".disclosure-summary-compact")).toHaveText(
          "Compare",
        );
        await expect(
          card.getByRole("button", { name: /Buy Used 12 GB GPU/ }),
        ).toHaveText(/Buy · \$14/);
        const geometry = await card.evaluate((element) => {
          const card = element as HTMLElement;
          const cardBox = card.getBoundingClientRect();
          const selectors = [
            ".upgrade-impact",
            ".upgrade-roi",
            ".upgrade-details",
            ".purchase-action",
          ];
          return selectors.map((selector) => {
            const child = card.querySelector<HTMLElement>(selector);
            if (!child) return { selector, present: false };
            const rect = child.getBoundingClientRect();
            return {
              selector,
              present: true,
              top: rect.top,
              bottom: rect.bottom,
              height: rect.height,
              insideCard:
                rect.top >= cardBox.top && rect.bottom <= cardBox.bottom,
            };
          });
        });
        expect(
          geometry.every((entry) => !entry.present || entry.insideCard),
        ).toBe(true);
        for (const label of ["Compare", "Buy Used 12 GB GPU"]) {
          const control =
            label === "Compare"
              ? card.locator(".upgrade-details > summary")
              : card.getByRole("button", { name: /Buy Used 12 GB GPU/ });
          const rect = await control.boundingBox();
          expect(rect?.width).toBeGreaterThanOrEqual(44);
          expect(rect?.height).toBeGreaterThanOrEqual(44);
        }
        await page.screenshot({
          path: `output/playwright/round-232/roi-compact-${viewport.width}-${rootSize}.png`,
          animations: "disabled",
        });

        await card.locator(".upgrade-details > summary").click();
        await expect(card.locator(".upgrade-impact-details")).toBeVisible();
        await expect(card.locator(".upgrade-impact-details")).toContainText(
          "Net /h",
        );
        await expect(card.locator(".upgrade-details-body")).not.toContainText(
          "NaN",
        );
        const compareGeometry = await card.evaluate((element) => {
          const body = element.querySelector<HTMLElement>(
            ".upgrade-details-body",
          );
          const roi = element.querySelector<HTMLElement>(
            ".upgrade-details-body .upgrade-roi",
          );
          const impact = element.querySelector<HTMLElement>(
            ".upgrade-details-body .upgrade-impact-details-heading",
          );
          if (!body || !roi || !impact) return null;
          return {
            horizontalOverflow: body.scrollWidth - body.clientWidth,
            verticalOverflow: body.scrollHeight - body.clientHeight,
            roiBeforeImpact:
              roi.getBoundingClientRect().top <
              impact.getBoundingClientRect().top,
          };
        });
        expect(compareGeometry).not.toBeNull();
        expect(compareGeometry?.horizontalOverflow).toBeLessThanOrEqual(1);
        expect(compareGeometry?.verticalOverflow).toBeGreaterThanOrEqual(0);
        expect(compareGeometry?.roiBeforeImpact).toBe(true);
        await page.screenshot({
          path: `output/playwright/round-232/roi-compare-${viewport.width}-${rootSize}.png`,
          animations: "disabled",
        });
      });
    }
  }

  for (const viewport of [
    { width: 320, height: 693 },
    { width: 393, height: 742 },
  ]) {
    test(`keeps module heading and Compare ROI readable at ${viewport.width}px/200%`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await seed(page, JSON.stringify(moduleScenario()));
      await page.goto("/");
      await setTextScale(page, 32);
      await page.getByRole("button", { name: "Upgrades", exact: true }).click();
      await page
        .getByRole("tab", { name: "Upgrades section 5", exact: true })
        .click();

      const card = page
        .locator(".upgrade-inventory-section.available .upgrade-card")
        .first();
      await expect(card).toBeVisible();
      await card.scrollIntoViewIfNeeded();
      const heading = card.locator(".upgrade-card-heading h3");
      await expect(heading).toContainText("Precision Cleaner");
      const headingGeometry = await heading.evaluate((element) => {
        const box = element.getBoundingClientRect();
        return {
          right: box.right,
          viewport: window.innerWidth,
          horizontalOverflow: element.scrollWidth - element.clientWidth,
        };
      });
      expect(headingGeometry.right).toBeLessThanOrEqual(
        headingGeometry.viewport + 1,
      );
      expect(headingGeometry.horizontalOverflow).toBeLessThanOrEqual(1);
      await page.screenshot({
        path: `output/playwright/round-232/module-compact-${viewport.width}-32.png`,
        animations: "disabled",
      });

      await card.locator(".upgrade-details > summary").click();
      const body = card.locator(".upgrade-details-body");
      await expect(body).toContainText("ROI · same quote");
      await expect(body).toContainText("Net /h");
      await expect(body).not.toContainText("NaN");
      const bodyGeometry = await body.evaluate((element) => ({
        horizontalOverflow:
          element.scrollWidth - element.getBoundingClientRect().width,
        roiBeforeImpact:
          (element.querySelector(".upgrade-roi")?.getBoundingClientRect().top ??
            Infinity) <
          (element
            .querySelector(".upgrade-impact-details-heading")
            ?.getBoundingClientRect().top ?? Infinity),
      }));
      expect(bodyGeometry.horizontalOverflow).toBeLessThanOrEqual(1);
      expect(bodyGeometry.roiBeforeImpact).toBe(true);
      await page.screenshot({
        path: `output/playwright/round-232/module-compare-${viewport.width}-32.png`,
        animations: "disabled",
      });
    });
  }
});
