import { expect, test, type Page } from "@playwright/test";
import {
  createInitialState,
  sealSimulationState,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";

function readyState(): string {
  const state = createInitialState(151_601);
  return JSON.stringify(
    sealSimulationState({
      ...state,
      career: {
        ...state.career,
        schedule: {
          ...state.career.schedule,
          day: 4,
          completedEvenings: 3,
        },
      },
    }),
  );
}

async function seed(page: Page): Promise<void> {
  await page.addInitScript((save) => {
    localStorage.clear();
    localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    localStorage.setItem("goldilocks-simulation-save-v4", save);
  }, readyState());
}

async function openChooser(page: Page): Promise<void> {
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Career", exact: true })
    .click();
  await page.getByTestId("surface-pager").getByRole("tab").first().click();
  await expect(page.getByTestId("career-specialization-banner")).toBeVisible();
  await page.getByRole("button", { name: "Choose your path" }).click();
  await expect(page.getByTestId("career-specialization-panel")).toBeVisible();
}

test.describe("Round 151 independent Career specialization probes", () => {
  test("keeps preview pure and exposes required actions under reduced motion", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await seed(page);
    await openChooser(page);
    const before = await page.evaluate(
      (key) => localStorage.getItem(key),
      SAVE_KEY,
    );
    await page.getByTestId("career-specialization-product-specialist").click();
    await expect(
      page.getByTestId("career-specialization-confirmation"),
    ).toBeVisible();
    expect(
      await page.evaluate((key) => localStorage.getItem(key), SAVE_KEY),
    ).toBe(before);
    expect(errors).toEqual([]);
    await page.getByTestId("career-specialization-cancel").click();
    expect(
      await page.evaluate((key) => localStorage.getItem(key), SAVE_KEY),
    ).toBe(before);
  });

  test("keeps Info and confirmation actions reachable at 320px and 200% text", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 693 });
    await seed(page);
    await openChooser(page);
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
      document.documentElement.dataset.textScale = "large";
    });
    const chooser = page.getByTestId("career-specialization-panel");
    const info = chooser.locator(".career-specialization-info");
    await expect(info).toBeVisible();
    await chooser
      .getByTestId("career-specialization-freelance-specialist")
      .click();
    for (const locator of [
      chooser.getByTestId("career-specialization-confirm"),
      chooser.getByTestId("career-specialization-cancel"),
      info.locator("summary"),
    ]) {
      await expect(locator).toBeVisible();
      const box = await locator.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.height).toBeGreaterThanOrEqual(44);
      expect(box!.x).toBeGreaterThanOrEqual(-1);
      expect(box!.x + box!.width).toBeLessThanOrEqual(321);
    }
  });
});
