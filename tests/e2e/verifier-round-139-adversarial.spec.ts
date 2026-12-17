import { expect, test, type Page } from "@playwright/test";
import {
  applyCommand,
  createEstablishedScenarioState,
  sealSaveRecord,
  tick,
} from "../../src/simulation/engine";
import { dismissQuickStart, chooseSimulationSpeed } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";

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

async function openJobs(page: Page) {
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Jobs", exact: true })
    .click();
}

test.describe("round 139 independent progress boundaries", () => {
  test("keeps gross, paid cost, and net visible in the 320px settlement toast", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 693 });
    await page.goto("/");
    await dismissQuickStart(page);
    await openJobs(page);
    await page.locator("button.queue-one").click();
    await chooseSimulationSpeed(page, "64×");

    const toast = page.getByTestId("progress-toast");
    await expect(toast).toHaveAttribute("data-progress-kind", "settlement", {
      timeout: 15_000,
    });
    const copy = toast.locator(".progress-toast-copy small");
    const metrics = await copy.evaluate((element) => ({
      text: element.textContent ?? "",
      clientWidth: element.clientWidth,
      scrollWidth: element.scrollWidth,
      overflow: getComputedStyle(element).textOverflow,
    }));
    expect(metrics.text).toMatch(/\$[0-9]/);
    expect(metrics.text).toContain("net");
    expect(
      metrics.scrollWidth,
      `toast copy is clipped at 320px (${metrics.overflow})`,
    ).toBeLessThanOrEqual(metrics.clientWidth + 1);
  });

  test("keeps reduced-motion processing static while preserving the live state", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 393, height: 742 });
    const queued = applyCommand(createEstablishedScenarioState(139_201), {
      type: "QUEUE_JOBS",
      count: 1,
    });
    const active = tick(queued, 1);
    await seed(page, sealSaveRecord({ ...active }));

    const shell = page.locator(".app-shell");
    await expect(shell).toHaveClass(/motion-reduced/);
    await expect(page.getByTestId("pipeline")).toHaveClass(/is-processing/);
    const animation = await page
      .getByTestId("pipeline")
      .evaluate((element) => getComputedStyle(element).animationName);
    expect(animation).toBe("none");
    await expect(page.getByTestId("workstation-hero")).toHaveAttribute(
      "data-workstation-processing",
      "true",
    );
  });

  test("does not create a fresh toast from a persisted settlement on restart", async ({
    page,
  }) => {
    const source = createEstablishedScenarioState(139_202);
    const queued = applyCommand(source, {
      type: "QUEUE_JOBS",
      count: 1,
    });
    const settled = tick(queued, 60);
    expect(settled.lastSettlement).not.toBeNull();
    await page.setViewportSize({ width: 393, height: 742 });
    await seed(page, sealSaveRecord({ ...settled }));
    await openJobs(page);
    await expect(page.getByTestId("settlement-overview")).toBeVisible();
    await expect(page.getByTestId("progress-toast")).toHaveCount(0);
  });

  test("reports paid cost in a zero-cash failure toast", async ({ page }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    const source = createEstablishedScenarioState(139_204);
    const broken = applyCommand(source, {
      type: "REMOVE_MODULE",
      slotId: "runtime",
    });
    const queued = applyCommand(broken, {
      type: "QUEUE_JOBS",
      count: 1,
    });
    await seed(page, sealSaveRecord({ ...queued }));
    await openJobs(page);
    await chooseSimulationSpeed(page, "64×");
    const toast = page.getByTestId("progress-toast");
    await expect(toast).toHaveAttribute("data-progress-kind", "settlement", {
      timeout: 15_000,
    });
    await expect(toast).toContainText("Delivery failed");
    const ledgerValues = await toast
      .locator(".progress-toast-ledger b")
      .allTextContents();
    expect(ledgerValues).toHaveLength(2);
    expect(ledgerValues[0]).toMatch(/\$0\.00/);
    expect(ledgerValues[1]).toBe("$0.00");
  });
});
