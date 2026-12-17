import { expect, test, type Page } from "@playwright/test";
import {
  createInitialState,
  sealSimulationState,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const OFFLINE_SAVED_AT_KEY = "goldilocks-simulation-offline-saved-at-v1";

function savedState(enabled: boolean): string {
  const state = createInitialState(145_901);
  return JSON.stringify(
    sealSimulationState({
      ...state,
      career: {
        ...state.career,
        offlinePolicy: {
          ...state.career.offlinePolicy,
          enabled,
          maxHours: 4,
          maxElectricityCost: 5,
          maxOperatingCost: 5,
          minReliability: 0.7,
        },
      },
    }),
  );
}

async function seed(
  page: Page,
  options: {
    enabled: boolean;
    markerValue?: string;
    failSave?: boolean;
    markerName?: string;
  },
) {
  await page.addInitScript(
    ({ key, offlineKey, value, markerValue, failSave, markerName }) => {
      localStorage.setItem(key, value);
      localStorage.setItem(offlineKey, markerValue);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      if (!failSave) return;
      const originalSetItem = Storage.prototype.setItem;
      const appWindow = window as Window & {
        __round145Storage?: { fail: boolean };
      };
      appWindow.__round145Storage = { fail: true };
      Object.defineProperty(Storage.prototype, "setItem", {
        configurable: true,
        value(this: Storage, candidateKey: string, candidateValue: string) {
          if (candidateKey === key && appWindow.__round145Storage?.fail)
            throw new DOMException(
              "storage quota exhausted",
              "QuotaExceededError",
            );
          originalSetItem.call(this, candidateKey, candidateValue);
        },
      });
      sessionStorage.setItem(markerName, "1");
    },
    {
      key: SAVE_KEY,
      offlineKey: OFFLINE_SAVED_AT_KEY,
      value: savedState(options.enabled),
      markerValue: options.markerValue ?? String(Date.now() - 4 * 3_600_000),
      failSave: options.failSave ?? false,
      markerName: options.markerName ?? "round-145-adversarial-seed",
    },
  );
}

test("return briefing is session-local and does not replay after dismissal/reload", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page, { enabled: true });
  await page.goto("/");
  await expect(page.getByTestId("return-briefing")).toBeVisible();
  await page.getByRole("button", { name: "Dismiss return report" }).click();
  await expect(page.getByTestId("return-briefing")).toHaveCount(0);
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("return-briefing")).toHaveCount(0);
});

test("invalid or future return markers do not invent an offline result", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page, {
    enabled: true,
    markerValue: String(Date.now() + 4 * 3_600_000),
    markerName: "round-145-future-marker",
  });
  await page.goto("/");
  await expect(page.getByTestId("return-briefing")).toHaveCount(0);
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("return-briefing")).toHaveCount(0);

  await page.addInitScript(
    ({ key, offlineKey, value }) => {
      localStorage.setItem(key, value);
      localStorage.setItem(offlineKey, "not-a-timestamp");
    },
    {
      key: SAVE_KEY,
      offlineKey: OFFLINE_SAVED_AT_KEY,
      value: savedState(true),
    },
  );
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("return-briefing")).toHaveCount(0);
});

test("failed startup persistence holds the return result until a later durable write", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page, {
    enabled: true,
    failSave: true,
    markerName: "round-145-failed-save",
  });
  await page.goto("/");
  await expect(page.getByTestId("return-briefing")).toHaveCount(0);
  await page.evaluate(() => {
    const appWindow = window as Window & {
      __round145Storage?: { fail: boolean };
    };
    if (!appWindow.__round145Storage)
      throw new Error("storage fixture missing");
    appWindow.__round145Storage.fail = false;
  });
  await expect(page.getByTestId("return-briefing")).toBeVisible({
    timeout: 15_000,
  });
  const geometry = await page
    .getByTestId("return-briefing")
    .evaluate((element) => ({
      clientWidth: element.clientWidth,
      scrollWidth: element.scrollWidth,
      buttons: [...element.querySelectorAll("button")].map((button) => {
        const box = button.getBoundingClientRect();
        return { width: box.width, height: box.height, right: box.right };
      }),
    }));
  expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.clientWidth + 1);
  expect(
    geometry.buttons.every(
      (button) => button.width >= 44 && button.height >= 44,
    ),
  ).toBe(true);
  expect(geometry.buttons.every((button) => button.right <= 320)).toBe(true);
});

test("disabled automation offers settings without changing policy", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page, { enabled: false, markerName: "round-145-disabled" });
  await page.goto("/");
  const cue = page.getByTestId("return-briefing");
  await expect(cue).toContainText("Safe freelance automation is off");
  await cue.getByRole("button", { name: "Set a safe return policy" }).click();
  const summary = page.locator(
    'summary[aria-label="Show Safe freelance-only automation"]',
  );
  await expect(summary.locator("xpath=..")).toHaveAttribute("open", "");
  await expect(
    page.getByLabel("Enable safe offline freelance"),
  ).not.toBeChecked();
  const persisted = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key) ?? "null"),
    SAVE_KEY,
  );
  expect(persisted.career.offlinePolicy.enabled).toBe(false);
});

test("a successful return report survives the next startup without a synthetic zero-hour overwrite", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page, { enabled: true, markerName: "round-145-report-retention" });
  await page.goto("/");
  await expect(page.getByTestId("return-briefing")).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate((key) => {
        const saved = JSON.parse(localStorage.getItem(key) ?? "null");
        return saved?.career?.offlinePolicy?.lastReport?.appliedHours ?? 0;
      }, SAVE_KEY),
    )
    .toBe(4);
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1500);
  await expect
    .poll(() =>
      page.evaluate((key) => {
        const saved = JSON.parse(localStorage.getItem(key) ?? "null");
        return saved?.career?.offlinePolicy?.lastReport?.appliedHours ?? 0;
      }, SAVE_KEY),
    )
    .toBe(4);
});
