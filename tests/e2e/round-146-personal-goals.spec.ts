import { mkdir } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  createInitialState,
  sealSimulationState,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const PERSONAL_GOAL_KEY = "goldilocks-personal-goal-v1";
const TUTORIAL_KEY = "goldilocks-quick-start-dismissed-v1";
const OFFLINE_SAVED_AT_KEY = "goldilocks-simulation-offline-saved-at-v1";
const CAPTURE_DIR = "output/playwright/round-146";
const ROUND_147_CAPTURE_DIR = "output/playwright/round-147";

function establishedState(): string {
  const state = createEstablishedScenarioState(146_101);
  return JSON.stringify(
    sealSimulationState({
      ...state,
      resources: { ...state.resources, money: 10 },
    }),
  );
}

async function seedEstablished(
  page: Page,
  goal: string | null = null,
  marker = "round-146-goal-flow",
) {
  await page.addInitScript(
    ({ goal, goalKey, marker, save, saveKey, tutorialKey }) => {
      if (sessionStorage.getItem(marker) === "1") return;
      localStorage.setItem(saveKey, save);
      localStorage.setItem(tutorialKey, "true");
      if (goal === null) localStorage.removeItem(goalKey);
      else localStorage.setItem(goalKey, goal);
      sessionStorage.setItem(marker, "1");
    },
    {
      save: establishedState(),
      goal,
      goalKey: PERSONAL_GOAL_KEY,
      marker,
      saveKey: SAVE_KEY,
      tutorialKey: TUTORIAL_KEY,
    },
  );
}

async function seedReturn(page: Page) {
  const state = createInitialState(146_102);
  const saved = sealSimulationState({
    ...state,
    career: {
      ...state.career,
      offlinePolicy: {
        ...state.career.offlinePolicy,
        enabled: true,
        maxHours: 4,
        maxElectricityCost: 5,
        maxOperatingCost: 5,
        minReliability: 0.7,
      },
    },
  });
  await page.addInitScript(
    ({ goalKey, offlineKey, save, saveKey, tutorialKey }) => {
      localStorage.setItem(saveKey, save);
      localStorage.setItem(goalKey, "hardware:used-gpu");
      localStorage.setItem(tutorialKey, "true");
      localStorage.setItem(offlineKey, String(Date.now() - 4 * 3_600_000));
    },
    {
      goalKey: PERSONAL_GOAL_KEY,
      offlineKey: OFFLINE_SAVED_AT_KEY,
      save: JSON.stringify(saved),
      saveKey: SAVE_KEY,
      tutorialKey: TUTORIAL_KEY,
    },
  );
}

test.describe("round 146 personal savings goals", () => {
  test.beforeAll(async () => {
    await mkdir(CAPTURE_DIR, { recursive: true });
    await mkdir(ROUND_147_CAPTURE_DIR, { recursive: true });
  });

  test("keeps the goal selector on the early recommendation page", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    const initial = createInitialState(146_147);
    await page.addInitScript(
      ({ save, saveKey, tutorialKey, goalKey }) => {
        localStorage.setItem(saveKey, save);
        localStorage.setItem(tutorialKey, "true");
        localStorage.removeItem(goalKey);
      },
      {
        save: JSON.stringify(sealSimulationState(initial)),
        saveKey: SAVE_KEY,
        tutorialKey: TUTORIAL_KEY,
        goalKey: PERSONAL_GOAL_KEY,
      },
    );
    await page.goto("/");
    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("button", { name: "Upgrades", exact: true })
      .click();

    const pager = page.getByTestId("surface-pager");
    await expect(pager.getByRole("tab")).toHaveCount(5);
    await expect(page.getByTestId("personal-goal-panel")).toBeVisible();
    await page
      .getByTestId("personal-goal-panel")
      .getByLabel("Personal savings goal")
      .selectOption("hardware:used-gpu");
    await expect(page.getByTestId("personal-goal-card")).toContainText(
      "Used 12 GB GPU",
    );
  });

  test("selects, previews, follows, clears, and reloads a goal without spending", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    await seedEstablished(page);
    await page.goto("/");

    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("button", { name: "Upgrades", exact: true })
      .click();
    const panel = page.getByTestId("personal-goal-panel");
    await expect(panel).toBeVisible();
    const moneyBefore = await page.evaluate((key) => {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw).resources.money : null;
    }, SAVE_KEY);
    await panel
      .getByLabel("Personal savings goal")
      .selectOption("hardware:used-gpu");
    await expect(panel).toContainText("Used 12 GB GPU");
    await expect(panel).toContainText("BENEFIT");
    await expect(panel).toContainText("TRADEOFF");
    expect(
      await page.evaluate(
        (key) => localStorage.getItem(key),
        PERSONAL_GOAL_KEY,
      ),
    ).toBe("hardware:used-gpu");
    expect(
      await page.evaluate((key) => {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw).resources.money : null;
      }, SAVE_KEY),
    ).toBe(moneyBefore);

    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("button", { name: "Jobs", exact: true })
      .click();
    await page
      .getByTestId("surface-pager")
      .getByRole("tab", { name: "Jobs section 2", exact: true })
      .click();
    const inline = page.getByTestId("personal-goal-inline");
    await expect(inline).toContainText("Used 12 GB GPU");
    await page.screenshot({
      path: `${CAPTURE_DIR}/goal-jobs-active-393.png`,
      animations: "disabled",
    });
    await inline
      .getByLabel("Change personal goal")
      .selectOption("expansion:workstation-expansion-i");
    await expect(inline).toContainText("Workstation Expansion I");

    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("button", { name: "Build", exact: true })
      .click();
    await expect(page.locator(".mission-card")).toContainText(
      "Workstation Expansion I",
    );
    await page.screenshot({
      path: `${CAPTURE_DIR}/goal-build-active-393.png`,
      animations: "disabled",
    });
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.locator(".mission-card")).toContainText(
      "Workstation Expansion I",
    );

    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("button", { name: "Upgrades", exact: true })
      .click();
    const reloadedPanel = page.getByTestId("personal-goal-panel");
    await expect(reloadedPanel.getByLabel("Personal savings goal")).toHaveValue(
      "expansion:workstation-expansion-i",
    );
    await reloadedPanel.getByRole("button", { name: "Clear" }).click();
    await expect(reloadedPanel.getByLabel("Personal savings goal")).toHaveValue(
      "",
    );

    await page.screenshot({
      path: `${CAPTURE_DIR}/goal-cleared-393.png`,
      animations: "disabled",
    });
  });

  test("keeps compact goal surfaces inside 320/393 and enlarged text bounds", async ({
    page,
  }) => {
    for (const viewport of [
      { width: 320, height: 693, suffix: "320" },
      { width: 393, height: 742, suffix: "393" },
      { width: 1280, height: 720, suffix: "desktop" },
    ]) {
      await page.setViewportSize(viewport);
      await seedEstablished(
        page,
        "module:adaptive-context",
        `round-146-layout-${viewport.suffix}`,
      );
      await page.goto("/");
      await page
        .getByRole("navigation", { name: "Primary" })
        .getByRole("button", { name: "Upgrades", exact: true })
        .click();
      const panel = page.getByTestId("personal-goal-panel");
      await expect(panel).toContainText("Adaptive Context");
      if (viewport.width === 320) {
        await page.evaluate(() => {
          document.documentElement.style.fontSize = "32px";
        });
        await expect
          .poll(() =>
            page.evaluate(() => document.documentElement.dataset.textScale),
          )
          .toBe("large");
      }
      const geometry = await panel.evaluate((element) => {
        const buttons = [...element.querySelectorAll("button, select")].map(
          (node) => {
            const box = node.getBoundingClientRect();
            return { width: box.width, height: box.height, right: box.right };
          },
        );
        return {
          clientWidth: element.clientWidth,
          scrollWidth: element.scrollWidth,
          buttons,
        };
      });
      expect(geometry.scrollWidth).toBeLessThanOrEqual(
        geometry.clientWidth + 1,
      );
      expect(
        geometry.buttons.every(
          (control) => control.width >= 44 && control.height >= 44,
        ),
      ).toBe(true);
      expect(
        geometry.buttons.every(
          (control) => control.right <= viewport.width + 1,
        ),
      ).toBe(true);
      await page.screenshot({
        path: `${CAPTURE_DIR}/goal-upgrades-${viewport.suffix}${viewport.width === 320 ? "-large" : ""}.png`,
        animations: "disabled",
      });
    }
  });

  test("shows the same goal in the offline return report with the actual window", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    await seedReturn(page);
    await page.goto("/");
    const briefing = page.getByTestId("return-briefing");
    await expect(briefing).toBeVisible({ timeout: 15_000 });
    await expect(briefing.getByTestId("return-personal-goal")).toContainText(
      "Used 12 GB GPU",
    );
    await expect(briefing.getByTestId("return-personal-goal")).toContainText(
      /OFFLINE/,
    );
    await page.screenshot({
      path: `${CAPTURE_DIR}/goal-return-393.png`,
      animations: "disabled",
    });
  });

  test("shows wall ETA at the selected simulation speed", async ({ page }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    await seedEstablished(page, "hardware:used-gpu", "round-146-speed-eta");
    await page.goto("/");
    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("button", { name: "Jobs", exact: true })
      .click();
    await page.getByRole("button", { name: "Queue 1", exact: true }).click();
    const simulation = page.getByTestId("simulation-context");
    await simulation.locator(":scope > summary").click();
    await simulation.getByRole("button", { name: "4×", exact: true }).click();
    await page
      .getByTestId("surface-pager")
      .getByRole("tab", { name: "Jobs section 2", exact: true })
      .click();
    await expect(page.getByTestId("personal-goal-inline")).toContainText("@4×");
    await expect(page.getByTestId("personal-goal-inline")).toContainText(
      "sim expected",
    );
    await page.screenshot({
      path: `${ROUND_147_CAPTURE_DIR}/goal-cross-page-eta-393.png`,
      animations: "disabled",
    });
  });
});
