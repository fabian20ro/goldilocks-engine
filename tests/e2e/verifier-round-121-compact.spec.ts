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
] as const;

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  test(`independent compact surface audit at ${viewport.width}px`, async ({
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
          sealSaveRecord({ ...createEstablishedScenarioState(12101) }),
        ),
      },
    );
    await page.goto("/");
    await page.addStyleTag({
      content: ":root { font-size: 200% !important; }",
    });

    for (const destination of destinations) {
      await page
        .getByRole("button", { name: destination, exact: true })
        .click();
      const region = page.locator(".app-scroll-region");
      await expect(region).toHaveCSS("overflow-y", "hidden");
      const result = await page.evaluate(() => {
        const nav = document
          .querySelector(".bottom-nav")
          ?.getBoundingClientRect();
        const region =
          document.querySelector<HTMLElement>(".app-scroll-region");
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
          overflow: region ? region.scrollHeight - region.clientHeight : -1,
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
          focused:
            document.activeElement?.getAttribute("aria-label") ||
            document.activeElement?.textContent?.trim() ||
            "",
        };
      });
      expect(
        result.overflow,
        `${destination} document overflow`,
      ).toBeLessThanOrEqual(0);
      expect(
        result.clipped,
        `${destination} controls under bottom nav`,
      ).toEqual([]);

      const pager = page.getByTestId("surface-pager");
      if (await pager.count()) {
        const tabs = pager.getByRole("tab");
        for (let index = 0; index < (await tabs.count()); index++) {
          await tabs.nth(index).click();
          await expect(region).toHaveCSS("overflow-y", "hidden");
          const pageGeometry = await pager
            .locator(".surface-pager-page")
            .evaluate((element) => ({
              overflow: element.scrollHeight - element.clientHeight,
              controls: [
                ...element.querySelectorAll<HTMLElement>(
                  "button, input, select, textarea, summary",
                ),
              ]
                .filter((control) => {
                  const style = getComputedStyle(control);
                  const box = control.getBoundingClientRect();
                  return (
                    style.display !== "none" &&
                    style.visibility !== "hidden" &&
                    box.width > 0 &&
                    box.height > 0
                  );
                })
                .map((control) => control.getBoundingClientRect().bottom),
            }));
          expect(
            pageGeometry.overflow,
            `${destination} page ${index + 1} overflow`,
          ).toBeLessThanOrEqual(0);
          expect(
            pageGeometry.controls.every(
              (bottom) => bottom <= viewport.height - 70 + 1,
            ),
            `${destination} page ${index + 1} clipped action`,
          ).toBe(true);
        }
      }
    }
  });
}
