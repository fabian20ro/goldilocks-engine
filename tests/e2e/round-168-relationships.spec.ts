import { mkdir } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSimulationState,
} from "../../src/simulation/engine";
import { createOpportunityOffer } from "../../src/simulation/opportunities";
import { applyRelationshipChoice } from "../../src/simulation/relationships";
import type { SimulationState } from "../../src/simulation/types";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const CAPTURE_DIR = "output/playwright/round-170";

function retainerOfferState(): SimulationState {
  const initial = createEstablishedScenarioState(168_101);
  const relationships = applyRelationshipChoice(
    applyRelationshipChoice(
      initial.relationships,
      "urgent-client",
      "primary",
      10,
    ),
    "client-contract",
    "primary",
    20,
  );
  const offer = createOpportunityOffer(initial, "client-retainer");
  return sealSimulationState({
    ...initial,
    resources: { ...initial.resources, money: 12 },
    tick: 20,
    jobs: { ...initial.jobs, completed: 4 },
    relationships,
    opportunities: { ...initial.opportunities, pending: offer },
  });
}

function exclusiveOfferState(): SimulationState {
  const initial = createEstablishedScenarioState(168_102);
  const relationships = applyRelationshipChoice(
    applyRelationshipChoice(
      applyRelationshipChoice(
        initial.relationships,
        "urgent-client",
        "primary",
        10,
      ),
      "client-contract",
      "primary",
      20,
    ),
    "client-retainer",
    "primary",
    30,
  );
  const offer = createOpportunityOffer(initial, "client-exclusive");
  return sealSimulationState({
    ...initial,
    resources: { ...initial.resources, money: 12 },
    tick: 30,
    jobs: { ...initial.jobs, completed: 5 },
    relationships,
    opportunities: { ...initial.opportunities, pending: offer },
  });
}

async function seed(page: Page, state: SimulationState, marker: string) {
  await page.addInitScript(
    ({ key, save, marker: sessionMarker }) => {
      if (sessionStorage.getItem(sessionMarker) === "1") return;
      localStorage.setItem(key, save);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      sessionStorage.setItem(sessionMarker, "1");
    },
    { key: SAVE_KEY, save: JSON.stringify(state), marker },
  );
  await page.goto("/");
}

test.beforeAll(async () => {
  await mkdir(CAPTURE_DIR, { recursive: true });
});

test("remembers a client decision and starts a visible retainer", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page, retainerOfferState(), "round-168-retainer");
  await page.getByTestId("opportunity-trigger").click();
  await expect(page.getByTestId("relationship-rail")).toContainText(
    "Mara Venn",
  );
  await expect(page.getByTestId("relationship-rail")).toContainText(
    "trusted channel",
  );
  await expect(page.getByTestId("opportunity-option-primary")).toContainText(
    "Accept the retainer",
  );
  await page.screenshot({
    path: `${CAPTURE_DIR}/mara-retainer-open-393.png`,
    animations: "disabled",
  });
  await page.getByTestId("opportunity-option-primary").click();
  await expect(page.getByTestId("opportunity-receipt")).toContainText(
    "Accept the retainer",
  );

  const persisted = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!),
    SAVE_KEY,
  );
  expect(persisted.relationships.contract).toMatchObject({
    id: "mara-retainer",
    cashPerHour: 0.9,
    exclusive: false,
    totalEarned: 0,
  });
  await page.reload();
  await expect(page.getByTestId("opportunity-receipt")).toContainText(
    "Accept the retainer",
  );
  await page.screenshot({
    path: `${CAPTURE_DIR}/mara-retainer-393.png`,
    animations: "disabled",
  });
});

test("shows the exclusive fork at 320px and keeps public lanes in the alternative", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page, exclusiveOfferState(), "round-168-exclusive");
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
    document.documentElement.dataset.textScale = "large";
  });
  await page.getByTestId("opportunity-trigger").click();
  await expect(page.getByTestId("relationship-rail")).toContainText(
    "Permanent retainer",
  );
  await expect(page.getByTestId("opportunity-panel")).toContainText(
    "two public lanes closed",
  );
  await expect(page.getByTestId("opportunity-option-primary")).toContainText(
    "+$1.50/h",
  );
  await expect(page.getByTestId("opportunity-option-primary")).toContainText(
    "+0.12 rep",
  );
  await expect(page.getByTestId("opportunity-option-primary")).toContainText(
    "+2 locked lanes",
  );
  await expect(
    page.getByTestId("opportunity-option-primary"),
  ).not.toContainText("rep +0.12 rep");
  await expect(
    page.getByTestId("opportunity-option-primary"),
  ).not.toContainText("locks +2 locked lanes");
  await expect(
    page.getByTestId("opportunity-option-alternative"),
  ).toContainText("+$0.90/h");
  await page.getByText("Context and stakes").click();
  await expect(page.getByTestId("opportunity-panel")).toContainText(
    "Deskflow popularity",
  );
  await expect(page.getByTestId("opportunity-panel")).toContainText(
    "creator review",
  );
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  await page.screenshot({
    path: `${CAPTURE_DIR}/mara-exclusive-320-large.png`,
    animations: "disabled",
  });
  await page.getByTestId("opportunity-option-alternative").click();
  const persisted = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!),
    SAVE_KEY,
  );
  expect(persisted.relationships.contract.exclusive).toBe(false);
});

test("keeps context info and the no-pressure hold action reachable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page, retainerOfferState(), "round-168-hold");
  await page.getByTestId("opportunity-trigger").click();
  await page.getByText("Context and stakes").click();
  await expect(page.getByText(/Accepting the retainer starts/)).toBeVisible();
  await page.getByTestId("opportunity-defer").click();
  await page.waitForFunction(
    ({ key }) => {
      const saved = JSON.parse(localStorage.getItem(key) ?? "null");
      return saved?.opportunities?.pending?.deferredAtTick === saved?.tick;
    },
    { key: SAVE_KEY },
  );

  const persisted = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!),
    SAVE_KEY,
  );
  expect(persisted.opportunities.pending.deferredAtTick).toBe(persisted.tick);
});
