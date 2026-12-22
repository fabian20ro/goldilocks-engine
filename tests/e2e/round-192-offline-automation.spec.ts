import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  createInitialAutoJobsState,
  createInitialAutoRoutingState,
  createInitialAutoUpgradesState,
  sealSimulationState,
} from "../../src/simulation/engine";
import { dismissQuickStart } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";

function savedAutomationState(): string {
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
    }),
  );
}

async function seed(page: Page): Promise<void> {
  await page.addInitScript(
    ({ key, value }) => {
      localStorage.clear();
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem(key, value);
    },
    { key: SAVE_KEY, value: savedAutomationState() },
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

    await disclosure
      .getByRole("button", { name: "Apply offline automation now" })
      .click();
    await expect(disclosure.getByText(/Return report:/)).toBeVisible();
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
