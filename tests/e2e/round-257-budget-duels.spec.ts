import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const DUEL_KEY = "goldilocks-rival-duels-v1";

async function seed(page: Page, ivoWins = 0) {
  const state = createEstablishedScenarioState(257);
  await page.addInitScript(
    ({ saveKey, duelKey, value, ivoWins: wins }) => {
      localStorage.setItem(saveKey, value);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem(
        duelKey,
        JSON.stringify({
          version: 1,
          wins: { oren: 0, sana: 0, ivo: wins },
          clearedLevels: {
            oren: [],
            sana: [],
            ivo: Array.from({ length: wins }, (_, index) => index + 1),
          },
          trophies: { oren: 0, sana: 0, ivo: wins },
          rivalryPoints: 0,
          results: [],
          active: null,
        }),
      );
    },
    {
      saveKey: SAVE_KEY,
      duelKey: DUEL_KEY,
      ivoWins,
      value: JSON.stringify(
        sealSaveRecord(state as unknown as Record<string, unknown>),
      ),
    },
  );
}

async function openDuels(page: Page, width = 393) {
  await page.setViewportSize({ width, height: 742 });
  await page.goto("/");
  await page.getByRole("button", { name: "Career", exact: true }).click();
  await page.locator('button[aria-label="Career section 10"]').click();
  await page.locator('summary[aria-label="Show Rival duels"]').click();
}

async function assertDeck(page: Page) {
  const report = await page
    .getByTestId("rival-duels-panel")
    .evaluate((panel) => {
      const controls = Array.from(
        panel.querySelectorAll<HTMLElement>("button, select, summary"),
      )
        .filter((control) => control.getBoundingClientRect().width > 0)
        .map((control) => {
          const rect = control.getBoundingClientRect();
          const hit = document.elementFromPoint(
            rect.left + rect.width / 2,
            rect.top + rect.height / 2,
          );
          return {
            left: rect.left,
            right: rect.right,
            bottom: rect.bottom,
            centeredHit: hit === control || control.contains(hit),
          };
        });
      let ancestor: HTMLElement | null = panel as HTMLElement;
      while (ancestor) {
        const style = getComputedStyle(ancestor);
        if (style.overflowX !== "visible" || style.overflowY !== "visible")
          break;
        ancestor = ancestor.parentElement;
      }
      return {
        viewportWidth: document.documentElement.clientWidth,
        viewportHeight: document.documentElement.clientHeight,
        bodyWidth: document.body.scrollWidth,
        bodyHeight: document.body.scrollHeight,
        panelWidth: panel.clientWidth,
        panelHeight: panel.clientHeight,
        panelScrollWidth: panel.scrollWidth,
        panelScrollHeight: panel.scrollHeight,
        ancestorOverflow: ancestor
          ? [
              getComputedStyle(ancestor).overflowX,
              getComputedStyle(ancestor).overflowY,
            ]
          : null,
        controls,
      };
    });
  expect(report.bodyWidth).toBeLessThanOrEqual(report.viewportWidth + 1);
  expect(report.bodyHeight).toBeLessThanOrEqual(report.viewportHeight + 1);
  expect(report.panelScrollWidth).toBeLessThanOrEqual(report.panelWidth + 1);
  expect(report.panelScrollHeight).toBeLessThanOrEqual(report.panelHeight + 1);
  expect(report.ancestorOverflow).not.toBeNull();
  for (const [index, control] of report.controls.entries()) {
    expect(control.left).toBeGreaterThanOrEqual(-1);
    expect(control.right).toBeLessThanOrEqual(report.viewportWidth + 1);
    expect(control.bottom).toBeLessThanOrEqual(report.viewportHeight + 1);
    expect(
      control.centeredHit,
      `control ${index}: ${JSON.stringify(control)}`,
    ).toBe(true);
  }
}

test("plays Ivo from editor to opponent inspection and What If", async ({
  page,
}) => {
  await seed(page);
  await openDuels(page, 393);
  const panel = page.getByTestId("rival-duels-panel");
  await panel.getByTestId("duel-rival-ivo").click();
  await expect(panel.getByTestId("ivo-budget-editor")).toBeVisible();
  await expect(panel.getByTestId("ivo-budget-total")).toContainText("/ $25");
  await expect(panel.getByTestId("ivo-budget-constraint")).toContainText(
    "Ready",
  );
  await assertDeck(page);
  await page.screenshot({
    path: "output/playwright/round-257-budget-duels/entry-editor-393.png",
  });

  await panel.getByTestId("duel-start").click();
  await expect(panel.getByTestId("duel-race")).toBeVisible();
  await page.screenshot({
    path: "output/playwright/round-257-budget-duels/race-393.png",
  });
  await page.waitForTimeout(7400);
  await expect(panel.getByTestId("duel-result")).toBeVisible({ timeout: 3000 });
  await expect(panel.getByTestId("ivo-opponent-build")).toBeVisible();
  await page.screenshot({
    path: "output/playwright/round-257-budget-duels/result-opponent-393.png",
  });

  await panel.getByTestId("duel-analyze").click();
  await panel.getByTestId("duel-analysis-tab-whatif").click();
  await expect(panel.getByTestId("duel-what-if")).toBeVisible();
  await expect(panel.getByTestId("duel-what-if-build")).toBeVisible();
  await expect(panel.getByTestId("duel-revenge")).toBeEnabled();
  await page.screenshot({
    path: "output/playwright/round-257-budget-duels/what-if-393.png",
  });
});

test("keeps Ivo editor controls reachable at 320px and 200% text", async ({
  page,
}) => {
  await seed(page, 4);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openDuels(page, 320);
  const panel = page.getByTestId("rival-duels-panel");
  await panel.getByTestId("duel-rival-ivo").click();
  await panel.getByTestId("duel-level-ivo-5").click();
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });
  await expect(panel.getByTestId("ivo-budget-editor")).toBeVisible();
  await expect(panel.getByTestId("ivo-budget-hardware")).toBeVisible();
  await expect(panel.getByTestId("ivo-budget-prepare")).toBeVisible();
  await expect(panel.getByTestId("ivo-budget-runtime")).toBeVisible();
  await expect(panel.getByTestId("ivo-budget-verify")).toBeVisible();
  await expect(panel.getByTestId("ivo-budget-sink")).toBeVisible();
  await assertDeck(page);
  await page.screenshot({
    path: "output/playwright/round-257-budget-duels/editor-320-200pct.png",
  });
});
