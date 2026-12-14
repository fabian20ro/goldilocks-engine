import { expect, test } from "@playwright/test";
import {
  openJobsComparison,
  openSimulationContext,
  placeLibraryModule,
  settleStarterJob,
} from "./helpers";

test.describe("verifier round 009 comprehension boundaries", () => {
  test("Quick Start explicitly maps thermal pressure to its valid control", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    await page.goto("/");

    const tutorial = page.getByTestId("quick-start");
    await expect(tutorial).toBeVisible();
    await expect(tutorial).toContainText(
      /thermal[^.]*compute budget|compute budget[^.]*thermal/i,
    );
  });

  test("memory guidance does not advise lowering an already-zero reserve", async ({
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
    await openJobsComparison(page, 3);
    const policy = page.getByRole("region", {
      name: "Workload comparison details",
    });
    await policy.getByLabel("Memory reserve percentage").fill("0");
    await page
      .getByRole("button", { name: "Close Workload comparison details" })
      .click();
    await openJobsComparison(page);
    await page.getByRole("button", { name: /Long Document/ }).click();
    await page
      .getByRole("button", { name: "Close Workload comparison details" })
      .click();

    await openJobsComparison(page, 3);
    const policyAfterChoice = page.getByRole("region", {
      name: "Workload comparison details",
    });
    await expect(
      policyAfterChoice.getByLabel("Memory reserve percentage"),
    ).toHaveValue("0");
    await page
      .getByRole("button", { name: "Close Workload comparison details" })
      .click();
    const simulationContextAfterChoice = await openSimulationContext(page);
    const warning = simulationContextAfterChoice.getByLabel(
      "Current warning and actions",
    );
    await expect(warning).toContainText("Memory limit exceeded");
    await expect(warning).not.toContainText("Lower the reserve");
  });
});
