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

async function openSurface(page: Page, label: string) {
  await page.locator(`[role="tab"][data-surface-label="${label}"]`).click();
}

async function openRigs(page: Page) {
  await openSurface(page, "Pipeline Store");
  await page.locator('[role="tab"]').nth(3).click();
}

test("previews the Long Document memory breakpoint before buying a rig", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page, sealSaveRecord({ ...createInitialState(238_101) }));
  await openUpgrades(page);
  await openRigs(page);
  const card = page
    .locator(".upgrade-card")
    .filter({ hasText: "Used 12 GB GPU" });
  await card.evaluate((element) =>
    element.scrollIntoView({ block: "center", inline: "center" }),
  );
  await page.screenshot({
    path: "output/playwright/round-238-breakpoint-rig-393.png",
  });
  await expect(card.getByTestId("upgrade-breakpoints")).toContainText(
    "Long Document",
  );
  await expect(card.getByTestId("upgrade-breakpoints")).toContainText("NEAR");
  await expect(card.getByTestId("upgrade-breakpoints")).toContainText(
    "Over by",
  );
  await card.locator("summary").click();
  await expect(card).toContainText("Over-capacity is a guaranteed failure");
  await expect(card).toContainText("returns the current gap");
});

test("shows the unlock path for an expansion without activating it", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  const source = createInitialState(238_102);
  const state = sealSaveRecord({
    ...source,
    jobs: { ...source.jobs, completed: 32 },
    resources: { ...source.resources, reputation: 1.5 },
  });
  await seed(page, state);
  await openUpgrades(page);
  await openSurface(page, "Pipeline Store");
  await page.screenshot({
    path: "output/playwright/round-238-breakpoint-expansion-320.png",
  });

  const card = page.locator(".expansion-card");
  await expect(card.getByTestId("upgrade-breakpoints")).toContainText(
    "Small Fine-tune",
  );
  await expect(card.getByTestId("upgrade-breakpoints")).toContainText(
    "Unlocks on purchase",
  );
  await expect(card).toContainText("Buy Workstation Expansion I");
  await card.locator("summary").click();
  await expect(card).toContainText("Need Workstation Expansion I");
  await expect(card).toContainText("returns the capability lock");
});

test("crossed threshold remains preview-only until an explicit purchase", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  const source = createInitialState(238_103);
  const state = sealSaveRecord({ ...source, memoryReserve: 0 });
  await seed(page, state);
  await openUpgrades(page);
  await openRigs(page);

  const card = page
    .locator(".upgrade-card")
    .filter({ hasText: "Used 12 GB GPU" });
  await expect(card.getByTestId("upgrade-breakpoints")).toContainText(
    "THRESHOLD",
  );
  await expect(
    card.getByRole("button", { name: /Buy Used 12 GB GPU/ }),
  ).toBeDisabled();
  await expect(page.getByText("Small Fine-tune")).toHaveCount(0);
});

test("shows the real purchase/equip result, queues the workload, and survives downgrade reload", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  const source = createEstablishedScenarioState(238_104);
  const state = sealSaveRecord({
    ...source,
    memoryReserve: 0,
    resources: { ...source.resources, money: 20 },
  });
  await seed(page, state);
  await openUpgrades(page);
  await openRigs(page);

  const gpu = page
    .locator(".upgrade-card")
    .filter({ hasText: "Used 12 GB GPU" });
  await expect(
    gpu.getByRole("button", { name: /Buy Used 12 GB GPU/ }),
  ).toBeEnabled();
  await gpu.getByRole("button", { name: /Buy Used 12 GB GPU/ }).click();
  await expect(page.getByLabel("Latest upgrade action")).toContainText("owned");
  await gpu.getByRole("button", { name: /Equip Used 12 GB GPU/ }).click();
  await expect(page.getByLabel("Latest upgrade action")).toContainText(
    "Observed delta",
  );

  await page.getByRole("button", { name: "Jobs", exact: true }).click();
  await page.getByRole("tab", { name: "Jobs section 4", exact: true }).click();
  await page.getByRole("button", { name: /Long Document/ }).click();
  await expect(
    page.getByRole("button", { name: /Long Document/ }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("tab", { name: "Jobs section 1", exact: true }).click();
  await page.getByRole("button", { name: "Queue 1", exact: true }).click();
  await expect(page.getByText(/Long Document/).first()).toBeVisible();

  await page.getByRole("button", { name: "Upgrades", exact: true }).click();
  await openRigs(page);
  const bedroom = page
    .locator(".upgrade-card")
    .filter({ hasText: "Bedroom CPU" });
  await bedroom.getByRole("button", { name: "Equip Bedroom CPU" }).click();
  await expect(page.getByLabel("Latest upgrade action")).toContainText(
    "Observed delta",
  );
  await page.reload();
  await openUpgrades(page);
  await openRigs(page);
  await expect(
    page
      .locator(".upgrade-card")
      .filter({ hasText: "Bedroom CPU" })
      .getByRole("button", { name: "Equipped now" }),
  ).toBeVisible();
});

test("keeps the glance copy legible at 200% text", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page, sealSaveRecord({ ...createInitialState(238_105) }));
  await openUpgrades(page);
  await openRigs(page);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
    document.documentElement.dataset.textScale = "large";
  });
  const card = page
    .locator(".upgrade-card")
    .filter({ hasText: "Used 12 GB GPU" });
  await card.evaluate((element) =>
    element.scrollIntoView({ block: "center", inline: "center" }),
  );
  const copy = card.locator(".upgrade-breakpoint-copy");
  await expect(copy).toBeVisible();
  await page.screenshot({
    path: "output/playwright/round-238-breakpoint-rig-320-large.png",
  });
  await expect(copy).toContainText("Over by");
  const geometry = await copy.evaluate((element) => {
    const text = document.createRange();
    text.selectNodeContents(element);
    const textBox = text.getBoundingClientRect();
    const cardBox = element.closest(".upgrade-card")!.getBoundingClientRect();
    return {
      fontSize: Number.parseFloat(getComputedStyle(element).fontSize),
      inside: textBox.top >= cardBox.top && textBox.bottom <= cardBox.bottom,
    };
  });
  expect(geometry.fontSize).toBeGreaterThanOrEqual(11);
  expect(geometry.inside).toBe(true);
});

test("keeps the normal 320px threshold row above the fixed actions", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page, sealSaveRecord({ ...createInitialState(238_106) }));
  await openUpgrades(page);
  await openRigs(page);
  const card = page
    .locator(".upgrade-card")
    .filter({ hasText: "Used 12 GB GPU" });
  await card.evaluate((element) =>
    element.scrollIntoView({ block: "center", inline: "center" }),
  );
  const copy = card.locator(".upgrade-breakpoint-copy");
  await expect(copy).toBeVisible();
  await expect(copy).toContainText("Over by");
  await page.screenshot({
    path: "output/playwright/round-238-breakpoint-rig-320.png",
  });
  const inside = await copy.evaluate((element) => {
    const text = document.createRange();
    text.selectNodeContents(element);
    const textBox = text.getBoundingClientRect();
    const cardBox = element.closest(".upgrade-card")!.getBoundingClientRect();
    return textBox.top >= cardBox.top && textBox.bottom <= cardBox.bottom;
  });
  expect(inside).toBe(true);
});
