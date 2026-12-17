import { mkdir } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import {
  createInitialState,
  sealSimulationState,
} from "../../src/simulation/engine";
import { dismissQuickStart } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const OFFLINE_SAVED_AT_KEY = "goldilocks-simulation-offline-saved-at-v1";
const CAPTURE_DIR = "output/playwright/round-145";

function savedState(enabled: boolean): string {
  const state = createInitialState(145_001);
  return JSON.stringify(
    sealSimulationState({
      ...state,
      career: {
        ...state.career,
        offlinePolicy: {
          ...state.career.offlinePolicy,
          enabled,
          maxHours: 4,
          maxElectricityCost: 5,
          maxOperatingCost: 5,
          minReliability: 0.7,
        },
      },
    }),
  );
}

async function seedReturn(
  page: Page,
  enabled: boolean,
  marker = "round-145-return-seeded-v1",
  elapsedHours = 4,
) {
  await page.addInitScript(
    ({ key, marker, offlineKey, value, elapsedHours }) => {
      if (sessionStorage.getItem(marker) === "1") return;
      localStorage.setItem(key, value);
      localStorage.setItem(
        offlineKey,
        String(Date.now() - elapsedHours * 3_600_000),
      );
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      sessionStorage.setItem(marker, "1");
    },
    {
      key: SAVE_KEY,
      marker,
      offlineKey: OFFLINE_SAVED_AT_KEY,
      value: savedState(enabled),
      elapsedHours,
    },
  );
}

test.describe("round 145 return briefing", () => {
  test.beforeAll(async () => {
    await mkdir(CAPTURE_DIR, { recursive: true });
  });

  test("shows durable return results and one real next action", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    await seedReturn(page, true);
    await page.goto("/");
    await dismissQuickStart(page);
    const briefing = page.getByTestId("return-briefing");
    await expect(briefing).toBeVisible({ timeout: 15_000 });
    await expect(briefing).toContainText("While you were away");
    await expect(briefing).toContainText("Gross");
    await expect(briefing).toContainText("Cash now");
    await expect(briefing).not.toContainText("savings");
    await expect(
      briefing.getByRole("button", { name: /Plan the next evening|Compare/ }),
    ).toBeVisible();
    await expect(briefing.locator(".return-workshop-banner")).toBeVisible();
    await page.screenshot({
      path: `${CAPTURE_DIR}/return-briefing-393.png`,
      animations: "disabled",
    });
    await expect(
      briefing.locator(".return-briefing-details"),
    ).not.toHaveAttribute("open");

    await briefing
      .getByRole("button", { name: /Plan the next evening|Compare/ })
      .click();
    await expect(
      page.locator(".career-content, .upgrades-content"),
    ).toBeVisible();
    await expect(page.getByTestId("return-briefing")).toHaveCount(0);
    await page.screenshot({
      path: `${CAPTURE_DIR}/next-choice-393.png`,
      animations: "disabled",
    });
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("return-briefing")).toHaveCount(0);
  });

  test("keeps the result and destination visual at 320/200% and desktop", async ({
    page,
  }) => {
    for (const viewport of [
      { width: 320, height: 693, suffix: "320" },
      { width: 1440, height: 900, suffix: "desktop" },
    ]) {
      await page.setViewportSize(viewport);
      await seedReturn(page, true, `round-145-return-${viewport.suffix}`);
      await page.goto("/");
      await dismissQuickStart(page);
      const briefing = page.getByTestId("return-briefing");
      await expect(briefing).toBeVisible({ timeout: 15_000 });
      await page.screenshot({
        path: `${CAPTURE_DIR}/return-result-${viewport.suffix}.png`,
        animations: "disabled",
      });
      if (viewport.suffix === "320") {
        await page.evaluate(() => {
          document.documentElement.style.fontSize = "32px";
        });
        await expect
          .poll(() =>
            page.evaluate(() => document.documentElement.dataset.textScale),
          )
          .toBe("large");
        await expect
          .poll(() =>
            page
              .locator(".app-scroll-region")
              .evaluate((node) => node.scrollHeight - node.clientHeight),
          )
          .toBeLessThanOrEqual(0);
        await page.screenshot({
          path: `${CAPTURE_DIR}/return-result-320-large.png`,
          animations: "disabled",
        });
      }
      await briefing
        .getByRole("button", { name: /Plan the next evening|Compare/ })
        .click();
      await expect(page.locator(".upgrades-content")).toBeVisible();
      await page.screenshot({
        path: `${CAPTURE_DIR}/next-choice-${viewport.suffix}.png`,
        animations: "disabled",
      });
    }
  });

  test("separates a funded module from a still-funding module", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    await seedReturn(page, true, "round-145-funded");
    await page.goto("/");
    const funded = page.getByTestId("return-briefing");
    await expect(funded).toContainText("READY");
    await expect(funded).toContainText("+4 others ready");
    await expect(funded).not.toContainText("Funding in progress");

    await seedReturn(page, true, "round-145-not-funded", 0.25);
    await page.goto("/");
    const funding = page.getByTestId("return-briefing");
    await expect(funding).toContainText("to go");
    await expect(funding).toContainText("Funding in progress");
    await expect(funding).not.toContainText("READY");
    await page.screenshot({
      path: `${CAPTURE_DIR}/return-not-funded-393.png`,
      animations: "disabled",
    });
  });

  test("offers safe setup when automation was off and stays compact at 320/200%", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 693 });
    await seedReturn(page, false);
    await page.goto("/");
    await dismissQuickStart(page);
    const cue = page.getByTestId("return-briefing");
    await expect(cue).toContainText("Safe freelance automation is off");
    await expect(
      cue.getByRole("button", { name: "Set a safe return policy" }),
    ).toBeVisible();
    await page.screenshot({
      path: `${CAPTURE_DIR}/return-setup-320.png`,
      animations: "disabled",
    });

    await page.evaluate(() => {
      document.documentElement.style.fontSize = "32px";
    });
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.dataset.textScale),
      )
      .toBe("large");
    const geometry = await cue.evaluate((element) => ({
      clientWidth: element.clientWidth,
      scrollWidth: element.scrollWidth,
      buttons: [...element.querySelectorAll("button")].map((button) => {
        const box = button.getBoundingClientRect();
        return { width: box.width, height: box.height, right: box.right };
      }),
    }));
    expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.clientWidth + 1);
    expect(
      geometry.buttons.every(
        (button) => button.width >= 44 && button.height >= 44,
      ),
    ).toBe(true);
    expect(geometry.buttons.every((button) => button.right <= 320)).toBe(true);
    await page.screenshot({
      path: `${CAPTURE_DIR}/return-setup-320-large.png`,
      animations: "disabled",
    });

    await cue.getByRole("button", { name: "Set a safe return policy" }).click();
    const policySummary = page.locator(
      'summary[aria-label="Show Safe freelance-only automation"]',
    );
    await expect(policySummary.locator("xpath=..")).toHaveAttribute("open", "");
    await expect(
      page.getByLabel("Enable safe offline freelance"),
    ).toBeVisible();
  });
});
