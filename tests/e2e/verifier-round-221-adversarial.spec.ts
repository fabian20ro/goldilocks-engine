import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";
import { chooseSimulationSpeed, dismissQuickStart } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";

async function seedAndSettle(page: Page, rootSize: number) {
  await page.addInitScript(
    ({ key, serialized }) => {
      localStorage.clear();
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem(key, serialized);
    },
    {
      key: SAVE_KEY,
      serialized: JSON.stringify(
        sealSaveRecord(
          createEstablishedScenarioState(221_001) as unknown as Record<
            string,
            unknown
          >,
        ),
      ),
    },
  );
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await dismissQuickStart(page);
  await page.evaluate((size) => {
    document.documentElement.style.fontSize = `${size}px`;
  }, rootSize);
  await page.locator('nav.bottom-nav button[aria-label="Jobs"]').click();
  await page.locator("button.queue-one").click();
  await chooseSimulationSpeed(page, "64×");
  const toast = page.getByTestId("progress-toast");
  await expect(toast).toHaveAttribute("data-progress-kind", "settlement", {
    timeout: 15_000,
  });
  return toast;
}

test.describe("round 221 independent reward hit-testing", () => {
  for (const viewport of [
    { width: 320, height: 693 },
    { width: 393, height: 742 },
  ]) {
    test(`large-text reward leaves global disclosure clickable at ${viewport.width}px`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      const toast = await seedAndSettle(page, 32);

      const state = await toast.evaluate((element) => {
        const header = document.querySelector<HTMLElement>(".app-header")!;
        const resourceStrip =
          document.querySelector<HTMLElement>(".resource-strip")!;
        const toastStyle = getComputedStyle(element);
        const headerStyle = getComputedStyle(header);
        const box = element.getBoundingClientRect();
        return {
          toastPosition: toastStyle.position,
          toastPointerEvents: toastStyle.pointerEvents,
          toastTop: box.top,
          toastRight: box.right,
          toastBottom: box.bottom,
          headerOverflow: headerStyle.overflow,
          resourceBottom: resourceStrip.getBoundingClientRect().bottom,
          viewportWidth: window.innerWidth,
          viewportHeight: window.innerHeight,
          documentOverflow:
            document.documentElement.scrollWidth - window.innerWidth,
        };
      });
      expect(state.toastPosition).toBe("fixed");
      expect(state.toastPointerEvents).toBe("none");
      expect(state.headerOverflow).toBe("hidden");
      expect(state.toastTop).toBeGreaterThanOrEqual(0);
      expect(state.toastRight).toBeLessThanOrEqual(state.viewportWidth + 1);
      expect(state.toastBottom).toBeLessThanOrEqual(state.viewportHeight + 1);
      expect(state.documentOverflow).toBeLessThanOrEqual(1);

      const context = page.getByTestId("simulation-context");
      await context.locator(":scope > summary").click();
      await expect(context).toHaveAttribute("open", "");
      await expect(
        context.getByRole("group", { name: "Time speed" }),
      ).toBeVisible();
    });
  }

  test("normal-motion reward keeps the cash delta animated and the header bounded", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    const toast = await seedAndSettle(page, 16);
    await expect(toast).not.toHaveClass(/still/);
    await expect(toast.getByTestId("settlement-cash-delta")).toHaveCSS(
      "animation-name",
      "earnings-delta-pop",
    );
    await expect(toast.getByTestId("settlement-cash-delta")).toContainText("+");
  });
});
