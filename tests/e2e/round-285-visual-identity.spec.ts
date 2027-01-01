import { mkdir } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import {
  applyCommand,
  createEstablishedScenarioState,
  sealSaveRecord,
  tick,
} from "../../src/simulation/engine";
import { dismissQuickStart } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const CAPTURE_DIR = "output/playwright/round-285-identity-after";

async function seed(page: Page, state: unknown) {
  await page.addInitScript(
    ({ key, serialized }) => {
      localStorage.setItem(key, serialized);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    { key: SAVE_KEY, serialized: JSON.stringify(state) },
  );
}

test.describe("round 285 visual identity and game feel", () => {
  test.beforeAll(async () => {
    await mkdir(CAPTURE_DIR, { recursive: true });
  });

  test("shows the real rig and installed modules as a persistent visual signature", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    const state = createEstablishedScenarioState(285_101);
    await seed(page, sealSaveRecord({ ...state }));
    await page.goto("/");
    await dismissQuickStart(page);

    const equipment = page.getByTestId("workstation-equipment");
    await expect(equipment).toHaveAttribute(
      "data-workstation-rig",
      "bedroom-cpu",
    );
    await expect(equipment).toHaveAttribute(
      "data-workstation-module-count",
      "5",
    );
    await expect(
      equipment.locator('[data-module-id="request-buffer"]'),
    ).toBeVisible();
    await expect(
      equipment.locator('[data-module-id="basic-cleaner"]'),
    ).toBeVisible();
    await expect(
      equipment.locator('[data-module-id="quantized-model"]'),
    ).toBeVisible();
    await expect(equipment).toContainText("BEDROOM CPU");
    await page.screenshot({
      path: `${CAPTURE_DIR}/starter-equipment-393.png`,
      animations: "disabled",
    });
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.screenshot({
      path: `${CAPTURE_DIR}/starter-equipment-1366.png`,
      animations: "disabled",
    });
  });

  test("changes the silhouette from real hardware and module state, then pulses only while processing", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    const source = createEstablishedScenarioState(285_102);
    const equipped = sealSaveRecord({
      ...source,
      ownedHardwareIds: [...source.ownedHardwareIds, "used-gpu"],
      hardwareId: "used-gpu",
      ownedModuleIds: [...source.ownedModuleIds, "precision-cleaner"],
      slots: source.slots.map((slot) =>
        slot.slotId === "prepare"
          ? { ...slot, moduleId: "precision-cleaner" }
          : slot,
      ),
      resources: { ...source.resources, money: 20 },
    });
    const queued = applyCommand(equipped, { type: "QUEUE_JOBS", count: 1 });
    const active = tick(queued, 1);
    await seed(page, sealSaveRecord({ ...active }));
    await page.goto("/");
    await dismissQuickStart(page);

    const equipment = page.getByTestId("workstation-equipment");
    await expect(equipment).toHaveAttribute("data-workstation-rig", "used-gpu");
    await expect(equipment).toContainText("GPU BENCH");
    await expect(
      equipment.locator('[data-module-id="precision-cleaner"]'),
    ).toBeVisible();
    await expect(equipment).toHaveAttribute(
      "data-workstation-equipment-state",
      "processing",
    );
    await expect(
      equipment.locator(".workstation-equipment-node.is-processing"),
    ).toHaveCount(4);
    await page.screenshot({
      path: `${CAPTURE_DIR}/active-gpu-equipment-393.png`,
      animations: "disabled",
    });

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    const reducedEquipment = page.getByTestId("workstation-equipment");
    await expect(reducedEquipment).toHaveClass(/is-processing/);
    await expect(
      reducedEquipment
        .locator(".workstation-equipment-node.is-processing")
        .first(),
    ).toHaveCSS("animation-name", "none");
    await page.screenshot({
      path: `${CAPTURE_DIR}/active-gpu-equipment-reduced-motion-393.png`,
      animations: "disabled",
    });
  });

  test("keeps the visual signature inside the narrow large-text deck", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 693 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const state = createEstablishedScenarioState(285_103);
    await seed(page, sealSaveRecord({ ...state }));
    await page.goto("/");
    await dismissQuickStart(page);
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "32px";
    });
    const equipment = page.getByTestId("workstation-equipment");
    await expect(equipment).toBeVisible();
    await expect(equipment.locator(".workstation-equipment-head b")).toHaveText(
      "BEDROOM CPU",
    );
    await expect(
      equipment.locator(".workstation-equipment-head b"),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: `${CAPTURE_DIR}/starter-equipment-large-320.png`,
      animations: "disabled",
    });
  });
});
