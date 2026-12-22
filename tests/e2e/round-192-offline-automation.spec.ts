import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  createInitialAutoJobsState,
  createInitialAutoRoutingState,
  createInitialAutoUpgradesState,
  createInitialOfflineAutomation,
  sealSimulationState,
} from "../../src/simulation/engine";
import { dismissQuickStart } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";

function savedAutomationState(offlineEnabled = false): string {
  const initial = createEstablishedScenarioState(192_301);
  return JSON.stringify(
    sealSimulationState({
      ...initial,
      jobs: { ...initial.jobs, completed: 6 },
      resources: { ...initial.resources, money: 40, reputation: 0.4 },
      autoJobs: {
        ...createInitialAutoJobsState(),
        unlocked: true,
        enabled: false,
        manualCompleted: 6,
        unlockEarnedAtManualCompleted: 3,
        minMarginPercent: 0,
        reserveCash: 2,
      },
      autoRouting: createInitialAutoRoutingState(),
      autoUpgrades: createInitialAutoUpgradesState(),
      career: {
        ...initial.career,
        ...(offlineEnabled
          ? {
              offlineAutomation: {
                ...createInitialOfflineAutomation(),
                enabled: true,
                maxHours: 1,
                spendingCap: 10,
                maxRetries: 1,
                maxRisk: 0.5,
                reserveCash: 2,
              },
            }
          : {}),
      },
    }),
  );
}

async function seed(
  page: Page,
  offlineEnabled = false,
  offlineSavedAt: number | null = offlineEnabled
    ? Date.now() - 3_600_000
    : null,
): Promise<void> {
  await page.addInitScript(
    ({ key, value, offlineSavedAt }) => {
      localStorage.clear();
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem(key, value);
      if (offlineSavedAt !== null)
        localStorage.setItem(
          "goldilocks-simulation-offline-saved-at-v1",
          String(offlineSavedAt),
        );
    },
    {
      key: SAVE_KEY,
      value: savedAutomationState(offlineEnabled),
      offlineSavedAt,
    },
  );
}

async function openAutomation(page: Page) {
  await dismissQuickStart(page);
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Career", exact: true })
    .click();
  await page.getByTestId("surface-pager").getByRole("tab").nth(6).click();
  const safePolicy = page.locator(
    'details.career-disclosure:has(> summary[aria-label="Show Safe freelance-only automation"])',
  );
  if (!(await safePolicy.evaluate((node) => (node as HTMLDetailsElement).open)))
    await safePolicy.locator(":scope > summary").click();
  const disclosure = page.locator(".offline-automation-disclosure");
  const toggle = disclosure.getByRole("button", {
    name: "Offline Automation · Jobs / Routing / Upgrades",
  });
  if ((await toggle.getAttribute("aria-expanded")) !== "true")
    await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  return disclosure;
}

async function assertPortraitGeometry(
  page: Page,
  disclosure: ReturnType<Page["locator"]>,
) {
  const geometry = await page.evaluate(() => {
    const controls = [
      ...document.querySelectorAll<HTMLElement>(
        ".offline-automation-disclosure button, .offline-automation-disclosure input[type=number], .offline-automation-disclosure summary, .offline-automation-disclosure .policy-toggle",
      ),
    ];
    return {
      horizontalOverflow: document.documentElement.scrollWidth - innerWidth,
      controls: controls
        .map((control) => {
          const box = control.getBoundingClientRect();
          return { width: box.width, height: box.height };
        })
        .filter((control) => control.width > 0),
    };
  });
  expect(geometry.horizontalOverflow).toBeLessThanOrEqual(0);
  expect(geometry.controls.every((control) => control.height >= 44)).toBe(true);
  await expect(
    disclosure.getByLabel("Offline automation maximum hours"),
  ).toBeVisible();
}

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  test(`offline automation controls stay usable at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await seed(page);
    await page.goto("/");
    const disclosure = await openAutomation(page);

    await disclosure
      .getByRole("checkbox", { name: "Enable delegated automation" })
      .check();
    await disclosure.getByLabel("Offline automation spending cap").fill("1.5");
    await disclosure.getByRole("button", { name: "Save delegation" }).click();
    await expect
      .poll(() =>
        page.evaluate((key) => {
          const saved = JSON.parse(localStorage.getItem(key) ?? "null") as {
            career?: {
              offlineAutomation?: { enabled?: boolean; spendingCap?: number };
            };
          };
          return saved.career?.offlineAutomation;
        }, SAVE_KEY),
      )
      .toMatchObject({ enabled: true, spendingCap: 1.5 });

    const beforePreview = await page.evaluate((key) => {
      const saved = JSON.parse(localStorage.getItem(key) ?? "null") as {
        career?: { offlineAutomation?: unknown };
      };
      return saved.career?.offlineAutomation ?? null;
    }, SAVE_KEY);
    await disclosure
      .getByRole("button", { name: "Preview offline automation" })
      .click();
    await expect(disclosure.getByText(/Preview only:/)).toBeVisible();
    await disclosure
      .getByRole("button", { name: "Preview offline automation" })
      .click();
    const afterPreview = await page.evaluate((key) => {
      const saved = JSON.parse(localStorage.getItem(key) ?? "null") as {
        career?: { offlineAutomation?: unknown };
      };
      return saved.career?.offlineAutomation ?? null;
    }, SAVE_KEY);
    expect(afterPreview).toEqual(beforePreview);
    await assertPortraitGeometry(page, disclosure);
  });
}

test("offline automation remains compact with enlarged text", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page);
  await page.goto("/");
  const disclosure = await openAutomation(page);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
  });
  await expect
    .poll(() => page.evaluate(() => document.documentElement.dataset.textScale))
    .toBe("large");
  await assertPortraitGeometry(page, disclosure);
});

test("offline automation consumes saved return time once and survives reload", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page, true);
  await page.goto("/");
  await expect
    .poll(() =>
      page.evaluate((key) => {
        const saved = JSON.parse(localStorage.getItem(key) ?? "null") as {
          career?: {
            offlineAutomation?: {
              lastReport?: { appliedHours?: number } | null;
              totalAppliedHours?: number;
            };
          };
        };
        return saved.career?.offlineAutomation?.lastReport?.appliedHours ?? 0;
      }, SAVE_KEY),
    )
    .toBeGreaterThan(0);
  const first = await page.evaluate((key) => {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null") as {
      career?: { offlineAutomation?: { totalAppliedHours?: number } };
    };
    return saved.career?.offlineAutomation?.totalAppliedHours ?? 0;
  }, SAVE_KEY);
  await page.reload();
  await expect
    .poll(() =>
      page.evaluate((key) => {
        const saved = JSON.parse(localStorage.getItem(key) ?? "null") as {
          career?: { offlineAutomation?: { totalAppliedHours?: number } };
        };
        return saved.career?.offlineAutomation?.totalAppliedHours ?? 0;
      }, SAVE_KEY),
    )
    .toBe(first);
});

test("background visibility return consumes a suspended interval once", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page, true, Date.now());
  await page.goto("/");
  await page.evaluate(() => {
    const now = Date.now();
    localStorage.setItem(
      "goldilocks-simulation-offline-saved-at-v1",
      String(now - 3_600_000),
    );
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      value: "hidden",
    });
    document.dispatchEvent(new Event("visibilitychange"));
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      value: "visible",
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect
    .poll(() =>
      page.evaluate((key) => {
        const saved = JSON.parse(localStorage.getItem(key) ?? "null") as {
          career?: { offlineAutomation?: { lastReport?: unknown } };
        };
        return saved.career?.offlineAutomation?.lastReport ?? null;
      }, SAVE_KEY),
    )
    .not.toBeNull();
  const first = await page.evaluate((key) => {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null") as {
      career?: { offlineAutomation?: { totalAppliedHours?: number } };
    };
    return saved.career?.offlineAutomation?.totalAppliedHours ?? 0;
  }, SAVE_KEY);
  await page.evaluate(() => {
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      value: "hidden",
    });
    document.dispatchEvent(new Event("visibilitychange"));
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      value: "visible",
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await page.waitForTimeout(100);
  const second = await page.evaluate((key) => {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null") as {
      career?: { offlineAutomation?: { totalAppliedHours?: number } };
    };
    return saved.career?.offlineAutomation?.totalAppliedHours ?? 0;
  }, SAVE_KEY);
  expect(second).toBe(first);
});
