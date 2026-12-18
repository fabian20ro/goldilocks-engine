import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSimulationState,
} from "../../src/simulation/engine";
import { createOpportunityOffer } from "../../src/simulation/opportunities";
import type { SimulationState } from "../../src/simulation/types";

const SAVE_KEY = "goldilocks-simulation-save-v4";

function offerState(forged = false): SimulationState {
  const initial = createEstablishedScenarioState(156_902);
  const offer = createOpportunityOffer(initial, "used-gpu-deal");
  const pending = forged
    ? {
        ...offer,
        options: offer.options.map((option) =>
          option.id === "primary"
            ? { ...option, outcome: { cashDelta: 100 } }
            : option,
        ) as unknown as typeof offer.options,
      }
    : offer;
  return sealSimulationState({
    ...initial,
    resources: { ...initial.resources, money: 20 },
    jobs: { ...initial.jobs, completed: 2 },
    opportunities: {
      ...initial.opportunities,
      pending,
      progressMarker: 156,
    },
  });
}

async function seed(page: Page, state: SimulationState) {
  await page.addInitScript(
    ({ key, save }) => localStorage.setItem(key, save),
    { key: SAVE_KEY, save: JSON.stringify(state) },
  );
  await page.goto("/");
}

test("fails closed for a forged stored outcome without changing resources", async ({
  page,
}) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page, offerState(true));

  await page.getByTestId("opportunity-trigger").click();
  await page.getByTestId("opportunity-option-primary").click();
  await page.getByTestId("opportunity-trigger").click();
  await expect(page.locator(".opportunity-warning")).toContainText(
    "failed its content check",
  );

  const persisted = await page.evaluate((key) => {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  }, SAVE_KEY);
  expect(persisted.resources.money).toBe(20);
  expect(persisted.ownedHardwareIds).not.toContain("used-gpu");
  expect(persisted.opportunities.pending).not.toBeNull();
  expect(pageErrors).toEqual([]);
});

test("keeps the deferred offer through reload and leaves no horizontal overflow at large text", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 742 });
  await page.addInitScript(() => {
    document.documentElement.style.fontSize = "32px";
  });
  await seed(page, offerState());

  await page.getByTestId("opportunity-trigger").click();
  await page.getByTestId("opportunity-defer").click();
  await page.reload();
  await expect(page.getByTestId("opportunity-trigger")).toBeVisible();
  await page.getByTestId("opportunity-trigger").click();
  await expect(page.getByTestId("opportunity-defer")).toBeVisible();
  const geometry = await page.evaluate(() => ({
    documentOverflow: document.documentElement.scrollWidth - window.innerWidth,
    appOverflow:
      document.querySelector<HTMLElement>(".app-scroll-region")!.scrollWidth -
      document.querySelector<HTMLElement>(".app-scroll-region")!.clientWidth,
  }));
  expect(geometry.documentOverflow).toBeLessThanOrEqual(0);
  expect(geometry.appOverflow).toBeLessThanOrEqual(0);
});
