import { expect, test } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";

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
];

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  test(`normal-scale fixed deck actions remain reachable at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.addInitScript(
      ({ key, serialized }) => {
        localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
        localStorage.setItem(key, serialized);
      },
      {
        key: SAVE_KEY,
        serialized: JSON.stringify(
          sealSaveRecord({ ...createEstablishedScenarioState(12102) }),
        ),
      },
    );
    await page.goto("/");
    for (const destination of destinations) {
      await page
        .getByRole("button", { name: destination, exact: true })
        .click();
      const region = page.locator(".app-scroll-region");
      await expect(region).toHaveCSS("overflow-y", "hidden");
      const geometry = await page.evaluate(() => {
        const nav = document
          .querySelector(".bottom-nav")
          ?.getBoundingClientRect();
        const controls = [
          ...document.querySelectorAll<HTMLElement>(
            ".app-scroll-region button, .app-scroll-region input, .app-scroll-region select, .app-scroll-region textarea, .app-scroll-region summary",
          ),
        ].filter((control) => {
          const style = getComputedStyle(control);
          const box = control.getBoundingClientRect();
          return (
            style.display !== "none" &&
            style.visibility !== "hidden" &&
            box.width > 0 &&
            box.height > 0
          );
        });
        return {
          overflow:
            document.querySelector<HTMLElement>(".app-scroll-region")!
              .scrollHeight -
            document.querySelector<HTMLElement>(".app-scroll-region")!
              .clientHeight,
          clipped: controls
            .filter(
              (control) =>
                nav && control.getBoundingClientRect().bottom > nav.top + 1,
            )
            .map(
              (control) =>
                control.textContent?.trim() ||
                control.getAttribute("aria-label") ||
                "unnamed",
            ),
          horizontalOverflow:
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        };
      });
      expect(
        geometry.overflow,
        `${destination} vertical overflow`,
      ).toBeLessThanOrEqual(0);
      expect(geometry.clipped, `${destination} clipped controls`).toEqual([]);
      expect(
        geometry.horizontalOverflow,
        `${destination} horizontal overflow`,
      ).toBeLessThanOrEqual(0);
      const pager = page.getByTestId("surface-pager");
      if (await pager.count()) {
        const tabs = pager.getByRole("tab");
        for (let index = 0; index < (await tabs.count()); index++) {
          await tabs.nth(index).click();
          await expect(pager.locator(".surface-pager-page")).toHaveCSS(
            "overflow-y",
            "hidden",
          );
        }
      }
    }
  });
}
