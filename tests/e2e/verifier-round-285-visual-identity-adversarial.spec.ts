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
      localStorage.setItem(key, serialized);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    { key: SAVE_KEY, serialized: JSON.stringify(state) },
  );
}

async function assertDeck(page: Page) {
  await expect
    .poll(() =>
      page
        .locator(".app-scroll-region")
        .evaluate((node) => [
          node.scrollHeight - node.clientHeight,
          document.documentElement.scrollWidth - innerWidth,
        ]),
    )
    .toEqual([0, 0]);
}

test.describe("round 285 independent visual identity checks", () => {
  test("keeps the physical rig inside the fixed deck at supported phone scales", async ({
    page,
  }) => {
    const state = createEstablishedScenarioState(285_201);
    await seed(page, sealSaveRecord({ ...state }));

    for (const viewport of [
      { width: 393, height: 742 },
      { width: 320, height: 693 },
    ]) {
      await page.setViewportSize(viewport);
      await page.goto("/");
      await dismissQuickStart(page);
      for (const large of [false, true]) {
        await page.evaluate((isLarge) => {
          document.documentElement.style.fontSize = isLarge ? "32px" : "16px";
          document.documentElement.dataset.textScale = isLarge ? "large" : "";
        }, large);
        const hero = page.getByTestId("workstation-hero");
        const equipment = page.getByTestId("workstation-equipment");
        await expect(equipment).toHaveAttribute("role", "img");
        await expect(equipment).toHaveAttribute(
          "aria-label",
          /mini PC\. 5 installed modules\./,
        );
        const bounds = await page.evaluate(() => {
          const hero = document.querySelector<HTMLElement>(
            '[data-testid="workstation-hero"]',
          )!;
          const equipment = document.querySelector<HTMLElement>(
            '[data-testid="workstation-equipment"]',
          )!;
          const heroBox = hero.getBoundingClientRect();
          const equipmentBox = equipment.getBoundingClientRect();
          return {
            inside:
              equipmentBox.left >= heroBox.left - 1 &&
              equipmentBox.right <= heroBox.right + 1 &&
              equipmentBox.top >= heroBox.top - 1 &&
              equipmentBox.bottom <= heroBox.bottom + 1,
            pointerEvents: getComputedStyle(equipment).pointerEvents,
          };
        });
        expect(bounds.inside).toBe(true);
        expect(bounds.pointerEvents).toBe("none");
        await assertDeck(page);
      }
    }
  });

  test("keeps processing animation event-bound and removes it for reduced motion", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    const source = createEstablishedScenarioState(285_202);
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
    });
    const active = tick(
      applyCommand(equipped, { type: "QUEUE_JOBS", count: 1 }),
      1,
    );
    await seed(page, sealSaveRecord({ ...active }));
    await page.goto("/");
    await dismissQuickStart(page);
    const equipment = page.getByTestId("workstation-equipment");
    await expect(equipment).toHaveAttribute(
      "data-workstation-equipment-state",
      "processing",
    );
    await expect
      .poll(async () =>
        equipment
          .locator(".hardware-fan-blades")
          .evaluateAll((nodes) =>
            nodes.map((node) => getComputedStyle(node).animationName),
          ),
      )
      .toEqual(["hardware-fan-spin", "hardware-fan-spin"]);
    await expect
      .poll(() =>
        equipment
          .locator(".hardware-module-light")
          .first()
          .evaluate((node) => getComputedStyle(node).animationName),
      )
      .toBe("hardware-module-pulse");

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    await expect
      .poll(async () =>
        equipment
          .locator(".hardware-fan-blades")
          .evaluateAll((nodes) =>
            nodes.map((node) => getComputedStyle(node).animationName),
          ),
      )
      .toEqual(["none", "none"]);
    await expect
      .poll(() =>
        equipment
          .locator(".hardware-module-light")
          .first()
          .evaluate((node) => getComputedStyle(node).animationName),
      )
      .toBe("none");
  });

  test("keeps purchase feedback transient while ownership persists", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 693 });
    await seed(
      page,
      sealSaveRecord({
        ...createEstablishedScenarioState(285_203),
        resources: {
          ...createEstablishedScenarioState(285_203).resources,
          money: 20,
        },
      }),
    );
    await page.goto("/");
    await dismissQuickStart(page);
    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("button", { name: "Upgrades", exact: true })
      .click();
    await page.getByRole("tab", { name: "Upgrades section 4" }).click();
    const bench = page.getByTestId("upgrade-hardware-bench");
    const art = page.getByTestId("upgrade-hardware-bench-art");
    await expect(art).toHaveAttribute("data-purchase-feedback-key", "idle");
    await expect(bench).toBeVisible();
    await assertDeck(page);
    await page.getByRole("button", { name: /Buy Used 12 GB GPU for/ }).click();
    await expect(page.getByTestId("progress-toast")).toHaveAttribute(
      "data-progress-kind",
      "upgrade",
    );
    await expect(art).not.toHaveAttribute("data-purchase-feedback-key", "idle");
    await page.reload();
    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("button", { name: "Upgrades", exact: true })
      .click();
    await page.getByRole("tab", { name: "Upgrades section 4" }).click();
    await expect(
      page.getByTestId("upgrade-hardware-bench-art"),
    ).toHaveAttribute("data-purchase-feedback-key", "idle");
    await expect(page.getByTestId("upgrade-hardware-bench")).toBeVisible();
  });

  test("keeps the local equipment signature through an offline shell reload", async ({
    page,
    context,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    await seed(
      page,
      sealSaveRecord({ ...createEstablishedScenarioState(285_204) }),
    );
    await page.goto("/");
    await dismissQuickStart(page);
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
    await expect(page.getByTestId("workstation-equipment")).toHaveAttribute(
      "aria-label",
      /mini PC\. 5 installed modules\./,
    );
    await expect(page.getByTestId("workstation-equipment")).toBeVisible();
    await context.setOffline(false);
  });
});
