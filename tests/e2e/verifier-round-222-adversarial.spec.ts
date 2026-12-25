import { expect, test, type Page } from "@playwright/test";
import { sealSaveRecord } from "../../src/simulation/engine";
import { chooseSimulationSpeed, dismissQuickStart } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";

async function reachFundingShortcut(page: Page) {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await dismissQuickStart(page);
  await page.getByRole("button", { name: "Jobs", exact: true }).click();
  await page
    .getByRole("button", { name: "Queue one safe Interactive Chat job" })
    .click();
  await chooseSimulationSpeed(page, "64×");
  await expect(page.getByTestId("first-session-guide")).toHaveAttribute(
    "data-onboarding-action",
    "earn-remainder",
    { timeout: 15_000 },
  );
  await expect(page.getByTestId("opening-funding-shortcut")).toBeVisible();
}

test("funding shortcut remains reachable at 320px with large text and does not replay after reload", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await reachFundingShortcut(page);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
  });

  const shortcut = page.getByTestId("opening-funding-shortcut");
  const geometry = await shortcut.evaluate((element) => {
    const box = element.getBoundingClientRect();
    const nav = document.querySelector("nav[aria-label='Primary']")!;
    return {
      left: box.left,
      right: box.right,
      top: box.top,
      bottom: box.bottom,
      height: box.height,
      viewportWidth: window.innerWidth,
      navTop: nav.getBoundingClientRect().top,
      documentOverflow:
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    };
  });
  expect(geometry.left).toBeGreaterThanOrEqual(-1);
  expect(geometry.right).toBeLessThanOrEqual(geometry.viewportWidth + 1);
  expect(geometry.height).toBeGreaterThanOrEqual(44);
  expect(geometry.bottom).toBeLessThanOrEqual(geometry.navTop + 1);
  expect(geometry.documentOverflow).toBeLessThanOrEqual(1);
  await expect(shortcut).toContainText("locks");

  const before = await page.evaluate((key) => {
    const state = JSON.parse(localStorage.getItem(key)!);
    return { queued: state.jobs.queued, sequence: state.jobs.nextTaskSequence };
  }, SAVE_KEY);
  await shortcut.click();
  await expect
    .poll(
      () =>
        page.evaluate(
          (key) => JSON.parse(localStorage.getItem(key)!).jobs.nextTaskSequence,
          SAVE_KEY,
        ),
      { timeout: 3_000 },
    )
    .toBeGreaterThan(before.sequence);
  const afterQueue = await page.evaluate((key) => {
    const state = JSON.parse(localStorage.getItem(key)!);
    return { queued: state.jobs.queued, sequence: state.jobs.nextTaskSequence };
  }, SAVE_KEY);
  expect(afterQueue.sequence).toBeGreaterThan(before.sequence);
  expect(afterQueue.queued).toBeGreaterThan(before.queued);
  await page.getByRole("button", { name: "Pause" }).click();
  await page.reload({ waitUntil: "domcontentloaded" });
  const afterReload = await page.evaluate((key) => {
    const state = JSON.parse(localStorage.getItem(key)!);
    return { sequence: state.jobs.nextTaskSequence };
  }, SAVE_KEY);
  expect(afterReload.sequence).toBe(afterQueue.sequence);
});

test("shortcut disappears at queue capacity and remains explicit", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await reachFundingShortcut(page);
  const raw = await page.evaluate((key) => localStorage.getItem(key), SAVE_KEY);
  expect(raw).not.toBeNull();
  const state = JSON.parse(raw!);
  state.jobs.queued = 98;
  await page.evaluate(
    ({ key, serialized }) => localStorage.setItem(key, serialized),
    { key: SAVE_KEY, serialized: JSON.stringify(sealSaveRecord(state)) },
  );
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("opening-funding-shortcut")).toHaveCount(0);
  await expect(page.getByText("Save recovery · malformed save")).toBeVisible();
  await expect(page.getByTestId("first-session-guide")).toHaveAttribute(
    "data-onboarding-action",
    "queue-starter",
  );
});
