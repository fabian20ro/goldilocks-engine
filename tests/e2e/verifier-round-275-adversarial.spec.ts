import { expect, test, type Page } from "@playwright/test";
import {
  createInitialState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";

async function seed(page: Page) {
  await page.addInitScript(
    ({ key, value }) => {
      localStorage.setItem(key, value);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    {
      key: SAVE_KEY,
      value: JSON.stringify(sealSaveRecord({ ...createInitialState(275_901) })),
    },
  );
}

test.describe.configure({ timeout: 60_000 });

test("large-text Build details owns the real remove/place pointer path", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page);
  await page.goto("/");
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
    document.documentElement.dataset.textScale = "large";
  });

  const prepare = page.getByTestId("slot-prepare");
  await prepare.getByRole("button", { name: /^Basic Cleaner\./ }).click();
  const details = page.getByRole("region", {
    name: "Basic Cleaner details",
  });
  const remove = details.getByRole("button", {
    name: "Remove Basic Cleaner from Prepare and bypass position",
    exact: true,
  });
  const hit = await remove.evaluate((button) => {
    const box = button.getBoundingClientRect();
    const top = document.elementFromPoint(
      box.left + box.width / 2,
      box.top + box.height / 2,
    );
    return {
      target: top === button || button.contains(top),
      bottom: box.bottom,
      navTop: document
        .querySelector<HTMLElement>(".bottom-nav")
        ?.getBoundingClientRect().top,
      width: box.width,
      height: box.height,
      box: { left: box.left, top: box.top, right: box.right },
    };
  });
  expect(hit.target).toBe(true);
  expect(hit.width).toBeGreaterThanOrEqual(44);
  expect(hit.height).toBeGreaterThanOrEqual(44);
  expect(hit.bottom).toBeLessThanOrEqual((hit.navTop ?? Infinity) + 0.5);
  await remove.click();
  await expect(prepare).toContainText("Empty / bypassed");

  await page.locator(".pipeline-drawer-trigger").click();
  const drawer = page.getByRole("dialog", { name: "Build module drawer" });
  if (
    (await drawer.locator('[data-module-id="basic-cleaner"]').count()) === 0
  ) {
    await drawer
      .getByRole("button", { name: "Show every module (17)" })
      .click();
  }
  await drawer.locator('[data-module-id="basic-cleaner"]').click();
  await page
    .getByRole("region", { name: "Basic Cleaner details" })
    .getByRole("button", { name: "Place Basic Cleaner in Build" })
    .click();
  await prepare.getByRole("button", { name: "Snap here" }).click();
  await expect(prepare).toContainText("Basic Cleaner");
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("slot-prepare")).toContainText("Basic Cleaner");
});

test("fresh Jobs shows one exact baseline cue and no empty dashboard tiles", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page);
  await page.goto("/");
  await page.getByRole("button", { name: "Jobs", exact: true }).click();
  const jobs = page.getByTestId("jobs-metric-strip");
  await expect(jobs).toContainText("$0.065/job");
  await expect(jobs.locator(".economy-dashboard-tabs")).toHaveCount(0);
  await expect(jobs).toContainText("Info");
  const queue = page.getByRole("button", {
    name: "Queue one safe Interactive Chat job",
    exact: true,
  });
  await expect(queue).toBeVisible();
  await expect(queue.boundingBox()).resolves.not.toBeNull();
});
