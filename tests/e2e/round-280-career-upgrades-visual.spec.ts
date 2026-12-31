import { mkdir } from "node:fs/promises";
import { expect, test, type Browser, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  createInitialState,
  sealSaveRecord,
} from "../../src/simulation/engine";
import type { SimulationState } from "../../src/simulation/types";
import { dismissQuickStart } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const SCREENSHOT_DIR = "output/playwright/round-280-career-upgrades";

type Scale = "normal" | "large";
type Box = {
  left: number;
  right: number;
  top: number;
  bottom: number;
  width: number;
  height: number;
};

async function seed(
  page: Page,
  state: SimulationState,
  options: { investmentFocus?: string; personalGoal?: string } = {},
) {
  await page.addInitScript(
    ({ key, serialized, investmentFocus, personalGoal }) => {
      localStorage.setItem(key, serialized);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      if (investmentFocus) {
        localStorage.setItem("goldilocks-investment-focus-v1", investmentFocus);
      }
      if (personalGoal) {
        localStorage.setItem("goldilocks-personal-goal-v1", personalGoal);
      }
    },
    {
      key: SAVE_KEY,
      serialized: JSON.stringify(
        sealSaveRecord(state as unknown as Record<string, unknown>),
      ),
      investmentFocus: options.investmentFocus ?? null,
      personalGoal: options.personalGoal ?? null,
    },
  );
}

async function openDestination(page: Page, name: "Career" | "Upgrades") {
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name, exact: true })
    .click();
}

async function setScale(page: Page, scale: Scale) {
  if (scale === "normal") return;
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
    document.documentElement.dataset.textScale = "large";
  });
  await page.waitForTimeout(100);
}

async function newPage(
  browser: Browser,
  state: SimulationState,
  width: number,
  scale: Scale,
  options: { investmentFocus?: string; personalGoal?: string } = {},
) {
  const context = await browser.newContext({
    viewport: { width, height: width === 320 ? 693 : 742 },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await seed(page, state, options);
  await page.goto("/");
  await dismissQuickStart(page);
  await setScale(page, scale);
  return { context, page };
}

function overlaps(a: Box, b: Box) {
  return (
    a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
  );
}

async function assertCareerLayout(
  page: Page,
  scale: Scale,
  screenshotName: string,
) {
  await openDestination(page, "Career");
  await page.getByTestId("surface-pager").getByRole("tab").nth(1).click();
  await expect(page.locator(".career-route")).toHaveCount(4);
  await expect(page.locator(".career-route-art")).toHaveCount(4);

  const geometry = await page.evaluate(() => {
    const box = (element: Element | null): Box | null => {
      if (!element) return null;
      const rect = element.getBoundingClientRect();
      return {
        left: rect.left,
        right: rect.right,
        top: rect.top,
        bottom: rect.bottom,
        width: rect.width,
        height: rect.height,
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
    const routeArt = Array.from(
      document.querySelectorAll(".career-route-art"),
    ).map((tile) => ({
      tile: box(tile),
      glyph: box(tile.querySelector(".semantic-glyph")),
      svg: box(tile.querySelector("svg")),
    }));
    return {
      cast,
      tabs,
      count: box(count),
      countText: count?.textContent?.trim() ?? "",
      countClientWidth: count instanceof HTMLElement ? count.clientWidth : 0,
      countScrollWidth: count instanceof HTMLElement ? count.scrollWidth : 0,
      routeArt,
    };
  });

  expect(geometry.cast).not.toBeNull();
  expect(geometry.count).not.toBeNull();
  expect(geometry.countText).toBe("2 / 10");
  if (scale === "large") {
    expect(geometry.countScrollWidth).toBeLessThanOrEqual(
      geometry.countClientWidth + 1,
    );
  }
  for (const tab of geometry.tabs) {
    expect(tab).not.toBeNull();
    expect(overlaps(geometry.cast!, tab!)).toBe(false);
  }
  for (const route of geometry.routeArt) {
    expect(route.tile).not.toBeNull();
    expect(route.glyph).not.toBeNull();
    expect(route.svg).not.toBeNull();
    expect(route.glyph!.left).toBeGreaterThanOrEqual(route.tile!.left);
    expect(route.glyph!.right).toBeLessThanOrEqual(route.tile!.right);
    expect(route.glyph!.top).toBeGreaterThanOrEqual(route.tile!.top);
    expect(route.glyph!.bottom).toBeLessThanOrEqual(route.tile!.bottom);
    expect(route.svg!.left).toBeGreaterThanOrEqual(route.tile!.left);
    expect(route.svg!.right).toBeLessThanOrEqual(route.tile!.right);
    expect(route.svg!.top).toBeGreaterThanOrEqual(route.tile!.top);
    expect(route.svg!.bottom).toBeLessThanOrEqual(route.tile!.bottom);
  }

  const runStatus = page.getByTestId("career-run-status");
  const [statusBox, navBox] = await Promise.all([
    runStatus.boundingBox(),
    page.locator(".bottom-nav").boundingBox(),
  ]);
  expect(statusBox).not.toBeNull();
  expect(navBox).not.toBeNull();
  expect(statusBox!.y + statusBox!.height).toBeLessThanOrEqual(navBox!.y);

  await page.screenshot({
    path: `${SCREENSHOT_DIR}/${screenshotName}`,
    fullPage: true,
  });
}

async function assertRecommendationLayout(page: Page, screenshotName: string) {
  await openDestination(page, "Upgrades");
  await page.getByTestId("surface-pager").getByRole("tab").nth(1).click();
  const card = page.locator(".onboarding-recommendation .upgrade-card");
  await expect(card).toBeVisible();
  await expect(card.getByRole("button", { name: /Buy/ })).toBeVisible();

  const geometry = await card.evaluate((cardElement) => {
    const box = (element: Element | null): Box | null => {
      if (!element) return null;
      const rect = element.getBoundingClientRect();
      return {
        left: rect.left,
        right: rect.right,
        top: rect.top,
        bottom: rect.bottom,
        width: rect.width,
        height: rect.height,
      };
    };
    return {
      card: box(cardElement),
      art: box(cardElement.querySelector(".upgrade-art")),
      label: box(cardElement.querySelector(".onboarding-recommendation-label")),
      compare: box(cardElement.querySelector(".upgrade-details")),
      buy: box(cardElement.querySelector("button.purchase-action")),
    };
  });
  expect(geometry.card).not.toBeNull();
  expect(geometry.art).not.toBeNull();
  expect(geometry.label).not.toBeNull();
  expect(geometry.compare).not.toBeNull();
  expect(geometry.buy).not.toBeNull();
  expect(geometry.label!.left - geometry.art!.right).toBeGreaterThanOrEqual(2);
  expect(geometry.compare!.height).toBeGreaterThanOrEqual(44);
  expect(geometry.buy!.height).toBeGreaterThanOrEqual(44);
  expect(geometry.compare!.bottom).toBeLessThanOrEqual(
    geometry.card!.bottom - 2,
  );
  expect(geometry.buy!.bottom).toBeLessThanOrEqual(geometry.card!.bottom - 2);

  await page.screenshot({
    path: `${SCREENSHOT_DIR}/${screenshotName}`,
    fullPage: true,
  });
}

test.beforeAll(async () => {
  await mkdir(SCREENSHOT_DIR, { recursive: true });
});

test("Career header and route art stay contained at portrait scales", async ({
  browser,
}) => {
  for (const width of [320, 393]) {
    for (const scale of ["normal", "large"] as const) {
      const { context, page } = await newPage(
        browser,
        createInitialState(280_001 + width),
        width,
        scale,
      );
      try {
        await assertCareerLayout(page, scale, `career-${width}-${scale}.png`);
      } finally {
        await context.close();
      }
    }
  }
});

test("Next Buy keeps its artwork and action row clear at 393px", async ({
  browser,
}) => {
  const { context, page } = await newPage(
    browser,
    createInitialState(280_393),
    393,
    "normal",
  );
  try {
    await assertRecommendationLayout(page, "upgrades-393-normal.png");
  } finally {
    await context.close();
  }
});

test("Progressed Career and Upgrades retain the repaired portrait geometry", async ({
  browser,
}) => {
  const established = createEstablishedScenarioState(280_990);
  const progressed: SimulationState = {
    ...established,
    resources: { ...established.resources, money: 28 },
  };
  const { context, page } = await newPage(browser, progressed, 393, "normal", {
    investmentFocus: "expand-pipeline",
    personalGoal: "expansion:workstation-expansion-i",
  });
  try {
    await assertCareerLayout(page, "normal", "career-progressed-393.png");
    await openDestination(page, "Upgrades");
    await page.getByTestId("surface-pager").getByRole("tab").nth(1).click();
    await expect(
      page.getByRole("heading", { name: "Choose your next investment" }),
    ).toBeVisible();
    await page.screenshot({
      path: `${SCREENSHOT_DIR}/upgrades-progressed-393.png`,
      fullPage: true,
    });
  } finally {
    await context.close();
  }
});
