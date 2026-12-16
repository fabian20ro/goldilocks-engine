import { expect, test, type Page } from "@playwright/test";
import {
  applyCommand,
  createEstablishedScenarioState,
  sealSaveRecord,
  tick,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const oldEmoji = [
  "💵",
  "⏱️",
  "⚙️",
  "🧠",
  "📥",
  "🧹",
  "🧪",
  "📤",
  "🛠️",
  "📋",
  "🌙",
  "⬆️",
  "🔬",
  "🧭",
  "🧬",
  "📡",
  "💼",
  "🏆",
  "📦",
  "🔧",
  "🖥️",
  "🧩",
  "💬",
  "🗂️",
  "📄",
];

function expandedRunningState() {
  const initial = createEstablishedScenarioState(136_901);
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

async function seed(page: Page, state = expandedRunningState()) {
  await page.addInitScript(
    ({ key, serialized }) => {
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem(key, serialized);
    },
    { key: SAVE_KEY, serialized: JSON.stringify(sealSaveRecord({ ...state })) },
  );
}

test("expanded active work keeps the art-first phase truthful", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page);
  await page.goto("/");

  const hero = page.getByTestId("workstation-hero");
  await expect(hero).toHaveAttribute("data-workstation-phase", "running");
  await expect(hero.locator(".workshop-art-status")).toContainText("RUNNING");
  await expect(hero.locator(".workshop-art-track")).toHaveAttribute(
    "data-meter-label",
    "RUN",
  );
  await expect(hero.locator(".workshop-art-status")).toContainText(/\d+%/);
});

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  test(`local art and fixed deck survive ${viewport.width}px reduced-motion text scale`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(`console: ${message.text()}`);
    });
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await seed(page);
    await page.goto("/");

    const hero = page.getByTestId("workstation-hero");
    const artwork = hero.locator(".workshop-art");
    await expect(artwork).toBeVisible();
    await expect(artwork).toHaveAttribute("src", /^data:image\/webp;base64,/);
    await expect
      .poll(() =>
        artwork.evaluate((image) => {
          const asset = image as HTMLImageElement;
          return asset.complete && asset.naturalWidth > 0;
        }),
      )
      .toBe(true);

    await page.evaluate(() => {
      document.documentElement.style.fontSize = "32px";
    });
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.dataset.textScale),
      )
      .toBe("large");
    await expect(artwork).toBeVisible();
    await expect(hero.locator(".workshop-art-meter")).toBeVisible();

    const geometry = await page.evaluate(() => {
      const region = document.querySelector<HTMLElement>(".app-scroll-region");
      const navigation = document.querySelector<HTMLElement>(".bottom-nav");
      const visibleControls = [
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
      const navTop = navigation?.getBoundingClientRect().top ?? innerHeight;
      return {
        regionOverflowX: region ? region.scrollWidth - region.clientWidth : -1,
        regionOverflowY: region
          ? region.scrollHeight - region.clientHeight
          : -1,
        clipped: visibleControls
          .filter(
            (control) => control.getBoundingClientRect().bottom > navTop + 1,
          )
          .map(
            (control) =>
              control.getAttribute("aria-label") || control.textContent?.trim(),
          ),
        nestedVerticalScrollers: [
          ...document.querySelectorAll<HTMLElement>(".app-scroll-region *"),
        ]
          .filter((element) => {
            const style = getComputedStyle(element);
            return (
              (style.overflowY === "auto" || style.overflowY === "scroll") &&
              element.scrollHeight > element.clientHeight + 1
            );
          })
          .map((element) => String(element.className)),
      };
    });
    expect(geometry.regionOverflowX).toBeLessThanOrEqual(0);
    expect(geometry.regionOverflowY).toBeLessThanOrEqual(0);
    expect(geometry.clipped).toEqual([]);
    expect(geometry.nestedVerticalScrollers).toEqual([]);

    const visibleText = await page.locator("body").innerText();
    expect(oldEmoji.some((token) => visibleText.includes(token))).toBe(false);
    expect(errors).toEqual([]);
  });
}
