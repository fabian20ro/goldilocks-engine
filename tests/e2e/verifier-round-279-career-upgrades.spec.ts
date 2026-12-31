import { expect, test, type Browser, type Page } from "@playwright/test";
import {
  createInitialState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const QUICK_START_KEY = "goldilocks-quick-start-dismissed-v1";

async function seed(page: Page, seed: number) {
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
          createInitialState(seed) as unknown as Record<string, unknown>,
        ),
      ),
    },
  );
}

async function openDestination(page: Page, name: "Career" | "Upgrades") {
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name, exact: true })
    .click();
}

async function openPage(page: Page, label: string) {
  await page.locator(`[role="tab"][data-surface-label="${label}"]`).click();
}

async function setLargeText(page: Page) {
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
    document.documentElement.dataset.textScale = "large";
  });
  await expect
    .poll(() => page.evaluate(() => document.documentElement.dataset.textScale))
    .toBe("large");
}

async function assertSurfaceGeometry(page: Page, rootSelector: string) {
  const report = await page.locator(rootSelector).evaluate((root) => {
    const rootBox = root.getBoundingClientRect();
    const nav = document.querySelector<HTMLElement>(".bottom-nav");
    const navTop = nav?.getBoundingClientRect().top ?? Infinity;
    const visible = Array.from(
      root.querySelectorAll<HTMLElement>("button, input, select, summary"),
    ).filter((control) => {
      const style = getComputedStyle(control);
      const box = control.getBoundingClientRect();
      return (
        style.display !== "none" &&
        style.visibility !== "hidden" &&
        box.width > 0 &&
        box.height > 0
      );
    });
    const failures = visible.flatMap((control) => {
      const box = control.getBoundingClientRect();
      const minTarget = box.width < 44 || box.height < 44;
      const outside =
        box.top < rootBox.top - 1 ||
        box.bottom > rootBox.bottom + 1 ||
        box.bottom > navTop + 1;
      return minTarget || outside
        ? [
            {
              name: control.getAttribute("aria-label") ?? control.textContent,
              width: box.width,
              height: box.height,
              bottom: box.bottom,
              navTop,
              covered: false,
              outside,
            },
          ]
        : [];
    });
    const nestedScrollers = Array.from(
      root.querySelectorAll<HTMLElement>("*"),
    ).filter((element) => {
      const style = getComputedStyle(element);
      return (
        /(auto|scroll)/.test(style.overflowY) &&
        element.scrollHeight > element.clientHeight + 1
      );
    }).length;
    return {
      failures,
      nestedScrollers,
      documentWidth: document.documentElement.scrollWidth,
      viewportWidth: window.innerWidth,
      rootBottom: rootBox.bottom,
      navTop,
    };
  });
  expect(report.failures, JSON.stringify(report)).toEqual([]);
  expect(report.nestedScrollers, JSON.stringify(report)).toBe(0);
  expect(report.documentWidth).toBeLessThanOrEqual(report.viewportWidth);
}

async function newContext(browser: Browser, width: number, seedValue: number) {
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

test("Career keeps the draft across tab changes and restores Details focus", async ({
  browser,
}) => {
  for (const width of [320, 393]) {
    const { context, page } = await newContext(browser, width, 279_701 + width);
    try {
      await openDestination(page, "Career");
      await openPage(page, "Evening");
      const hours = page.getByLabel("Freelance delivery evening hours");
      await hours.fill("1");
      await expect(page.getByTestId("career-unallocated")).toHaveText(
        "3.00h open",
      );
      const detailsTrigger = page.getByRole("button", {
        name: "Freelance delivery details",
        exact: true,
      });
      const detailsBox = await detailsTrigger.boundingBox();
      const detailsHit = detailsBox
        ? await page.evaluate((box) => {
            const hit = document.elementFromPoint(
              box.x + box.width / 2,
              box.y + box.height / 2,
            );
            return {
              tag: hit?.tagName,
              text: hit?.textContent?.trim(),
              aria: hit?.getAttribute("aria-label"),
            };
          }, detailsBox)
        : null;
      expect(detailsHit?.tag).toBe("BUTTON");
      expect(detailsHit?.aria).toBe("Freelance delivery details");
      await detailsTrigger.click({ timeout: 5000 });
      await expect(
        page.locator(".career-composer .details-surface"),
      ).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(
        page.locator(".career-composer .details-surface"),
      ).toHaveCount(0);
      await expect(detailsTrigger).toBeFocused();

      await openDestination(page, "Upgrades");
      await openPage(page, "Onboarding Recommendation");
      const card = page.locator(".onboarding-recommendation .upgrade-card");
      await expect(card).toBeVisible();
      await assertSurfaceGeometry(page, ".upgrades-content");
      await openDestination(page, "Career");
      await openPage(page, "Evening");
      await expect(page.getByTestId("career-unallocated")).toHaveText(
        "3.00h open",
      );
      await assertSurfaceGeometry(page, ".career-content");
    } finally {
      await context.close();
    }
  }
});

test("Career and Upgrades survive the 200% boundary with truthful disabled purchase and details recovery", async ({
  browser,
}) => {
  for (const width of [320, 393]) {
    const { context, page } = await newContext(browser, width, 279_751 + width);
    try {
      await setLargeText(page);
      await openDestination(page, "Career");
      await openPage(page, "Evening");
      await expect(
        page.getByRole("button", { name: "Run scheduled evening" }),
      ).toBeVisible();
      await assertSurfaceGeometry(page, ".career-content");

      await openDestination(page, "Upgrades");
      await openPage(page, "Onboarding Recommendation");
      const card = page.locator(".onboarding-recommendation .upgrade-card");
      const strip = card.getByTestId("upgrade-decision-strip");
      const buy = card.getByRole("button", { name: /Buy/ });
      await expect(strip).toContainText("Price");
      await expect(strip).toContainText("Cash");
      await expect(strip).toContainText("Need");
      await expect(strip).toContainText("Reliab.");
      await expect(buy).toBeDisabled();

      const summary = card.locator("summary");
      await summary.click();
      await expect(card.locator(".upgrade-details-body")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(card.locator(".upgrade-details-body")).toBeHidden();
      await expect(summary).toBeFocused();
      await assertSurfaceGeometry(page, ".upgrades-content");
    } finally {
      await context.close();
    }
  }
});
