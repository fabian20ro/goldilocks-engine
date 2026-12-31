import { mkdir } from "node:fs/promises";
import { expect, test, type Browser, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  createInitialState,
  sealSaveRecord,
} from "../../src/simulation/engine";
import type { SimulationState } from "../../src/simulation/types";
import { dismissQuickStart } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const SCREENSHOT_DIR = "output/playwright/round-279-career-upgrades";

type Scale = "normal" | "large";
type SeedOptions = {
  investmentFocus?: string;
  personalGoal?: string;
};

async function seed(
  page: Page,
  state: SimulationState,
  options: SeedOptions = {},
) {
  await page.addInitScript(
    ({ key, serialized, investmentFocus, personalGoal }) => {
      localStorage.setItem(key, serialized);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      if (investmentFocus) {
        localStorage.setItem("goldilocks-investment-focus-v1", investmentFocus);
      }
      if (personalGoal) {
        localStorage.setItem("goldilocks-personal-goal-v1", personalGoal);
      }
    },
    {
      key: SAVE_KEY,
      serialized: JSON.stringify(
        sealSaveRecord(state as unknown as Record<string, unknown>),
      ),
      investmentFocus: options.investmentFocus ?? null,
      personalGoal: options.personalGoal ?? null,
    },
  );
}

async function openDestination(page: Page, name: "Career" | "Upgrades") {
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name, exact: true })
    .click();
}

async function setScale(page: Page, scale: Scale) {
  if (scale === "large") {
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
      document.documentElement.dataset.textScale = "large";
    });
    await page.waitForTimeout(100);
  }
}

async function assertNoHorizontalOverflow(page: Page) {
  const geometry = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.viewport);
}

async function assertCareer(page: Page, width: number, scale: Scale) {
  await openDestination(page, "Career");
  await page.getByTestId("surface-pager").getByRole("tab").nth(1).click();
  await expect(
    page.getByRole("heading", { name: "Career loop" }),
  ).toBeVisible();
  await expect(page.locator(".career-route")).toHaveCount(4);
  await expect(page.locator(".career-route-art")).toHaveCount(4);
  await expect(page.locator(".career-hour-budget")).toHaveAttribute(
    "aria-label",
    "Tonight 0.00 of 4.00 hours scheduled",
  );
  await expect(page.getByTestId("career-unallocated")).toHaveText("4.00h open");

  const run = page.getByRole("button", { name: "Run scheduled evening" });
  await expect(run).toBeVisible();
  const input = page.getByLabel("Freelance delivery evening hours");
  await input.focus();
  await expect(input).toBeFocused();
  await input.fill("1");
  await expect(page.getByTestId("career-unallocated")).toHaveText("3.00h open");
  await page.getByRole("heading", { name: "Career loop" }).click();
  await expect(page.getByTestId("career-unallocated")).toHaveText("3.00h open");

  const routeGeometry = await page
    .locator(".career-route")
    .evaluateAll((rows) =>
      rows.map((row) => {
        const identity = row.querySelector<HTMLElement>(
          ".career-route-identity",
        );
        const art = row.querySelector<HTMLElement>(".career-route-art");
        const strong = row.querySelector<HTMLElement>(
          ".career-route-identity > strong",
        );
        const control = row.querySelector<HTMLElement>(".career-hours-control");
        return {
          after: strong ? getComputedStyle(strong, "::after").content : "",
          identity: identity?.getBoundingClientRect().toJSON(),
          art: art?.getBoundingClientRect().toJSON(),
          strong: strong?.getBoundingClientRect().toJSON(),
          control: control?.getBoundingClientRect().toJSON(),
        };
      }),
    );
  expect(routeGeometry).toHaveLength(4);
  for (const route of routeGeometry) {
    expect(route.identity).not.toBeUndefined();
    expect(route.art).not.toBeUndefined();
    expect(route.strong).not.toBeUndefined();
    expect(route.control).not.toBeUndefined();
    expect(route.art!.right).toBeLessThanOrEqual(route.identity!.right + 1);
    expect(route.strong!.right).toBeLessThanOrEqual(route.control!.x + 1);
  }
  if (width === 393) {
    expect(routeGeometry.map((route) => route.after)).toEqual([
      '"Freelance"',
      '"Cup"',
      '"Deskflow"',
      '"Maintain"',
    ]);
  }

  const nestedScrollers = await page.locator(".career-composer").evaluate(
    (root) =>
      Array.from(root.querySelectorAll<HTMLElement>("*"))
        .filter((element) =>
          /(auto|scroll)/.test(getComputedStyle(element).overflowY),
        )
        .filter((element) => element.scrollHeight > element.clientHeight + 1)
        .length,
  );
  expect(nestedScrollers).toBe(0);
  await assertNoHorizontalOverflow(page);
  await page.screenshot({
    path: `${SCREENSHOT_DIR}/career-${width}-${scale}.png`,
    fullPage: true,
  });
}

async function assertUpgrades(page: Page, width: number, scale: Scale) {
  await openDestination(page, "Upgrades");
  await page.getByTestId("surface-pager").getByRole("tab").nth(1).click();
  const card = page.locator(".onboarding-recommendation .upgrade-card");
  const strip = card.getByTestId("upgrade-decision-strip");
  await expect(card).toBeVisible();
  await expect(strip).toContainText("Price");
  await expect(strip).toContainText("Cash");
  await expect(strip).toContainText("Need");
  await expect(strip).toContainText("Reliab.");
  await expect(strip).toContainText("No payback");
  await expect(strip.getByText("Need", { exact: true })).toHaveCount(1);
  await expect(
    strip.locator(".upgrade-decision-funding strong"),
  ).not.toHaveText(/Need/);
  await expect(card.getByRole("button", { name: /Buy/ })).toBeVisible();

  const action = card.getByRole("button", { name: /Buy/ });
  const nav = page.locator(".bottom-nav");
  const [actionBox, navBox] = await Promise.all([
    action.boundingBox(),
    nav.boundingBox(),
  ]);
  expect(actionBox).not.toBeNull();
  expect(navBox).not.toBeNull();
  expect(actionBox!.y + actionBox!.height).toBeLessThanOrEqual(navBox!.y);
  await assertNoHorizontalOverflow(page);
  await page.screenshot({
    path: `${SCREENSHOT_DIR}/upgrades-${width}-${scale}.png`,
    fullPage: true,
  });
}

async function newContext(
  browser: Browser,
  state: SimulationState,
  width: number,
  options: SeedOptions = {},
) {
  const context = await browser.newContext({
    viewport: { width, height: width === 320 ? 693 : 742 },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await seed(page, state, options);
  await page.goto("/");
  await dismissQuickStart(page);
  return { context, page };
}

test.beforeAll(async () => {
  await mkdir(SCREENSHOT_DIR, { recursive: true });
});

test("Career and Upgrades remain legible at portrait widths and 200% text", async ({
  browser,
}) => {
  for (const width of [320, 393]) {
    for (const scale of ["normal", "large"] as const) {
      const { context, page } = await newContext(
        browser,
        createInitialState(279_901 + width),
        width,
      );
      try {
        await setScale(page, scale);
        await assertCareer(page, width, scale);
        await assertUpgrades(page, width, scale);
      } finally {
        await context.close();
      }
    }
  }
});

test("progressed Career and Upgrades retain visual identity and goal context", async ({
  browser,
}) => {
  const established = createEstablishedScenarioState(279_990);
  const progressed: SimulationState = {
    ...established,
    resources: {
      ...established.resources,
      money: 28,
    },
  };
  const { context, page } = await newContext(browser, progressed, 393, {
    investmentFocus: "expand-pipeline",
    personalGoal: "expansion:workstation-expansion-i",
  });
  try {
    await openDestination(page, "Career");
    await page.getByTestId("surface-pager").getByRole("tab").nth(1).click();
    await expect(page.locator(".career-route-art")).toHaveCount(4);
    await expect(
      page.getByRole("button", { name: "Run scheduled evening" }),
    ).toBeVisible();
    await page.screenshot({
      path: `${SCREENSHOT_DIR}/career-progressed-393.png`,
      fullPage: true,
    });

    await openDestination(page, "Upgrades");
    await page.getByTestId("surface-pager").getByRole("tab").nth(1).click();
    await expect(
      page.getByRole("heading", { name: "Choose your next investment" }),
    ).toBeVisible();
    await page.screenshot({
      path: `${SCREENSHOT_DIR}/upgrades-progressed-393.png`,
      fullPage: true,
    });
  } finally {
    await context.close();
  }
});
