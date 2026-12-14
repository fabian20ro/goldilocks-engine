import { expect, test } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";
import { openJobsSurface } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  test(`dispatch cards stay readable at 200% text without console errors at ${viewport.width}px`, async ({
    browser,
  }) => {
    const state = sealSaveRecord({
      ...createEstablishedScenarioState(120_123),
    });
    const context = await browser.newContext({ viewport });
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    const page = await context.newPage();
    page.on("console", (message) => {
      if (message.type() === "error") consoleErrors.push(message.text());
    });
    page.on("pageerror", (error) => pageErrors.push(error.message));
    await context.addInitScript(
      ({ key, serialized }) => {
        localStorage.setItem(key, serialized);
        localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      },
      { key: SAVE_KEY, serialized: JSON.stringify(state) },
    );

    try {
      await page.goto("/");
      await page.getByRole("button", { name: "Jobs", exact: true }).click();
      await openJobsSurface(page, "dispatch");
      const panel = page.getByTestId("dispatch-plans");
      await expect(panel).toBeVisible();
      await page.addStyleTag({
        content: ":root { font-size: 200% !important; }",
      });
      await expect(panel).toBeVisible();
      const geometry = await page.evaluate(() => ({
        clientWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
        smallVisibleButtons: [...document.querySelectorAll("button")].filter(
          (button) => {
            const box = button.getBoundingClientRect();
            const style = getComputedStyle(button);
            return (
              style.visibility !== "hidden" &&
              style.display !== "none" &&
              box.width > 0 &&
              box.height > 0 &&
              (box.width < 44 || box.height < 44)
            );
          },
        ).length,
      }));
      expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.clientWidth);
      expect(geometry.smallVisibleButtons).toBe(0);
      expect(consoleErrors).toEqual([]);
      expect(pageErrors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}

test("dispatching a plan retains its queue through an offline reload", async ({
  browser,
}) => {
  const state = sealSaveRecord({ ...createEstablishedScenarioState(120_124) });
  const context = await browser.newContext({
    viewport: { width: 393, height: 742 },
  });
  await context.addInitScript(
    ({ key, serialized }) => {
      if (localStorage.getItem(key) === null)
        localStorage.setItem(key, serialized);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    { key: SAVE_KEY, serialized: JSON.stringify(state) },
  );
  const page = await context.newPage();
  try {
    await page.goto("/");
    await expect(page.locator("html[data-offline-ready='true']")).toHaveCount(
      1,
      {
        timeout: 15_000,
      },
    );
    await page.getByRole("button", { name: "Jobs", exact: true }).click();
    await openJobsSurface(page, "primary");
    await page.getByRole("button", { name: "Pause" }).click();
    await openJobsSurface(page, "dispatch");
    await page
      .getByTestId("dispatch-plan-market-rotation")
      .getByRole("button", { name: "Dispatch market rotation" })
      .click();
    await expect
      .poll(() =>
        page.evaluate((key) => {
          const record = JSON.parse(localStorage.getItem(key) ?? "null");
          return record?.jobs?.queued ?? 0;
        }, SAVE_KEY),
      )
      .toBe(3);
    await context.setOffline(true);
    await page.reload();
    await page.getByRole("button", { name: "Jobs", exact: true }).click();
    await openJobsSurface(page, "dispatch");
    await expect(page.getByTestId("dispatch-plans")).toBeVisible();
    await openJobsSurface(page, "queue");
    await expect(page.locator(".jobs-queue-page > .task-queue")).toContainText(
      "3 waiting",
    );
    await expect(page.locator("body")).not.toContainText("Application error");
  } finally {
    await context.setOffline(false);
    await context.close();
  }
});
