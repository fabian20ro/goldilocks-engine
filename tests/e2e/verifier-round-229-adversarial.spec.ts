import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";
import type { SimulationState } from "../../src/simulation/types";

const SAVE_KEY = "goldilocks-simulation-save-v4";

function castState(seed = 229_001): SimulationState {
  const initial = createEstablishedScenarioState(seed);
  return sealSaveRecord({
    ...initial,
    tick: 140_000,
    resources: { ...initial.resources, money: 100, reputation: 1 },
    career: {
      ...initial.career,
      competition: {
        ...initial.career.competition,
        progress: 5.2,
        submissions: 1,
        bestScore: 74,
      },
      product: {
        ...initial.career.product,
        buildProgress: 8,
        released: true,
        releases: 1,
        lifetimeRevenue: 2.4,
      },
    },
  });
}

async function seed(page: Page, state: SimulationState): Promise<void> {
  await page.addInitScript(
    ({ key, serialized }) => {
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem(key, serialized);
    },
    { key: SAVE_KEY, serialized: JSON.stringify(state) },
  );
  await page.goto("/");
}

async function openCareerAndCast(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Career", exact: true }).click();
  await page
    .locator("summary")
    .filter({ hasText: "People & active rivals" })
    .click();
}

async function assertOverlayGeometry(page: Page): Promise<void> {
  const report = await page.evaluate(() => {
    const nav = document.querySelector<HTMLElement>(".bottom-nav")!;
    const panel = document.querySelector<HTMLElement>(
      '[data-testid="cast-rivalry-panel"]',
    )!;
    const trigger = document.querySelector<HTMLElement>(
      ".career-rival-header-tools summary",
    )!;
    const navTop = nav.getBoundingClientRect().top;
    const panelBox = panel.getBoundingClientRect();
    const triggerBox = trigger.getBoundingClientRect();
    const controls = [
      ...panel.querySelectorAll<HTMLElement>("button, summary"),
    ].map((element) => {
      const box = element.getBoundingClientRect();
      const point = document.elementFromPoint(
        box.left + box.width / 2,
        box.top + box.height / 2,
      );
      return {
        label: element.textContent?.trim(),
        width: box.width,
        height: box.height,
        contained: box.left >= 0 && box.right <= innerWidth,
        aboveNav: box.bottom <= navTop + 1,
        hit: Boolean(point && (point === element || element.contains(point))),
      };
    });
    return {
      documentOverflow: document.documentElement.scrollWidth - innerWidth,
      regionOverflow: (() => {
        const region =
          document.querySelector<HTMLElement>(".app-scroll-region");
        return region ? region.scrollHeight - region.clientHeight : 999;
      })(),
      scrollLeft:
        document.querySelector<HTMLElement>(".app-scroll-region")?.scrollLeft,
      panel: {
        left: panelBox.left,
        right: panelBox.right,
        bottom: panelBox.bottom,
        aboveNav: panelBox.bottom <= navTop + 1,
      },
      trigger: {
        width: triggerBox.width,
        height: triggerBox.height,
        contained: triggerBox.left >= 0 && triggerBox.right <= innerWidth,
        aboveNav: triggerBox.bottom <= navTop + 1,
      },
      controls,
    };
  });
  expect(report.documentOverflow).toBeLessThanOrEqual(0);
  expect(report.regionOverflow).toBeLessThanOrEqual(0);
  expect(report.scrollLeft).toBe(0);
  expect(report.panel.left).toBeGreaterThanOrEqual(0);
  expect(report.panel.right).toBeLessThanOrEqual(393);
  expect(report.panel.aboveNav).toBe(true);
  expect(report.trigger.width).toBeGreaterThanOrEqual(44);
  expect(report.trigger.height).toBeGreaterThanOrEqual(44);
  expect(report.trigger.contained).toBe(true);
  expect(report.trigger.aboveNav).toBe(true);
  expect(
    report.controls.every(
      (control) =>
        control.width >= 44 &&
        control.height >= 44 &&
        control.contained &&
        control.aboveNav &&
        control.hit,
    ),
  ).toBe(true);
}

for (const viewport of [
  { width: 393, height: 742 },
  { width: 320, height: 693 },
]) {
  test(`cast drawer preserves Career deck at ${viewport.width}px`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await page.setViewportSize(viewport);
    await seed(page, castState(viewport.width));
    await openCareerAndCast(page);
    await assertOverlayGeometry(page);
    await page.getByTestId("cast-member-sana-creator").click();
    await expect(page.getByTestId("active-rival-sana-creator")).toBeVisible();
    await page.getByText("Info · next move").click();
    await assertOverlayGeometry(page);
    await page.getByRole("button", { name: "Build", exact: true }).click();
    await expect(page.getByTestId("cast-rivalry-panel")).toBeHidden();
    expect(errors).toEqual([]);
  });
}

test("cast drawer survives reload and offline resume with large text", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await seed(page, castState(229_003));
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
    document.documentElement.dataset.textScale = "large";
  });
  await openCareerAndCast(page);
  await assertOverlayGeometry(page);
  await context.setOffline(true);
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
    document.documentElement.dataset.textScale = "large";
  });
  await openCareerAndCast(page);
  await assertOverlayGeometry(page);
  await context.setOffline(false);
});

test("CAST trigger works through touch and keyboard without changing Career", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 393, height: 742 },
    hasTouch: true,
  });
  const page = await context.newPage();
  await seed(page, castState(229_004));
  await page.getByRole("button", { name: "Career", exact: true }).click();
  const trigger = page.locator(
    ".career-rival-header-tools > .cast-rivalry-disclosure > summary",
  );
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("cast-rivalry-panel")).toBeVisible();
  await trigger.tap();
  await expect(page.getByTestId("cast-rivalry-panel")).toBeHidden();
  await expect(
    page.getByRole("heading", { name: "Career loop" }),
  ).toBeVisible();
  await context.close();
});
