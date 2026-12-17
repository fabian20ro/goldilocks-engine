import { expect, test, type Page } from "@playwright/test";
import {
  createInitialState,
  sealSimulationState,
} from "../../src/simulation/engine";
import { dismissQuickStart } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const OFFLINE_SAVED_AT_KEY = "goldilocks-simulation-offline-saved-at-v1";

function savedOfflineState(): string {
  const state = createInitialState(141_001);
  return JSON.stringify(
    sealSimulationState({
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
    }),
  );
}

async function openCareer(page: Page) {
  await dismissQuickStart(page);
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Career", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Career loop", exact: true }),
  ).toBeVisible();
}

async function openOfflineDisclosure(page: Page) {
  const tabs = page.getByTestId("surface-pager").getByRole("tab");
  await tabs.nth(6).click();
  const summary = page.locator(
    'summary[aria-label="Show Safe freelance-only automation"]',
  );
  const disclosure = summary.locator("xpath=..");
  if (!(await disclosure.evaluate((element) => element.hasAttribute("open"))))
    await summary.click();
  await expect(disclosure).toHaveAttribute("open", "");
}

async function seedInitialOffline(page: Page) {
  await page.addInitScript(
    ({ key, offlineKey, value }) => {
      localStorage.setItem(key, value);
      localStorage.setItem(offlineKey, String(Date.now() - 4 * 3_600_000));
    },
    {
      key: SAVE_KEY,
      offlineKey: OFFLINE_SAVED_AT_KEY,
      value: savedOfflineState(),
    },
  );
}

test("shows the initial offline recap after its durable Worker publication", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seedInitialOffline(page);
  await page.goto("/");
  await openCareer(page);
  await expect(
    page.getByRole("status", { name: "Latest evening result" }),
  ).toContainText("4.00h used");
});

test("offline recap waits for durable persistence when the initial apply has no UI transaction", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await page.addInitScript(
    ({ key, offlineKey, value }) => {
      localStorage.setItem(key, value);
      localStorage.setItem(offlineKey, String(Date.now() - 4 * 3_600_000));
      const originalSetItem = Storage.prototype.setItem;
      const appWindow = window as Window & {
        __round141Storage?: { fail: boolean };
      };
      appWindow.__round141Storage = { fail: true };
      Object.defineProperty(Storage.prototype, "setItem", {
        configurable: true,
        value(this: Storage, candidateKey: string, candidateValue: string) {
          if (candidateKey === key && appWindow.__round141Storage?.fail)
            throw new DOMException(
              "storage quota exhausted",
              "QuotaExceededError",
            );
          originalSetItem.call(this, candidateKey, candidateValue);
        },
      });
    },
    {
      key: SAVE_KEY,
      offlineKey: OFFLINE_SAVED_AT_KEY,
      value: savedOfflineState(),
    },
  );
  await page.goto("/");
  await openCareer(page);
  await openOfflineDisclosure(page);

  await expect(page.getByText(/Offline report: 4\.00h applied/)).toBeVisible();
  await page.getByTestId("surface-pager").getByRole("tab").nth(1).click();
  await expect(
    page.getByRole("status", { name: "Latest evening result" }),
  ).toHaveCount(0);

  await page.evaluate(() => {
    const appWindow = window as Window & {
      __round141Storage?: { fail: boolean };
    };
    if (!appWindow.__round141Storage)
      throw new Error("Expected storage fixture");
    appWindow.__round141Storage.fail = false;
  });
  await expect
    .poll(() =>
      page.evaluate(
        (key) =>
          JSON.parse(localStorage.getItem(key) ?? "null").career.schedule
            .completedEvenings,
        SAVE_KEY,
      ),
    )
    .toBe(1);
  await expect(
    page.getByRole("status", { name: "Latest evening result" }),
  ).toContainText("4.00h used");
});
