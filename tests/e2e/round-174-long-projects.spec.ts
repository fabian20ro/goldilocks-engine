import { expect, test, type Page } from "@playwright/test";
import {
  applyRelationshipChoice,
  createInitialRelationshipState,
} from "../../src/simulation/relationships";
import {
  createInitialState,
  sealSimulationState,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";

function launchReadySave(): string {
  let relationships = createInitialRelationshipState();
  relationships = applyRelationshipChoice(
    relationships,
    "creator-review",
    "primary",
    0,
  );
  relationships = applyRelationshipChoice(
    relationships,
    "creator-studio",
    "primary",
    0,
  );
  const initial = createInitialState(174_393);
  return JSON.stringify(
    sealSimulationState({
      ...initial,
      resources: { ...initial.resources, money: 30 },
      career: {
        ...initial.career,
        product: {
          ...initial.career.product,
          released: true,
          buildProgress: 8,
        },
      },
      relationships,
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
    { key: SAVE_KEY, value: launchReadySave() },
  );
}

async function openCareer(page: Page): Promise<void> {
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Career", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Career loop" }),
  ).toBeVisible();
}

async function openPlan(page: Page): Promise<void> {
  const pager = page.getByTestId("surface-pager");
  await pager.getByRole("tab").nth(2).click();
  const summary = page.locator(
    'summary[aria-label="Show Career progress and route actions"]',
  );
  const disclosure = summary.locator("xpath=..");
  if (!(await disclosure.evaluate((element) => element.hasAttribute("open"))))
    await summary.click();
  await page
    .getByRole("button", { name: "Plan 3 nights", exact: true })
    .click();
  const enlargedText = await page.evaluate(
    () =>
      document.documentElement.getAttribute("style")?.includes("font-size") ??
      false,
  );
  if (!enlargedText)
    await expect(page.getByText("PREVIEW", { exact: true })).toBeVisible();
  await page.getByRole("tab", { name: "Long projects", exact: true }).click();
  await expect(page.getByTestId("career-long-projects")).toBeVisible();
}

async function closePlan(page: Page): Promise<void> {
  await page
    .getByRole("button", { name: "Close Three-night Career strategy details" })
    .click();
}

async function runNight(
  page: Page,
  route: "Product" | "Maintenance",
  hours: string,
): Promise<void> {
  const pager = page.getByTestId("surface-pager");
  const before = await page.evaluate((key) => {
    const value = JSON.parse(localStorage.getItem(key) ?? "null") as {
      career?: { schedule?: { completedEvenings?: number } };
    };
    return value.career?.schedule?.completedEvenings ?? 0;
  }, SAVE_KEY);
  await pager.getByRole("tab").nth(1).click();
  await page
    .getByLabel(
      `${route === "Product" ? "Deskflow Local" : route} evening hours`,
    )
    .fill(hours);
  await page.getByRole("button", { name: "Run scheduled evening" }).click();
  await expect
    .poll(() =>
      page.evaluate((key) => {
        const value = JSON.parse(localStorage.getItem(key) ?? "null") as {
          career?: { schedule?: { completedEvenings?: number } };
        };
        return value.career?.schedule?.completedEvenings ?? 0;
      }, SAVE_KEY),
    )
    .toBeGreaterThan(before);
}

async function assertCompactProjectGeometry(page: Page): Promise<void> {
  const report = await page.evaluate(() => {
    const surface = document.querySelector<HTMLElement>(
      ".career-strategy-overlay",
    );
    const panel = document.querySelector<HTMLElement>(".career-long-projects");
    const nav = document.querySelector<HTMLElement>(".bottom-nav");
    const tabs = Array.from(
      document.querySelectorAll<HTMLElement>(".career-long-project-tab"),
    ).map((element) => {
      const box = element.getBoundingClientRect();
      return {
        left: box.left,
        right: box.right,
        top: box.top,
        bottom: box.bottom,
      };
    });
    return {
      viewport: innerWidth,
      horizontalOverflow: document.documentElement.scrollWidth - innerWidth,
      surfaceBottom: surface?.getBoundingClientRect().bottom ?? -1,
      navTop: nav?.getBoundingClientRect().top ?? innerHeight,
      panelBottom: panel?.getBoundingClientRect().bottom ?? -1,
      tabs,
    };
  });
  expect(report.horizontalOverflow).toBeLessThanOrEqual(0);
  expect(report.surfaceBottom).toBeLessThanOrEqual(report.navTop + 1);
  expect(report.panelBottom).toBeLessThanOrEqual(report.navTop + 1);
  for (const tab of report.tabs) {
    expect(tab.left).toBeGreaterThanOrEqual(0);
    expect(tab.right).toBeLessThanOrEqual(report.viewport + 1);
  }
}

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  test(`Round 174 long projects stay playable at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await seed(page);
    await page.goto("/");
    await openCareer(page);
    await openPlan(page);
    await expect(page.getByTestId("long-project-tab-launch-day")).toBeVisible();
    await expect(
      page.getByTestId("long-project-tab-the-invitational"),
    ).toContainText("LOCKED");
    await expect(
      page.getByTestId("long-project-tab-research-breakthrough"),
    ).toContainText("LOCKED");
    await expect(
      page.getByTestId("long-project-tab-enterprise-deal"),
    ).toContainText("LOCKED");
    await assertCompactProjectGeometry(page);
    await page.screenshot({
      path: `output/playwright/round-174/long-projects-${viewport.width}-locked.png`,
      fullPage: true,
    });

    await page.getByTestId("long-project-start-launch-day").click();
    await expect(page.getByTestId("long-project-tab-launch-day")).toContainText(
      "NIGHT 1",
    );
    await page.getByTestId("long-project-load-launch-day").click();
    await closePlan(page);
    await runNight(page, "Product", "2");

    await openPlan(page);
    await expect(page.getByTestId("long-project-choice-primary")).toBeVisible();
    await page.getByTestId("long-project-choice-primary").click();
    await page.getByTestId("long-project-load-launch-day").click();
    await closePlan(page);
    await runNight(page, "Maintenance", "1");
    await runNight(page, "Product", "2");

    await openPlan(page);
    await expect(
      page.getByTestId("long-project-finish-launch-day"),
    ).toBeVisible();
    await assertCompactProjectGeometry(page);
    await page.screenshot({
      path: `output/playwright/round-174/long-projects-${viewport.width}-finish.png`,
      fullPage: true,
    });
    await page.getByTestId("long-project-finish-launch-day").click();
    await expect(page.getByTestId("career-long-projects")).toContainText(
      "Launch Orchestrator module",
    );

    await expect
      .poll(() =>
        page.evaluate((key) => {
          const value = JSON.parse(localStorage.getItem(key) ?? "null") as {
            longProjects?: { activeProjectId?: string | null };
            ownedModuleIds?: string[];
          };
          return {
            active: value.longProjects?.activeProjectId,
            owned: value.ownedModuleIds?.includes("launch-orchestrator"),
          };
        }, SAVE_KEY),
      )
      .toEqual({ active: null, owned: true });
  });
}

test("Round 174 long project deck remains usable at enlarged text", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page);
  await page.goto("/");
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "20px";
  });
  await openCareer(page);
  await openPlan(page);
  await expect(page.getByTestId("career-long-projects")).toBeVisible();
  await assertCompactProjectGeometry(page);
  await page.screenshot({
    path: "output/playwright/round-174/long-projects-393-large-text.png",
    fullPage: true,
  });
});
