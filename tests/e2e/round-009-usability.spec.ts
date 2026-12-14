import { expect, test, type Page } from "@playwright/test";
import {
  chooseSimulationSpeed,
  dismissQuickStart,
  openHelpAndMotionSettings,
  openSimulationContext,
  placeLibraryModule,
  settleStarterJob,
  STARTER_QUEUE_NAME,
} from "./helpers";

function captureErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(`page: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`console: ${message.text()}`);
  });
  return errors;
}

async function openInspect(page: Page) {
  await dismissQuickStart(page);
  await page.getByRole("button", { name: "Inspect", exact: true }).click();
  await page.getByRole("tab", { name: "Inspect section 3" }).click();
  await expect(
    page.getByRole("heading", { name: "Configurations" }),
  ).toBeVisible();
}

test.describe("round 009 first-session comprehension", () => {
  test("persists tutorial dismissal and always reopens exact mechanics from Help", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    await page.goto("/");

    const tutorial = page.getByTestId("quick-start");
    await expect(tutorial).toBeVisible();
    await expect(tutorial).toContainText("A failed job earns no gross payout");
    await expect(tutorial).toContainText(
      "Gross per success: Interactive Chat $1.40",
    );
    await expect(tutorial).toContainText("CU means normalized Compute Units");
    await expect(tutorial).toContainText(
      "Memory reserve is RAM deliberately held back",
    );
    await expect(tutorial).toContainText(
      /thermal pressure[^.]*lower the compute budget[^.]*lower CU demand/i,
    );
    await expect(tutorial).toContainText(
      "Animations control changes visuals only and does not affect heat or simulation time",
    );
    await expect(tutorial).toContainText(
      "Open Upgrades to compare price, CU, memory, power, reliability",
    );
    await expect(tutorial).toContainText(
      "Buying makes an item owned; it does not silently equip it",
    );
    await expect(tutorial).toContainText(
      "Animations is visual only and never changes simulation time",
    );
    await expect(tutorial).toContainText(
      "use its labeled Delete button, confirm, then Undo",
    );

    await page.getByRole("button", { name: "Dismiss tutorial" }).click();
    await expect(tutorial).toHaveCount(0);
    await page.reload();
    await expect(tutorial).toHaveCount(0);

    await openHelpAndMotionSettings(page);
    const help = page.getByRole("button", { name: "Help / Quick start" });
    const helpBox = await help.boundingBox();
    expect(helpBox?.height).toBeGreaterThanOrEqual(44);
    await help.click();
    await expect(tutorial).toBeVisible();
  });

  test("shows the complete money loop and earned-money settlement", async ({
    page,
  }) => {
    const errors = captureErrors(page);
    await page.setViewportSize({ width: 393, height: 742 });
    await page.goto("/");
    await dismissQuickStart(page);
    await page.getByRole("button", { name: "Jobs" }).click();

    await page
      .getByRole("button", { name: "Open workload comparison" })
      .click();

    await expect(page.getByLabel("Money loop")).toContainText(
      "Choose→2 Queue→3 Run→4 Complete→5 Payout",
    );
    await expect(page.getByText("No payout yet — queue a job.")).toBeVisible();
    await page
      .getByRole("button", { name: "Close Workload comparison details" })
      .click();
    await expect(
      page.getByRole("button", { name: STARTER_QUEUE_NAME }),
    ).toBeVisible();
    await chooseSimulationSpeed(page, "16×");
    await page.getByRole("button", { name: STARTER_QUEUE_NAME }).click();

    const settlement = page.locator(".settlement");
    await expect(settlement.getByTestId("settlement-overview")).toContainText(
      "Successful delivery",
      { timeout: 10_000 },
    );
    const accounting = settlement.getByTestId("settlement-accounting");
    await accounting.locator(":scope > summary").click();
    await expect(accounting).toContainText("1 completed · 0 failed.");
    await expect(
      page.getByText(/Run totals: \$1\.40 gross earned/),
    ).toBeVisible();
    await openInspect(page);
    await page.getByRole("tab", { name: "Inspect section 4" }).click();
    await expect(
      page.getByText(/gross payout earned before operating cost/),
    ).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("deletes presets only after confirmation, supports undo, and persists both outcomes", async ({
    page,
  }) => {
    await page.goto("/");
    await openInspect(page);
    await page.getByRole("button", { name: "Save current" }).click();
    const loadPreset = page.getByRole("button", { name: "Load Preset 1" });
    await expect(loadPreset).toBeVisible();

    await page.getByRole("button", { name: "Delete Preset 1" }).click();
    await expect(
      page.getByRole("group", { name: "Confirm deletion of Preset 1" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Cancel" }).click();
    await expect(loadPreset).toBeVisible();

    await page.getByRole("button", { name: "Delete Preset 1" }).click();
    await page.getByRole("button", { name: "Confirm delete" }).click();
    await expect(loadPreset).toHaveCount(0);
    await page.getByRole("button", { name: "Undo delete" }).click();
    await expect(loadPreset).toBeVisible();
    await page.reload();
    await openInspect(page);
    await expect(loadPreset).toBeVisible();

    await page.getByRole("button", { name: "Delete Preset 1" }).click();
    await page.getByRole("button", { name: "Confirm delete" }).click();
    await page.reload();
    await openInspect(page);
    await expect(loadPreset).toHaveCount(0);
  });

  test("defines CU and memory accounting and exposes bounded hardware purchases", async ({
    page,
  }) => {
    await page.goto("/");
    await dismissQuickStart(page);
    await page.getByRole("button", { name: "Jobs" }).click();

    await page
      .getByRole("button", { name: "Open workload comparison" })
      .click();

    await expect(
      page.getByText("CU = normalized Compute Units."),
    ).toBeVisible();
    await page.getByRole("tab", { name: "Jobs comparison section 3" }).click();
    await expect(
      page.getByText(/Current memory: .* GB used \/ .* GB rig capacity/),
    ).toBeVisible();
    await expect(
      page.getByText(/GB is reserved, leaving .* GB usable/),
    ).toBeVisible();
    await expect(
      page.getByText(/Compare and buy alternate rigs in Upgrades/),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Close Workload comparison details" })
      .click();
    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("button", {
        name: "Upgrades",
      })
      .click();
    await page.getByRole("tab", { name: "Upgrades section 4" }).click();
    await expect(page.getByRole("heading", { name: "Rigs" })).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Buy Used 12 GB GPU for $14.00" }),
    ).toBeDisabled();
    await expect(page.getByText(/Need \$14\.00 more/)).toBeVisible();
  });

  test("gives pressure-specific memory and thermal actions without false certainty", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 850 });
    await page.goto("/");
    await page.getByRole("button", { name: "Jobs" }).click();
    await settleStarterJob(page);
    await page.getByRole("button", { name: "Build" }).click();
    await placeLibraryModule(
      page,
      "full-model",
      "Full Precision Model",
      "runtime",
    );
    await page.getByRole("button", { name: "Jobs" }).click();
    await page
      .getByRole("button", { name: "Open workload comparison" })
      .click();
    await page.getByRole("button", { name: /Long Document/ }).click();
    await page
      .getByRole("button", { name: "Close Workload comparison details" })
      .click();
    await openSimulationContext(page);
    await page
      .getByText("Warning details and valid responses", { exact: true })
      .click();
    const warning = page.getByLabel("Current warning and actions");
    await expect(warning).toContainText("only");
    await expect(warning).toContainText("Lower the reserve");
    await expect(warning).toContainText("lighter compatible modules");
    await expect(warning).toContainText(
      "the warning does not assume one sole cause",
    );

    await page
      .getByTestId("simulation-context")
      .locator(":scope > summary")
      .click();
    await page
      .getByRole("button", { name: "Open workload comparison" })
      .click();
    await page.getByRole("tab", { name: "Jobs comparison section 3" }).click();
    await page.getByLabel("Memory reserve percentage").fill("0");
    await expect(warning).toContainText(
      "needs 16.7 GB, but only 8 GB is usable of 8 GB total rig capacity; 0 GB (0%) is reserved",
    );
    await expect(warning).toContainText("Choose lighter compatible modules");
    await expect(warning).toContainText("lower-memory workload");
    await expect(warning).not.toContainText("Lower the reserve");
    await page
      .getByRole("button", { name: "Close Workload comparison details" })
      .click();

    await page.reload();
    await page.getByRole("button", { name: "Build" }).click();
    await placeLibraryModule(
      page,
      "quantized-model",
      "Quantized Model",
      "runtime",
    );
    await page.getByRole("button", { name: "Jobs" }).click();
    await page
      .getByRole("button", { name: "Open workload comparison" })
      .click();
    await page.getByRole("tab", { name: "Jobs comparison section 3" }).click();
    await page.getByLabel("Memory reserve percentage").fill("0");
    await page.getByLabel("Compute budget percentage").fill("100");
    await page.getByRole("tab", { name: "Jobs comparison section 1" }).click();
    await page.getByRole("button", { name: /Competition Training/ }).click();
    await page
      .getByRole("button", { name: "Close Workload comparison details" })
      .click();
    await openSimulationContext(page);
    await page
      .getByText("Warning details and valid responses", { exact: true })
      .click();
    await expect(warning).toContainText("Lower compute budget");
    await expect(warning).toContainText(
      "Module swaps mainly change memory, throughput, quality, and reliability in this toy—not heat directly",
    );
    await expect(warning).toContainText(
      "Animations control changes visuals only; it does not affect heat or simulation time",
    );
    await expect(warning).toContainText(
      "Throttling is predicted, not a certain hardware fault",
    );
  });

  test("keeps animation visual-only while bounded fast-forward advances work", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    await openHelpAndMotionSettings(page);
    await expect(
      page.getByText("Visual only; simulation time is unchanged.", {
        exact: true,
      }),
    ).toBeVisible();
    await openSimulationContext(page);
    const oneX = page.getByRole("button", { name: "1×" });
    await expect(oneX).toHaveAttribute("aria-pressed", "true");
    await openHelpAndMotionSettings(page);
    await page.getByRole("button", { name: "Animations on" }).click();
    await expect(
      page.getByRole("button", { name: "Animations off" }),
    ).toBeVisible();
    await expect(oneX).toHaveAttribute("aria-pressed", "true");

    await chooseSimulationSpeed(page, "16×");
    await page.getByRole("button", { name: "Jobs" }).click();
    await page.getByRole("button", { name: STARTER_QUEUE_NAME }).click();
    const settlement = page.locator(".settlement");
    await expect(settlement.getByTestId("settlement-overview")).toContainText(
      "Successful delivery",
      { timeout: 10_000 },
    );
    const accounting = settlement.getByTestId("settlement-accounting");
    await accounting.locator(":scope > summary").click();
    await expect(accounting).toContainText("1 completed · 0 failed.");
    await openSimulationContext(page);
    await expect(page.getByRole("button", { name: "16×" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
    expect(
      await page
        .getByRole("group", { name: "Time speed" })
        .getByRole("button")
        .allTextContents(),
    ).toEqual(["1×", "4×", "16×", "64×"]);
  });
});
