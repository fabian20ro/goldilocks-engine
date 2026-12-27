import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const DUEL_KEY = "goldilocks-rival-duels-v1";
const PRESET_KEY = "goldilocks-pipeline-presets-v2";

async function seed(page: Page) {
  const state = createEstablishedScenarioState(252);
  await page.addInitScript(
    ({ saveKey, value }) => {
      localStorage.setItem(saveKey, value);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      if (!sessionStorage.getItem("round-252-duel-seeded")) {
        localStorage.removeItem("goldilocks-rival-duels-v1");
        sessionStorage.setItem("round-252-duel-seeded", "true");
      }
    },
    {
      saveKey: SAVE_KEY,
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

test("starts a deterministic Oren race without touching the live simulation", async ({
  page,
}) => {
  await seed(page);
  await openDuels(page);
  const panel = page.getByTestId("rival-duels-panel");
  await expect(panel).toContainText("Finish the same 20 jobs first");
  await expect(panel.getByTestId("duel-start")).toBeEnabled();
  await test.info().attach("rival-duel-entry-393", {
    body: await page.screenshot(),
    contentType: "image/png",
  });
  await page.screenshot({
    path: "output/playwright/round-252-duels/entry-393.png",
  });
  const before = await page.evaluate((key) => {
    const save = JSON.parse(localStorage.getItem(key) ?? "null");
    return {
      jobs: save?.jobs,
      money: save?.resources?.money,
      reputation: save?.resources?.reputation,
      performance: save?.meta?.performance,
      challenges: save?.meta?.challenges,
      ledger: save?.ledger,
      lastSettlement: save?.lastSettlement,
    };
  }, SAVE_KEY);
  await panel.getByTestId("duel-start").click();
  await expect(panel.getByTestId("duel-race")).toBeVisible();
  await expect(panel.getByTestId("duel-race")).toContainText("Same workload");
  await expect(
    panel.getByTestId("duel-race").locator(".rival-duel-meter"),
  ).toHaveCount(2);
  await page.waitForTimeout(450);
  await test.info().attach("rival-duel-race-393", {
    body: await page.screenshot(),
    contentType: "image/png",
  });
  await page.screenshot({
    path: "output/playwright/round-252-duels/race-393.png",
  });
  await page.waitForTimeout(7400);
  await expect(panel.getByTestId("duel-result")).toBeVisible({ timeout: 3000 });
  await test.info().attach("rival-duel-result-393", {
    body: await page.screenshot(),
    contentType: "image/png",
  });
  await page.screenshot({
    path: "output/playwright/round-252-duels/result-393.png",
  });
  const after = await page.evaluate((key) => {
    const save = JSON.parse(localStorage.getItem(key) ?? "null");
    return {
      jobs: save?.jobs,
      money: save?.resources?.money,
      reputation: save?.resources?.reputation,
      performance: save?.meta?.performance,
      challenges: save?.meta?.challenges,
      ledger: save?.ledger,
      lastSettlement: save?.lastSettlement,
    };
  }, SAVE_KEY);
  expect(after).toEqual(before);
  await expect(page.getByTestId("duel-rematch")).toBeVisible();
});

test("keeps a cleared trophy and opens the next level after a rematch result", async ({
  page,
}) => {
  await seed(page);
  await page.addInitScript(
    ({ key }) => {
      localStorage.setItem(
        key,
        JSON.stringify({
          version: 1,
          wins: { oren: 1, sana: 0 },
          clearedLevels: { oren: [1], sana: [] },
          trophies: { oren: 1, sana: 0 },
          rivalryPoints: 1,
          results: [],
          active: null,
        }),
      );
    },
    { key: DUEL_KEY },
  );
  await openDuels(page);
  const panel = page.getByTestId("rival-duels-panel");
  await panel.getByTestId("duel-level-oren-2").click();
  await expect(panel.getByTestId("duel-start")).toContainText("Level 2");
  await panel.getByTestId("duel-start").click();
  await expect(panel.getByTestId("duel-race")).toBeVisible();
  await page.waitForTimeout(7400);
  await expect(panel.getByTestId("duel-result")).toBeVisible({ timeout: 3000 });
  await panel.getByTestId("duel-rematch").click();
  await expect(panel.getByTestId("duel-start")).toBeVisible();
  await expect(page.getByTestId("duel-trophy-count")).toContainText("troph");
  await page.reload();
  await page.getByRole("button", { name: "Career", exact: true }).click();
  await page.locator('button[aria-label="Career section 10"]').click();
  await page.locator('summary[aria-label="Show Rival duels"]').click();
  await expect(page.getByTestId("duel-trophy-count")).toContainText(
    "1 insight",
  );
});

test("uses an owned preset in prep and returns from Build Lab after a loss", async ({
  page,
}) => {
  await seed(page);
  const state = createEstablishedScenarioState(25208);
  await page.addInitScript(
    ({ key, preset }) => localStorage.setItem(key, JSON.stringify([preset])),
    {
      key: PRESET_KEY,
      preset: {
        id: "slow-duel-preset",
        name: "Slow duel test",
        slots: state.slots,
        hardwareId: state.hardwareId,
        workloadId: state.workloadId,
        branchEnabled: state.branchEnabled,
        computeAllocation: 25,
        memoryReserve: state.memoryReserve,
        activeExpansionId: state.activeExpansionId,
        modelTierId: state.career.activeModelTierId,
        quantization: state.career.quantization,
        careerSpecialization: state.career.specialization,
      },
    },
  );
  await openDuels(page);
  const panel = page.getByTestId("rival-duels-panel");
  await panel.getByTestId("duel-build-select").selectOption("slow-duel-preset");
  await expect(panel.getByTestId("duel-build-select")).toHaveValue(
    "slow-duel-preset",
  );
  await panel.getByTestId("duel-start").click();
  await page.waitForTimeout(7400);
  await expect(panel.getByTestId("duel-result")).toHaveClass(/lost/, {
    timeout: 3000,
  });
  await panel.getByTestId("duel-open-build-lab").click();
  await expect(page.getByTestId("duel-build-lab-return")).toBeVisible();
  await page.getByTestId("return-to-duels").click();
  await expect(page.getByTestId("rival-duels-panel")).toBeVisible();
  await expect(page.getByTestId("duel-result")).toContainText("Rival takes");
});

test("malformed duel memory recovers without hiding Career", async ({
  page,
}) => {
  await seed(page);
  await page.addInitScript(
    ({ key }) => localStorage.setItem(key, "{malformed"),
    { key: DUEL_KEY },
  );
  await openDuels(page);
  await expect(page.getByTestId("rival-duels-panel")).toContainText(
    "Oren duel",
  );
  await expect(page.getByTestId("duel-trophy-count")).toContainText(
    "0 insight",
  );
});

test("resumes an active duel after reload while the browser is offline", async ({
  page,
  context,
}) => {
  await seed(page);
  await openDuels(page);
  const panel = page.getByTestId("rival-duels-panel");
  await panel.getByTestId("duel-start").click();
  await expect(panel.getByTestId("duel-race")).toBeVisible();
  await page.waitForTimeout(350);

  await page.reload();
  await page.getByRole("button", { name: "Career", exact: true }).click();
  await page.locator('button[aria-label="Career section 10"]').click();
  await page.locator('summary[aria-label="Show Rival duels"]').click();
  const resumed = page.getByTestId("rival-duels-panel");
  await expect(resumed.getByTestId("duel-race")).toBeVisible();
  await context.setOffline(true);
  try {
    await page.waitForTimeout(7400);
    await expect(resumed.getByTestId("duel-result")).toBeVisible({
      timeout: 3000,
    });
  } finally {
    await context.setOffline(false);
  }
});

test("keeps entry and result controls within the portrait deck at 320px", async ({
  page,
}) => {
  await seed(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openDuels(page, 320);
  const panel = page.getByTestId("rival-duels-panel");
  await expect(panel.getByTestId("duel-start")).toBeVisible();

  const entryGeometry = await page.evaluate(() => {
    const root = document.documentElement;
    const panel = document.querySelector<HTMLElement>(
      '[data-testid="rival-duels-panel"]',
    );
    if (!panel) return null;
    const rect = panel.getBoundingClientRect();
    return {
      viewportWidth: root.clientWidth,
      bodyWidth: document.body.scrollWidth,
      left: rect.left,
      right: rect.right,
      bottom: rect.bottom,
    };
  });
  expect(entryGeometry).not.toBeNull();
  expect(entryGeometry!.bodyWidth).toBeLessThanOrEqual(
    entryGeometry!.viewportWidth,
  );
  expect(entryGeometry!.left).toBeGreaterThanOrEqual(0);
  expect(entryGeometry!.right).toBeLessThanOrEqual(
    entryGeometry!.viewportWidth,
  );

  await panel.getByTestId("duel-rival-sana").focus();
  await page.keyboard.press("Enter");
  await expect(panel.getByTestId("duel-start")).toContainText("Sana");
  await panel.getByTestId("duel-start").click();
  await expect(panel.getByTestId("duel-race")).toBeVisible();
  await expect(panel.locator(".rival-duel-meter i").first()).toHaveCSS(
    "transition-property",
    "none",
  );
  await page.waitForTimeout(7400);
  await expect(panel.getByTestId("duel-result")).toBeVisible({ timeout: 3000 });
  const resultGeometry = await page.evaluate(() => {
    const result = document.querySelector<HTMLElement>(
      '[data-testid="duel-result"]',
    );
    const action = document.querySelector<HTMLElement>(
      '[data-testid="duel-rematch"]',
    );
    if (!result || !action) return null;
    const resultRect = result.getBoundingClientRect();
    const actionRect = action.getBoundingClientRect();
    let clippingAncestor: HTMLElement | null = null;
    let ancestor = result.parentElement;
    while (ancestor) {
      const style = getComputedStyle(ancestor);
      if (
        ancestor.contains(action) &&
        (style.overflowY === "hidden" || style.overflowY === "clip")
      ) {
        clippingAncestor = ancestor;
        break;
      }
      ancestor = ancestor.parentElement;
    }
    return {
      resultBottom: resultRect.bottom,
      actionBottom: actionRect.bottom,
      viewportBottom: document.documentElement.clientHeight,
      clipped: Boolean(
        clippingAncestor &&
          actionRect.bottom >
            clippingAncestor.getBoundingClientRect().bottom + 1,
      ),
    };
  });
  expect(resultGeometry).not.toBeNull();
  expect(resultGeometry!.actionBottom).toBeLessThanOrEqual(
    resultGeometry!.viewportBottom,
  );
  expect(resultGeometry!.clipped).toBe(false);
  await test.info().attach("rival-duel-result-320-reduced-motion", {
    body: await page.screenshot(),
    contentType: "image/png",
  });
});

test("keeps the duel action reachable at 200% root text size", async ({
  page,
}) => {
  await seed(page);
  await openDuels(page, 393);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });
  const start = page.getByTestId("duel-start");
  await start.scrollIntoViewIfNeeded();
  await expect(start).toBeVisible();
  const geometry = await start.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return {
      top: rect.top,
      bottom: rect.bottom,
      viewportHeight: document.documentElement.clientHeight,
    };
  });
  expect(geometry.top).toBeGreaterThanOrEqual(0);
  expect(geometry.bottom).toBeLessThanOrEqual(geometry.viewportHeight);
  await page.screenshot({
    path: "output/playwright/round-252-duels/large-393.png",
  });
});
