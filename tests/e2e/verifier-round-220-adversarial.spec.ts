import { expect, test, type Page } from "@playwright/test";
import {
  applyCommand,
  createEstablishedScenarioState,
  sealSaveRecord,
  tick,
} from "../../src/simulation/engine";
import { chooseSimulationSpeed, dismissQuickStart } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";

async function seed(page: Page, state: unknown) {
  await page.addInitScript(
    ({ key, serialized }) => {
      localStorage.clear();
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem(key, serialized);
    },
    { key: SAVE_KEY, serialized: JSON.stringify(state) },
  );
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await dismissQuickStart(page);
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Jobs", exact: true })
    .click();
  const primary = page.getByRole("tab", {
    name: "Jobs section 1",
    exact: true,
  });
  if (await primary.isVisible()) await primary.click();
}

function completedState(target: number, seedValue: number) {
  let state = createEstablishedScenarioState(seedValue);
  state = applyCommand(state, { type: "QUEUE_JOBS", count: target });
  for (
    let index = 0;
    index < target * 8 && state.jobs.completed < target;
    index += 1
  )
    state = tick(state, 60);
  expect(state.jobs.completed).toBe(target);
  return state;
}

function saveRecord(state: unknown) {
  return sealSaveRecord(state as Record<string, unknown>);
}

async function settle(page: Page) {
  await page.locator("button.queue-one").click();
  await chooseSimulationSpeed(page, "64×");
  const toast = page.getByTestId("progress-toast");
  await expect(toast).toHaveAttribute("data-progress-kind", "settlement", {
    timeout: 15_000,
  });
  return toast;
}

test.describe("round 220 independent reward boundaries", () => {
  test("announces the fifth and twelfth delivery milestones from durable counts", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    await seed(page, saveRecord(completedState(4, 220_501)));
    let toast = await settle(page);
    await expect(toast.getByTestId("settlement-rewards")).toContainText(
      "Five deliveries",
    );
    await expect(toast.getByTestId("settlement-cash-delta")).toContainText("+");

    await seed(page, saveRecord(completedState(11, 220_502)));
    toast = await settle(page);
    await expect(toast.getByTestId("settlement-rewards")).toContainText(
      "Twelve deliveries",
    );
  });

  test("keeps failed delivery feedback distinct and grants no recognition", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 693 });
    let state = createEstablishedScenarioState(220_503);
    state = applyCommand(state, { type: "REMOVE_MODULE", slotId: "runtime" });
    await seed(page, saveRecord(state));
    const toast = await settle(page);
    await expect(toast).toContainText("Delivery failed");
    await expect(toast).toContainText("no model stage");
    await expect(toast.getByTestId("settlement-cash-delta")).toContainText(
      "$0.00",
    );
    await expect(toast.getByTestId("settlement-rewards")).toHaveCount(0);
  });

  test("keeps reward geometry and animation truthful at 320px with reduced motion", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 320, height: 693 });
    await seed(page, saveRecord(createEstablishedScenarioState(220_504)));
    const toast = await settle(page);
    await expect(toast).toHaveClass(/still/);
    await expect(toast.getByTestId("settlement-cash-delta")).toHaveCSS(
      "animation-name",
      "none",
    );
    const geometry = await toast.evaluate((element) => {
      const box = element.getBoundingClientRect();
      return {
        right: box.right,
        viewport: window.innerWidth,
        overflowX: element.scrollWidth - element.clientWidth,
      };
    });
    expect(geometry.right).toBeLessThanOrEqual(geometry.viewport + 1);
    expect(geometry.overflowX).toBeLessThanOrEqual(0);
  });
});
