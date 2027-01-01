import { expect, test, type Page } from "@playwright/test";
import {
  applyCommand,
  createEstablishedScenarioState,
  sealSaveRecord,
  tick,
} from "../../src/simulation/engine";
import type { SimulationState } from "../../src/simulation/types";
import { dismissQuickStart } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";

async function seed(page: Page, state: SimulationState) {
  await page.addInitScript(
    ({ key, serialized }) => {
      localStorage.setItem(key, serialized);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    {
      key: SAVE_KEY,
      serialized: JSON.stringify(
        sealSaveRecord(state as unknown as Record<string, unknown>),
      ),
    },
  );
}

async function assertNoDocumentOverflow(page: Page) {
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          document.documentElement.scrollWidth <= innerWidth &&
          document.documentElement.scrollHeight <= innerHeight,
      ),
    )
    .toBe(true);
}

test.describe("round 286 independent Living Workshop probes", () => {
  test("keeps the registered layer bounded at both supported portraits and large text", async ({
    page,
  }) => {
    for (const viewport of [
      { width: 320, height: 693 },
      { width: 393, height: 742 },
    ]) {
      await page.setViewportSize(viewport);
      const state = createEstablishedScenarioState(286_101 + viewport.width);
      await seed(page, state);
      await page.goto("/");
      await dismissQuickStart(page);
      const hero = page.getByTestId("workstation-hero");
      const layer = page.getByTestId("workshop-life");
      await expect(layer).toBeVisible();
      const geometry = await layer.evaluate((element) => {
        const parent = element.parentElement!.getBoundingClientRect();
        const box = element.getBoundingClientRect();
        return {
          inside: box.left >= parent.left && box.right <= parent.right,
          topInside: box.top >= parent.top && box.bottom <= parent.bottom,
        };
      });
      expect(geometry).toEqual({ inside: true, topInside: true });
      await assertNoDocumentOverflow(page);

      await page.evaluate(() => {
        document.documentElement.style.fontSize = "32px";
        document.documentElement.dataset.textScale = "large";
      });
      await expect(hero).toBeVisible();
      await assertNoDocumentOverflow(page);
    }
  });

  test("paused and hydrated states do not animate or replay transient rewards", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    const source = createEstablishedScenarioState(286_103);
    const active = tick(
      applyCommand(source, { type: "QUEUE_JOBS", count: 1 }),
      1,
    );
    const paused: SimulationState = {
      ...active,
      jobs: { ...active.jobs, paused: true },
    };
    await seed(page, paused);
    await page.goto("/");
    await dismissQuickStart(page);
    const life = page.getByTestId("workshop-life");
    await expect(life).toHaveAttribute("data-workshop-life-state", "paused");
    await expect(life.locator(".workshop-life-hands")).toHaveCSS(
      "animation-name",
      "none",
    );
    await expect(
      page
        .getByTestId("workstation-equipment")
        .locator(".hardware-fan-blades")
        .first(),
    ).toHaveCSS("animation-name", "none");

    await page.reload();
    await expect(life).toHaveAttribute("data-workshop-life-state", "paused");
    await expect(page.locator(".workshop-life-reward-spark")).toHaveCSS(
      "animation-name",
      "none",
    );
  });

  test("immersive viewer stays scroll-free and restores focus on Escape", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 693 });
    const source = createEstablishedScenarioState(286_104);
    const active = tick(
      applyCommand(source, { type: "QUEUE_JOBS", count: 1 }),
      1,
    );
    await seed(page, active);
    await page.goto("/");
    await dismissQuickStart(page);
    const opener = page.getByRole("button", {
      name: "Inspect workstation state",
    });
    await opener.click();
    const viewer = page.getByTestId("workshop-art-viewer");
    await expect(viewer).toBeVisible();
    await expect(viewer.getByTestId("workshop-life")).toHaveAttribute(
      "data-workshop-life-state",
      "processing",
    );
    await assertNoDocumentOverflow(page);
    await page.keyboard.press("Escape");
    await expect(viewer).toBeHidden();
    await expect(opener).toBeFocused();
  });
});
