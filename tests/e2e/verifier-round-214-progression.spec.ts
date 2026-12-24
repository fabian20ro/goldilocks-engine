import { expect, test } from "@playwright/test";
import {
  createInitialState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";

test.describe("round 214 independent progression boundaries", () => {
  test("alternate recognition restores labels and keeps the 320px deck contained", async ({
    page,
  }) => {
    const state = createInitialState(214_902);
    const recognizedByCompetition = {
      ...state,
      career: {
        ...state.career,
        competition: { ...state.career.competition, submissions: 1 },
      },
    };
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") pageErrors.push(message.text());
    });
    await page.setViewportSize({ width: 320, height: 693 });
    await page.addInitScript(
      ({ key, serialized }) => {
        localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
        localStorage.setItem(key, serialized);
      },
      {
        key: SAVE_KEY,
        serialized: JSON.stringify(sealSaveRecord(recognizedByCompetition)),
      },
    );
    await page.goto("/");

    const researchTab = page.getByRole("button", { name: "Research" });
    await expect(researchTab).not.toHaveAttribute("data-nav-preview", "true");
    await expect(researchTab.locator(".tab-label")).toBeVisible();
    await researchTab.click();
    await expect(page.getByTestId("destination-research")).toBeVisible();
    await expect(
      page.locator('[data-progressive-state="open"]').first(),
    ).toBeVisible();

    const geometry = await page.evaluate(() => {
      const nav = document.querySelector<HTMLElement>(".bottom-nav");
      const map = document.querySelector<HTMLElement>(
        "[data-testid='feature-unlock-map'] summary",
      );
      const root = document.documentElement;
      const navRect = nav?.getBoundingClientRect();
      const mapRect = map?.getBoundingClientRect();
      return {
        documentOverflow: root.scrollWidth > window.innerWidth,
        navTop: navRect?.top ?? 0,
        mapHeight: mapRect?.height ?? 0,
      };
    });
    expect(geometry.documentOverflow).toBe(false);
    expect(geometry.mapHeight).toBeGreaterThanOrEqual(44);
    expect(pageErrors).toEqual([]);

    await page.reload();
    await expect(
      page.getByRole("button", { name: "Research" }).locator(".tab-label"),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  });

  test("fresh starter map remains reachable at 320px with large text and reload", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") pageErrors.push(message.text());
    });
    await page.setViewportSize({ width: 320, height: 693 });
    await page.goto("/");
    const dismiss = page.getByRole("button", { name: "Dismiss tutorial" });
    if (await dismiss.isVisible()) await dismiss.click();
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "32px";
    });

    const summary = page.getByTestId("feature-unlock-map").locator("summary");
    await expect(summary).toBeVisible();
    await summary.click();
    await expect(
      page
        .getByTestId("feature-unlock-map")
        .locator(".progression-discovery-popover"),
    ).toBeVisible();
    const geometry = await page.evaluate(() => {
      const root = document.documentElement;
      const nav = document.querySelector<HTMLElement>(".bottom-nav");
      const summaryElement = document.querySelector<HTMLElement>(
        "[data-testid='feature-unlock-map'] summary",
      );
      const rect = summaryElement?.getBoundingClientRect();
      return {
        documentOverflow: root.scrollWidth > window.innerWidth,
        summaryHeight: rect?.height ?? 0,
        navTop: nav?.getBoundingClientRect().top ?? 0,
      };
    });
    expect(geometry.documentOverflow).toBe(false);
    expect(geometry.summaryHeight).toBeGreaterThanOrEqual(44);
    expect(geometry.navTop).toBeGreaterThan(0);
    expect(pageErrors).toEqual([]);

    await page.reload();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  });
});
