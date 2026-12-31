import { mkdir } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  createInitialState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const EVIDENCE_DIR = "output/playwright/round-277-build-jobs";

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

async function openTab(page: Page, label: "Build" | "Jobs") {
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: label, exact: true })
    .click();
}

async function waitForArtwork(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator(".app-shell")).toBeVisible();
  await page.waitForTimeout(80);
}

test.beforeAll(async () => {
  await mkdir(EVIDENCE_DIR, { recursive: true });
});

test.describe.configure({ timeout: 60_000 });

test("captures the final fresh, active, progressed, large, and desktop atlas", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page, 277_101);
  await page.goto("/");
  await waitForArtwork(page);
  await page.screenshot({
    path: `${EVIDENCE_DIR}/fresh-build-320.png`,
    animations: "disabled",
  });
  await openTab(page, "Jobs");
  await page.screenshot({
    path: `${EVIDENCE_DIR}/fresh-jobs-320.png`,
    animations: "disabled",
  });
  await page
    .getByRole("button", {
      name: "Queue one safe Interactive Chat job",
      exact: true,
    })
    .click();
  await waitForArtwork(page);
  await page.screenshot({
    path: `${EVIDENCE_DIR}/active-jobs-320.png`,
    animations: "disabled",
  });

  await page.evaluate(
    ({ key, serialized }) => localStorage.setItem(key, serialized),
    {
      key: SAVE_KEY,
      serialized: JSON.stringify(
        sealSaveRecord({ ...createEstablishedScenarioState(277_102) }),
      ),
    },
  );
  await page.setViewportSize({ width: 393, height: 850 });
  await page.reload({ waitUntil: "domcontentloaded" });
  await waitForArtwork(page);
  await openTab(page, "Build");
  await page.screenshot({
    path: `${EVIDENCE_DIR}/progressed-build-393x850.png`,
    animations: "disabled",
  });
  await openTab(page, "Jobs");
  await page.screenshot({
    path: `${EVIDENCE_DIR}/progressed-jobs-393x850.png`,
    animations: "disabled",
  });

  await page.setViewportSize({ width: 320, height: 693 });
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
    document.documentElement.dataset.textScale = "large";
  });
  await waitForArtwork(page);
  await openTab(page, "Build");
  await page.screenshot({
    path: `${EVIDENCE_DIR}/large-build-320.png`,
    animations: "disabled",
  });
  await openTab(page, "Jobs");
  await page.screenshot({
    path: `${EVIDENCE_DIR}/large-jobs-320.png`,
    animations: "disabled",
  });

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "";
    document.documentElement.removeAttribute("data-text-scale");
  });
  await waitForArtwork(page);
  await openTab(page, "Build");
  await page.screenshot({
    path: `${EVIDENCE_DIR}/desktop-build-1280.png`,
    animations: "disabled",
  });
  await openTab(page, "Jobs");
  await page.screenshot({
    path: `${EVIDENCE_DIR}/desktop-jobs-1280.png`,
    animations: "disabled",
  });
});

test("keeps the real Build rail and Details controls usable at tall 375/393 portraits", async ({
  page,
}) => {
  await seed(page, 277_103);

  for (const [index, width] of [375, 393].entries()) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("/");
    await waitForArtwork(page);
    const pipeline = page.locator(".pipeline");
    await expect(pipeline).toBeVisible();
    const rail = await pipeline.evaluate((node) => {
      const style = getComputedStyle(node);
      return {
        flow: style.gridAutoFlow,
        clientHeight: node.clientHeight,
        scrollHeight: node.scrollHeight,
        scrollWidth: node.scrollWidth,
        clientWidth: node.clientWidth,
      };
    });
    expect(rail.flow).toBe("column");
    expect(rail.scrollHeight).toBeLessThanOrEqual(rail.clientHeight + 1);
    expect(rail.scrollWidth).toBeGreaterThanOrEqual(rail.clientWidth);

    const module = page
      .getByTestId("slot-prepare")
      .getByRole("button", { name: /^Basic Cleaner\./ });
    await module.click();
    const details = page.getByRole("region", {
      name: "Basic Cleaner details",
    });
    await expect(details).toBeVisible();
    const close = details.getByRole("button", {
      name: "Close Basic Cleaner details",
      exact: true,
    });
    const closeBox = await close.boundingBox();
    const headerBox = await page.locator(".app-header").boundingBox();
    expect(closeBox).not.toBeNull();
    expect(headerBox).not.toBeNull();
    expect(closeBox!.y).toBeGreaterThanOrEqual(
      headerBox!.y + headerBox!.height,
    );
    await close.click();
    await expect(details).toBeHidden();
    await page.screenshot({
      path: `${EVIDENCE_DIR}/rail-${width}x850.png`,
      animations: "disabled",
    });

    if (index === 0) {
      await page.reload({ waitUntil: "domcontentloaded" });
      await expect(page.locator(".pipeline")).toBeVisible();
    }
  }
});

test("keeps the full Jobs name accessible while the 200% card shows compact Chat", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page, 277_104);
  await page.goto("/");
  await openTab(page, "Jobs");
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
    document.documentElement.dataset.textScale = "large";
  });
  await waitForArtwork(page);

  const card = page.locator(".jobs-selected-workload");
  const title = card.locator("strong");
  await expect(title).toHaveText("Interactive Chat");
  const compactLabel = await title.evaluate(
    (node) => getComputedStyle(node, "::after").content,
  );
  expect(compactLabel).toBe('"Chat"');

  const geometry = await card.evaluate((node) => {
    const cardBox = node.getBoundingClientRect();
    const price = node.querySelector<HTMLElement>(
      ":scope > div:first-child > b",
    )!;
    const priceBox = price.getBoundingClientRect();
    const queue = node.querySelector<HTMLElement>(".queue-one")!;
    const queueBox = queue.getBoundingClientRect();
    return {
      card: { left: cardBox.left, right: cardBox.right },
      price: {
        left: priceBox.left,
        right: priceBox.right,
        text: price.textContent,
      },
      queue: {
        left: queueBox.left,
        right: queueBox.right,
        width: queueBox.width,
      },
      viewportRight: window.innerWidth,
    };
  });
  expect(geometry.price.text).toMatch(/\$/);
  expect(geometry.price.left).toBeGreaterThanOrEqual(geometry.card.left);
  expect(geometry.price.right).toBeLessThanOrEqual(geometry.card.right + 0.5);
  expect(geometry.queue.width).toBeGreaterThanOrEqual(44);
  expect(geometry.queue.right).toBeLessThanOrEqual(
    geometry.viewportRight + 0.5,
  );
  await page.screenshot({
    path: `${EVIDENCE_DIR}/jobs-200-chat-320.png`,
    animations: "disabled",
  });
});
