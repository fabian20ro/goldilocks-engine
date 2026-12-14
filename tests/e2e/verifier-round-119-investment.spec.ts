import { expect, test, type Browser } from "@playwright/test";
import {
  applyCommand,
  createInitialState,
  sealSaveRecord,
  tick,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const FOCUS_KEY = "goldilocks-investment-focus-v1";

function establishedSave() {
  let state = createInitialState(11_905);
  state = applyCommand(state, { type: "QUEUE_JOBS", count: 1 });
  state = tick(state, 60);
  state = {
    ...state,
    resources: { ...state.resources, money: 10 },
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
  return JSON.stringify(
    sealSaveRecord({
      ...state,
      resources: { ...state.resources, money: 10 },
    }),
  );
}

async function openEstablishedPage(
  browser: Browser,
  options: {
    width: number;
    height: number;
    focus?: string;
    storageThrows?: boolean;
  },
) {
  const context = await browser.newContext({
    viewport: { width: options.width, height: options.height },
  });
  await context.addInitScript(
    ({ saveKey, save, focusKey, focus, storageThrows }) => {
      localStorage.setItem(saveKey, save);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      if (focus !== undefined) localStorage.setItem(focusKey, focus);
      if (storageThrows) {
        const originalSetItem = Storage.prototype.setItem;
        Storage.prototype.setItem = function setItem(key, value) {
          if (key === focusKey) throw new Error("storage unavailable");
          return originalSetItem.call(this, key, value);
        };
      }
    },
    {
      saveKey: SAVE_KEY,
      save: establishedSave(),
      focusKey: FOCUS_KEY,
      focus: options.focus,
      storageThrows: options.storageThrows ?? false,
    },
  );
  const page = await context.newPage();
  await page.goto("/");
  return { context, page };
}

test("invalid focus is ignored and does not replace the default objective", async ({
  browser,
}) => {
  const { context, page } = await openEstablishedPage(browser, {
    width: 393,
    height: 742,
    focus: "buy-everything",
  });
  try {
    await expect(
      page.getByLabel("Current objective and bottleneck"),
    ).toContainText("Fund Workstation Expansion I");
    await page.getByRole("button", { name: "Upgrades", exact: true }).click();
    await expect(page.getByTestId("investment-focus")).toBeVisible();
    await expect(
      page.getByTestId("investment-focus-expand-pipeline").getByRole("button"),
    ).toHaveText("Focus this goal");
  } finally {
    await context.close();
  }
});

test("focus remains UI-only through reduced motion, scaled text, and storage failure", async ({
  browser,
}) => {
  const { context, page } = await openEstablishedPage(browser, {
    width: 320,
    height: 693,
    storageThrows: true,
  });
  try {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.getByRole("button", { name: "Upgrades", exact: true }).click();
    const panel = page.getByTestId("investment-focus");
    await expect(panel).toBeVisible();
    await page.getByText("Focus this goal", { exact: true }).last().click();
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
    });
    const geometry = await page.evaluate(() => ({
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      smallButtons: [...document.querySelectorAll("button")].filter(
        (button) => {
          const box = button.getBoundingClientRect();
          const style = getComputedStyle(button);
          return (
            style.visibility !== "hidden" &&
            style.display !== "none" &&
            box.width > 0 &&
            box.height > 0 &&
            (box.width < 44 || box.height < 44)
          );
        },
      ).length,
    }));
    expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.clientWidth);
    expect(geometry.smallButtons).toBe(0);
    await page.getByRole("button", { name: "Build", exact: true }).click();
    await expect(
      page.getByLabel("Current objective and bottleneck"),
    ).toContainText("Raise the compute ceiling");
  } finally {
    await context.close();
  }
});

test("focused goal survives an offline reload without changing simulation state", async ({
  browser,
}) => {
  const { context, page } = await openEstablishedPage(browser, {
    width: 320,
    height: 693,
  });
  try {
    await page.getByRole("button", { name: "Upgrades", exact: true }).click();
    await page.getByText("Focus this goal", { exact: true }).last().click();
    await page.getByRole("button", { name: "Build", exact: true }).click();
    await expect(
      page.getByLabel("Current objective and bottleneck"),
    ).toContainText("Raise the compute ceiling");
    await context.setOffline(true);
    await page.reload();
    await expect(
      page.getByLabel("Current objective and bottleneck"),
    ).toContainText("Raise the compute ceiling");
    await page.getByRole("button", { name: "Upgrades", exact: true }).click();
    await expect(page.getByTestId("investment-focus")).toBeVisible();
  } finally {
    await context.setOffline(false);
    await context.close();
  }
});
