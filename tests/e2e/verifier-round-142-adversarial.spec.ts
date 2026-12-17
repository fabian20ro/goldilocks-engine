import { expect, test, type Page } from "@playwright/test";
import {
  createInitialState,
  sealSimulationState,
} from "../../src/simulation/engine";
import { dismissQuickStart } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const OFFLINE_SAVED_AT_KEY = "goldilocks-simulation-offline-saved-at-v1";

function savedOfflineState(): string {
  const state = createInitialState(142_001);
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

test("offline recap stays hidden until durable retry at 320px and 200% text", async ({
  page,
}) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") pageErrors.push(message.text());
  });
  await page.setViewportSize({ width: 320, height: 693 });
  await page.addInitScript(
    ({ key, offlineKey, value }) => {
      localStorage.setItem(key, value);
      localStorage.setItem(offlineKey, String(Date.now() - 4 * 3_600_000));
      const originalSetItem = Storage.prototype.setItem;
      const appWindow = window as Window & {
        __round142Storage?: { fail: boolean };
      };
      appWindow.__round142Storage = { fail: true };
      Object.defineProperty(Storage.prototype, "setItem", {
        configurable: true,
        value(this: Storage, candidateKey: string, candidateValue: string) {
          if (candidateKey === key && appWindow.__round142Storage?.fail)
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
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
  });
  await openCareer(page);
  await openOfflineDisclosure(page);
  await expect(page.getByText(/Offline report: 4\.00h applied/)).toBeVisible();
  await expect(
    page.getByRole("status", { name: "Latest evening result" }),
  ).toHaveCount(0);

  const geometry = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    bodyScrollHeight: document.body.scrollHeight,
    viewportHeight: window.innerHeight,
  }));
  expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.clientWidth + 1);
  expect(geometry.bodyScrollHeight).toBeLessThanOrEqual(
    geometry.viewportHeight + 1,
  );

  await page.evaluate(() => {
    const appWindow = window as Window & {
      __round142Storage?: { fail: boolean };
    };
    if (!appWindow.__round142Storage)
      throw new Error("Expected storage fixture");
    appWindow.__round142Storage.fail = false;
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
  await page.getByTestId("surface-pager").getByRole("tab").nth(1).click();
  const recap = page.getByRole("status", { name: "Latest evening result" });
  await expect(recap).toContainText("4.00h used");
  await expect(recap).toHaveCount(1);
  expect(pageErrors).toEqual([]);

  await page.reload({ waitUntil: "domcontentloaded" });
  await openCareer(page);
  await expect(
    page.getByRole("status", { name: "Latest evening result" }),
  ).toHaveCount(0);
});
