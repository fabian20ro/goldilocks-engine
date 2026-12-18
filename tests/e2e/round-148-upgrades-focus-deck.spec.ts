import { mkdir } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const GOAL_KEY = "goldilocks-personal-goal-v1";
const CAPTURE_DIR = "output/playwright/round-148";

async function seed(page: Page) {
  const state = createEstablishedScenarioState(148_101);
  await page.addInitScript(
    ({ goalKey, save, saveKey }) => {
      localStorage.clear();
      localStorage.setItem(saveKey, save);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem(goalKey, "hardware:used-gpu");
    },
    {
      goalKey: GOAL_KEY,
      save: JSON.stringify(
        sealSaveRecord({
          ...state,
          resources: { ...state.resources, money: 10 },
        }),
      ),
      saveKey: SAVE_KEY,
    },
  );
}

test.beforeAll(async () => {
  await mkdir(CAPTURE_DIR, { recursive: true });
});

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  test(`selected goal keeps every D-050 action above navigation at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await seed(page);
    await page.goto("/");
    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("button", { name: "Upgrades", exact: true })
      .click();
    await expect(page.getByTestId("personal-goal-card")).toContainText(
      "Used 12 GB GPU",
    );

    for (const large of [false, true]) {
      if (large) {
        await page.evaluate(() => {
          document.documentElement.style.fontSize = "32px";
        });
        await expect
          .poll(() =>
            page.evaluate(() => document.documentElement.dataset.textScale),
          )
          .toBe("large");
      }

      const report = await page.evaluate(() => {
        const region =
          document.querySelector<HTMLElement>(".app-scroll-region");
        const nav = document.querySelector<HTMLElement>(".bottom-nav");
        const regionBox = region?.getBoundingClientRect();
        const navTop = nav?.getBoundingClientRect().top ?? Infinity;
        const actions = [
          ...document.querySelectorAll<HTMLElement>(
            '[data-testid="investment-focus"] button, [data-testid="investment-focus"] select',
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
        const failures = actions.flatMap((control) => {
          const box = control.getBoundingClientRect();
          const hit = document.elementFromPoint(
            box.left + box.width / 2,
            box.top + box.height / 2,
          );
          const outside = Boolean(
            regionBox &&
              (box.top < regionBox.top - 1 ||
                box.bottom > regionBox.bottom + 1),
          );
          const covered =
            hit instanceof HTMLElement &&
            hit !== control &&
            !control.contains(hit) &&
            hit.matches(
              "button,summary,input,select,[role='button'],[role='tab']",
            );
          return outside || covered || box.bottom > navTop + 1
            ? [
                {
                  text: control.textContent?.trim() || control.tagName,
                  bottom: box.bottom,
                  navTop,
                  outside,
                  covered,
                },
              ]
            : [];
        });
        return {
          failures,
          focusButtons: document.querySelectorAll(
            '[data-testid="investment-focus"] button[aria-pressed]',
          ).length,
          documentWidth: document.documentElement.scrollWidth,
          viewportWidth: window.innerWidth,
        };
      });

      expect(
        report.failures,
        `${viewport.width}px ${large ? "200%" : "100%"}`,
      ).toEqual([]);
      expect(report.focusButtons).toBe(2);
      expect(report.documentWidth).toBeLessThanOrEqual(report.viewportWidth);
      await page.screenshot({
        path: `${CAPTURE_DIR}/focus-deck-${viewport.width}-${large ? "large" : "normal"}.png`,
        animations: "disabled",
      });
    }
  });
}
