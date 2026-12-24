import { mkdir } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import {
  applyCommand,
  createEstablishedScenarioState,
  sealSaveRecord,
  tick,
} from "../../src/simulation/engine";
import { dismissQuickStart } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";

async function seed(
  page: Parameters<typeof dismissQuickStart>[0],
  state: unknown,
) {
  await page.addInitScript(
    ({ key, serialized }) => {
      localStorage.setItem(key, serialized);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    { key: SAVE_KEY, serialized: JSON.stringify(state) },
  );
}

test.describe("round 217 pipeline flow and upgrade impact", () => {
  test.beforeAll(async () => {
    await mkdir("output/playwright/round-217", { recursive: true });
  });

  test("tracks an active task through the ordered rail and freezes when paused", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    const queued = applyCommand(createEstablishedScenarioState(217_101), {
      type: "QUEUE_JOBS",
      count: 1,
    });
    const active = tick(queued, 1);
    await seed(page, sealSaveRecord({ ...active }));
    await page.goto("/");
    await dismissQuickStart(page);

    const flow = page.getByTestId("pipeline-flow");
    await expect(flow).toBeVisible();
    await expect(flow).toHaveAttribute("data-flow-stage", /.+/);
    await expect(flow.locator(".pipeline-flow-packet")).toBeVisible();
    await expect(flow).toContainText(/%/);
    await page.screenshot({
      path: "output/playwright/round-217/pipeline-flow-393.png",
      animations: "disabled",
      fullPage: true,
    });
    await page.setViewportSize({ width: 320, height: 693 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: "output/playwright/round-217/pipeline-flow-320.png",
      animations: "disabled",
      fullPage: true,
    });

    const paused = { ...active, jobs: { ...active.jobs, paused: true } };
    await seed(page, sealSaveRecord(paused));
    await page.reload();
    await expect(flow).toHaveClass(/is-paused/);
    await expect(flow).toHaveClass(/is-still/);
  });

  test("shows a same-workload before/after projection and separates purchase from installation", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    const source = createEstablishedScenarioState(217_102);
    await seed(
      page,
      sealSaveRecord({
        ...source,
        resources: { ...source.resources, money: 4.5 },
      }),
    );
    await page.goto("/");
    await dismissQuickStart(page);
    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("button", { name: "Upgrades", exact: true })
      .click();
    await page
      .getByRole("tab", { name: "Upgrades section 5", exact: true })
      .click();

    const preview = page
      .getByTestId("upgrade-impact-preview")
      .filter({ has: page.getByText("→ Prepare") })
      .first();
    await expect(preview).toBeVisible();
    await expect(preview).toContainText("Throughput");
    await expect(preview).toContainText("→");
    await expect(preview).toContainText("Same workload");
    await page.screenshot({
      path: "output/playwright/round-217/upgrade-impact-393.png",
      animations: "disabled",
      fullPage: true,
    });
    await preview.scrollIntoViewIfNeeded();
    await preview.screenshot({
      path: "output/playwright/round-217/upgrade-impact-card-393.png",
      animations: "disabled",
    });
    await page.setViewportSize({ width: 320, height: 693 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: "output/playwright/round-217/upgrade-impact-320.png",
      animations: "disabled",
      fullPage: true,
    });
    await page.setViewportSize({ width: 393, height: 742 });

    await page
      .getByRole("button", { name: /Buy Precision Cleaner for/ })
      .click();
    const purchaseToast = page.getByTestId("progress-toast");
    await expect(purchaseToast).toHaveAttribute(
      "data-progress-kind",
      "upgrade",
    );
    await expect(purchaseToast).toContainText("Ownership changed");

    await page
      .getByRole("button", { name: "Place Precision Cleaner in Build" })
      .click();
    await expect(page.getByTestId("pipeline-flow")).toBeVisible();
    await page.getByRole("button", { name: "Snap here" }).first().click();
    const installToast = page.getByTestId("progress-toast");
    await expect(installToast).toContainText("throughput");
    await expect(installToast).toContainText("→");
  });
});
