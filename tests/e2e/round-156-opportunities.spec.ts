import { mkdir } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSimulationState,
} from "../../src/simulation/engine";
import { createOpportunityOffer } from "../../src/simulation/opportunities";
import type { SimulationState } from "../../src/simulation/types";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const CAPTURE_DIR = "output/playwright/round-156";

function offerState(): SimulationState {
  const initial = createEstablishedScenarioState(156_501);
  const offer = createOpportunityOffer(initial, "used-gpu-deal");
  return sealSimulationState({
    ...initial,
    resources: { ...initial.resources, money: 20 },
    jobs: { ...initial.jobs, completed: 2 },
    opportunities: {
      ...initial.opportunities,
      pending: offer,
      progressMarker: 156,
    },
  });
}

function organicState(): SimulationState {
  const initial = createEstablishedScenarioState(156_502);
  return sealSimulationState({
    ...initial,
    resources: { ...initial.resources, money: 20 },
    jobs: { ...initial.jobs, completed: 2 },
  });
}

async function seed(page: Page, state: SimulationState) {
  await page.addInitScript(
    ({ key, save }) => {
      if (sessionStorage.getItem("round-156-opportunity-seeded") === "1")
        return;
      localStorage.setItem(key, save);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      sessionStorage.setItem("round-156-opportunity-seeded", "1");
    },
    { key: SAVE_KEY, save: JSON.stringify(state) },
  );
  await page.goto("/");
}

test.beforeAll(async () => {
  await mkdir(CAPTURE_DIR, { recursive: true });
});

test("offers a playable illustrated event, receipts the choice, and resumes it", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page, offerState());

  const dock = page.getByTestId("opportunity-dock");
  await expect(dock).toBeVisible();
  await expect(dock.locator(".opportunity-art").first()).toBeVisible();
  await page.screenshot({
    path: `${CAPTURE_DIR}/offer-used-gpu-393.png`,
    animations: "disabled",
  });

  await page.getByTestId("opportunity-trigger").click();
  await expect(page.getByText("ⓘ Context and stakes")).toBeVisible();
  await expect(page.getByTestId("opportunity-option-primary")).toContainText(
    "$9.80",
  );
  await expect(
    page.getByTestId("opportunity-option-alternative"),
  ).toBeVisible();
  await page.getByTestId("opportunity-option-alternative").click();
  await expect(page.getByTestId("opportunity-receipt")).toContainText(
    "Opportunity resolved",
  );
  await expect(page.getByTestId("opportunity-receipt")).toContainText(
    "Keep the reserve",
  );
  await page.screenshot({
    path: `${CAPTURE_DIR}/offer-used-gpu-receipt-393.png`,
    animations: "disabled",
  });

  const persisted = await page.evaluate((key) => {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  }, SAVE_KEY);
  expect(persisted.opportunities.pending).toBeNull();
  expect(persisted.opportunities.lastResolution.choiceId).toBe("alternative");

  await page.reload();
  await expect(page.getByTestId("opportunity-receipt")).toBeVisible();
  await expect(page.getByTestId("opportunity-dock")).toContainText(
    "Keep the reserve",
  );
});

test("keeps the offer drawer compact at 320px with no horizontal overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 742 });
  await seed(page, offerState());
  await page.getByTestId("opportunity-trigger").click();
  const region = page.locator(".app-scroll-region");
  expect(
    await region.evaluate((node) => node.scrollWidth - node.clientWidth),
  ).toBeLessThanOrEqual(0);
  await expect(page.getByTestId("opportunity-option-primary")).toBeVisible();
  await page.screenshot({
    path: `${CAPTURE_DIR}/offer-used-gpu-open-320.png`,
    animations: "disabled",
  });
});

test("discovers an offer from a normal Jobs action", async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page, organicState());
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Jobs", exact: true })
    .click();
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await expect(page.getByTestId("opportunity-trigger")).toBeVisible();
  await page.getByTestId("opportunity-trigger").click();
  await expect(page.getByTestId("opportunity-option-primary")).toBeVisible();
  await expect(
    page.getByTestId("opportunity-option-alternative"),
  ).toBeVisible();
  await page.getByTestId("opportunity-defer").click();
  await expect(page.getByTestId("opportunity-trigger")).toBeVisible();
});
