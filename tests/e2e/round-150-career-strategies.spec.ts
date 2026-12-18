import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSimulationState,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const PERSONAL_GOAL_KEY = "goldilocks-personal-goal-v1";
const STRATEGY_KEY = "goldilocks-career-strategy-v1";
const TUTORIAL_KEY = "goldilocks-quick-start-dismissed-v1";
const CAPTURE_DIR = "output/playwright/round-150";
const FALLBACK_METRIC_FONT_CSS = `
  html[data-text-scale="large"] .career-strategy-choice small,
  html[data-text-scale="large"] .career-strategy-outcome strong,
  html[data-text-scale="large"] .career-strategy-night strong,
  html[data-text-scale="large"] .career-strategy-night small,
  html[data-text-scale="large"] .career-strategy-goal,
  html[data-text-scale="large"] .career-strategy-info p {
    font-family: "Courier New", monospace !important;
  }
`;

function establishedSave(): string {
  const state = createEstablishedScenarioState(150_101);
  return JSON.stringify(
    sealSimulationState({
      ...state,
      resources: { ...state.resources, money: 12 },
    }),
  );
}

async function seedCareer(page: Page, marker: string): Promise<void> {
  await page.addInitScript(
    ({
      goalKey,
      goal,
      marker: initMarker,
      save,
      saveKey,
      strategyKey,
      tutorialKey,
    }) => {
      if (sessionStorage.getItem(initMarker) === "1") return;
      localStorage.setItem(saveKey, save);
      localStorage.setItem(goalKey, goal);
      localStorage.setItem(tutorialKey, "true");
      localStorage.removeItem(strategyKey);
      sessionStorage.setItem(initMarker, "1");
    },
    {
      goalKey: PERSONAL_GOAL_KEY,
      goal: "hardware:used-gpu",
      marker,
      save: establishedSave(),
      saveKey: SAVE_KEY,
      strategyKey: STRATEGY_KEY,
      tutorialKey: TUTORIAL_KEY,
    },
  );
}

async function openStrategy(
  page: Page,
  width: number,
  textScale = false,
): Promise<void> {
  await page.setViewportSize({ width, height: 742 });
  await seedCareer(
    page,
    `round-150-${width}-${textScale ? "large" : "normal"}`,
  );
  await page.goto("/");
  if (textScale) {
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "32px";
    });
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.dataset.textScale),
      )
      .toBe("large");
  }
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Career", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Career loop", exact: true }),
  ).toBeVisible();
  await page.getByRole("tab", { name: "Career section 3" }).click();
  const summary = page.locator(
    'summary[aria-label="Show Career progress and route actions"]',
  );
  const disclosure = summary.locator("xpath=..");
  if (!(await disclosure.evaluate((element) => element.hasAttribute("open"))))
    await summary.click();
  await page.getByRole("button", { name: "Plan 3 nights" }).click();
  await expect(page.getByTestId("career-strategy-panel")).toBeVisible();
}

async function strategyGeometry(page: Page) {
  return page.getByTestId("career-strategy-panel").evaluate((element) => {
    const panel = element.getBoundingClientRect();
    const body = element.closest(".details-body")?.getBoundingClientRect();
    const controls = [...element.querySelectorAll("button, summary")].map(
      (node) => {
        const box = node.getBoundingClientRect();
        return { height: box.height, width: box.width, right: box.right };
      },
    );
    const essential = [
      ...element.querySelectorAll(
        ".career-strategy-choice strong, .career-strategy-choice small, .career-strategy-choice-outcome, .career-strategy-night strong, .career-strategy-night small, .career-strategy-goal",
      ),
    ].map((node) => {
      const box = node.getBoundingClientRect();
      return {
        bottom: box.bottom,
        right: box.right,
        scrollWidth: node.scrollWidth,
        clientWidth: node.clientWidth,
      };
    });
    return {
      panel: {
        bottom: panel.bottom,
        clientHeight: element.clientHeight,
        clientWidth: element.clientWidth,
        right: panel.right,
        scrollHeight: element.scrollHeight,
        scrollWidth: element.scrollWidth,
      },
      body: body ? { bottom: body.bottom, right: body.right } : null,
      controls,
      essential,
    };
  });
}

async function savedCareer(page: Page): Promise<{
  career?: {
    schedule?: { completedEvenings?: number };
    competition?: { progress?: number };
  };
}> {
  return page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key) ?? "null"),
    SAVE_KEY,
  );
}

test.describe("Round 150 Career strategy outcome board", () => {
  test("keeps names, outcomes, goal, and Info reachable at 320px and 393px large text", async ({
    page,
  }) => {
    for (const width of [320, 393]) {
      await openStrategy(page, width, true);
      const panel = page.getByTestId("career-strategy-panel");
      await expect(panel).toContainText("Used 12 GB GPU");
      await expect(panel).toContainText("Deskflow");
      await expect(panel).toContainText("Night 3");
      await expect(panel).toContainText("Cup progress");
      await expect(
        panel.getByText("Info · rules, tradeoffs, and draft handoff"),
      ).toBeVisible();

      const geometry = await strategyGeometry(page);
      expect(geometry.panel.scrollWidth).toBeLessThanOrEqual(
        geometry.panel.clientWidth + 1,
      );
      expect(geometry.panel.scrollHeight).toBeLessThanOrEqual(
        geometry.panel.clientHeight + 1,
      );
      expect(
        geometry.controls.every(
          (control) => control.width >= 44 && control.height >= 44,
        ),
      ).toBe(true);
      expect(
        geometry.essential.every(
          (item) =>
            item.scrollWidth <= item.clientWidth + 1 &&
            item.right <= (geometry.body?.right ?? width) + 1 &&
            item.bottom <= (geometry.body?.bottom ?? 742) + 1,
        ),
      ).toBe(true);
      await page.screenshot({
        path: `${CAPTURE_DIR}/strategy-${width}-large.png`,
        animations: "disabled",
      });

      await page.getByRole("radio", { name: /^Cup/ }).click();
      await expect(panel).toContainText("Cup push");
      await expect(panel).toContainText("Cup progress");
      await page.screenshot({
        path: `${CAPTURE_DIR}/strategy-${width}-cup-large.png`,
        animations: "disabled",
      });

      const info = panel.locator(".career-strategy-info");
      await info.locator("summary").click();
      await expect(info.locator("p")).toBeVisible();
      const infoBox = await info.locator("summary").boundingBox();
      expect(infoBox?.height).toBeGreaterThanOrEqual(44);
      const openGeometry = await strategyGeometry(page);
      expect(openGeometry.panel.scrollHeight).toBeLessThanOrEqual(
        openGeometry.panel.clientHeight + 1,
      );
      await page.screenshot({
        path: `${CAPTURE_DIR}/strategy-${width}-goal-info.png`,
        animations: "disabled",
      });

      await page.getByRole("radio", { name: /^Cup/ }).click();
      await page.getByTestId("career-strategy-load").click();
      await page
        .getByRole("button", {
          name: "Close Three-night Career strategy details",
        })
        .click();
      await page.getByRole("tab", { name: "Career section 2" }).click();
      await expect(
        page.getByLabel("Freelance delivery evening hours"),
      ).toHaveValue("1");
      await expect(
        page.getByLabel("Bedroom Benchmark Cup evening hours"),
      ).toHaveValue("3");
      expect(
        (await savedCareer(page)).career?.schedule?.completedEvenings,
      ).toBe(0);
    }
  });

  test("keeps the large strategy board bounded with fallback metric fonts", async ({
    page,
  }) => {
    for (const width of [320, 393]) {
      await openStrategy(page, width, true);
      await page.addStyleTag({ content: FALLBACK_METRIC_FONT_CSS });
      const panel = page.getByTestId("career-strategy-panel");
      const geometry = await strategyGeometry(page);
      expect(geometry.panel.scrollWidth).toBeLessThanOrEqual(
        geometry.panel.clientWidth + 1,
      );
      expect(geometry.panel.scrollHeight).toBeLessThanOrEqual(
        geometry.panel.clientHeight + 1,
      );
      expect(
        geometry.controls.every(
          (control) => control.width >= 44 && control.height >= 44,
        ),
      ).toBe(true);
      expect(
        geometry.essential.every(
          (item) =>
            item.scrollWidth <= item.clientWidth + 1 &&
            item.right <= (geometry.body?.right ?? width) + 1 &&
            item.bottom <= (geometry.body?.bottom ?? 742) + 1,
        ),
      ).toBe(true);
      const info = panel.locator(".career-strategy-info");
      await info.locator("summary").click();
      await expect(info.locator("p")).toBeVisible();
      const openGeometry = await strategyGeometry(page);
      expect(openGeometry.panel.scrollHeight).toBeLessThanOrEqual(
        openGeometry.panel.clientHeight + 1,
      );
    }
  });

  test("runs loaded evenings manually and recomputes the next arc from live progress", async ({
    page,
  }) => {
    await openStrategy(page, 393);
    await page.getByRole("radio", { name: /^Cup/ }).click();
    await page.getByTestId("career-strategy-load").click();
    await page
      .getByRole("button", {
        name: "Close Three-night Career strategy details",
      })
      .click();
    await page.getByRole("tab", { name: "Career section 2" }).click();
    await expect(
      page.getByRole("button", { name: "Run scheduled evening" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Run scheduled evening" }).click();
    await expect
      .poll(() =>
        savedCareer(page).then(
          (saved) => saved.career?.schedule?.completedEvenings,
        ),
      )
      .toBe(1);
    await expect
      .poll(() =>
        savedCareer(page).then(
          (saved) => saved.career?.competition?.progress ?? 0,
        ),
      )
      .toBeGreaterThan(0);

    await page.getByRole("tab", { name: "Career section 3" }).click();
    const summary = page.locator(
      'summary[aria-label="Show Career progress and route actions"]',
    );
    const disclosure = summary.locator("xpath=..");
    if (!(await disclosure.evaluate((element) => element.hasAttribute("open"))))
      await summary.click();
    await page.getByRole("button", { name: "Plan 3 nights" }).click();
    await expect(page.getByTestId("career-strategy-detail")).toContainText(
      "Cup progress",
    );
    await expect(page.getByTestId("career-strategy-detail")).toContainText(
      "Night 3",
    );
    expect(await page.getByTestId("career-strategy-load").isVisible()).toBe(
      true,
    );
    expect((await savedCareer(page)).career?.schedule?.completedEvenings).toBe(
      1,
    );
  });
});
