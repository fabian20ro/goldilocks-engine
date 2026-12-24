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

test.describe("round 219 independent lifecycle probes", () => {
  for (const viewport of [
    { width: 320, height: 693 },
    { width: 393, height: 742 },
  ]) {
    for (const rootSize of [16, 32]) {
      test(`keeps flow and impact actionable at ${viewport.width}px/${rootSize}px`, async ({
        page,
      }) => {
        await page.setViewportSize(viewport);
        await page.emulateMedia({ reducedMotion: "reduce" });
        const queued = applyCommand(createEstablishedScenarioState(219_101), {
          type: "QUEUE_JOBS",
          count: 1,
        });
        const active = tick(queued, 1);
        await seed(
          page,
          sealSaveRecord({
            ...active,
            resources: { ...active.resources, money: 4.5 },
          }),
        );
        await page.goto("/");
        await dismissQuickStart(page);
        await page.evaluate((size) => {
          document.documentElement.style.fontSize = `${size}px`;
        }, rootSize);

        const nav = page.locator(".bottom-nav");
        const navBox = (await nav.boundingBox())!;
        await page.getByRole("button", { name: "Build", exact: true }).click();
        const panel = page.getByTestId("pipeline-panel");
        const panelBox = (await panel.boundingBox())!;
        expect(panelBox.y + panelBox.height).toBeLessThanOrEqual(navBox.y + 1);
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth - window.innerWidth,
          ),
        ).toBeLessThanOrEqual(1);
        const flow = page.getByTestId("pipeline-flow");
        await expect(flow).toHaveClass(/still/);
        const flowReport = await flow.evaluate((element) => {
          const track = element.querySelector<HTMLElement>(
            ".pipeline-flow-track",
          )!;
          const packet = element.querySelector<HTMLElement>(
            ".pipeline-flow-packet",
          )!;
          return {
            packetInsideTrack:
              packet.getBoundingClientRect().left >=
                track.getBoundingClientRect().left - 2 &&
              packet.getBoundingClientRect().right <=
                track.getBoundingClientRect().right + 2,
            animation: getComputedStyle(packet).transitionDuration,
          };
        });
        expect(flowReport.packetInsideTrack).toBe(true);
        expect(flowReport.animation).toBe("0s");

        await page
          .getByRole("button", { name: "Upgrades", exact: true })
          .click();
        await page
          .getByRole("tab", { name: "Upgrades section 5", exact: true })
          .click();
        const card = page
          .locator(".upgrade-inventory-section.available .upgrade-card")
          .first();
        const impact = card.locator(".upgrade-impact");
        await expect(impact).toBeVisible();
        const impactBox = (await impact.boundingBox())!;
        expect(impactBox.x).toBeGreaterThanOrEqual(-1);
        expect(impactBox.x + impactBox.width).toBeLessThanOrEqual(
          viewport.width + 1,
        );
        const compare = card.locator(".upgrade-details summary");
        const compareBox = (await compare.boundingBox())!;
        expect(compareBox.height).toBeGreaterThanOrEqual(44);
        const cardBox = (await card.boundingBox())!;
        expect(compareBox.y + compareBox.height).toBeLessThanOrEqual(
          cardBox.y + cardBox.height + 1,
        );
        await compare.click();
        const details = card.locator(".upgrade-impact-details");
        await expect(details).toBeVisible();
        const detailsBox = (await details.boundingBox())!;
        expect(detailsBox.x).toBeGreaterThanOrEqual(-1);
        expect(detailsBox.x + detailsBox.width).toBeLessThanOrEqual(
          viewport.width + 1,
        );
        await page.reload();
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth - window.innerWidth,
          ),
        ).toBeLessThanOrEqual(1);
      });
    }
  }
});
