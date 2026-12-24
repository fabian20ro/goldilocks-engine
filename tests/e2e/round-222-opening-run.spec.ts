import { expect, test, type Browser } from "@playwright/test";
import {
  applyCommand,
  createInitialState,
  sealSaveRecord,
  tick,
} from "../../src/simulation/engine";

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
      await expect(page.getByTestId("opening-run-cue")).toContainText(
        "Run 2 more deliveries",
      );
      await expect(page.getByTestId("opening-run-cue")).toContainText(
        "Auto Jobs",
      );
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
    ({ key, serialized }) => localStorage.setItem(key, serialized),
    { key: SAVE_KEY, serialized: JSON.stringify(sealSaveRecord({ ...state })) },
  );
  const page = await context.newPage();
  await page.goto("/");
  try {
    await expect(page.getByTestId("opening-run-cue")).toHaveAttribute(
      "data-opening-phase",
      "enable-automation",
    );
    await expect(page.getByTestId("opening-run-cue")).toContainText(
      "Turn on Auto Jobs",
    );
    await expect(page.getByTestId("opening-run-cue")).toHaveAttribute(
      "data-opening-tab",
      "jobs",
    );
    await page.getByRole("button", { name: "Jobs", exact: true }).click();
    await page.getByTestId("surface-pager").getByRole("tab").nth(5).click();
    await expect(page.getByTestId("auto-jobs-enable")).toHaveText("Turn on");
    await page.screenshot({
      path: "output/playwright/round-222/automation-next-action-393.png",
    });
  } finally {
    await context.close();
  }
});
