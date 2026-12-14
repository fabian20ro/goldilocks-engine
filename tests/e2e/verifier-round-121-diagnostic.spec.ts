import { test } from "@playwright/test";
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
  test(`diagnose all fixed decks at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.addInitScript(
      ({ key, serialized }) => {
        localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
        localStorage.setItem(key, serialized);
      },
      {
        key: SAVE_KEY,
        serialized: JSON.stringify(
          sealSaveRecord({ ...createEstablishedScenarioState(12103) }),
        ),
      },
    );
    await page.goto("/");
    for (const destination of destinations) {
      await page
        .getByRole("button", { name: destination, exact: true })
        .click();
      if (destination === "Upgrades") {
        await page.screenshot({
          path: `test-results/verifier-round-121-upgrades-${viewport.width}.png`,
          fullPage: false,
        });
      }
      const result = await page.evaluate(() => {
        const nav = document
          .querySelector(".bottom-nav")
          ?.getBoundingClientRect();
        const region =
          document.querySelector<HTMLElement>(".app-scroll-region");
        const visibleControls = [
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
          overflow: region ? region.scrollHeight - region.clientHeight : null,
          clipped: visibleControls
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
          nestedScrollers: [
            ...document.querySelectorAll<HTMLElement>(".app-scroll-region *"),
          ]
            .filter((element) => {
              const style = getComputedStyle(element);
              return (
                (style.overflowY === "auto" || style.overflowY === "scroll") &&
                element.scrollHeight > element.clientHeight
              );
            })
            .map(
              (element) =>
                `${element.className || element.tagName}:${element.scrollHeight - element.clientHeight}`,
            ),
        };
      });
      console.log(JSON.stringify({ viewport, destination, ...result }));
    }
  });
}
