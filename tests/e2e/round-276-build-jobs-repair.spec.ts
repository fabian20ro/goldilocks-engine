import { expect, test, type Page } from "@playwright/test";
import {
  createInitialState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const BASE_URL = `http://127.0.0.1:${process.env.E2E_PORT ?? "4173"}`;

async function seed(page: Page, seedValue: number) {
  await page.addInitScript(
    ({ key, serialized }) => {
      localStorage.setItem(key, serialized);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    {
      key: SAVE_KEY,
      serialized: JSON.stringify(
        sealSaveRecord({ ...createInitialState(seedValue) }),
      ),
    },
  );
}

async function openJobs(page: Page) {
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Jobs", exact: true })
    .click();
}

async function measureDetails(page: Page, mode: string) {
  return page.evaluate((modeName) => {
    const root = document.documentElement;
    const pipeline = document.querySelector<HTMLElement>(".pipeline")!;
    const nav = document.querySelector<HTMLElement>(".bottom-nav")!;
    const remove = document.querySelector<HTMLButtonElement>(
      '[aria-label="Remove Basic Cleaner from Prepare and bypass position"]',
    )!;
    const box = remove.getBoundingClientRect();
    const target = document.elementFromPoint(
      box.left + box.width / 2,
      box.top + box.height / 2,
    );
    return {
      mode: modeName,
      rootStyle: root.style.fontSize,
      dataset: root.dataset.textScale ?? "",
      pipelineClientHeight: pipeline.clientHeight,
      pipelineScrollHeight: pipeline.scrollHeight,
      button: {
        width: box.width,
        height: box.height,
        bottom: box.bottom,
        hit: target === remove || remove.contains(target),
      },
      navTop: nav.getBoundingClientRect().top,
    };
  }, mode);
}

async function applyModeAndOpenDetails(
  page: Page,
  mode: "root32-only" | "data-large-only" | "both",
) {
  // Apply and open in one browser task. This keeps the data-large-only probe
  // independent from the app's derived text-scale observer while still
  // measuring the real rendered action surface.
  await page.evaluate((next) => {
    const root = document.documentElement;
    root.style.fontSize = next === "data-large-only" ? "" : "32px";
    if (next === "root32-only") root.removeAttribute("data-text-scale");
    else root.dataset.textScale = "large";
    const stage = document.querySelector<HTMLButtonElement>(
      '[data-testid="slot-prepare"] button[aria-label^="Basic Cleaner."]',
    );
    stage?.click();
  }, mode);
}

test.describe.configure({ timeout: 60_000 });

test("contains the Build rail and keeps details actions reachable in isolated text modes", async ({
  browser,
}) => {
  for (const [index, mode] of [
    [0, "root32-only"],
    [1, "data-large-only"],
    [2, "both"],
  ] as const) {
    const context = await browser.newContext({
      viewport: { width: 320, height: 693 },
    });
    const page = await context.newPage();
    try {
      await seed(page, 276_100 + index);
      await page.goto(`${BASE_URL}/`);
      await applyModeAndOpenDetails(page, mode);
      const details = page.getByRole("region", {
        name: "Basic Cleaner details",
      });
      await expect(details).toBeVisible();
      const result = await measureDetails(page, mode);
      expect(result.pipelineScrollHeight).toBeLessThanOrEqual(
        result.pipelineClientHeight + 1,
      );
      expect(result.button.width).toBeGreaterThanOrEqual(44);
      expect(result.button.height).toBeGreaterThanOrEqual(44);
      expect(result.button.hit).toBe(true);
      expect(result.button.bottom).toBeLessThanOrEqual(result.navTop + 0.5);
      if (mode === "root32-only" || mode === "both") {
        expect(result.rootStyle).toBe("32px");
      } else {
        expect(result.rootStyle).toBe("");
      }
    } finally {
      await context.close();
    }
  }
});

test("keeps the compact Jobs comparison cue and price legible at 200%", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page, 276_104);
  await page.goto(`${BASE_URL}/`);
  await openJobs(page);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
    document.documentElement.dataset.textScale = "large";
  });
  await page.waitForTimeout(100);

  const compare = page.getByRole("button", {
    name: "Open workload comparison",
    exact: true,
  });
  await expect(compare).toBeVisible();
  await expect(compare.locator("span[aria-hidden='true']")).toHaveText(
    "Compare",
  );
  const geometry = await page.evaluate(() => {
    const compare = document.querySelector<HTMLElement>(
      ".jobs-comparison-trigger",
    )!;
    const card = document.querySelector<HTMLElement>(
      ".jobs-selected-workload",
    )!;
    const title = card.querySelector<HTMLElement>("strong")!;
    const price = card.querySelector<HTMLElement>(
      ":scope > div:first-child > b",
    )!;
    const compareBox = compare.getBoundingClientRect();
    const cardBox = card.getBoundingClientRect();
    const priceBox = price.getBoundingClientRect();
    return {
      compare: {
        width: compareBox.width,
        height: compareBox.height,
        right: compareBox.right,
        viewportRight: window.innerWidth,
      },
      title: title.textContent?.trim() ?? "",
      price: {
        text: price.textContent?.trim() ?? "",
        left: priceBox.left,
        right: priceBox.right,
        cardLeft: cardBox.left,
        cardRight: cardBox.right,
      },
    };
  });
  expect(geometry.compare.width).toBeGreaterThanOrEqual(44);
  expect(geometry.compare.height).toBeGreaterThanOrEqual(44);
  expect(geometry.compare.right).toBeLessThanOrEqual(
    geometry.compare.viewportRight + 0.5,
  );
  expect(geometry.title).not.toBe("");
  expect(geometry.price.text).toMatch(/\$/);
  expect(geometry.price.left).toBeGreaterThanOrEqual(geometry.price.cardLeft);
  expect(geometry.price.right).toBeLessThanOrEqual(
    geometry.price.cardRight + 0.5,
  );
});
