import { expect, test, type Browser, type Page } from "@playwright/test";
import {
  createInitialState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const QUICK_START_KEY = "goldilocks-quick-start-dismissed-v1";

type Box = { left: number; right: number; top: number; bottom: number };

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

async function assertNoPageErrors(page: Page, errors: string[]) {
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`console: ${message.text()}`);
  });
}

async function assertNoDocumentOverflow(page: Page) {
  const overflow = await page.evaluate(() => ({
    documentWidth: document.documentElement.scrollWidth,
    viewportWidth: window.innerWidth,
  }));
  expect(overflow.documentWidth, JSON.stringify(overflow)).toBeLessThanOrEqual(
    overflow.viewportWidth,
  );
}

async function assertCareerHeaderGeometry(page: Page) {
  const geometry = await page.evaluate(() => {
    const box = (element: Element | null): Box | null => {
      if (!element) return null;
      const rect = element.getBoundingClientRect();
      return {
        left: rect.left,
        right: rect.right,
        top: rect.top,
        bottom: rect.bottom,
      };
    };
    const cast = box(
      document.querySelector(
        ".career-rival-header-tools .cast-rivalry-disclosure > summary",
      ),
    );
    const tabs = Array.from(
      document.querySelectorAll(
        ".career-content > .surface-pager > .surface-pager-tabs button",
      ),
    ).map(box);
    const count = document.querySelector(
      ".career-content > .surface-pager > .surface-pager-heading .surface-pager-count",
    );
    return {
      cast,
      tabs,
      count: box(count),
      countText: count?.textContent?.trim() ?? "",
      countScrollWidth: count instanceof HTMLElement ? count.scrollWidth : 0,
      countClientWidth: count instanceof HTMLElement ? count.clientWidth : 0,
    };
  });
  expect(geometry.cast).not.toBeNull();
  expect(geometry.count).not.toBeNull();
  expect(geometry.countText).toBe("2 / 10");
  expect(geometry.countScrollWidth).toBeLessThanOrEqual(
    geometry.countClientWidth + 1,
  );
  for (const tab of geometry.tabs) {
    expect(tab).not.toBeNull();
    const intersects =
      geometry.cast!.left < tab!.right &&
      geometry.cast!.right > tab!.left &&
      geometry.cast!.top < tab!.bottom &&
      geometry.cast!.bottom > tab!.top;
    expect(intersects).toBe(false);
  }
}

async function assertRouteArtContained(page: Page) {
  const routes = await page.locator(".career-route-art").evaluateAll((tiles) =>
    tiles.map((tile) => {
      const tileRect = tile.getBoundingClientRect();
      const glyph = tile
        .querySelector(".semantic-glyph")
        ?.getBoundingClientRect();
      const svg = tile.querySelector("svg")?.getBoundingClientRect();
      return {
        tile: {
          left: tileRect.left,
          right: tileRect.right,
          top: tileRect.top,
          bottom: tileRect.bottom,
        },
        glyph: glyph
          ? {
              left: glyph.left,
              right: glyph.right,
              top: glyph.top,
              bottom: glyph.bottom,
            }
          : null,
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
  );
  expect(routes).toHaveLength(4);
  for (const route of routes) {
    expect(route.glyph).not.toBeNull();
    expect(route.svg).not.toBeNull();
    for (const art of [route.glyph!, route.svg!]) {
      expect(art.left).toBeGreaterThanOrEqual(route.tile.left);
      expect(art.right).toBeLessThanOrEqual(route.tile.right);
      expect(art.top).toBeGreaterThanOrEqual(route.tile.top);
      expect(art.bottom).toBeLessThanOrEqual(route.tile.bottom);
    }
  }
}

async function assertActionAboveNav(
  page: Page,
  action: ReturnType<Page["getByRole"]>,
) {
  const [actionBox, navBox] = await Promise.all([
    action.boundingBox(),
    page.locator(".bottom-nav").boundingBox(),
  ]);
  expect(actionBox).not.toBeNull();
  expect(navBox).not.toBeNull();
  expect(actionBox!.height).toBeGreaterThanOrEqual(44);
  expect(actionBox!.y + actionBox!.height).toBeLessThanOrEqual(navBox!.y);
}

test.describe.configure({ timeout: 60_000 });

test("portrait Career interactions keep CAST, routes, and Run reachable", async ({
  browser,
}) => {
  for (const width of [320, 393]) {
    const { context, page } = await newPage(browser, width, 280_701 + width);
    const errors: string[] = [];
    try {
      await assertNoPageErrors(page, errors);
      await openDestination(page, "Career");
      await openPage(page, "Evening");
      await assertCareerHeaderGeometry(page);
      await assertRouteArtContained(page);

      const cast = page.locator(
        ".career-rival-header-tools .cast-rivalry-disclosure > summary",
      );
      await expect(cast).toBeVisible();
      await cast.click();
      await expect(
        page.locator(".cast-rivalry-disclosure[open] .cast-rivalry-panel"),
      ).toBeVisible();
      await cast.click();

      const hours = page.getByLabel("Freelance delivery evening hours");
      await expect(hours).toBeVisible();
      await hours.fill("1");
      await expect(page.getByTestId("career-unallocated")).toHaveText(
        "3.00h open",
      );
      await assertActionAboveNav(
        page,
        page.getByRole("button", { name: "Run scheduled evening" }),
      );
      await assertNoDocumentOverflow(page);

      await openDestination(page, "Upgrades");
      await openPage(page, "Onboarding Recommendation");
      const card = page.locator(".onboarding-recommendation .upgrade-card");
      await expect(card).toBeVisible();
      await expect(card.getByTestId("upgrade-decision-strip")).toContainText(
        "Price",
      );
      await expect(card.getByTestId("upgrade-decision-strip")).toContainText(
        "Cash",
      );
      await expect(card.getByTestId("upgrade-decision-strip")).toContainText(
        "Need",
      );
      const buy = card.getByRole("button", { name: /Buy/ });
      await expect(buy).toBeDisabled();
      await assertActionAboveNav(page, buy);
      const compare = card.locator("summary");
      await expect(compare).toBeVisible();
      await compare.click();
      await expect(card.locator(".upgrade-details-body")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(card.locator(".upgrade-details-body")).toBeHidden();
      await expect(compare).toBeFocused();

      await openDestination(page, "Career");
      await openPage(page, "Evening");
      await expect(page.getByTestId("career-unallocated")).toHaveText(
        "3.00h open",
      );
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  }
});

test("200% text keeps Career art/count and Upgrade decisions bounded", async ({
  browser,
}) => {
  for (const width of [320, 393]) {
    const { context, page } = await newPage(browser, width, 280_751 + width);
    const errors: string[] = [];
    try {
      await assertNoPageErrors(page, errors);
      await setLargeText(page);
      await openDestination(page, "Career");
      await openPage(page, "Evening");
      await assertCareerHeaderGeometry(page);
      await assertRouteArtContained(page);
      await assertActionAboveNav(
        page,
        page.getByRole("button", { name: "Run scheduled evening" }),
      );

      const detailsTrigger = page.getByRole("button", {
        name: "Freelance delivery details",
        exact: true,
      });
      await detailsTrigger.click();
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
      await expect(card.getByTestId("upgrade-decision-strip")).toContainText(
        "Reliab.",
      );
      await expect(card.getByRole("button", { name: /Buy/ })).toBeDisabled();
      await assertNoDocumentOverflow(page);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  }
});

test("Career draft follows the intended tab lifecycle and reload reset", async ({
  browser,
}) => {
  const { context, page } = await newPage(browser, 393, 280_801);
  try {
    await openDestination(page, "Career");
    await openPage(page, "Evening");
    await page.getByLabel("Freelance delivery evening hours").fill("1");
    await expect(page.getByTestId("career-unallocated")).toHaveText(
      "3.00h open",
    );

    await openDestination(page, "Upgrades");
    await openPage(page, "Onboarding Recommendation");
    await openDestination(page, "Career");
    await openPage(page, "Evening");
    await expect(page.getByTestId("career-unallocated")).toHaveText(
      "3.00h open",
    );

    await page.reload();
    await openDestination(page, "Career");
    await openPage(page, "Evening");
    await expect(page.getByTestId("career-unallocated")).toHaveText(
      "4.00h open",
    );
    await assertNoDocumentOverflow(page);
  } finally {
    await context.close();
  }
});

test("the Career header repair does not overflow later pager pages", async ({
  browser,
}) => {
  for (const width of [320, 393]) {
    const { context, page } = await newPage(browser, width, 280_851 + width);
    try {
      await openDestination(page, "Career");
      const tabs = page.getByTestId("surface-pager").getByRole("tab");
      for (let index = 0; index < (await tabs.count()); index += 1) {
        await tabs.nth(index).click();
        const report = await page.evaluate(() => {
          const region =
            document.querySelector<HTMLElement>(".app-scroll-region");
          return {
            page: document
              .querySelector<HTMLElement>(
                '.surface-pager-tabs button[aria-selected="true"]',
              )
              ?.getAttribute("data-surface-label"),
            overflow: region ? region.scrollHeight - region.clientHeight : -1,
            overflowY: region ? getComputedStyle(region).overflowY : "missing",
          };
        });
        expect(
          report.overflow,
          `Career ${width}px page ${index + 1} ${JSON.stringify(report)}`,
        ).toBeLessThanOrEqual(0);
        expect(report.overflowY).toBe("hidden");
      }
    } finally {
      await context.close();
    }
  }
});
