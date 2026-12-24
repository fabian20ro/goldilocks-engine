import { expect, test } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";

test.describe.configure({ timeout: 60_000 });

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  for (const rootSize of [16, 32]) {
    test(`keeps the compact deck bounded at ${viewport.width}px/${rootSize}px`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.addInitScript(
        ({ key, serialized }) => {
          localStorage.setItem(key, serialized);
          localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
        },
        {
          key: SAVE_KEY,
          serialized: JSON.stringify(
            sealSaveRecord({
              ...createEstablishedScenarioState(218_201),
              resources: {
                ...createEstablishedScenarioState(218_201).resources,
                money: 4.5,
              },
            }),
          ),
        },
      );
      await page.goto("/");
      if (rootSize !== 16) {
        await page.evaluate((size) => {
          document.documentElement.style.fontSize = `${size}px`;
        }, rootSize);
      }

      const navigation = page.locator(".bottom-nav");
      const navigationTop = (await navigation.boundingBox())!.y;
      await page.getByRole("button", { name: "Build", exact: true }).click();
      const buildPanel = page.locator(".build-content > .pipeline-panel");
      const buildBox = (await buildPanel.boundingBox())!;
      expect(buildBox.y + buildBox.height).toBeLessThanOrEqual(
        navigationTop + 1,
      );
      for (const module of await page
        .locator(".build-content > .pipeline-panel .module-card")
        .all()) {
        const box = await module.boundingBox();
        if (box)
          expect(box.y + box.height).toBeLessThanOrEqual(navigationTop + 1);
      }

      await page.getByRole("button", { name: "Upgrades", exact: true }).click();
      await page
        .getByRole("tab", { name: "Upgrades section 5", exact: true })
        .click();
      const impact = page
        .locator(".upgrade-inventory-section.available .upgrade-impact")
        .first();
      await expect(impact).toBeVisible();
      const impactBox = (await impact.boundingBox())!;
      expect(impactBox.x).toBeGreaterThanOrEqual(-1);
      expect(impactBox.x + impactBox.width).toBeLessThanOrEqual(
        viewport.width + 1,
      );

      const card = impact.locator("..");
      const cardBox = (await card.boundingBox())!;
      const detailBox = (await card
        .locator(".upgrade-details summary")
        .boundingBox())!;
      const actionBox = (await card
        .locator(
          "button.purchase-action, button.equip-action, button.owned-action",
        )
        .first()
        .boundingBox())!;
      expect(detailBox.y + detailBox.height).toBeLessThanOrEqual(
        cardBox.y + cardBox.height + 1,
      );
      expect(actionBox.y + actionBox.height).toBeLessThanOrEqual(
        cardBox.y + cardBox.height + 1,
      );
      expect(actionBox.x + actionBox.width).toBeLessThanOrEqual(
        cardBox.x + cardBox.width + 1,
      );
    });
  }
}
