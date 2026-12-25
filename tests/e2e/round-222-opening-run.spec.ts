import { expect, test, type Browser } from "@playwright/test";
import {
  applyCommand,
  createInitialState,
  sealSaveRecord,
  tick,
} from "../../src/simulation/engine";
import { chooseSimulationSpeed, dismissQuickStart } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";

async function openEstablishedPage(
  browser: Browser,
  viewport: { width: number; height: number },
) {
  let state = createInitialState(22_203);
  state = applyCommand(state, { type: "QUEUE_JOBS", count: 1 });
  state = tick(state, 60);
  state = {
    ...state,
    resources: { ...state.resources, money: 4.5 },
  };
  state = applyCommand(state, {
    type: "BUY_MODULE",
    moduleId: "precision-cleaner",
  });
  state = applyCommand(state, {
    type: "PLACE_MODULE",
    moduleId: "precision-cleaner",
    slotId: "prepare",
  });
  const context = await browser.newContext({ viewport });
  await context.addInitScript(
    ({ key, serialized }) => {
      localStorage.setItem(key, serialized);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    { key: SAVE_KEY, serialized: JSON.stringify(sealSaveRecord({ ...state })) },
  );
  const page = await context.newPage();
  await page.goto("/");
  return { context, page, state };
}

for (const viewport of [
  { width: 393, height: 742 },
  { width: 320, height: 693 },
]) {
  test(`opening run gives one next action at ${viewport.width}px`, async ({
    browser,
  }) => {
    const { context, page } = await openEstablishedPage(browser, viewport);
    try {
      await expect(page.getByTestId("opening-run-cue")).toHaveAttribute(
        "data-opening-phase",
        "repeat-deliveries",
      );
      await expect(page.getByTestId("opening-run-cue").locator("b")).toHaveText(
        "2 deliveries → Auto Jobs",
      );
      await expect(
        page.getByTestId("opening-run-cue").locator("em"),
      ).toHaveText("Jobs next");
      await expect(page.getByTestId("opening-run-cue")).toHaveAttribute(
        "data-opening-tab",
        "jobs",
      );

      if (viewport.width === 320) {
        await page.evaluate(() => {
          document.documentElement.style.fontSize = "200%";
        });
        await expect(page.getByTestId("opening-run-cue")).toBeVisible();
      }
      const geometry = await page.evaluate(() => ({
        width: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
        navTop: document
          .querySelector("nav[aria-label='Primary']")
          ?.getBoundingClientRect().top,
        cueBottom: document
          .querySelector("[data-testid='opening-run-cue']")
          ?.getBoundingClientRect().bottom,
        cueTop: document
          .querySelector("[data-testid='opening-run-cue']")
          ?.getBoundingClientRect().top,
      }));
      expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.width);
      expect(geometry.cueBottom).toBeLessThanOrEqual(geometry.navTop ?? 0);
      await page.screenshot({
        path: `output/playwright/round-222/opening-${viewport.width}.png`,
      });
      await page.getByRole("button", { name: "Jobs", exact: true }).click();
      await page.getByTestId("surface-pager").getByRole("tab").nth(0).click();
      await expect(
        page.getByRole("button", { name: "Queue next opening delivery" }),
      ).toBeVisible();
    } finally {
      await context.close();
    }
  });
}

test("opening run advances to explicit investment choice without auto-enabling", async ({
  browser,
}) => {
  let state = createInitialState(22_204);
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
  for (let index = 0; index < 2; index += 1) {
    state = applyCommand(state, { type: "QUEUE_JOBS", count: 1 });
    state = tick(state, 60);
  }
  const context = await browser.newContext({
    viewport: { width: 393, height: 742 },
  });
  await context.addInitScript(
    ({ key, serialized }) => {
      localStorage.setItem(key, serialized);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    { key: SAVE_KEY, serialized: JSON.stringify(sealSaveRecord({ ...state })) },
  );
  const page = await context.newPage();
  await page.goto("/");
  try {
    await expect(page.getByTestId("opening-run-cue")).toHaveAttribute(
      "data-opening-phase",
      "choose-investment",
    );
    await expect(page.getByTestId("opening-run-cue").locator("b")).toHaveText(
      "Expand or GPU",
    );
    await expect(page.getByTestId("opening-run-cue").locator("em")).toHaveText(
      "Upgrades next",
    );
    await expect(page.getByTestId("opening-run-cue")).toHaveAttribute(
      "data-opening-tab",
      "upgrades",
    );
    await page.getByRole("button", { name: "Jobs", exact: true }).click();
    await page.getByTestId("surface-pager").getByRole("tab").nth(5).click();
    await expect(page.getByTestId("auto-jobs-enable")).toHaveText("Turn on");
    await page.getByTestId("auto-jobs-enable").click();
    await page.getByRole("button", { name: "Build", exact: true }).click();
    await expect(page.getByTestId("opening-run-cue")).toHaveAttribute(
      "data-opening-phase",
      "choose-investment",
    );
    await page.screenshot({
      path: "output/playwright/round-222/automation-next-action-393.png",
    });
  } finally {
    await context.close();
  }
});

test("fresh player journey reaches the first module through visible actions", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await page.goto("/");
  await dismissQuickStart(page);
  await page.getByRole("button", { name: "Jobs", exact: true }).click();
  await page
    .getByRole("button", { name: "Queue one safe Interactive Chat job" })
    .click();
  await expect(page.getByTestId("first-session-guide")).toHaveAttribute(
    "data-onboarding-action",
    "observe-settlement",
  );
  await chooseSimulationSpeed(page, "64×");
  await expect(page.getByTestId("first-session-guide")).toHaveAttribute(
    "data-onboarding-action",
    "earn-remainder",
    { timeout: 10_000 },
  );

  const money = () =>
    page.evaluate((key) => {
      const serialized = localStorage.getItem(key);
      return serialized
        ? (JSON.parse(serialized) as { resources: { money: number } }).resources
            .money
        : 0;
    }, SAVE_KEY);
  await expect(page.getByTestId("opening-funding-shortcut")).toBeVisible();
  await expect(page.getByTestId("opening-funding-shortcut-note")).toContainText(
    "locks",
  );
  await page.screenshot({
    path: "output/playwright/round-222/fresh-funding-shortcut-393.png",
  });
  await page.getByTestId("opening-funding-shortcut").click();
  await expect.poll(money, { timeout: 10_000 }).toBeGreaterThanOrEqual(4);

  await page.getByRole("button", { name: "Upgrades", exact: true }).click();
  await page
    .getByRole("button", { name: "Buy Precision Cleaner for $4.00" })
    .click();
  await expect(page.getByTestId("first-session-guide")).toHaveAttribute(
    "data-onboarding-action",
    "start-placement",
  );
  await page
    .getByRole("button", { name: "Place Precision Cleaner in Build" })
    .click();
  await page.getByRole("button", { name: "Build", exact: true }).click();
  await page
    .getByTestId("slot-prepare")
    .getByRole("button", { name: "Snap here" })
    .click();
  await expect(page.getByTestId("first-session-guide")).toHaveCount(0);
  await expect(page.getByTestId("opening-run-cue")).toBeVisible();
});
