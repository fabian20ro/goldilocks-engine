import { expect, test, type Page } from "@playwright/test";
import {
  createInitialState,
  sealSaveRecord,
} from "../../src/simulation/engine";
import type { SimulationState } from "../../src/simulation/types";
import { dismissQuickStart } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";

function previewState(): SimulationState {
  const initial = createInitialState(205_208);
  return {
    ...initial,
    tick: 20,
    laboratory: {
      ...initial.laboratory,
      unlocked: true,
      unlockedAtTick: 10,
      scenarioId: "limited-hardware",
      scenarioUnlockIds: ["limited-hardware"],
      scenarioProgress: {
        ...initial.laboratory.scenarioProgress,
        "limited-hardware": 1,
      },
      machines: [
        { id: "bench-node", acquiredAtTick: 10, specialization: "generalist" },
        {
          id: "parallel-rack",
          acquiredAtTick: 12,
          specialization: "generalist",
        },
      ],
      pipelines: [
        {
          ...initial.laboratory.pipelines[0],
          machineIds: [],
          waitingRuns: 0,
          activeRun: null,
        },
        {
          id: "research",
          machineIds: ["parallel-rack"],
          waitingRuns: 0,
          activeRun: null,
          completedRuns: 0,
          failedRuns: 0,
          lastRunTick: null,
        },
      ],
    },
    resources: { ...initial.resources, money: 50 },
  };
}

async function openPreview(page: Page) {
  await page.addInitScript(
    ({ key, serialized }) => {
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem(key, serialized);
    },
    {
      key: SAVE_KEY,
      serialized: JSON.stringify(
        sealSaveRecord(previewState() as unknown as Record<string, unknown>),
      ),
    },
  );
  await page.goto("/");
  await dismissQuickStart(page);
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Lab", exact: true })
    .click();
  await page.getByRole("tab", { name: "Lab room" }).click();
  const hub = page.getByRole("region", { name: "Lab room" });
  await hub.getByRole("button", { name: /Parallel Rack, .*research/ }).click();
  const specialization = hub.locator(".laboratory-specialization");
  await specialization.getByRole("button", { name: /Research role/ }).click();
  return { hub, specialization };
}

test("320px enlarged text keeps the proposed preview and Apply hit-testable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const { hub, specialization } = await openPreview(page);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
    document.documentElement.dataset.textScale = "large";
  });

  const apply = specialization.getByRole("button", { name: "Apply Explore" });
  await expect(
    specialization.getByText(/Preview · General → Explore/),
  ).toBeVisible();
  await expect(apply).toBeVisible();
  await expect(apply).toBeEnabled();
  const geometry = await page.evaluate(() => {
    const nav = document.querySelector<HTMLElement>(".bottom-nav");
    const button = document.querySelector<HTMLElement>(
      ".laboratory-specialization-commit",
    );
    const deck = document.querySelector<HTMLElement>(".app-scroll-region");
    const rect = button?.getBoundingClientRect();
    return {
      viewport: { width: innerWidth, height: innerHeight },
      navTop: nav?.getBoundingClientRect().top ?? innerHeight,
      deckBottom: deck?.getBoundingClientRect().bottom ?? innerHeight,
      scrollWidth: document.documentElement.scrollWidth,
      scrollHeight: document.documentElement.scrollHeight,
      button: rect
        ? {
            left: rect.left,
            right: rect.right,
            top: rect.top,
            bottom: rect.bottom,
            width: rect.width,
            height: rect.height,
            hitSelf:
              document.elementFromPoint(
                rect.left + rect.width / 2,
                rect.top + rect.height / 2,
              ) === button,
          }
        : null,
    };
  });
  expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.viewport.width + 1);
  expect(geometry.scrollHeight).toBeLessThanOrEqual(
    geometry.viewport.height + 1,
  );
  expect(geometry.deckBottom).toBeLessThanOrEqual(geometry.navTop + 1);
  expect(geometry.button?.left).toBeGreaterThanOrEqual(0);
  expect(geometry.button?.right).toBeLessThanOrEqual(
    geometry.viewport.width + 1,
  );
  expect(geometry.button?.top).toBeGreaterThanOrEqual(0);
  expect(geometry.button?.bottom).toBeLessThanOrEqual(geometry.navTop + 1);
  expect(geometry.button?.width).toBeGreaterThanOrEqual(44);
  expect(geometry.button?.height).toBeGreaterThanOrEqual(44);
  expect(geometry.button?.hitSelf).toBe(true);
  await expect(
    hub.locator(".laboratory-specialization-options button"),
  ).toHaveCount(5);
});
