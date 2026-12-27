import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";
import { currentBuildSnapshot } from "../../src/simulation/buildComparison";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const DUEL_KEY = "goldilocks-rival-duels-v1";
const PRESET_KEY = "goldilocks-pipeline-presets-v2";

async function seed(page: Page, marker: string): Promise<void> {
  const state = createEstablishedScenarioState(25252);
  await page.addInitScript(
    ({ saveKey, value, marker: sessionMarker }) => {
      localStorage.setItem(saveKey, value);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      if (!sessionStorage.getItem(sessionMarker)) {
        localStorage.removeItem("goldilocks-rival-duels-v1");
        sessionStorage.setItem(sessionMarker, "true");
      }
    },
    {
      saveKey: SAVE_KEY,
      value: JSON.stringify(
        sealSaveRecord(state as unknown as Record<string, unknown>),
      ),
      marker,
    },
  );
}

async function openDuels(page: Page, width = 393): Promise<void> {
  await page.setViewportSize({ width, height: 742 });
  await page.goto("/");
  await page.getByRole("button", { name: "Career", exact: true }).click();
  await page.locator('button[aria-label="Career section 10"]').click();
  await page.locator('summary[aria-label="Show Rival duels"]').click();
}

test("rejects a shape-valid active race whose success flags disagree with totals", async ({
  page,
}) => {
  await seed(page, "round-252-verifier-semantic-active");
  await openDuels(page);
  const panel = page.getByTestId("rival-duels-panel");
  await panel.getByTestId("duel-start").click();
  await expect(panel.getByTestId("duel-race")).toBeVisible();

  const mutated = await page.evaluate((key) => {
    const memory = JSON.parse(localStorage.getItem(key) ?? "null");
    const active = memory?.active;
    if (!active) return false;
    const timeline = active.playerTimeline as Array<{
      success: boolean;
      successes: number;
    }>;
    const index = timeline.findIndex(
      (point, current) =>
        point.successes >
        (current === 0 ? 0 : timeline[current - 1]!.successes),
    );
    if (index < 0) return false;
    timeline[index] = { ...timeline[index]!, success: false };
    localStorage.setItem(key, JSON.stringify(memory));
    return true;
  }, DUEL_KEY);
  expect(mutated).toBe(true);

  await page.reload();
  await page.getByRole("button", { name: "Career", exact: true }).click();
  await page.locator('button[aria-label="Career section 10"]').click();
  await page.locator('summary[aria-label="Show Rival duels"]').click();
  const reloaded = page.getByTestId("rival-duels-panel");
  await expect(reloaded.getByTestId("duel-race")).toHaveCount(0);
  await expect(reloaded.getByTestId("duel-start")).toBeVisible();
  const persistedActive = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key) ?? "null").active,
    DUEL_KEY,
  );
  expect(persistedActive).toBeNull();
});

test("normalizes forged counters and keeps unowned preset builds unavailable", async ({
  page,
}) => {
  await seed(page, "round-252-verifier-ownership");
  const state = createEstablishedScenarioState(25253);
  const unownedPreset = {
    id: "round-252-unowned-preset",
    name: "Unowned rig",
    ...currentBuildSnapshot(state),
    hardwareId: "used-gpu",
  };
  await page.addInitScript(
    ({ duelKey, presetKey, preset }) => {
      localStorage.setItem(
        duelKey,
        JSON.stringify({
          version: 1,
          wins: { oren: 5, sana: 0 },
          clearedLevels: { oren: [1], sana: [] },
          trophies: { oren: 5, sana: 0 },
          rivalryPoints: 10,
          results: [],
          active: null,
        }),
      );
      localStorage.setItem(presetKey, JSON.stringify([preset]));
    },
    { duelKey: DUEL_KEY, presetKey: PRESET_KEY, preset: unownedPreset },
  );
  await openDuels(page);
  const panel = page.getByTestId("rival-duels-panel");
  await expect(page.getByTestId("duel-trophy-count")).toContainText(
    "1 insight",
  );
  await expect(panel.getByTestId("duel-level-oren-3")).toBeDisabled();
  const options = panel.getByTestId("duel-build-select").locator("option");
  await expect(options.filter({ hasText: "unavailable" })).toHaveCount(1);
  await expect(panel.getByTestId("duel-start")).toBeEnabled();
});

test("has no page errors or document overflow through race and result at 320px", async ({
  page,
}) => {
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  await seed(page, "round-252-verifier-ui-lifecycle");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openDuels(page, 320);
  const panel = page.getByTestId("rival-duels-panel");
  await expect(panel.getByTestId("duel-start")).toBeEnabled();
  await expect
    .poll(() =>
      page.evaluate(() => ({
        width: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
      })),
    )
    .toMatchObject({ width: 320, scrollWidth: 320 });
  await panel.getByTestId("duel-start").click();
  await expect(panel.getByTestId("duel-race")).toBeVisible();
  await page.waitForTimeout(7400);
  await expect(panel.getByTestId("duel-result")).toBeVisible({ timeout: 3000 });
  const resultGeometry = await page.evaluate(() => {
    const action = document.querySelector<HTMLElement>(
      '[data-testid="duel-rematch"]',
    );
    if (!action) return null;
    const rect = action.getBoundingClientRect();
    return {
      width: document.documentElement.clientWidth,
      height: document.documentElement.clientHeight,
      right: rect.right,
      bottom: rect.bottom,
      scrollWidth: document.documentElement.scrollWidth,
    };
  });
  expect(resultGeometry).not.toBeNull();
  expect(resultGeometry!.right).toBeLessThanOrEqual(resultGeometry!.width);
  expect(resultGeometry!.bottom).toBeLessThanOrEqual(resultGeometry!.height);
  expect(resultGeometry!.scrollWidth).toBeLessThanOrEqual(
    resultGeometry!.width,
  );
  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});
