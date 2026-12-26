import { expect, test, type Page } from "@playwright/test";
import {
  applyCommand,
  createEstablishedScenarioState,
  createInitialState,
  sealSaveRecord,
  tick,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";

function settledMarketScenario() {
  let state = createInitialState(232_240);
  state = applyCommand(state, { type: "QUEUE_JOBS", count: 1 });
  while (state.jobs.completed + state.jobs.failed === 0) state = tick(state, 1);
  return sealSaveRecord({ ...state });
}

function positiveRigScenario() {
  const state = createEstablishedScenarioState(232_241);
  return sealSaveRecord({
    ...state,
    workloadId: "competition-run",
    resources: { ...state.resources, money: 0 },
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

async function openJobs(page: Page) {
  await page.getByRole("button", { name: "Jobs", exact: true }).click();
  const primary = page.getByRole("tab", {
    name: "Jobs section 1",
    exact: true,
  });
  if (await primary.count()) await primary.click();
}

test.describe("round 232 independent adversarial boundaries", () => {
  for (const viewport of [
    { width: 320, height: 693, rootSize: 32 },
    { width: 393, height: 742, rootSize: 16 },
  ]) {
    test(`Jobs dashboard controls remain hit-reachable after reload at ${viewport.width}px/${viewport.rootSize}px`, async ({
      page,
    }) => {
      const browserErrors: string[] = [];
      page.on("pageerror", (error) => browserErrors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") browserErrors.push(message.text());
      });
      await page.setViewportSize(viewport);
      await seed(page, JSON.stringify(settledMarketScenario()));
      await page.goto("/");
      await page.evaluate((rootSize) => {
        document.documentElement.style.fontSize = `${rootSize}px`;
        document.documentElement.dataset.textScale =
          rootSize === 32 ? "large" : "normal";
      }, viewport.rootSize);
      await openJobs(page);

      const geometry = await page.evaluate(() => {
        const nav = document.querySelector<HTMLElement>(".bottom-nav");
        const navTop = nav?.getBoundingClientRect().top ?? Infinity;
        const controls = [
          ...document.querySelectorAll<HTMLElement>(
            ".economy-dashboard-tabs > button, .jobs-metric-strip > .economy-info > summary, .job-actions > button",
          ),
        ];
        return controls.map((control) => {
          const box = control.getBoundingClientRect();
          const hit = document.elementFromPoint(
            box.left + box.width / 2,
            box.top + box.height / 2,
          );
          return {
            label: control.textContent?.trim(),
            width: box.width,
            height: box.height,
            bottom: box.bottom,
            navTop,
            hit: hit === control || control.contains(hit),
          };
        });
      });
      expect(geometry).toHaveLength(9);
      expect(geometry.map((control) => control.label)).toEqual(
        expect.arrayContaining([expect.stringContaining("PR")]),
      );
      for (const control of geometry) {
        expect(control.width, control.label).toBeGreaterThanOrEqual(44);
        expect(control.height, control.label).toBeGreaterThanOrEqual(44);
        expect(control.bottom, control.label).toBeLessThanOrEqual(
          control.navTop - 8,
        );
        expect(control.hit, control.label).toBe(true);
      }

      for (const metric of [
        "economy-metric-net",
        "economy-metric-deliveries",
        "economy-metric-success",
      ]) {
        await page.getByTestId(metric).click();
        await expect(page.getByTestId(metric)).toHaveAttribute(
          "aria-pressed",
          "true",
        );
        await expect(
          page.getByTestId("economy-dominant-value"),
        ).not.toContainText(/NaN|Infinity/);
      }

      await page.locator(".economy-info summary").click();
      await expect(page.locator(".economy-info-popover")).toContainText(
        "Settlements only",
      );
      await page.getByRole("button", { name: "Close economy details" }).click();
      await expect(page.locator(".economy-info-popover")).toBeHidden();
      await page.reload({ waitUntil: "domcontentloaded" });
      await openJobs(page);
      await expect(page.getByTestId("jobs-metric-strip")).toBeVisible();
      expect(browserErrors).toEqual([]);
    });
  }

  test("locked rig ROI and Compare drawer stay finite and bounded at 320px/200%", async ({
    page,
  }) => {
    const browserErrors: string[] = [];
    page.on("pageerror", (error) => browserErrors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") browserErrors.push(message.text());
    });
    await page.setViewportSize({ width: 320, height: 693 });
    await seed(page, JSON.stringify(positiveRigScenario()));
    await page.goto("/");
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "32px";
      document.documentElement.dataset.textScale = "large";
    });
    await page.getByRole("button", { name: "Upgrades", exact: true }).click();
    await page
      .getByRole("tab", { name: "Upgrades section 4", exact: true })
      .click();

    const card = page.locator(".upgrade-card").filter({
      hasText: "Used 12 GB GPU",
    });
    await expect(card).toBeVisible();
    await card.scrollIntoViewIfNeeded();
    const roi = card.getByTestId("upgrade-roi").first();
    await expect(roi).toContainText(/payback|No payback/);
    await expect(roi).not.toContainText(/NaN|Infinity/);
    await card.locator(".upgrade-details > summary").click();
    const details = card.locator(".upgrade-details-body");
    await expect(details).toBeVisible();
    await expect(details).not.toContainText(/NaN|Infinity/);
    const detailsGeometry = await details.evaluate((node) => {
      const box = node.getBoundingClientRect();
      const close = node.querySelector<HTMLElement>(".details-close");
      const closeBox = close?.getBoundingClientRect();
      return {
        left: box.left,
        right: box.right,
        top: box.top,
        bottom: box.bottom,
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
        closeWidth: closeBox?.width ?? 0,
        closeHeight: closeBox?.height ?? 0,
        horizontalOverflow: node.scrollWidth - node.clientWidth,
      };
    });
    expect(detailsGeometry.left).toBeGreaterThanOrEqual(0);
    expect(detailsGeometry.right).toBeLessThanOrEqual(
      detailsGeometry.viewportWidth + 1,
    );
    expect(detailsGeometry.top).toBeGreaterThanOrEqual(0);
    expect(detailsGeometry.bottom).toBeLessThanOrEqual(
      detailsGeometry.viewportHeight + 1,
    );
    expect(detailsGeometry.closeWidth).toBeGreaterThanOrEqual(44);
    expect(detailsGeometry.closeHeight).toBeGreaterThanOrEqual(44);
    expect(detailsGeometry.horizontalOverflow).toBeLessThanOrEqual(1);
    await page.keyboard.press("Escape");
    await expect(details).toBeHidden();
    expect(browserErrors).toEqual([]);
  });
});
