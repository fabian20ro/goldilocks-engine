import { expect, test } from "@playwright/test";
import {
  applyCommand,
  createInitialState,
  sealSaveRecord,
  tick,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const FOCUS_KEY = "goldilocks-investment-focus-v1";

function establishedFundingState() {
  let state = createInitialState(224_002);
  state = applyCommand(state, { type: "QUEUE_JOBS", count: 1 });
  state = tick(state, 60);
  state = { ...state, resources: { ...state.resources, money: 10 } };
  state = applyCommand(state, {
    type: "BUY_MODULE",
    moduleId: "precision-cleaner",
  });
  state = applyCommand(state, {
    type: "PLACE_MODULE",
    moduleId: "precision-cleaner",
    slotId: "prepare",
  });
  for (let index = 0; index < 3; index += 1) {
    state = applyCommand(state, { type: "QUEUE_JOBS", count: 1 });
    state = tick(state, 60);
  }
  return state;
}

for (const focus of ["raise-capacity", "expand-pipeline"] as const) {
  for (const viewport of [
    { width: 393, height: 742, largeText: false },
    { width: 320, height: 693, largeText: true },
  ]) {
    test(`post-onboarding ${focus} deck survives reload at ${viewport.width}px/${viewport.largeText ? "200%" : "100%"} without a fifth action`, async ({
      browser,
    }) => {
      const context = await browser.newContext({
        viewport,
      });
      await context.addInitScript(
        ({ key, focusKey, focus, serialized }) => {
          localStorage.setItem(key, serialized);
          localStorage.setItem(focusKey, focus);
          localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
        },
        {
          key: SAVE_KEY,
          focusKey: FOCUS_KEY,
          focus,
          serialized: JSON.stringify(
            sealSaveRecord(
              establishedFundingState() as unknown as Record<string, unknown>,
            ),
          ),
        },
      );
      const page = await context.newPage();
      try {
        await page.goto("/", { waitUntil: "domcontentloaded" });
        if (viewport.largeText) {
          await page.evaluate(() => {
            document.documentElement.style.fontSize = "32px";
          });
          await expect
            .poll(() =>
              page.evaluate(() => document.documentElement.dataset.textScale),
            )
            .toBe("large");
        }
        for (let pass = 0; pass < 2; pass += 1) {
          await page.getByRole("button", { name: "Jobs", exact: true }).click();
          await page
            .getByTestId("surface-pager")
            .getByRole("tab")
            .nth(0)
            .click();
          await expect(
            page.getByTestId("opening-funding-shortcut"),
          ).toHaveCount(focus === "raise-capacity" ? 1 : 0);
          await expect(page.locator(".job-actions button")).toHaveCount(3);
          await expect(
            page.locator(".selected-workload-actions button"),
          ).toHaveCount(focus === "raise-capacity" ? 2 : 1);

          const geometry = await page.evaluate(() => {
            const region =
              document.querySelector<HTMLElement>(".app-scroll-region")!;
            const nav = document.querySelector<HTMLElement>(".bottom-nav")!;
            const visibleActions = [
              ...document.querySelectorAll<HTMLElement>(
                ".selected-workload-actions button, .job-actions button",
              ),
            ].filter((button) => {
              const box = button.getBoundingClientRect();
              const style = getComputedStyle(button);
              return (
                style.display !== "none" && box.width > 0 && box.height > 0
              );
            });
            return {
              regionOverflow: region.scrollHeight - region.clientHeight,
              navTop: nav.getBoundingClientRect().top,
              lowestAction: Math.max(
                ...visibleActions.map(
                  (button) => button.getBoundingClientRect().bottom,
                ),
              ),
            };
          });
          expect(geometry.regionOverflow).toBe(0);
          expect(geometry.lowestAction).toBeLessThanOrEqual(
            geometry.navTop + 1,
          );
          if (pass === 0) await page.reload({ waitUntil: "domcontentloaded" });
        }
      } finally {
        await context.close();
      }
    });
  }
}
