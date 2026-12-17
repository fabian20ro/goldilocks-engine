import { mkdir } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import {
  applyCommand,
  createEstablishedScenarioState,
  sealSaveRecord,
  tick,
} from "../../src/simulation/engine";
import { dismissQuickStart, chooseSimulationSpeed } from "./helpers";

const CAPTURE_DIR = "output/playwright/round-139";
const SAVE_KEY = "goldilocks-simulation-save-v4";

async function openTab(page: Page, name: string) {
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name, exact: true })
    .click();
}

async function seed(page: Page, value: unknown) {
  await page.addInitScript(
    ({ key, serialized }) => {
      localStorage.setItem(key, serialized);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    { key: SAVE_KEY, serialized: JSON.stringify(value) },
  );
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await dismissQuickStart(page);
}

test.describe("round 139 progress feedback", () => {
  test.beforeAll(async () => {
    await mkdir(CAPTURE_DIR, { recursive: true });
  });

  test("shows the real first purchase funding rail after the first queued job", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    await page.goto("/");
    await dismissQuickStart(page);
    await openTab(page, "Jobs");
    await page.locator("button.queue-one").click();
    await expect(
      page.getByRole("meter", { name: "Precision Cleaner funding progress" }),
    ).toBeVisible();
    await expect(
      page.getByText(/Precision Cleaner · \$4\.00 · 0% funded/),
    ).toBeVisible();
    await page.screenshot({
      path: `${CAPTURE_DIR}/funding-progress-393.png`,
      animations: "disabled",
    });
  });

  test("keeps the funding rail and payout readable at 320px", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/");
    await dismissQuickStart(page);
    await openTab(page, "Jobs");
    await page.locator("button.queue-one").click();
    await expect(
      page.getByRole("meter", { name: "Precision Cleaner funding progress" }),
    ).toBeVisible();
    await chooseSimulationSpeed(page, "64×");
    await expect(page.getByTestId("progress-toast")).toHaveAttribute(
      "data-progress-kind",
      "settlement",
      { timeout: 15_000 },
    );
    await expect(page.getByTestId("settlement-overview")).toBeVisible();
    await expect(
      page.getByRole("meter", { name: "Precision Cleaner funding progress" }),
    ).toBeVisible();
    await page.screenshot({
      path: `${CAPTURE_DIR}/settlement-payout-320.png`,
      animations: "disabled",
    });

    await page.locator("button.queue-one").click();
    const subsequentToast = page.getByTestId("progress-toast");
    await expect(subsequentToast).toHaveAttribute(
      "data-progress-kind",
      "settlement",
      { timeout: 15_000 },
    );
    await expect(subsequentToast).toContainText("Delivery paid");
    await page.screenshot({
      path: `${CAPTURE_DIR}/settlement-payout-320-subsequent.png`,
      animations: "disabled",
    });
  });

  test("announces a fresh payout, then does not replay it after reload", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    await page.goto("/");
    await dismissQuickStart(page);
    await openTab(page, "Jobs");
    await page.locator("button.queue-one").click();
    await chooseSimulationSpeed(page, "64×");
    const toast = page.getByTestId("progress-toast");
    await expect(toast).toHaveAttribute("data-progress-kind", "settlement", {
      timeout: 15_000,
    });
    await expect(toast).toContainText(/Delivery paid|Delivery failed/);
    await page.screenshot({
      path: `${CAPTURE_DIR}/settlement-payout-393.png`,
      animations: "disabled",
    });

    await page.reload({ waitUntil: "domcontentloaded" });
    await openTab(page, "Jobs");
    await expect(page.getByTestId("settlement-overview")).toBeVisible();
    await expect(page.getByTestId("progress-toast")).toHaveCount(0);

    await page.locator("button.queue-one").click();
    await chooseSimulationSpeed(page, "64×");
    const subsequentToast = page.getByTestId("progress-toast");
    await expect(subsequentToast).toHaveAttribute(
      "data-progress-kind",
      "settlement",
      { timeout: 15_000 },
    );
    await expect(subsequentToast).toContainText("Delivery paid");
    await page.screenshot({
      path: `${CAPTURE_DIR}/settlement-payout-393-subsequent.png`,
      animations: "disabled",
    });
  });

  test("keeps failure payout and direct cause truthful", async ({ page }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    const source = createEstablishedScenarioState(139_103);
    const broken = applyCommand(source, {
      type: "REMOVE_MODULE",
      slotId: "runtime",
    });
    await seed(page, sealSaveRecord({ ...broken }));
    await openTab(page, "Jobs");
    await page.locator("button.queue-one").click();
    await chooseSimulationSpeed(page, "64×");
    const toast = page.getByTestId("progress-toast");
    await expect(toast).toHaveAttribute("data-progress-kind", "settlement", {
      timeout: 15_000,
    });
    await expect(toast).toContainText("Delivery failed");
    await expect(toast).toContainText(/no model stage/i);
    await expect(toast).toContainText("gross");
    await expect(toast).toContainText("cost");
    await page.screenshot({
      path: `${CAPTURE_DIR}/settlement-failure-393.png`,
      animations: "disabled",
    });
  });

  test("animates only an active processing pipeline and stays still while paused", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    const queued = applyCommand(createEstablishedScenarioState(139_101), {
      type: "QUEUE_JOBS",
      count: 1,
    });
    await seed(page, sealSaveRecord({ ...queued }));
    const pipeline = page.getByTestId("pipeline");
    await expect(pipeline).toHaveClass(/is-still/);
    await expect(pipeline).toHaveClass(/still|is-still/);

    const active = tick(queued, 1);
    await seed(page, sealSaveRecord({ ...active }));
    await expect(page.getByTestId("pipeline")).toHaveClass(/is-processing/);
    await expect(page.getByTestId("workstation-hero")).toHaveClass(
      /is-processing/,
    );
    await expect(page.getByTestId("pipeline")).toHaveAttribute(
      "data-testid",
      "pipeline",
    );
    await page.screenshot({
      path: `${CAPTURE_DIR}/pipeline-processing-393.png`,
      animations: "disabled",
    });

    const paused = {
      ...active,
      jobs: { ...active.jobs, paused: true },
    };
    await seed(page, sealSaveRecord(paused));
    await expect(page.getByTestId("pipeline")).toHaveClass(/is-still/);
    await expect(page.getByTestId("workstation-hero")).toHaveClass(/is-still/);
    await expect(page.getByTestId("pipeline-panel")).toHaveAttribute(
      "data-pipeline-processing",
      "false",
    );
  });

  test("shows purchase ownership separately from the later installed metric impact", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    const source = createEstablishedScenarioState(139_102);
    const funded = sealSaveRecord({
      ...source,
      resources: { ...source.resources, money: 4.5 },
    });
    await seed(page, funded);
    await openTab(page, "Upgrades");
    await page
      .getByRole("tab", { name: "Upgrades section 5", exact: true })
      .click();
    await page
      .getByRole("button", { name: /Buy Precision Cleaner for/ })
      .click();
    await expect(page.getByTestId("progress-toast")).toHaveAttribute(
      "data-progress-kind",
      "upgrade",
    );
    await expect(page.getByTestId("progress-toast")).toContainText("OWNED");
    await page.screenshot({
      path: `${CAPTURE_DIR}/upgrade-owned-393.png`,
      animations: "disabled",
    });
  });
});
