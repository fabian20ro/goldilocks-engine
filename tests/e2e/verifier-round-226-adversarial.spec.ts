import { expect, test, type Page } from "@playwright/test";
import {
  createInitialState,
  sealSaveRecord,
} from "../../src/simulation/engine";
import type { SimulationState } from "../../src/simulation/types";

const SAVE_KEY = "goldilocks-simulation-save-v4";

function earlyState() {
  return sealSaveRecord(
    createInitialState(226_900) as unknown as Record<string, unknown>,
  ) as unknown as SimulationState;
}

function zeroCupState(seed: number) {
  const initial = createInitialState(seed);
  return sealSaveRecord({
    ...initial,
    tick: 140_000,
    career: {
      ...initial.career,
      competition: {
        ...initial.career.competition,
        submissions: 1,
        bestScore: 0,
      },
    },
  }) as unknown as SimulationState;
}

async function seed(page: Page, state: SimulationState) {
  await page.addInitScript(
    ({ key, serialized }) => {
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem(key, serialized);
    },
    { key: SAVE_KEY, serialized: JSON.stringify(state) },
  );
  await page.goto("/");
}

async function openCast(page: Page) {
  await page.getByRole("button", { name: "Career", exact: true }).click();
  await page
    .locator("summary")
    .filter({ hasText: "People & active rivals" })
    .click();
}

async function assertAboveNav(page: Page) {
  const result = await page.evaluate(() => {
    const nav = document.querySelector<HTMLElement>(".bottom-nav")!;
    const navTop = nav.getBoundingClientRect().top;
    const selectors = [
      '[data-testid^="cast-member-"]',
      '[data-testid="cast-member-detail"]',
      '[data-testid="active-rival-grid"]',
      '[data-testid="active-rival-oren-rival"]',
    ];
    return selectors.flatMap((selector) =>
      [...document.querySelectorAll<HTMLElement>(selector)].map((element) => {
        const rect = element.getBoundingClientRect();
        const hit = document.elementFromPoint(
          rect.left + rect.width / 2,
          Math.min(rect.bottom - 1, rect.top + rect.height / 2),
        );
        return {
          selector,
          bottom: rect.bottom,
          navTop,
          hit: Boolean(hit?.closest(selector)),
        };
      }),
    );
  });
  expect(result.length).toBeGreaterThan(6);
  expect(
    result.every((item) => item.bottom <= item.navTop + 1 && item.hit),
  ).toBe(true);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
  ).toBeLessThanOrEqual(0);
}

async function eventSummary(page: Page) {
  return page.getByTestId("rival-event-oren-cup").innerText();
}

test("locked cast state stays honest and portrait assets remain bundled", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  const consoleErrors: string[] = [];
  page.on("pageerror", (error) => consoleErrors.push(error.message));
  await seed(page, earlyState());
  await openCast(page);

  await expect(page.getByTestId("cast-rivalry-panel")).toBeVisible();
  await expect(page.getByTestId("rival-event-cue")).toHaveCount(0);
  await expect(page.getByTestId("active-rival-oren-rival")).toContainText(
    "Lane locked",
  );
  await page.getByTestId("cast-member-sana-creator").click();
  await expect(page.getByTestId("active-rival-sana-creator")).toContainText(
    "Lane locked",
  );
  await expect(
    page.locator(".relationship-portrait image").first(),
  ).toHaveAttribute("href", /^data:image\//);
  await expect.poll(() => consoleErrors).toEqual([]);
});

test("zero Cup result, changed seed, reload, and Sana selection stay deterministic", async ({
  browser,
}) => {
  const makePage = async (seedValue: number) => {
    const page = await browser.newPage({
      viewport: { width: 393, height: 742 },
    });
    await seed(page, zeroCupState(seedValue));
    await openCast(page);
    return page;
  };

  const first = await makePage(226_901);
  const changedSeed = await makePage(226_901 + 999_999);
  await expect(first.getByTestId("active-rival-oren-rival")).toContainText(
    "You 0.0",
  );
  await expect(first.getByTestId("active-rival-oren-rival")).toContainText(
    "Oren Vale leads",
  );
  expect(await eventSummary(changedSeed)).toBe(await eventSummary(first));
  await first.reload();
  await openCast(first);
  expect(await eventSummary(first)).toBe(await eventSummary(changedSeed));

  await first.getByTestId("cast-member-sana-creator").click();
  await expect(first.getByTestId("active-rival-sana-creator")).toBeVisible();
  await expect(first.getByTestId("active-rival-oren-rival")).toHaveCount(0);
  await first.close();
  await changedSeed.close();
});

test("touch, reduced motion, and large portrait layout preserve the board contract", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 320, height: 693 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await seed(page, zeroCupState(226_902));
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
    document.documentElement.dataset.textScale = "large";
  });
  await openCast(page);
  await page.getByTestId("cast-member-sana-creator").tap();
  await expect(page.getByTestId("cast-member-detail")).toContainText("Sana");
  await assertAboveNav(page);
  await expect(page.locator(".relationship-portrait").first()).toHaveAttribute(
    "data-expression",
    /^(neutral|focused|warm|guarded)$/,
  );
  const animations = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>(".cast-rivalry-panel *")]
      .map((element) => getComputedStyle(element).animationName)
      .filter((name) => name !== "none"),
  );
  expect(animations).toEqual([]);
  await page.reload();
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
    document.documentElement.dataset.textScale = "large";
  });
  await openCast(page);
  await assertAboveNav(page);
  await context.close();
});
