import { expect, test, type Locator, type Page } from "@playwright/test";
import {
  createInitialState,
  sealSaveRecord,
} from "../../src/simulation/engine";
import type { SimulationState } from "../../src/simulation/types";
import { dismissQuickStart } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";

function idleSpecializationState(): SimulationState {
  const initial = createInitialState(204_901);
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
        { id: "bench-node", acquiredAtTick: 10 },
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
          machineIds: ["bench-node", "parallel-rack"],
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

async function seedIdleLab(page: Page, marker: string) {
  await page.addInitScript(
    ({ key, serialized, marker: sessionMarker }) => {
      if (sessionStorage.getItem(sessionMarker) === "1") return;
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem(key, serialized);
      sessionStorage.setItem(sessionMarker, "1");
    },
    {
      key: SAVE_KEY,
      serialized: JSON.stringify(
        sealSaveRecord(
          idleSpecializationState() as unknown as Record<string, unknown>,
        ),
      ),
      marker,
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
  return hub;
}

async function assertNoFixedDeckControlEscapes(
  page: Page,
  hub: Locator,
  expectedControlCount = 6,
) {
  const geometry = await page.evaluate(() => {
    const nav = document.querySelector<HTMLElement>(".bottom-nav");
    const deck = document.querySelector<HTMLElement>(".app-scroll-region");
    const controls = Array.from(
      document.querySelectorAll<HTMLElement>(
        ".laboratory-specialization-options button, .laboratory-specialization-commit, .laboratory-hub-info summary",
      ),
    );
    const navRect = nav?.getBoundingClientRect();
    const deckRect = deck?.getBoundingClientRect();
    return {
      viewport: { width: innerWidth, height: innerHeight },
      document: {
        scrollWidth: document.documentElement.scrollWidth,
        scrollHeight: document.documentElement.scrollHeight,
      },
      navTop: navRect?.top ?? innerHeight,
      deckBottom: deckRect?.bottom ?? innerHeight,
      controls: controls.map((element) => {
        const rect = element.getBoundingClientRect();
        const centerX = Math.min(
          innerWidth - 1,
          Math.max(0, rect.left + rect.width / 2),
        );
        const centerY = Math.min(
          innerHeight - 1,
          Math.max(0, rect.top + rect.height / 2),
        );
        const hit = document.elementFromPoint(centerX, centerY);
        return {
          label:
            element.getAttribute("aria-label") ?? element.textContent?.trim(),
          left: rect.left,
          right: rect.right,
          top: rect.top,
          bottom: rect.bottom,
          width: rect.width,
          height: rect.height,
          hitSelf: hit === element || element.contains(hit),
        };
      }),
    };
  });

  expect(geometry.document.scrollWidth).toBeLessThanOrEqual(
    geometry.viewport.width + 1,
  );
  expect(geometry.document.scrollHeight).toBeLessThanOrEqual(
    geometry.viewport.height + 1,
  );
  expect(geometry.deckBottom).toBeLessThanOrEqual(geometry.navTop + 1);
  expect(geometry.controls).toHaveLength(expectedControlCount);
  for (const control of geometry.controls) {
    expect(control.left, control.label).toBeGreaterThanOrEqual(0);
    expect(control.right, control.label).toBeLessThanOrEqual(
      geometry.viewport.width + 1,
    );
    expect(control.top, control.label).toBeGreaterThanOrEqual(0);
    expect(control.bottom, control.label).toBeLessThanOrEqual(
      geometry.navTop + 1,
    );
    expect(control.width, control.label).toBeGreaterThanOrEqual(44);
    expect(control.height, control.label).toBeGreaterThanOrEqual(44);
    expect(control.hitSelf, control.label).toBe(true);
  }

  await expect(
    hub.locator(".laboratory-specialization-options button"),
  ).toHaveCount(5);
}

test.describe("Round 204 independent fixed-deck probes", () => {
  for (const viewport of [
    { width: 320, height: 693, scale: "normal" },
    { width: 393, height: 742, scale: "normal" },
    { width: 320, height: 693, scale: "large" },
    { width: 393, height: 742, scale: "large" },
  ]) {
    test(`${viewport.width}px ${viewport.scale} keeps every specialization control inside the Lab deck`, async ({
      page,
    }) => {
      await page.setViewportSize({
        width: viewport.width,
        height: viewport.height,
      });
      await page.emulateMedia({ reducedMotion: "reduce" });
      const hub = await seedIdleLab(
        page,
        `verifier-round-204-${viewport.width}-${viewport.scale}`,
      );
      if (viewport.scale === "large") {
        await page.evaluate(() => {
          document.documentElement.style.fontSize = "32px";
          document.documentElement.dataset.textScale = "large";
        });
      }
      await assertNoFixedDeckControlEscapes(page, hub);
    });
  }

  for (const scale of ["normal", "large"] as const) {
    test(`393px ${scale} keeps the proposed-role preview actionable`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 393, height: 742 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      const hub = await seedIdleLab(
        page,
        `verifier-round-204-preview-393-${scale}`,
      );
      if (scale === "large") {
        await page.evaluate(() => {
          document.documentElement.style.fontSize = "32px";
          document.documentElement.dataset.textScale = "large";
        });
      }
      await hub.getByRole("button", { name: /Research role/ }).click();
      await expect(
        hub.getByRole("button", { name: "Apply Explore" }),
      ).toBeVisible();
      await assertNoFixedDeckControlEscapes(page, hub, 7);
    });
  }
});
