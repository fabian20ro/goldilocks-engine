/* global document, getComputedStyle, innerHeight, innerWidth, localStorage */
import { chromium } from "@playwright/test";
import fs from "node:fs/promises";
import path from "node:path";
import {
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../src/simulation/engine.ts";

const baseURL = process.env.UX_AUDIT_BASE_URL ?? "http://127.0.0.1:4173/";
const output = path.resolve(
  process.env.UX_AUDIT_OUTPUT ?? "output/playwright/round-269-ux-after",
);
const viewports = [
  [320, 693],
  [393, 742],
  [430, 932],
  [768, 1024],
  [1366, 768],
  [1920, 1080],
];
const destinations = [
  { id: "build", label: "Build", content: "main.build-content" },
  { id: "jobs", label: "Jobs", content: "main.jobs-content" },
  { id: "career", label: "Career", content: "main.career-content" },
  { id: "upgrades", label: "Upgrades", content: "main.upgrades-content" },
  {
    id: "inspect",
    label: "Inspect",
    content: "main.inspect-content #inspector-title",
  },
  {
    id: "research",
    label: "Research",
    content: '[data-testid="destination-research"]',
  },
  { id: "laboratory", label: "Lab", content: "main.laboratory-content" },
  { id: "world", label: "World", content: "main.world-content" },
];
const saveKey = "goldilocks-simulation-save-v4";
const established = createEstablishedScenarioState(269_269);
const progressed = sealSaveRecord({
  ...established,
  resources: {
    ...established.resources,
    money: 120,
    reputation: 0.8,
  },
  jobs: { ...established.jobs, completed: 12 },
  career: {
    ...established.career,
    schedule: {
      ...established.career.schedule,
      completedEvenings: 4,
      day: 5,
    },
  },
});
const laboratoryLive = sealSaveRecord({
  ...progressed,
  laboratory: {
    ...progressed.laboratory,
    unlocked: true,
    unlockedAtTick: 0,
    scenarioUnlockIds: [progressed.laboratory.scenarioId],
    scenarioProgress: {
      ...progressed.laboratory.scenarioProgress,
      [progressed.laboratory.scenarioId]: 1,
    },
    pipelines: progressed.laboratory.pipelines.map((pipeline) => ({
      ...pipeline,
      activeRun: {
        startedAtTick: 0,
        elapsedHours: 0.5,
        expectedDurationHours: 2,
        committedCost: 0.125,
      },
    })),
    totalOperatingCost: 0.125,
  },
});

await fs.mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
const results = [];

function safeName(value) {
  return value.toLowerCase().replace(/&/g, "and").replace(/\s+/g, "-");
}

async function dismissQuickStart(page) {
  const dismiss = page.getByRole("button", { name: "Dismiss tutorial" });
  if (
    (await dismiss.count()) > 0 &&
    (await dismiss.isVisible().catch(() => false))
  )
    await dismiss.click();
}

async function geometry(page) {
  return page.evaluate(() => {
    const visible = (element) => {
      if (
        element.closest('[aria-hidden="true"]') ||
        element.getAttribute("aria-hidden") === "true"
      )
        return false;
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return (
        style.display !== "none" &&
        style.visibility !== "hidden" &&
        rect.width > 0 &&
        rect.height > 0 &&
        rect.bottom > 0 &&
        rect.top < innerHeight &&
        rect.right > 0 &&
        rect.left < innerWidth
      );
    };
    const targets = [
      ...document.querySelectorAll(
        'button, [role="button"], summary, select, input:not([type="checkbox"]):not([type="radio"])',
      ),
    ].filter(visible);
    const targetViolations = targets.filter((element) => {
      const rect = element.getBoundingClientRect();
      return rect.width + 0.1 < 44 || rect.height + 0.1 < 44;
    });
    const nav = document.querySelector(".bottom-nav")?.getBoundingClientRect();
    return {
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      targetViolations: targetViolations.map((element) => ({
        label: (element.textContent || element.getAttribute("aria-label") || "")
          .trim()
          .slice(0, 80),
        width: element.getBoundingClientRect().width,
        height: element.getBoundingClientRect().height,
      })),
      bottomNav: nav
        ? { top: nav.top, bottom: nav.bottom, height: nav.height }
        : null,
      routeCards: [...document.querySelectorAll(".career-route")].map(
        (element) => {
          const rect = element.getBoundingClientRect();
          return {
            left: rect.left,
            right: rect.right,
            top: rect.top,
            bottom: rect.bottom,
          };
        },
      ),
      overlays: document.querySelectorAll('[data-ux-overlay="true"]').length,
    };
  });
}

async function capture(page, state, name, kind) {
  await page.waitForTimeout(80);
  const measured = await geometry(page);
  results.push({ name, state, kind, geometry: measured });
  await page.screenshot({
    path: path.join(output, `${name}.png`),
    fullPage: false,
  });
  if (measured.scrollWidth - measured.clientWidth > 1)
    throw new Error(
      `${name}: horizontal overflow ${measured.scrollWidth - measured.clientWidth}`,
    );
  if (measured.targetViolations.length > 0)
    throw new Error(`${name}: visible touch target below 44px`);
}

async function clickCareerSection(page, index) {
  await page.getByRole("button", { name: "Career", exact: true }).click();
  await page.getByRole("tab", { name: `Career section ${index}` }).click();
}

async function openDisclosure(page, selector, label) {
  const summary = page.locator(selector);
  if (!(await summary.isVisible().catch(() => false)))
    throw new Error(`${label}: disclosure trigger is not visible`);
  for (let attempt = 0; attempt < 2; attempt += 1) {
    if (
      await summary.evaluate((element) =>
        element.parentElement?.hasAttribute("open"),
      )
    )
      return;
    await summary.click();
    await page.waitForTimeout(80);
  }
  throw new Error(`${label}: disclosure did not open`);
}

async function captureSubflows(page, state, stem) {
  await clickCareerSection(page, 10);
  await openDisclosure(page, 'summary[aria-label="Show Rival duels"]', stem);
  const duelPanel = page.getByTestId("rival-duels-panel");
  if (!(await duelPanel.isVisible()))
    throw new Error(`${stem}: Rival Duels did not open`);
  if (!(await duelPanel.locator("button, summary").first().isVisible()))
    throw new Error(`${stem}: Rival Duels has no visible control`);
  await capture(page, state, `${stem}-rival-duels`, "rival-duels");

  await page.getByTestId("rival-championship-toggle").click();
  await page.getByTestId("championship-planner-toggle").click();
  await page.waitForTimeout(120);
  const preview = page.getByTestId("championship-season-preview");
  if (!(await preview.isVisible()))
    throw new Error(`${stem}: Championship Planner preview did not open`);
  await capture(
    page,
    state,
    `${stem}-championship-planner`,
    "championship-planner-preview",
  );
  await page.getByTestId("championship-planner-compare").click();
  if (!(await page.getByTestId("championship-forecast-comparison").isVisible()))
    throw new Error(`${stem}: Championship Planner compare did not open`);
  await page.keyboard.press("Escape");

  await clickCareerSection(page, 3);
  const strategy = page.getByRole("button", { name: "Plan 3 nights" });
  if (!(await strategy.isVisible()))
    throw new Error(`${stem}: Three-night strategy trigger missing`);
  await strategy.click();
  if (
    !(await page
      .locator(
        '.career-strategy-overlay .details-surface[aria-label="Three-night Career strategy details"]',
      )
      .isVisible())
  )
    throw new Error(`${stem}: Three-night strategy overlay did not open`);
  await capture(page, state, `${stem}-career-strategy`, "three-night-strategy");
  await page.keyboard.press("Escape");

  await clickCareerSection(page, 7);
  await openDisclosure(
    page,
    'summary[aria-label="Show Safe freelance-only automation"]',
    stem,
  );
  await page.getByTestId("automation-profile-open").click();
  const apply = page.getByTestId("automation-profile-apply");
  if (!(await apply.isVisible()))
    throw new Error(`${stem}: profile Apply action missing`);
  const applyBox = await apply.boundingBox();
  if (
    !applyBox ||
    applyBox.y + applyBox.height > page.viewportSize().height + 1
  )
    throw new Error(`${stem}: profile Apply action is below the viewport`);
  await capture(page, state, `${stem}-profiles`, "automation-profiles");
  await page.keyboard.press("Escape");
}

for (const state of ["fresh", "progressed", "laboratory-live"]) {
  for (const [width, height] of viewports) {
    for (const large of [false, true]) {
      const context = await browser.newContext({
        viewport: { width, height },
        reducedMotion: "reduce",
      });
      if (state !== "fresh") {
        const save = state === "laboratory-live" ? laboratoryLive : progressed;
        await context.addInitScript(
          ({ key, save }) => {
            localStorage.setItem(key, save);
            localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
          },
          { key: saveKey, save: JSON.stringify(save) },
        );
      }
      const page = await context.newPage();
      await page.goto(baseURL, {
        waitUntil: "domcontentloaded",
        timeout: 60_000,
      });
      if (large)
        await page.addStyleTag({
          content: ":root { font-size: 200% !important; }",
        });
      const stem = `${state}-${width}x${height}-${large ? "large" : "normal"}`;
      await capture(page, state, `${stem}-fresh`, "initial");
      await dismissQuickStart(page);
      for (const destination of destinations) {
        const button = page
          .getByRole("navigation", { name: "Primary" })
          .getByRole("button", { name: destination.label, exact: true });
        const buttonCount = await button.count();
        if (buttonCount !== 1)
          throw new Error(
            `${stem}-${destination.id}: expected one navigation button named ${destination.label}, found ${buttonCount}`,
          );
        await button.click();
        await page.locator(destination.content).first().waitFor({
          state: "visible",
          timeout: 5_000,
        });
        const activeDestination = page
          .getByRole("navigation", { name: "Primary" })
          .getByRole("button", { name: destination.label, exact: true });
        if ((await activeDestination.getAttribute("aria-current")) !== "page")
          throw new Error(
            `${stem}-${destination.id}: navigation did not activate ${destination.label}`,
          );
        await capture(
          page,
          state,
          `${stem}-${safeName(destination.id)}`,
          "destination",
        );
      }
      await captureSubflows(page, state, stem);
      await context.close();
    }
  }
}

await fs.writeFile(
  path.join(output, "summary.json"),
  JSON.stringify(results, null, 2),
);
console.log(
  JSON.stringify(
    {
      screenshots: results.length,
      states: ["fresh", "progressed", "laboratory-live"],
      viewports: viewports.map(([width, height]) => `${width}x${height}`),
      destinations: destinations.map(({ id, label }) => ({ id, label })),
      subflows: [
        "rival-duels",
        "championship-planner-preview",
        "three-night-strategy",
        "automation-profiles",
      ],
      output,
    },
    null,
    2,
  ),
);
await browser.close();
