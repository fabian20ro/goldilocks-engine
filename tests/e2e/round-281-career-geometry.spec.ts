import { expect, test, type Browser, type Page } from "@playwright/test";
import {
  createInitialState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const QUICK_START_KEY = "goldilocks-quick-start-dismissed-v1";

async function seed(page: Page, seedValue: number) {
  await page.addInitScript(
    ({ key, quickStart, value }) => {
      localStorage.clear();
      localStorage.setItem(key, value);
      localStorage.setItem(quickStart, "true");
    },
    {
      key: SAVE_KEY,
      quickStart: QUICK_START_KEY,
      value: JSON.stringify(
        sealSaveRecord(
          createInitialState(seedValue) as unknown as Record<string, unknown>,
        ),
      ),
    },
  );
}

async function openCareer(page: Page) {
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Career", exact: true })
    .click();
}

async function newPage(browser: Browser, width: number, seedValue: number) {
  const context = await browser.newContext({
    viewport: { width, height: width === 320 ? 693 : 742 },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await seed(page, seedValue);
  await page.goto("/");
  return { context, page };
}

test.describe.configure({ timeout: 60_000 });

test("all Career pages remain inside the fixed deck", async ({ browser }) => {
  for (const width of [320, 393]) {
    const { context, page } = await newPage(browser, width, 281_001 + width);
    try {
      await openCareer(page);
      const tabs = page.getByTestId("surface-pager").getByRole("tab");
      const count = await tabs.count();
      expect(count).toBe(10);
      for (let index = 0; index < count; index += 1) {
        await tabs.nth(index).click();
        const report = await page.evaluate(() => {
          const box = (selector: string) => {
            const element = document.querySelector<HTMLElement>(selector);
            const rect = element?.getBoundingClientRect();
            return rect
              ? {
                  left: rect.left,
                  right: rect.right,
                  top: rect.top,
                  bottom: rect.bottom,
                  height: rect.height,
                }
              : null;
          };
          const region =
            document.querySelector<HTMLElement>(".app-scroll-region");
          const nav = document.querySelector<HTMLElement>(".bottom-nav");
          const cast = box(
            ".career-rival-header-tools .cast-rivalry-disclosure > summary",
          );
          const tab = box(
            '.career-content > .surface-pager > .surface-pager-tabs button[aria-selected="true"]',
          );
          const tabs = Array.from(
            document.querySelectorAll<HTMLElement>(
              ".career-content > .surface-pager > .surface-pager-tabs button",
            ),
          ).map((element) => {
            const rect = element.getBoundingClientRect();
            return {
              left: rect.left,
              right: rect.right,
              top: rect.top,
              bottom: rect.bottom,
            };
          });
          const art = Array.from(
            document.querySelectorAll<HTMLElement>(".career-route-art"),
          ).map((tile) => {
            const tileRect = tile.getBoundingClientRect();
            const svg = tile
              .querySelector<SVGElement>("svg")
              ?.getBoundingClientRect();
            return {
              tile: {
                left: tileRect.left,
                right: tileRect.right,
                top: tileRect.top,
                bottom: tileRect.bottom,
              },
              svg: svg
                ? {
                    left: svg.left,
                    right: svg.right,
                    top: svg.top,
                    bottom: svg.bottom,
                  }
                : null,
            };
          });
          return {
            label: document
              .querySelector<HTMLElement>(
                '.surface-pager-tabs button[aria-selected="true"]',
              )
              ?.getAttribute("data-surface-label"),
            overflow: region ? region.scrollHeight - region.clientHeight : -1,
            overflowY: region ? getComputedStyle(region).overflowY : "missing",
            region: box(".app-scroll-region"),
            nav: nav?.getBoundingClientRect().top ?? null,
            career: box(".career-content"),
            pager: box(".career-content > .surface-pager"),
            heading: box(
              ".career-content > .surface-pager > .surface-pager-heading",
            ),
            tabRail: box(
              ".career-content > .surface-pager > .surface-pager-tabs",
            ),
            cast,
            tab,
            tabs,
            page: box(".career-content > .surface-pager > .surface-pager-page"),
            duel: box(".rival-duels-panel"),
            disclosure: box(".rival-duels-disclosure"),
            art,
          };
        });
        expect(report.overflow).toBeLessThanOrEqual(0);
        expect(report.overflowY).toBe("hidden");
        expect(report.cast).not.toBeNull();
        expect(report.tab).not.toBeNull();
        expect(report.cast!.bottom).toBeLessThanOrEqual(report.tab!.top);
        for (const tab of report.tabs) {
          const intersects =
            report.cast!.left < tab.right &&
            report.cast!.right > tab.left &&
            report.cast!.top < tab.bottom &&
            report.cast!.bottom > tab.top;
          expect(intersects).toBe(false);
        }
        if (report.nav !== null && report.page) {
          expect(report.page.bottom).toBeLessThanOrEqual(report.nav);
        }
        for (const item of report.art) {
          expect(item.svg).not.toBeNull();
          expect(item.svg!.left).toBeGreaterThanOrEqual(item.tile.left);
          expect(item.svg!.right).toBeLessThanOrEqual(item.tile.right);
          expect(item.svg!.top).toBeGreaterThanOrEqual(item.tile.top);
          expect(item.svg!.bottom).toBeLessThanOrEqual(item.tile.bottom);
        }
      }
    } finally {
      await context.close();
    }
  }
});

test("Career pages keep the fixed deck at the explicit large text scale", async ({
  browser,
}) => {
  for (const width of [320, 393]) {
    const { context, page } = await newPage(browser, width, 281_101 + width);
    try {
      await page.evaluate(() => {
        document.documentElement.style.fontSize = "32px";
        document.documentElement.dataset.textScale = "large";
      });
      await openCareer(page);
      const tabs = page.getByTestId("surface-pager").getByRole("tab");
      const count = await tabs.count();
      expect(count).toBe(10);
      for (let index = 0; index < count; index += 1) {
        await tabs.nth(index).click();
        const report = await page.evaluate(() => {
          const box = (selector: string) => {
            const element = document.querySelector<HTMLElement>(selector);
            const rect = element?.getBoundingClientRect();
            return rect
              ? {
                  left: rect.left,
                  right: rect.right,
                  top: rect.top,
                  bottom: rect.bottom,
                  height: rect.height,
                }
              : null;
          };
          const region =
            document.querySelector<HTMLElement>(".app-scroll-region");
          const nav = document.querySelector<HTMLElement>(".bottom-nav");
          const cast = box(
            ".career-rival-header-tools .cast-rivalry-disclosure > summary",
          );
          const tabs = Array.from(
            document.querySelectorAll<HTMLElement>(
              ".career-content > .surface-pager > .surface-pager-tabs button",
            ),
          ).map((element) => {
            const rect = element.getBoundingClientRect();
            return {
              left: rect.left,
              right: rect.right,
              top: rect.top,
              bottom: rect.bottom,
            };
          });
          return {
            label: document
              .querySelector<HTMLElement>(
                '.surface-pager-tabs button[aria-selected="true"]',
              )
              ?.getAttribute("data-surface-label"),
            overflow: region ? region.scrollHeight - region.clientHeight : -1,
            overflowY: region ? getComputedStyle(region).overflowY : "missing",
            nav: nav?.getBoundingClientRect().top ?? null,
            career: box(".career-content"),
            pager: box(".career-content > .surface-pager"),
            heading: box(
              ".career-content > .surface-pager > .surface-pager-heading",
            ),
            tabRail: box(
              ".career-content > .surface-pager > .surface-pager-tabs",
            ),
            page: box(".career-content > .surface-pager > .surface-pager-page"),
            cast,
            tabs,
            svg: Array.from(
              document.querySelectorAll<HTMLElement>(".career-route-art"),
            ).map((tile) => {
              const tileRect = tile.getBoundingClientRect();
              const svg = tile
                .querySelector<SVGElement>("svg")
                ?.getBoundingClientRect();
              return {
                tile: {
                  left: tileRect.left,
                  right: tileRect.right,
                  top: tileRect.top,
                  bottom: tileRect.bottom,
                },
                svg: svg
                  ? {
                      left: svg.left,
                      right: svg.right,
                      top: svg.top,
                      bottom: svg.bottom,
                    }
                  : null,
              };
            }),
          };
        });
        expect(report.overflow).toBeLessThanOrEqual(0);
        expect(report.overflowY).toBe("hidden");
        expect(report.cast).not.toBeNull();
        for (const tab of report.tabs) {
          const intersects =
            report.cast!.left < tab.right &&
            report.cast!.right > tab.left &&
            report.cast!.top < tab.bottom &&
            report.cast!.bottom > tab.top;
          expect(intersects).toBe(false);
        }
        if (report.nav !== null && report.page) {
          expect(report.page.bottom).toBeLessThanOrEqual(report.nav);
        }
        for (const item of report.svg) {
          expect(item.svg).not.toBeNull();
          expect(item.svg!.left).toBeGreaterThanOrEqual(item.tile.left);
          expect(item.svg!.right).toBeLessThanOrEqual(item.tile.right);
          expect(item.svg!.top).toBeGreaterThanOrEqual(item.tile.top);
          expect(item.svg!.bottom).toBeLessThanOrEqual(item.tile.bottom);
        }
      }
    } finally {
      await context.close();
    }
  }
});
