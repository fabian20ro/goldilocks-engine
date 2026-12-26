import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  createInitialState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";

async function seed(page: Page, state: unknown) {
  await page.addInitScript(
    ({ key, value }) => {
      localStorage.setItem(key, value);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    { key: SAVE_KEY, value: JSON.stringify(state) },
  );
}

async function openUpgrades(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Upgrades", exact: true }).click();
}

test.describe.configure({ timeout: 60_000 });

test("keeps the expansion threshold and action above the fixed nav at root 200%", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  const source = createInitialState(239_101);
  await seed(
    page,
    sealSaveRecord({
      ...source,
      jobs: { ...source.jobs, completed: 32 },
      resources: { ...source.resources, reputation: 1.5 },
    }),
  );
  await openUpgrades(page);
  await page
    .locator('[role="tab"][data-surface-label="Pipeline Store"]')
    .click();
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
  });

  const card = page.locator(".expansion-card");
  const action = card.getByRole("button", {
    name: /Buy Workstation Expansion I/,
  });
  await expect(card).toBeVisible();
  await expect(action).toBeVisible();

  const geometry = await page.evaluate(() => {
    const card = document.querySelector<HTMLElement>(".expansion-card");
    const action = card?.querySelector<HTMLElement>("button.purchase-action");
    const navigation = document.querySelector<HTMLElement>(".bottom-nav");
    if (!card || !action || !navigation) return null;
    const cardBox = card.getBoundingClientRect();
    const actionBox = action.getBoundingClientRect();
    const navigationBox = navigation.getBoundingClientRect();
    const hit = document.elementFromPoint(
      actionBox.left + actionBox.width / 2,
      actionBox.top + actionBox.height / 2,
    );
    return {
      cardBottom: cardBox.bottom,
      actionBottom: actionBox.bottom,
      actionTop: actionBox.top,
      navigationTop: navigationBox.top,
      hitIsAction: hit === action || action.contains(hit),
      documentOverflow: document.documentElement.scrollHeight - innerHeight,
    };
  });

  expect(geometry).not.toBeNull();
  expect(geometry!.actionBottom).toBeLessThanOrEqual(
    geometry!.navigationTop + 1,
  );
  expect(geometry!.cardBottom).toBeLessThanOrEqual(geometry!.navigationTop + 1);
  expect(geometry!.hitIsAction).toBe(true);
  expect(geometry!.documentOverflow).toBe(0);
  await page.screenshot({
    path: "output/playwright/round-239-expansion-320-root-200.png",
    animations: "disabled",
  });
});

test("keeps normal module ROI visible above its purchase action", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(
    page,
    sealSaveRecord({
      ...createEstablishedScenarioState(239_102),
      resources: {
        ...createEstablishedScenarioState(239_102).resources,
        money: 20,
      },
    }),
  );
  await openUpgrades(page);
  await page
    .getByRole("tab", { name: "Upgrades section 5", exact: true })
    .click();

  const card = page
    .locator(".upgrade-inventory-section.available .upgrade-card")
    .first();
  const action = card.locator(
    "button.purchase-action, button.equip-action, button.owned-action",
  );
  await expect(card).toBeVisible();
  await expect(card.locator(".upgrade-roi-compact-line")).toBeVisible();
  const geometry = await card.evaluate((element) => {
    const action = element.querySelector<HTMLElement>(
      "button.purchase-action, button.equip-action, button.owned-action",
    );
    const roi = element.querySelector<HTMLElement>(".upgrade-roi-compact-line");
    if (!action || !roi) return null;
    const range = document.createRange();
    range.selectNodeContents(roi);
    const roiBox = range.getBoundingClientRect();
    const actionBox = action.getBoundingClientRect();
    return {
      roiBottom: roiBox.bottom,
      actionTop: actionBox.top,
    };
  });

  expect(geometry).not.toBeNull();
  expect(geometry!.roiBottom).toBeLessThanOrEqual(geometry!.actionTop + 0.5);
  await expect(action.first()).toBeVisible();
  await page.screenshot({
    path: "output/playwright/round-239-module-393.png",
    animations: "disabled",
  });
});
