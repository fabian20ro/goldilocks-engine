import { expect, test, type Page } from "@playwright/test";
import {
  chooseSimulationSpeed,
  dismissQuickStart,
  openHelpAndMotionSettings,
} from "./helpers";

async function openGame(page: Page) {
  await page.goto("/");
  await dismissQuickStart(page);
}

async function placeModule(page: Page, moduleName: string, slotId: string) {
  const drawer = page.getByRole("dialog", { name: "Build module drawer" });
  if ((await drawer.count()) === 0 || !(await drawer.isVisible()))
    await page.getByRole("button", { name: "Open module drawer" }).click();
  const module = page.getByRole("button", {
    name: new RegExp(`^${moduleName}\\.`),
  });
  if ((await module.count()) === 0)
    await page.getByRole("button", { name: "Show every module (17)" }).click();
  await module.click();
  await page
    .getByRole("button", { name: `Place ${moduleName} in Build` })
    .click();
  await page
    .getByTestId(`slot-${slotId}`)
    .getByRole("button", { name: "Snap here" })
    .click();
}

async function observeStarterSettlement(page: Page) {
  await page.getByRole("button", { name: "Jobs" }).click();
  await page
    .getByRole("button", { name: "Queue one safe Interactive Chat job" })
    .click();
  await chooseSimulationSpeed(page, "64×");
  await expect(page.getByTestId("first-session-guide")).toContainText(
    "step 3 of 3",
    { timeout: 10_000 },
  );
}

async function assertPortraitIntegrity(page: Page) {
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    scroll: document.documentElement.scrollWidth,
  }));
  expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.viewport);
  const smallTargets = await page
    .locator("button:visible")
    .evaluateAll((buttons) =>
      buttons
        .map((button) => {
          const box = button.getBoundingClientRect();
          return {
            label:
              button.getAttribute("aria-label") || button.textContent?.trim(),
            width: box.width,
            height: box.height,
          };
        })
        .filter((box) => box.width < 44 || box.height < 44),
    );
  expect(smallTargets).toEqual([]);
}

test.describe("portrait pipeline acceptance", () => {
  for (const width of [320, 393]) {
    test(`renders and remains reachable at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 742 });
      await openGame(page);
      await expect(
        page.getByRole("heading", { name: "Goldilocks Engine" }),
      ).toBeVisible();
      await expect(page.getByTestId("pipeline")).toBeVisible();
      await assertPortraitIntegrity(page);
      await page.getByRole("button", { name: "Jobs" }).click();
      await expect(
        page.getByRole("heading", { name: "Workloads" }),
      ).toBeVisible();
      await assertPortraitIntegrity(page);
    });
  }

  test("supports one-handed tap placement, branching, queueing, and comparison", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    await openGame(page);
    await observeStarterSettlement(page);
    await page.getByRole("button", { name: "Build" }).click();
    await placeModule(page, "Robust Evaluation", "verify");
    await expect(page.getByTestId("slot-verify")).toContainText(
      "Robust Evaluation",
    );
    await page
      .getByRole("button", { name: /Toggle shadow evaluation/ })
      .click();
    await expect(
      page.getByRole("button", { name: /Toggle shadow evaluation/ }),
    ).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "Jobs" }).click();
    await page.getByRole("button", { name: "Queue 10" }).click();
    await page.getByRole("button", { name: "Build" }).click();
    await expect(page.getByLabel(/jobs queued at bottleneck/)).toBeVisible();
    await page.getByRole("button", { name: "Inspect", exact: true }).click();
    await page.getByTestId("surface-pager").getByRole("tab").nth(1).click();
    await expect(page.getByRole("table")).toContainText("Evaluation coverage");
    await expect(page.getByRole("table")).toContainText("Before branch change");
  });

  test("shows a queue above the module that actually limits throughput", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    await openGame(page);
    await observeStarterSettlement(page);
    await page.getByRole("button", { name: "Build" }).click();
    await placeModule(page, "Robust Evaluation", "verify");
    await page.getByRole("button", { name: "Jobs" }).click();
    await page.getByRole("button", { name: "Queue 10" }).click();
    await page.getByRole("button", { name: "Build" }).click();

    await expect(page.getByText("module throughput")).toBeVisible();
    await expect(
      page.getByTestId("slot-verify").getByLabel(/jobs queued at bottleneck/),
    ).toBeVisible();
  });

  test("supports pointer drag and compatible active-module reordering", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 900 });
    await openGame(page);
    const source = page
      .getByTestId("slot-prepare")
      .locator('[data-module-id="basic-cleaner"]');
    const destination = page.getByTestId("slot-runtime");
    await source.scrollIntoViewIfNeeded();
    await destination.scrollIntoViewIfNeeded();
    const from = await source.boundingBox();
    const to = await destination.boundingBox();
    expect(from).not.toBeNull();
    expect(to).not.toBeNull();
    await page.mouse.move(
      from!.x + from!.width / 2,
      from!.y + from!.height / 2,
    );
    await page.mouse.down();
    await page.mouse.move(to!.x + to!.width / 2, to!.y + to!.height / 2, {
      steps: 8,
    });
    await page.mouse.up();
    await expect(page.getByTestId("slot-runtime")).toContainText(
      "Basic Cleaner",
    );
    await expect(page.getByTestId("slot-prepare")).toContainText(
      "Quantized Model",
    );
    await expect(
      page.getByTestId("simulation-context").locator(":scope > summary"),
    ).toContainText("Pipeline order anomaly");
  });

  test("supports touch drag between compatible active slots", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 900 });
    await openGame(page);
    const source = page
      .getByTestId("slot-prepare")
      .locator('[data-module-id="basic-cleaner"]');
    const destination = page.getByTestId("slot-runtime");
    await source.scrollIntoViewIfNeeded();
    await destination.scrollIntoViewIfNeeded();
    const from = await source.boundingBox();
    const to = await destination.boundingBox();
    expect(from).not.toBeNull();
    expect(to).not.toBeNull();

    const session = await page.context().newCDPSession(page);
    const start = {
      x: from!.x + from!.width / 2,
      y: from!.y + from!.height / 2,
    };
    const end = { x: to!.x + to!.width / 2, y: to!.y + to!.height / 2 };
    await session.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ ...start, id: 1 }],
    });
    for (let step = 1; step <= 8; step += 1) {
      await session.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [
          {
            x: start.x + ((end.x - start.x) * step) / 8,
            y: start.y + ((end.y - start.y) * step) / 8,
            id: 1,
          },
        ],
      });
    }
    await session.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });

    await expect(page.getByTestId("slot-runtime")).toContainText(
      "Basic Cleaner",
    );
    await expect(page.getByTestId("slot-prepare")).toContainText(
      "Quantized Model",
    );
  });

  test("makes failure propagation legible and permits recovery", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    await openGame(page);
    await observeStarterSettlement(page);
    await page.getByRole("button", { name: "Build" }).click();
    await placeModule(page, "Full Precision Model", "runtime");
    await page.getByRole("button", { name: "Jobs" }).click();
    await page
      .getByRole("button", { name: "Open workload comparison" })
      .click();
    await page.getByRole("button", { name: /Long Document/ }).click();
    await page
      .getByRole("button", { name: /Close Workload comparison details/ })
      .click();
    await chooseSimulationSpeed(page, "16×");
    await page.getByRole("button", { name: "Queue 1", exact: true }).click();
    await page.getByRole("button", { name: "Build" }).click();
    await expect(
      page.getByTestId("simulation-context").locator(":scope > summary"),
    ).toContainText("Memory limit exceeded");
    await expect(page.getByText("FAULT ORIGIN")).toBeVisible({
      timeout: 12_000,
    });
    await expect(page.getByText("OUTPUT REJECTED").first()).toBeVisible();
    await placeModule(page, "Quantized Model", "runtime");
    await expect(page.getByText("FAULT ORIGIN")).toHaveCount(0);
  });

  test("persists player-authored presets across reload", async ({ page }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    await openGame(page);
    await page.getByRole("button", { name: "Inspect", exact: true }).click();
    await page.getByTestId("surface-pager").getByRole("tab").nth(2).click();
    await page.getByRole("button", { name: "Save current" }).click();
    await expect(
      page.getByRole("button", { name: "Load Preset 1" }),
    ).toBeVisible();
    await page.reload();
    await page.getByRole("button", { name: "Inspect", exact: true }).click();
    await page.getByTestId("surface-pager").getByRole("tab").nth(2).click();
    await expect(
      page.getByRole("button", { name: "Load Preset 1" }),
    ).toBeVisible();
  });

  test("recovers from structurally malformed persisted presets", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));
    await page.addInitScript(() => {
      localStorage.setItem(
        "goldilocks-pipeline-presets-v1",
        JSON.stringify([
          {
            id: "corrupt",
            name: "Corrupt preset",
            slots: [{ slotId: "runtime", moduleId: "unknown-runtime-module" }],
            workloadId: "unknown-workload",
            branchEnabled: false,
            computeAllocation: null,
            memoryReserve: null,
          },
        ]),
      );
    });
    await openGame(page);
    await page.getByRole("button", { name: "Inspect", exact: true }).click();
    const corruptPreset = page.getByRole("button", {
      name: /Corrupt preset/,
    });
    if (await corruptPreset.isVisible()) await corruptPreset.click();
    await page.getByRole("button", { name: "Jobs" }).click();
    await observeStarterSettlement(page);
    await page.getByRole("button", { name: "Queue 10" }).click();
    await page.getByRole("button", { name: "Build" }).click();
    await expect(page.getByLabel(/jobs queued at bottleneck/)).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test("honors reduced motion and remains usable at 150% text scale", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 320, height: 742 });
    await openGame(page);
    await openHelpAndMotionSettings(page);
    await expect(
      page.getByRole("button", { name: "Animations off" }),
    ).toBeVisible();
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "24px";
    });
    await expect(page.getByRole("button", { name: "Jobs" })).toBeVisible();
    const horizontalOverflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth,
    );
    expect(horizontalOverflow).toBe(false);
  });

  test("reloads the visited application shell while offline", async ({
    page,
    context,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    await openGame(page);
    await page
      .locator("html[data-offline-ready='true']")
      .waitFor({ timeout: 15_000 });
    await expect
      .poll(() =>
        page.evaluate(() => Boolean(navigator.serviceWorker.controller)),
      )
      .toBe(true);
    await context.setOffline(true);
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(
      page.getByRole("heading", { name: "Goldilocks Engine" }),
    ).toBeVisible();
    await context.setOffline(false);
  });
});
