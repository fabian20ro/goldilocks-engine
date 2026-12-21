import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  createInitialAutoJobsState,
  createInitialAutoUpgradesState,
  sealSimulationState,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";

async function seed(page: Page): Promise<void> {
  const initial = createEstablishedScenarioState(183_301);
  const save = sealSimulationState({
    ...initial,
    jobs: { ...initial.jobs, completed: 6, grossEarned: 100 },
    resources: { ...initial.resources, money: 50, reputation: 0.5 },
    autoJobs: {
      ...createInitialAutoJobsState(),
      unlocked: true,
      manualCompleted: 6,
      unlockEarnedAtManualCompleted: 3,
    },
    autoUpgrades: {
      ...createInitialAutoUpgradesState(),
      unlocked: true,
      manualCompleted: 6,
      unlockEarnedAtManualCompleted: 6,
      enabled: true,
      reinvestmentPool: 50,
    },
  });
  await page.addInitScript(
    ({ key, value }) => {
      localStorage.clear();
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem(key, value);
    },
    { key: SAVE_KEY, value: JSON.stringify(save) },
  );
}

async function openPanel(page: Page): Promise<ReturnType<Page["locator"]>> {
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Upgrades", exact: true })
    .click();
  await expect(page.getByTestId("surface-pager").getByRole("tab")).toHaveCount(
    5,
  );
  await page.getByText("Open Auto Upgrades policy", { exact: true }).click();
  const panel = page.getByTestId("auto-upgrades-panel");
  await expect(panel).toBeVisible();
  return panel;
}

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  test(`Auto Upgrades stays usable at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await seed(page);
    await page.goto("/");
    const panel = await openPanel(page);
    await expect(panel.getByTestId("auto-upgrades-status")).toHaveText("ON");
    await expect(panel.getByTestId("auto-upgrades-preview")).toContainText(
      /Next purchase|Ready to reinvest/i,
    );
    await panel.getByText(/Rules ·/).click();
    await expect(panel.getByTestId("auto-upgrades-percent")).toBeVisible();
    const geometry = await page.evaluate(() => {
      const region = document.querySelector<HTMLElement>(".app-scroll-region");
      const nav = document.querySelector<HTMLElement>(".bottom-nav");
      const navTop = nav?.getBoundingClientRect().top ?? innerHeight;
      const regionBox = region?.getBoundingClientRect();
      const controls = [
        ...document.querySelectorAll<HTMLElement>(
          "[data-testid=auto-upgrades-panel] button, [data-testid=auto-upgrades-panel] input, [data-testid=auto-upgrades-panel] select, [data-testid=auto-upgrades-panel] summary",
        ),
      ];
      return {
        width: document.documentElement.scrollWidth - innerWidth,
        panelBottom:
          document
            .querySelector<HTMLElement>("[data-testid=auto-upgrades-panel]")
            ?.getBoundingClientRect().bottom ?? -1,
        navTop,
        regionBottom: regionBox?.bottom ?? innerHeight,
        controls: controls
          .map((control) => {
            const box = control.getBoundingClientRect();
            return { height: box.height, bottom: box.bottom };
          })
          .filter((control) => control.height > 0),
      };
    });
    expect(geometry.width).toBeLessThanOrEqual(0);
    expect(geometry.panelBottom).toBeLessThanOrEqual(geometry.regionBottom + 1);
    for (const control of geometry.controls) {
      expect(control.height).toBeGreaterThanOrEqual(44);
      expect(control.bottom).toBeLessThanOrEqual(geometry.navTop + 1);
    }
  });
}

test("Auto Upgrades keeps controls at enlarged text", async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page);
  await page.goto("/");
  const panel = await openPanel(page);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
  });
  await expect
    .poll(() => page.evaluate(() => document.documentElement.dataset.textScale))
    .toBe("large");
  await panel.getByText(/Rules ·/).click();
  for (const control of await panel
    .locator("button, input, select, summary")
    .all()) {
    const box = await control.boundingBox();
    if (box && box.width > 0) expect(box.height).toBeGreaterThanOrEqual(44);
  }
});
