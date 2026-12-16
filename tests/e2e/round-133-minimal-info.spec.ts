import { mkdir } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";
import { dismissQuickStart, chooseSimulationSpeed } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";

const destinations = [
  "Build",
  "Jobs",
  "Career",
  "Upgrades",
  "Inspect",
  "Research",
  "Lab",
  "World",
] as const;

async function openDestination(page: Page, name: string) {
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name, exact: true })
    .click();
}

test.describe("round 133 minimal contextual info", () => {
  test.beforeAll(async () => {
    await mkdir("output/playwright/round-134", { recursive: true });
  });

  test("every destination has one corner info surface with Escape/focus restore", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    await page.goto("/");
    await dismissQuickStart(page);
    const settings = page.locator(".header-settings > summary");
    await expect(settings).toHaveAttribute(
      "aria-label",
      "Help and motion settings",
    );
    await expect(settings.locator("svg")).toBeVisible();

    for (const destination of destinations) {
      await openDestination(page, destination);
      const trigger = page.getByRole("button", {
        name: "Open contextual info",
        exact: true,
      });
      await expect(trigger).toBeVisible();
      const triggerBox = await trigger.boundingBox();
      expect(triggerBox?.width).toBeGreaterThanOrEqual(44);
      expect(triggerBox?.height).toBeGreaterThanOrEqual(44);

      await trigger.click();
      const info = page.getByRole("dialog", { name: `${destination} info` });
      await expect(info).toBeVisible();
      await expect(
        info.getByRole("button", { name: `Close ${destination} info details` }),
      ).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(info).toBeHidden();
      await expect(trigger).toBeFocused();

      await trigger.click();
      await info
        .getByRole("button", { name: `Close ${destination} info details` })
        .click();
      await expect(trigger).toBeFocused();
    }
  });

  test("portrait and 200% surfaces retain critical copy, compact metrics, and screenshots", async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width: 320, height: 693 });
    await page.goto("/");
    await dismissQuickStart(page);
    await page.screenshot({
      path: "output/playwright/round-133/build.png",
      animations: "disabled",
    });

    await openDestination(page, "Jobs");
    await expect(
      page.getByRole("button", { name: /Queue/ }).first(),
    ).toBeVisible();
    await page.screenshot({
      path: "output/playwright/round-133/jobs.png",
      animations: "disabled",
    });
    await page
      .getByRole("button", { name: "Open contextual info", exact: true })
      .click();
    await page.screenshot({
      path: "output/playwright/round-133/info.png",
      animations: "disabled",
    });
    await page.keyboard.press("Escape");

    await openDestination(page, "Upgrades");
    await page.screenshot({
      path: "output/playwright/round-133/upgrades.png",
      animations: "disabled",
    });

    await openDestination(page, "Jobs");
    const starter = page.getByRole("button", {
      name: "Queue one safe Interactive Chat job",
      exact: true,
    });
    if (await starter.count()) {
      await starter.click();
      await chooseSimulationSpeed(page, "64×");
      await expect(page.getByTestId("settlement-overview")).toContainText(
        /successful delivery|failed before delivery/i,
        { timeout: 15_000 },
      );
    }
    await page.screenshot({
      path: "output/playwright/round-133/outcome.png",
      animations: "disabled",
    });

    await openDestination(page, "Upgrades");
    const copyMeasure = await page.evaluate(() => {
      const root = document.querySelector<HTMLElement>(".main-content");
      const shell = document.querySelector<HTMLElement>(".app-shell");
      const measure = () => {
        if (!root) return 0;
        return [
          ...root.querySelectorAll<HTMLElement>(
            "p, small, strong, h2, h3, dt, dd",
          ),
        ]
          .filter((element) => {
            const style = getComputedStyle(element);
            const box = element.getBoundingClientRect();
            return (
              style.display !== "none" &&
              style.visibility !== "hidden" &&
              box.width > 0 &&
              box.height > 0
            );
          })
          .reduce(
            (total, element) => total + (element.innerText?.length ?? 0),
            0,
          );
      };
      const after = measure();
      shell?.classList.remove("minimal-copy");
      const before = measure();
      shell?.classList.add("minimal-copy");
      return {
        before,
        after,
        reductionPercent: before ? Math.round((1 - after / before) * 100) : 0,
      };
    });
    expect(copyMeasure.after).toBeLessThan(copyMeasure.before);
    expect(copyMeasure.reductionPercent).toBeGreaterThanOrEqual(20);
    await testInfo.attach("round-133-visible-copy-before-after.json", {
      body: JSON.stringify(copyMeasure, null, 2),
      contentType: "application/json",
    });

    await page.evaluate(() => {
      document.documentElement.style.fontSize = "32px";
    });
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.dataset.textScale),
      )
      .toBe("large");
    const compactCopy = await page.evaluate(() => {
      const root = document.querySelector<HTMLElement>(".main-content");
      if (!root)
        return { characters: 0, visibleBlocks: 0, horizontalOverflow: 0 };
      const visible = [
        ...root.querySelectorAll<HTMLElement>(
          "p, small, strong, h2, h3, dt, dd",
        ),
      ].filter((element) => {
        const style = getComputedStyle(element);
        const box = element.getBoundingClientRect();
        return (
          style.display !== "none" &&
          style.visibility !== "hidden" &&
          box.width > 0 &&
          box.height > 0
        );
      });
      return {
        characters: visible.reduce(
          (total, element) => total + (element.innerText?.length ?? 0),
          0,
        ),
        visibleBlocks: visible.length,
        horizontalOverflow:
          document.documentElement.scrollWidth - window.innerWidth,
      };
    });
    expect(compactCopy.horizontalOverflow).toBeLessThanOrEqual(0);
    expect(compactCopy.characters).toBeGreaterThan(0);
    expect(compactCopy.visibleBlocks).toBeGreaterThan(0);
    await testInfo.attach("round-133-visible-copy.json", {
      body: JSON.stringify(compactCopy, null, 2),
      contentType: "application/json",
    });
  });

  test("refreshes the 393px minimal surface atlas", async ({ page }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    await page.goto("/");
    await dismissQuickStart(page);

    await page.screenshot({
      path: "output/playwright/round-134/build.png",
      animations: "disabled",
    });

    await openDestination(page, "Jobs");
    const starter = page.getByRole("button", {
      name: "Queue one safe Interactive Chat job",
      exact: true,
    });
    await expect(starter).toBeVisible();
    await expect(page.locator(".onboarding-step-badge")).toHaveCount(0);
    await expect(
      page.getByText("Queue the starter route", { exact: true }),
    ).toHaveCount(0);
    await page.screenshot({
      path: "output/playwright/round-134/jobs.png",
      animations: "disabled",
    });

    await page
      .getByRole("button", { name: "Open contextual info", exact: true })
      .click();
    await page.screenshot({
      path: "output/playwright/round-134/info.png",
      animations: "disabled",
    });
    await page.keyboard.press("Escape");

    await openDestination(page, "Upgrades");
    await page.screenshot({
      path: "output/playwright/round-134/upgrades.png",
      animations: "disabled",
    });

    await openDestination(page, "Jobs");
    await starter.click();
    await chooseSimulationSpeed(page, "64×");
    await expect(page.getByTestId("settlement-overview")).toContainText(
      /successful delivery|failed before delivery/i,
      { timeout: 15_000 },
    );

    const nav = page.getByRole("navigation", { name: "Primary" });
    const navBox = await nav.boundingBox();
    expect(navBox).not.toBeNull();
    if (navBox) {
      for (const action of await page.locator(".job-actions button").all()) {
        const actionBox = await action.boundingBox();
        expect(actionBox).not.toBeNull();
        if (!actionBox) continue;
        expect(actionBox.y + actionBox.height).toBeLessThanOrEqual(navBox.y);
        const hitLabel = await page.evaluate(
          ({ x, y }) =>
            document
              .elementFromPoint(x, y)
              ?.closest("button")
              ?.textContent?.trim() ?? null,
          {
            x: actionBox.x + actionBox.width / 2,
            y: actionBox.y + actionBox.height / 2,
          },
        );
        expect(hitLabel).toBe((await action.textContent())?.trim());
      }
    }

    const comparisonBox = await page
      .locator(".jobs-comparison-trigger")
      .boundingBox();
    const accountingBox = await page
      .locator(".jobs-onboarding-settlement .settlement-accounting")
      .boundingBox();
    expect(comparisonBox).not.toBeNull();
    expect(accountingBox).not.toBeNull();
    if (comparisonBox && accountingBox) {
      expect(accountingBox.y + accountingBox.height).toBeLessThanOrEqual(
        comparisonBox.y,
      );
    }
    await page.screenshot({
      path: "output/playwright/round-134/outcome.png",
      animations: "disabled",
    });
  });

  test("recognizes a finished explicit dispatch from retained settlement events", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    await page.addInitScript(
      ({ key, serialized }) => {
        localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
        localStorage.setItem(key, serialized);
      },
      {
        key: SAVE_KEY,
        serialized: JSON.stringify(
          sealSaveRecord({ ...createEstablishedScenarioState(13303) }),
        ),
      },
    );
    await page.goto("/");
    await openDestination(page, "Jobs");
    const pager = page.getByTestId("surface-pager");
    await pager
      .getByRole("tab", { name: "Jobs section 3", exact: true })
      .click();
    await page.getByRole("button", { name: /Dispatch cash sprint/i }).click();
    await chooseSimulationSpeed(page, "64×");
    await expect(page.locator(".dispatch-recognition")).toContainText(
      "Cash sprint complete",
      { timeout: 15_000 },
    );
    await expect(page.locator(".dispatch-recognition")).toContainText("net");
  });
});
