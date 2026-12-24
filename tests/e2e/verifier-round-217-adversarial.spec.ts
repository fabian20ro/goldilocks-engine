import { expect, test, type Page } from "@playwright/test";
import {
  applyCommand,
  createEstablishedScenarioState,
  sealSaveRecord,
  tick,
} from "../../src/simulation/engine";
import { dismissQuickStart } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";

async function seed(page: Page, state: unknown) {
  await page.addInitScript(
    ({ key, serialized }) => {
      localStorage.clear();
      localStorage.setItem(key, serialized);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    { key: SAVE_KEY, serialized: JSON.stringify(state) },
  );
}

test.describe("round 217 independent pipeline probes", () => {
  test("keeps a paused packet truthful and contained at 320px with large text and reduced motion", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 693 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const queued = applyCommand(createEstablishedScenarioState(217_301), {
      type: "QUEUE_JOBS",
      count: 1,
    });
    const active = tick(queued, 1);
    await seed(
      page,
      sealSaveRecord({ ...active, jobs: { ...active.jobs, paused: true } }),
    );
    await page.goto("/");
    await dismissQuickStart(page);
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "32px";
    });
    await expect(page.locator("html")).toHaveAttribute(
      "data-text-scale",
      "large",
    );

    const flow = page.getByTestId("pipeline-flow");
    await expect(flow).toHaveClass(/is-paused/);
    await expect(flow).toHaveClass(/is-still/);
    await expect(flow.locator(".pipeline-flow-packet")).toBeVisible();
    const report = await flow.evaluate((element) => {
      const track = element.querySelector<HTMLElement>(".pipeline-flow-track")!;
      const packet = element.querySelector<HTMLElement>(
        ".pipeline-flow-packet",
      )!;
      const rail = element.querySelector<HTMLElement>(".pipeline-flow-rail")!;
      return {
        packetInsideTrack:
          packet.getBoundingClientRect().left >=
            track.getBoundingClientRect().left - 2 &&
          packet.getBoundingClientRect().right <=
            track.getBoundingClientRect().right + 2,
        railAnimation: getComputedStyle(rail, "::after").animationName,
        packetTransition: getComputedStyle(packet).transitionDuration,
        documentOverflow:
          document.documentElement.scrollWidth - window.innerWidth,
      };
    });
    expect(report.packetInsideTrack).toBe(true);
    expect(report.railAnimation).toBe("none");
    expect(report.packetTransition).toBe("0s");
    expect(report.documentOverflow).toBeLessThanOrEqual(1);
  });

  test("shows only a projection at large text and leaves purchase unequipped after reload", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 693 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const source = createEstablishedScenarioState(217_302);
    await seed(
      page,
      sealSaveRecord({
        ...source,
        resources: { ...source.resources, money: 4.5 },
      }),
    );
    await page.goto("/");
    await dismissQuickStart(page);
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "32px";
    });
    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("button", { name: "Upgrades", exact: true })
      .click();
    await page
      .getByRole("tab", { name: "Upgrades section 5", exact: true })
      .click();
    const preview = page
      .getByTestId("upgrade-impact-preview")
      .filter({ hasText: "Prepare" })
      .first();
    await expect(preview).toBeVisible();
    const before = await page.evaluate(
      (key) => localStorage.getItem(key),
      SAVE_KEY,
    );
    const visibleRows = await preview
      .locator(":scope .upgrade-impact-row:visible")
      .count();
    expect(visibleRows).toBeGreaterThanOrEqual(2);
    await expect(
      preview.locator(".upgrade-impact-values").first(),
    ).toContainText("→");
    const previewGeometry = await preview.evaluate((element) => ({
      right: element.getBoundingClientRect().right,
      viewport: window.innerWidth,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    }));
    expect(previewGeometry.right).toBeLessThanOrEqual(
      previewGeometry.viewport + 1,
    );
    expect(previewGeometry.overflow).toBeLessThanOrEqual(1);

    await page
      .getByRole("button", { name: /Buy Precision Cleaner for/ })
      .click();
    await expect(page.getByTestId("progress-toast")).toContainText(
      "Ownership changed",
    );
    const afterPurchase = await page.evaluate(
      (key) => localStorage.getItem(key),
      SAVE_KEY,
    );
    expect(afterPurchase).not.toBe(before);
    const parsed = JSON.parse(afterPurchase!) as {
      ownedModuleIds: string[];
      slots: { moduleId: string | null }[];
    };
    expect(parsed.ownedModuleIds).toContain("precision-cleaner");
    expect(
      parsed.slots.some((slot) => slot.moduleId === "precision-cleaner"),
    ).toBe(false);
    await page.reload();
    expect(
      await page.evaluate(
        (key) => document.documentElement.scrollWidth - window.innerWidth,
        SAVE_KEY,
      ),
    ).toBeLessThanOrEqual(1);
    expect(
      await page.evaluate((key) => {
        const value = JSON.parse(localStorage.getItem(key)!);
        return value.slots.some(
          (slot: { moduleId: string | null }) =>
            slot.moduleId === "precision-cleaner",
        );
      }, SAVE_KEY),
    ).toBe(false);
  });

  test("names the failure origin when the pipeline has stopped", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    let failed = createEstablishedScenarioState(217_303);
    failed = applyCommand(failed, {
      type: "SET_WORKLOAD",
      workloadId: "long-document",
    });
    failed = applyCommand(failed, {
      type: "PLACE_MODULE",
      moduleId: "full-model",
      slotId: "runtime",
    });
    failed = applyCommand(failed, { type: "QUEUE_JOBS", count: 1 });
    failed = tick(failed, 60);
    expect(failed.failedModuleId).not.toBeNull();
    await seed(
      page,
      sealSaveRecord(failed as unknown as Record<string, unknown>),
    );
    await page.goto("/");
    await dismissQuickStart(page);
    const flow = page.getByTestId("pipeline-flow");
    await expect(flow).toHaveClass(/is-failed/);
    await expect(flow).toContainText("Stopped at");
    await expect(flow).toContainText("constraint");
  });
});
