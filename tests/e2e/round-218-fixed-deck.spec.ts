import { expect, test } from "@playwright/test";
import {
  applyCommand,
  createEstablishedScenarioState,
  sealSaveRecord,
  tick,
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

test("keeps flow in dispatch and exposes full impact through Compare", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  const source = tick(
    applyCommand(createEstablishedScenarioState(219_221), {
      type: "QUEUE_JOBS",
      count: 1,
    }),
    1,
  );
  await page.addInitScript(
    ({ key, serialized }) => {
      localStorage.setItem(key, serialized);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    {
      key: SAVE_KEY,
      serialized: JSON.stringify(
        sealSaveRecord({
          ...source,
          resources: { ...source.resources, money: 4.5 },
        }),
      ),
    },
  );
  await page.goto("/");

  const flow = page.getByTestId("pipeline-flow");
  await expect(flow).toBeVisible();
  await expect(flow.locator("..")).toHaveClass(/dispatch-strip/);
  expect(await page.locator(".pipeline-panel > .pipeline-flow").count()).toBe(
    0,
  );
  const dispatch = page.locator(".dispatch-strip");
  await expect(dispatch.locator(".pipeline-flow-packet")).toBeVisible();
  const navTop = (await page.locator(".bottom-nav").boundingBox())!.y;
  const panel = await page.locator(".pipeline-panel").boundingBox();
  expect(panel!.y + panel!.height).toBeLessThanOrEqual(navTop + 1);

  await page.getByRole("button", { name: "Upgrades", exact: true }).click();
  await page
    .getByRole("tab", { name: "Upgrades section 5", exact: true })
    .click();
  const card = page
    .locator(".upgrade-inventory-section.available .upgrade-card")
    .filter({ hasText: "Precision Cleaner" })
    .first();
  const compare = card.getByText("Compare module details and tradeoffs", {
    exact: true,
  });
  await expect(compare).toBeVisible();
  const compareBox = (await compare.boundingBox())!;
  expect(compareBox.height).toBeGreaterThanOrEqual(44);
  expect(
    await compare.evaluate(
      (element) => getComputedStyle(element, "::after").content,
    ),
  ).toBe('"Compare"');

  await compare.click();
  const details = card.locator(".upgrade-impact-details");
  await expect(details).toBeVisible();
  for (const label of [
    "Throughput",
    "Reliability",
    "Cost",
    "Latency",
    "Memory",
    "Predicted quality",
  ]) {
    await expect(details).toContainText(label);
  }
  await page.screenshot({
    path: "output/playwright/round-217/upgrade-impact-details-320.png",
    animations: "disabled",
    fullPage: true,
  });
  expect(await card.locator(".upgrade-impact > details").count()).toBe(0);
});
