import { expect, test, type Locator, type Page } from "@playwright/test";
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
      if (!localStorage.getItem(saveKey)) localStorage.setItem(saveKey, value);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      if (!localStorage.getItem(duelKey))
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

async function selectSlot(panel: Locator, slot: string, moduleId: string) {
  const direct = panel.getByTestId(`ivo-budget-${slot}`);
  if (await direct.count()) {
    await direct.click();
  } else {
    const cycle = panel.getByTestId("ivo-budget-slot-cycle");
    for (let index = 0; index < 8; index += 1) {
      if ((await cycle.getAttribute("data-slot-id")) === slot) break;
      await cycle.click();
    }
    await expect(cycle).toHaveAttribute("data-slot-id", slot);
  }
  await panel.getByTestId("ivo-budget-module-select").selectOption(moduleId);
}

async function finishRace(page: Page, panel: Locator) {
  await panel.getByTestId("duel-start").click();
  await expect(panel.getByTestId("duel-race")).toBeVisible();
  await settleRace(page, panel);
}

async function settleRace(page: Page, panel: Locator) {
  const startedAt = await page.evaluate(() => Date.now());
  await page.evaluate((now) => {
    (window as Window & { __ivoRealDateNow?: () => number }).__ivoRealDateNow =
      Date.now;
    Date.now = () => now + 8_000;
  }, startedAt);
  await expect(panel.getByTestId("duel-result")).toBeVisible({
    timeout: 2_000,
  });
  await page.evaluate(() => {
    const windowWithClock = window as Window & {
      __ivoRealDateNow?: () => number;
    };
    if (windowWithClock.__ivoRealDateNow)
      Date.now = windowWithClock.__ivoRealDateNow;
  });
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
          const clippers: Array<{
            left: number;
            right: number;
            top: number;
            bottom: number;
          }> = [];
          let current: HTMLElement | null = panel as HTMLElement;
          while (current) {
            const style = getComputedStyle(current);
            if (
              style.overflowX !== "visible" ||
              style.overflowY !== "visible"
            ) {
              const clip = current.getBoundingClientRect();
              clippers.push({
                left: clip.left,
                right: clip.right,
                top: clip.top,
                bottom: clip.bottom,
              });
            }
            current = current.parentElement;
          }
          return {
            left: rect.left,
            right: rect.right,
            top: rect.top,
            bottom: rect.bottom,
            clippers,
            centeredHit: hit === control || control.contains(hit),
            fullyInsideClippers: clippers.every(
              (clip) =>
                rect.left >= clip.left - 1 &&
                rect.right <= clip.right + 1 &&
                rect.top >= clip.top - 1 &&
                rect.bottom <= clip.bottom + 1,
            ),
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
    expect(control.top).toBeGreaterThanOrEqual(-1);
    expect(control.bottom).toBeLessThanOrEqual(report.viewportHeight + 1);
    expect(
      control.fullyInsideClippers,
      `control ${index}: ${JSON.stringify(control)}`,
    ).toBe(true);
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
  await page.evaluate(
    (now) => {
      (
        window as Window & { __ivoRealDateNow?: () => number }
      ).__ivoRealDateNow = Date.now;
      Date.now = () => now + 8_000;
    },
    await page.evaluate(() => Date.now()),
  );
  await expect(panel.getByTestId("duel-result")).toBeVisible({
    timeout: 2_000,
  });
  await page.evaluate(() => {
    const windowWithClock = window as Window & {
      __ivoRealDateNow?: () => number;
    };
    if (windowWithClock.__ivoRealDateNow)
      Date.now = windowWithClock.__ivoRealDateNow;
  });
  await expect(panel.getByTestId("ivo-opponent-build")).toBeVisible();
  await panel.getByText("Inspect Ivo's build", { exact: true }).click();
  await expect(panel.getByTestId("ivo-opponent-build")).toContainText(
    "Used 12 GB GPU",
  );
  await expect(panel.getByTestId("duel-open-build-lab")).toHaveCount(0);
  await page.screenshot({
    path: "output/playwright/round-257-budget-duels/result-opponent-393.png",
  });

  await panel.getByTestId("duel-analyze").click();
  await panel.getByTestId("duel-analysis-tab-whatif").click();
  await expect(panel.getByTestId("duel-what-if")).toBeVisible();
  await expect(panel.getByTestId("duel-what-if-build")).toBeVisible();
  await selectSlot(panel, "runtime", "cup-bracket-replay");
  await expect(panel.getByTestId("duel-revenge")).toBeEnabled();
  await assertDeck(page);
  await page.screenshot({
    path: "output/playwright/round-257-budget-duels/what-if-393.png",
  });
});

test("enforces the level-four processing cap and clears back to a legal starter", async ({
  page,
}) => {
  await seed(page, 3);
  await openDuels(page, 393);
  const panel = page.getByTestId("rival-duels-panel");
  await panel.getByTestId("duel-rival-ivo").click();
  await panel.getByTestId("duel-editor-switch").click();
  await panel.getByTestId("duel-level-ivo-4").click();
  await panel.getByTestId("ivo-budget-expansion").click();
  await panel.getByTestId("ivo-budget-slot-next").click();
  await selectSlot(panel, "process-4", "context-packer");
  await expect(panel.getByTestId("ivo-budget-constraint")).toContainText(
    "4 processing modules / 3 max",
  );
  await expect(panel.getByTestId("duel-start")).toBeDisabled();
  await panel.getByTestId("ivo-budget-reset").click();
  await expect(panel.getByTestId("ivo-budget-constraint")).toContainText(
    "Ready",
  );
  await expect(panel.getByTestId("duel-start")).toBeEnabled();
  await assertDeck(page);
});

test("keeps fresh and unlocked Ivo brackets visibly reachable", async ({
  page,
}) => {
  await seed(page);
  await openDuels(page, 393);
  const fresh = page.getByTestId("rival-duels-panel");
  await fresh.getByTestId("duel-rival-ivo").click();
  await fresh.getByTestId("duel-editor-switch").click();
  await expect(fresh.getByTestId("ivo-budget-total")).toContainText("/ $25");
  await expect(fresh.getByTestId("ivo-budget-rule")).toContainText(
    "MAX PROFIT · $25",
  );
  await expect(fresh.getByTestId("duel-level-ivo-2")).toBeDisabled();
});

test("shows the unlocked mixed bracket and keeps the expanded editor inside the deck", async ({
  page,
}) => {
  await seed(page, 4);
  await openDuels(page, 320);
  const panel = page.getByTestId("rival-duels-panel");
  await panel.getByTestId("duel-rival-ivo").click();
  await panel.getByTestId("duel-editor-switch").click();
  await panel.getByTestId("duel-level-ivo-5").click();
  await expect(panel.getByTestId("ivo-budget-total")).toContainText("/ $150");
  await expect(panel.getByTestId("ivo-budget-rule")).toContainText(
    "MIXED · $150",
  );
  await panel.getByTestId("ivo-budget-expansion").click();
  await expect(panel.getByTestId("ivo-budget-process-4")).toBeHidden();
  await expect(panel.getByTestId("ivo-budget-process-5")).toBeHidden();
  await expect(panel.getByTestId("ivo-budget-process-6")).toBeHidden();
  await assertDeck(page);
  await panel.getByTestId("ivo-budget-slot-next").click();
  await expect(panel.getByTestId("ivo-budget-process-4")).toBeVisible();
  await expect(panel.getByTestId("ivo-budget-process-5")).toBeVisible();
  await expect(panel.getByTestId("ivo-budget-process-6")).toBeVisible();
  await assertDeck(page);
  await page.screenshot({
    path: "output/playwright/round-257-budget-duels/editor-320-expanded.png",
  });
});

test("wins all five Ivo levels through legal UI builds", async ({ page }) => {
  test.setTimeout(60_000);
  await seed(page);
  await openDuels(page, 393);
  const panel = page.getByTestId("rival-duels-panel");
  await panel.getByTestId("duel-rival-ivo").click();

  await finishRace(page, panel);
  await expect(panel.getByTestId("duel-result")).toContainText(
    "You take the lead",
  );
  await panel.getByTestId("duel-next-level").click();

  await selectSlot(panel, "runtime", "cup-bracket-replay");
  await expect(panel.getByTestId("ivo-budget-total")).toContainText("/ $50");
  await finishRace(page, panel);
  await expect(panel.getByTestId("duel-result")).toContainText(
    "You take the lead",
  );
  await panel.getByTestId("duel-next-level").click();

  await selectSlot(panel, "prepare", "cup-bracket-replay");
  await selectSlot(panel, "runtime", "smoke-check");
  await selectSlot(panel, "verify", "trace-eval");
  await finishRace(page, panel);
  await expect(panel.getByTestId("duel-result")).toContainText(
    "You take the lead",
  );
  await panel.getByTestId("duel-next-level").click();

  await selectSlot(panel, "prepare", "basic-cleaner");
  await selectSlot(panel, "runtime", "cup-bracket-replay");
  await selectSlot(panel, "verify", "smoke-check");
  await finishRace(page, panel);
  await expect(panel.getByTestId("duel-result")).toContainText(
    "You take the lead",
  );
  await panel.getByTestId("duel-next-level").click();

  await panel
    .getByTestId("ivo-budget-hardware")
    .selectOption("workstation-gpu");
  await selectSlot(panel, "prepare", "context-packer");
  await selectSlot(panel, "runtime", "cup-bracket-replay");
  await selectSlot(panel, "verify", "trace-eval");
  await selectSlot(panel, "sink", "resilient-delivery");
  await expect(panel.getByTestId("ivo-budget-constraint")).toContainText(
    "Ready",
  );
  await finishRace(page, panel);
  await expect(panel.getByTestId("duel-result")).toContainText(
    "You take the lead",
  );
  await expect(panel.getByTestId("duel-trophy-count")).toContainText(
    "5 trophies",
  );
});

test("tunes a loss in the loaner editor and launches a projected Revenge", async ({
  page,
}) => {
  await seed(page);
  await openDuels(page, 393);
  const panel = page.getByTestId("rival-duels-panel");
  await panel.getByTestId("duel-rival-ivo").click();
  await panel.getByTestId("ivo-budget-hardware").selectOption("used-gpu");
  await selectSlot(panel, "runtime", "batch-runtime");
  await selectSlot(panel, "verify", "robust-eval");
  await selectSlot(panel, "sink", "fast-export");
  await finishRace(page, panel);
  await expect(panel.getByTestId("duel-result")).toContainText(
    "Rival takes the round",
  );

  await panel.getByTestId("duel-analyze").click();
  await panel.getByTestId("duel-analysis-tab-whatif").click();
  await selectSlot(panel, "runtime", "quantized-model");
  await expect(panel.getByTestId("duel-what-if-comparison")).toBeVisible();
  await expect(panel.getByTestId("duel-revenge")).toBeEnabled();
  await panel.getByTestId("duel-revenge").click();
  await expect(panel.getByTestId("duel-race")).toBeVisible();
  await settleRace(page, panel);
  await expect(panel.getByTestId("duel-result")).toContainText(
    "You take the lead",
  );
});

test("keeps Ivo result inspection and What If/Revenge inside the large portrait deck", async ({
  page,
}) => {
  await seed(page);
  await openDuels(page, 320);
  const panel = page.getByTestId("rival-duels-panel");
  await panel.getByTestId("duel-rival-ivo").click();
  await panel.getByTestId("duel-editor-switch").click();
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });
  await expect(panel.getByTestId("duel-editor-switch")).toBeVisible();
  await finishRace(page, panel);
  await expect(panel.getByTestId("duel-result")).toBeVisible();
  await panel.getByText("Inspect Ivo's build", { exact: true }).click();
  await assertDeck(page);
  await page.screenshot({
    path: "output/playwright/round-257-budget-duels/result-320-200pct.png",
  });
  await panel.getByTestId("duel-analyze").click();
  await panel.getByTestId("duel-analysis-tab-whatif").click();
  await expect(panel.getByTestId("duel-revenge")).toBeEnabled();
  await assertDeck(page);
  await page.screenshot({
    path: "output/playwright/round-257-budget-duels/what-if-320-200pct.png",
  });
});

test("preserves the locked mixed quote and conditions through reload What If", async ({
  page,
}) => {
  await seed(page, 4);
  await openDuels(page, 393);
  const panel = page.getByTestId("rival-duels-panel");
  await panel.getByTestId("duel-rival-ivo").click();
  await panel.getByTestId("duel-editor-switch").click();
  await panel.getByTestId("duel-level-ivo-5").click();
  await panel
    .getByTestId("ivo-budget-hardware")
    .selectOption("workstation-gpu");
  await selectSlot(panel, "prepare", "context-packer");
  await selectSlot(panel, "runtime", "cup-bracket-replay");
  await selectSlot(panel, "verify", "trace-eval");
  await selectSlot(panel, "sink", "resilient-delivery");
  await finishRace(page, panel);
  await panel.getByTestId("duel-analyze").click();
  await panel.getByTestId("duel-analysis-tab-whatif").click();
  const before = await panel.getByTestId("duel-what-if-lock").innerText();
  expect(before).toContain("mixed workloads");

  await page.reload();
  await page.getByRole("button", { name: "Career", exact: true }).click();
  await page.locator('button[aria-label="Career section 10"]').click();
  await page.locator('summary[aria-label="Show Rival duels"]').click();
  const resumed = page.getByTestId("rival-duels-panel");
  await resumed.getByTestId("duel-analyze").click();
  await resumed.getByTestId("duel-analysis-tab-whatif").click();
  await expect(resumed.getByTestId("duel-what-if-lock")).toHaveText(before);
  await assertDeck(page);
});

test("discards a stale active Ivo record and resumes cleanly after reload", async ({
  page,
}) => {
  await seed(page);
  await page.addInitScript((duelKey) => {
    if (!localStorage.getItem("ivo-stale-record-seeded")) {
      localStorage.setItem("ivo-stale-record-seeded", "true");
      localStorage.setItem(
        duelKey,
        JSON.stringify({
          version: 1,
          wins: { oren: 0, sana: 0, ivo: 0 },
          clearedLevels: { oren: [], sana: [], ivo: [] },
          trophies: { oren: 0, sana: 0, ivo: 0 },
          rivalryPoints: 0,
          results: [],
          active: { rival: "ivo", level: 1, outcome: "won" },
        }),
      );
    }
  }, DUEL_KEY);
  await openDuels(page, 393);
  const panel = page.getByTestId("rival-duels-panel");
  await panel.getByTestId("duel-rival-ivo").click();
  await expect(panel.getByTestId("duel-race")).toHaveCount(0);
  await expect(panel.getByTestId("ivo-budget-editor")).toBeVisible();

  await panel.getByTestId("duel-start").click();
  await expect(panel.getByTestId("duel-race")).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Career", exact: true }).click();
  await page.locator('button[aria-label="Career section 10"]').click();
  await page.locator('summary[aria-label="Show Rival duels"]').click();
  const reloadedPanel = page.getByTestId("rival-duels-panel");
  await expect(reloadedPanel.getByTestId("duel-race")).toBeVisible();
});

test("keeps Ivo editor controls reachable at 320px and 200% text", async ({
  page,
}) => {
  await seed(page, 4);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openDuels(page, 320);
  const panel = page.getByTestId("rival-duels-panel");
  await panel.getByTestId("duel-rival-ivo").click();
  await panel.getByTestId("duel-editor-switch").click();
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
  await expect(panel.getByTestId("ivo-budget-net")).toContainText(
    "BLOCKED · no score",
  );
  await expect(panel.getByTestId("duel-start")).toBeDisabled();
  await assertDeck(page);
  await page.screenshot({
    path: "output/playwright/round-257-budget-duels/editor-320-200pct.png",
  });
});
