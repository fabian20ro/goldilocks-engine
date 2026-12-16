import { expect, test, type Page } from "@playwright/test";
import {
  applyCommand,
  createEstablishedScenarioState,
  sealSaveRecord,
  tick,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const TUTORIAL_KEY = "goldilocks-quick-start-dismissed-v1";

function expandedRunningState() {
  const initial = createEstablishedScenarioState(137_901);
  let state = {
    ...initial,
    resources: { ...initial.resources, money: 100 },
  };
  state = applyCommand(state, {
    type: "BUY_EXPANSION",
    expansionId: "workstation-expansion-i",
  });
  state = applyCommand(state, {
    type: "SET_EXPANSION_ACTIVE",
    active: true,
  });
  state = applyCommand(state, { type: "QUEUE_JOBS", count: 1 });
  return tick(state, 1);
}

async function seed(page: Page) {
  await page.addInitScript(
    ({ saveKey, tutorialKey, serialized }) => {
      localStorage.setItem(tutorialKey, "true");
      if (localStorage.getItem(saveKey) === null)
        localStorage.setItem(saveKey, serialized);
    },
    {
      saveKey: SAVE_KEY,
      tutorialKey: TUTORIAL_KEY,
      serialized: JSON.stringify(sealSaveRecord({ ...expandedRunningState() })),
    },
  );
}

async function assertFixedDeck(page: Page, viewportHeight: number) {
  const geometry = await page.evaluate(() => {
    const region = document.querySelector<HTMLElement>(".app-scroll-region");
    const nav = document.querySelector<HTMLElement>(".bottom-nav");
    const navTop = nav?.getBoundingClientRect().top ?? innerHeight;
    const controls = [
      ...document.querySelectorAll<HTMLElement>(
        ".app-scroll-region button, .app-scroll-region input, .app-scroll-region select, .app-scroll-region textarea, .app-scroll-region summary",
      ),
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
      overflowX: region ? region.scrollWidth - region.clientWidth : -1,
      overflowY: region ? region.scrollHeight - region.clientHeight : -1,
      clipped: controls
        .filter(
          (control) => control.getBoundingClientRect().bottom > navTop + 1,
        )
        .map(
          (control) =>
            control.getAttribute("aria-label") || control.textContent?.trim(),
        ),
    };
  });

  expect(geometry.overflowX).toBeLessThanOrEqual(0);
  expect(geometry.overflowY).toBeLessThanOrEqual(0);
  expect(geometry.clipped).toEqual([]);

  const navTop = await page
    .locator(".bottom-nav")
    .evaluate((node) => node.getBoundingClientRect().top);
  const cards = page.locator(".pipeline-module-card");
  expect(await cards.count()).toBeGreaterThan(0);
  for (let index = 0; index < (await cards.count()); index += 1) {
    const card = cards.nth(index);
    await expect(card.locator(".module-name-full")).toBeHidden();
    await expect(card.locator(".module-name-compact")).toBeVisible();
    const identity = await card.evaluate((node) => ({
      aria: node.getAttribute("aria-label"),
      title: node.getAttribute("title"),
      compact: node.querySelector(".module-name-compact")?.textContent?.trim(),
      bottom: node.getBoundingClientRect().bottom,
    }));
    expect(identity.aria).toContain(`${identity.title}.`);
    expect(identity.compact).toBeTruthy();
    expect(identity.bottom).toBeLessThanOrEqual(navTop + 1);
  }

  expect(viewportHeight).toBeGreaterThan(navTop);
}

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  test(`expanded state remains truthful across reload and pause at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await seed(page);
    await page.goto("/");
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "32px";
    });
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.dataset.textScale),
      )
      .toBe("large");

    const hero = page.getByTestId("workstation-hero");
    await expect(hero).toHaveAttribute("data-workstation-phase", "running");
    await expect(hero.locator(".workshop-art-track")).toHaveAttribute(
      "data-meter-label",
      "RUN",
    );
    await assertFixedDeck(page, viewport.height);

    await page.reload();
    await expect(page.getByTestId("workstation-hero")).toHaveAttribute(
      "data-workstation-phase",
      "running",
    );

    await page.getByRole("button", { name: "Jobs", exact: true }).click();
    await page.getByRole("tab", { name: "Jobs section 1" }).click();
    await page.getByRole("button", { name: "Pause", exact: true }).click();
    await expect
      .poll(() =>
        page.evaluate((key) => {
          const raw = localStorage.getItem(key);
          if (!raw) return null;
          return (JSON.parse(raw) as { jobs?: { paused?: boolean } }).jobs
            ?.paused;
        }, SAVE_KEY),
      )
      .toBe(true);
    await page.getByRole("button", { name: "Build", exact: true }).click();
    await expect(page.getByTestId("workstation-hero")).toHaveAttribute(
      "data-workstation-phase",
      "paused",
    );
    await page.reload();
    await expect(page.getByTestId("workstation-hero")).toHaveAttribute(
      "data-workstation-phase",
      "paused",
    );
  });
}
