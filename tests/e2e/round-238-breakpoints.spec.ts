import { expect, test, type Page } from "@playwright/test";
import {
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
    "Long Document memory gate",
  );
  await expect(card.getByTestId("upgrade-breakpoints")).toContainText(
    "NEAR THRESHOLD",
  );
  await expect(card.getByTestId("upgrade-breakpoints")).toContainText(
    "GB over now",
  );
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
    "Ownership crosses the capability gate",
  );
  await expect(card).toContainText("Buy Workstation Expansion I");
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
    "THRESHOLD CROSSED",
  );
  await expect(
    card.getByRole("button", { name: /Buy Used 12 GB GPU/ }),
  ).toBeDisabled();
  await expect(page.getByText("Small Fine-tune")).toHaveCount(0);
});
