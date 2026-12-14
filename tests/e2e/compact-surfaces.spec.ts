import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";

async function expectVisibleActionsAboveNavigation(page: Page) {
  const clipped = await page.evaluate(() => {
    const navigation = document
      .querySelector(".bottom-nav")
      ?.getBoundingClientRect();
    return [
      ...document.querySelectorAll(
        ".app-scroll-region button, .app-scroll-region input, .app-scroll-region textarea, .app-scroll-region select, .app-scroll-region summary",
      ),
    ]
      .filter((element) => {
        const style = getComputedStyle(element);
        const box = element.getBoundingClientRect();
        return (
          style.display !== "none" &&
          style.visibility !== "hidden" &&
          box.width > 0 &&
          box.height > 0 &&
          box.bottom > 0 &&
          box.top < window.innerHeight &&
          box.right > 0 &&
          box.left < window.innerWidth
        );
      })
      .map((element) => {
        const box = element.getBoundingClientRect();
        return {
          label: (
            element.textContent ||
            element.getAttribute("aria-label") ||
            ""
          )
            .trim()
            .replace(/\s+/g, " ")
            .slice(0, 60),
          bottom: box.bottom,
          navigationTop: navigation?.top ?? window.innerHeight,
        };
      })
      .filter((item) => item.bottom > item.navigationTop + 1);
  });
  expect(clipped).toEqual([]);
}

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  test(`Build and guided Jobs fit the command deck at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.addInitScript(() => {
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    });
    await page.goto("/");

    const region = page.locator(".app-scroll-region");
    await expect(region).toHaveCSS("overflow-y", "hidden");
    await expect
      .poll(() => region.evaluate((element) => element.scrollHeight))
      .toBeLessThanOrEqual(viewport.height - 70);
    await expect(page.getByTestId("pipeline")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Open module drawer" }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Jobs", exact: true }).click();
    await expect(
      page.getByRole("button", { name: /Queue one safe/ }),
    ).toBeVisible();
    await expect(region).toHaveCSS("overflow-y", "hidden");
    await expect
      .poll(() => region.evaluate((element) => element.scrollHeight))
      .toBeLessThanOrEqual(viewport.height - 70);
  });

  test(`Jobs comparison overlay pages stay reachable at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.addInitScript(() => {
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    });
    await page.goto("/");
    await page.getByRole("button", { name: "Jobs", exact: true }).click();
    await page
      .getByRole("button", { name: "Open workload comparison" })
      .click();
    const overlay = page.locator(".jobs-comparison-overlay");
    await expect(overlay).toBeVisible();
    const pages = overlay.getByRole("tab");
    for (let index = 0; index < (await pages.count()); index++) {
      await pages.nth(index).click();
      await expect
        .poll(() =>
          overlay.locator(".surface-pager-page").evaluate((element) => ({
            scroll: element.scrollHeight,
            client: element.clientHeight,
          })),
        )
        .toEqual(expect.objectContaining({ scroll: expect.any(Number) }));
      const geometry = await overlay.evaluate((element) => {
        const nav = document
          .querySelector(".bottom-nav")
          ?.getBoundingClientRect();
        const body = element.querySelector(".details-body");
        const page = element.querySelector(".surface-pager-page");
        const actions = [
          ...element.querySelectorAll("button, input, summary"),
        ].filter((control) => {
          const style = getComputedStyle(control);
          const box = control.getBoundingClientRect();
          return (
            style.display !== "none" &&
            style.visibility !== "hidden" &&
            box.width > 0 &&
            box.height > 0
          );
        });
        return {
          bodyFits: body ? body.scrollHeight <= body.clientHeight : false,
          pageFits: page ? page.scrollHeight <= page.clientHeight : false,
          clipped: actions.filter(
            (control) =>
              nav && control.getBoundingClientRect().bottom > nav.top + 1,
          ).length,
        };
      });
      expect(geometry.bodyFits).toBe(true);
      expect(geometry.pageFits).toBe(true);
      expect(geometry.clipped).toBe(0);
    }
    await overlay
      .getByRole("button", { name: /Close Workload comparison details/ })
      .click();
    await expect(overlay).toBeHidden();
  });

  test(`Jobs policy controls get a bounded large-text fallback at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.addInitScript(() => {
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    });
    await page.goto("/");
    await page.addStyleTag({
      content: ":root { font-size: 200% !important; }",
    });
    await page.getByRole("button", { name: "Jobs", exact: true }).click();
    await page
      .getByRole("button", { name: "Open workload comparison" })
      .click();
    const overlay = page.locator(".jobs-comparison-overlay");
    await overlay.getByRole("tab").nth(2).click();
    const policyPage = overlay.locator(".jobs-policy-page");
    const before = await policyPage.evaluate((element) => ({
      scroll: element.scrollHeight,
      client: element.clientHeight,
      horizontalScroll: element.scrollWidth,
      horizontalClient: element.clientWidth,
    }));
    await expect(policyPage).toHaveCSS("overflow-y", "hidden");
    expect(before.scroll).toBeLessThanOrEqual(before.client);
    expect(before.horizontalScroll).toBeGreaterThan(before.horizontalClient);
    const memory = overlay.getByLabel("Memory reserve percentage");
    await memory.scrollIntoViewIfNeeded();
    const geometry = await memory.evaluate((element) => {
      const nav = document
        .querySelector(".bottom-nav")
        ?.getBoundingClientRect();
      const box = element.getBoundingClientRect();
      return {
        bottom: box.bottom,
        navigationTop: nav?.top ?? window.innerHeight,
      };
    });
    expect(geometry.bottom).toBeLessThanOrEqual(geometry.navigationTop + 1);
    await overlay
      .getByRole("button", { name: /Close Workload comparison details/ })
      .click();
    await expect(overlay).toBeHidden();
  });

  test(`Build module drawer is a reachable secondary surface at ${viewport.width}px`, async ({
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
          sealSaveRecord({ ...createEstablishedScenarioState(1201) }),
        ),
      },
    );
    await page.goto("/");

    const drawer = page.getByRole("dialog", { name: "Build module drawer" });
    await expect(
      page.getByRole("button", { name: "Open module drawer" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Open module drawer" }).click();
    await expect(drawer).toBeVisible();
    const drawerGeometry = await drawer.evaluate((element) => {
      const panel = element.querySelector<HTMLElement>(".library-panel");
      return {
        drawerFits: element.scrollHeight <= element.clientHeight,
        panelFits: panel ? panel.scrollHeight <= panel.clientHeight : false,
        horizontalCatalogue: panel
          ? (panel.querySelector<HTMLElement>(".module-inventory-sections")
              ?.scrollWidth ?? 0)
          : 0,
      };
    });
    expect(drawerGeometry.drawerFits).toBe(true);
    expect(drawerGeometry.panelFits).toBe(true);
    expect(drawerGeometry.horizontalCatalogue).toBeGreaterThan(0);
    await expect(
      drawer.getByRole("button", { name: "Close module drawer" }),
    ).toBeVisible();
    await drawer.getByRole("button", { name: "Close module drawer" }).click();
    await expect(drawer).toBeHidden();
    await page.getByRole("button", { name: "Open module drawer" }).click();
    await expect(drawer).toBeVisible();
  });

  test(`all destinations keep vertical scrolling out of the command deck at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.addInitScript(() => {
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    });
    await page.goto("/");
    for (const destination of [
      "Build",
      "Jobs",
      "Career",
      "Upgrades",
      "Inspect",
      "Research",
      "Lab",
      "World",
    ]) {
      await page
        .getByRole("button", { name: destination, exact: true })
        .click();
      const region = page.locator(".app-scroll-region");
      await expect(region).toHaveCSS("overflow-y", "hidden");
      await expect
        .poll(() =>
          region.evaluate(
            (element) => element.scrollHeight - element.clientHeight,
          ),
        )
        .toBeLessThanOrEqual(0);
      const pager = page.getByTestId("surface-pager");
      if (await pager.count()) {
        const pageTabs = pager.getByRole("tab");
        const tabLabels = await pageTabs.evaluateAll((tabs) =>
          tabs.map((tab) => tab.getAttribute("data-surface-label")),
        );
        expect(tabLabels.length).toBeGreaterThan(0);
        expect(
          tabLabels.every((label) => label && !/section \d+$/.test(label)),
        ).toBe(true);
        for (let index = 0; index < (await pageTabs.count()); index++) {
          await pageTabs.nth(index).click();
          await expect
            .poll(() => region.evaluate((element) => element.scrollTop))
            .toBe(0);
          await expectVisibleActionsAboveNavigation(page);
        }
      } else {
        await expectVisibleActionsAboveNavigation(page);
      }
    }
  });

  test(`onboarding steps stay in one fixed dialog at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");
    const tutorial = page.getByTestId("quick-start");
    await expect(tutorial).toBeVisible();
    await expect(tutorial).toHaveCSS("overflow", "hidden");
    await expect
      .poll(() =>
        tutorial.evaluate(
          (element) => element.scrollHeight - element.clientHeight,
        ),
      )
      .toBeLessThanOrEqual(0);
    const steps = tutorial.getByRole("tab");
    for (let index = 0; index < (await steps.count()); index++) {
      await steps.nth(index).click();
      await expect(steps.nth(index)).toHaveAttribute("aria-selected", "true");
      await expect
        .poll(() =>
          tutorial.evaluate(
            (element) => element.scrollHeight - element.clientHeight,
          ),
        )
        .toBeLessThanOrEqual(0);
    }
    await tutorial.getByRole("button", { name: "Dismiss tutorial" }).click();
    await expect(tutorial).toHaveCount(0);
  });
}
