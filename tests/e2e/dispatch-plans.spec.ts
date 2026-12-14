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
  test(`dispatch plans expose two queue strategies at ${viewport.width}px`, async ({
    browser,
  }) => {
    const state = sealSaveRecord({ ...createEstablishedScenarioState(12_005) });
    const context = await browser.newContext({ viewport });
    await context.addInitScript(
      ({ key, serialized }) => {
        localStorage.setItem(key, serialized);
        localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      },
      { key: SAVE_KEY, serialized: JSON.stringify(state) },
    );
    const page = await context.newPage();

    try {
      await page.goto("/");
      await page.getByRole("button", { name: "Jobs", exact: true }).click();
      await openJobsSurface(page, "dispatch");
      const panel = page.getByTestId("dispatch-plans");
      await expect(panel).toBeVisible();
      await expect(
        panel.getByTestId("dispatch-plan-cash-sprint"),
      ).toContainText("Cash sprint");
      await expect(
        panel.getByTestId("dispatch-plan-market-rotation"),
      ).toContainText("Market rotation");

      await openJobsSurface(page, "primary");
      await page.getByRole("button", { name: "Pause" }).click();
      await openJobsSurface(page, "dispatch");
      await panel
        .getByRole("button", { name: "Dispatch market rotation" })
        .click();
      await openJobsSurface(page, "queue");
      const queue = page.locator(".jobs-queue-page > .task-queue");
      const queueDetails = queue.getByText(
        /waiting · inspect locked identities and quotes/i,
      );
      await expect(queueDetails).toBeVisible();
      await queueDetails.click();
      await expect(queue).toContainText("Interactive Chat");
      await expect(queue).toContainText("Batch Classification");
      const geometry = await page.evaluate(() => ({
        clientWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
        smallButtons: [...document.querySelectorAll("button")].filter(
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
      expect(geometry.smallButtons).toBe(0);
    } finally {
      await context.close();
    }
  });
}

test("dispatch plans hand off to either the GPU or expansion investment", async ({
  browser,
}) => {
  for (const route of ["gpu", "expansion"] as const) {
    const base = createEstablishedScenarioState(
      route === "gpu" ? 12_006 : 12_007,
    );
    const state = sealSaveRecord({
      ...base,
      resources: {
        ...base.resources,
        money: route === "gpu" ? 20 : 50,
      },
    });
    const context = await browser.newContext({
      viewport: { width: 393, height: 742 },
    });
    await context.addInitScript(
      ({ key, serialized }) => {
        localStorage.setItem(key, serialized);
        localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      },
      { key: SAVE_KEY, serialized: JSON.stringify(state) },
    );
    const page = await context.newPage();
    try {
      await page.goto("/");
      await page.getByRole("button", { name: "Jobs", exact: true }).click();
      await openJobsSurface(page, "primary");
      await page.getByRole("button", { name: "Pause" }).click();
      await openJobsSurface(page, "dispatch");
      await page
        .getByTestId("dispatch-plan-market-rotation")
        .getByRole("button", { name: "Dispatch market rotation" })
        .click();
      await page.getByRole("button", { name: "Upgrades", exact: true }).click();
      const upgradesPager = page.getByTestId("surface-pager");
      await upgradesPager
        .getByRole("tab")
        .nth(route === "gpu" ? 3 : 2)
        .click();
      const detailsClose = page.getByRole("button", {
        name: /^Close .* details$/,
      });
      if (await detailsClose.count()) await detailsClose.first().click();

      if (route === "gpu") {
        const card = page.locator(
          'article[aria-labelledby="rig-title-used-gpu"]',
        );
        await card.getByRole("button", { name: /Buy Used 12 GB GPU/ }).click();
        await card
          .getByRole("button", { name: /Equip Used 12 GB GPU/ })
          .click();
        await expect(card).toContainText("Equipped now");
      } else {
        const card = page.locator('article[aria-labelledby="expansion-title"]');
        await card
          .getByRole("button", { name: /Buy Workstation Expansion I/ })
          .click();
        await card
          .getByRole("button", { name: "Activate six-position pipeline" })
          .click();
        await expect(card).toContainText("ACTIVE · 6 PROCESS POSITIONS");
      }
    } finally {
      await context.close();
    }
  }
});
