import { mkdir } from "node:fs/promises";
import { expect, test, type Locator, type Page } from "@playwright/test";
import {
  createInitialState,
  sealSaveRecord,
} from "../../src/simulation/engine";
import type { SimulationState } from "../../src/simulation/types";
import { dismissQuickStart } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";

type LabMode = "idle" | "queued" | "active" | "full";

function labState(mode: LabMode): SimulationState {
  const initial = createInitialState(205_001 + mode.length);
  const machines: Array<SimulationState["laboratory"]["machines"][number]> = [
    {
      id: "bench-node" as const,
      acquiredAtTick: 10,
      specialization: "generalist" as const,
    },
    {
      id: "parallel-rack" as const,
      acquiredAtTick: 12,
      specialization: "generalist" as const,
    },
  ];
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
      machines,
      pipelines: [
        {
          ...initial.laboratory.pipelines[0],
          machineIds: mode === "idle" ? [] : ["bench-node"],
          waitingRuns: mode === "queued" ? 1 : 0,
          activeRun:
            mode === "active"
              ? {
                  startedAtTick: 15,
                  elapsedHours: 0.08,
                  expectedDurationHours: 0.28,
                  committedCost: 0.18,
                }
              : null,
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

async function seedLab(page: Page, mode: LabMode) {
  await page.addInitScript(
    ({ key, serialized, marker }) => {
      if (sessionStorage.getItem(marker) === "1") return;
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem(key, serialized);
      sessionStorage.setItem(marker, "1");
    },
    {
      key: SAVE_KEY,
      serialized: JSON.stringify(
        sealSaveRecord(labState(mode) as unknown as Record<string, unknown>),
      ),
      marker: `round-205-${mode}`,
    },
  );
  await page.goto("/");
  await dismissQuickStart(page);
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Lab", exact: true })
    .click();
  await page.getByRole("tab", { name: "Lab room" }).click();
  return page.getByRole("region", { name: "Lab room" });
}

async function assertRoomDeck(page: Page, hub: Locator) {
  const geometry = await page.evaluate(() => {
    const nav = document.querySelector<HTMLElement>(".bottom-nav");
    const deck = document.querySelector<HTMLElement>(".app-scroll-region");
    const controls = Array.from(
      document.querySelectorAll<HTMLElement>(
        ".laboratory-hub-inspector button, .laboratory-hub-info summary",
      ),
    ).filter((element) => {
      const rect = element.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    });
    const navTop = nav?.getBoundingClientRect().top ?? innerHeight;
    return {
      viewport: { width: innerWidth, height: innerHeight },
      navTop,
      deckBottom: deck?.getBoundingClientRect().bottom ?? innerHeight,
      scrollX: window.scrollX,
      scrollWidth: document.documentElement.scrollWidth,
      scrollHeight: document.documentElement.scrollHeight,
      controls: controls.map((element) => {
        const rect = element.getBoundingClientRect();
        const hit = document.elementFromPoint(
          rect.left + rect.width / 2,
          rect.top + rect.height / 2,
        );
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
  expect(geometry.scrollX).toBe(0);
  expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.viewport.width + 1);
  expect(geometry.scrollHeight).toBeLessThanOrEqual(
    geometry.viewport.height + 1,
  );
  expect(geometry.deckBottom).toBeLessThanOrEqual(geometry.navTop + 1);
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
  const roleButtons = hub.locator(".laboratory-specialization-options button");
  if ((await roleButtons.count()) > 0) {
    const whiteSpace = await roleButtons
      .first()
      .evaluate((button) => getComputedStyle(button).whiteSpace);
    expect(whiteSpace).toBe("nowrap");
  }
}

test.beforeAll(async () => {
  await mkdir("output/playwright/round-205", { recursive: true });
});

test("idle and assignment modes keep role controls readable and contained", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const hub = await seedLab(page, "idle");
  const specialization = hub.locator(".laboratory-specialization");
  await expect(specialization).toBeVisible();
  await expect(specialization.getByText("Idle · choose a role")).toBeVisible();
  await expect(
    hub.getByRole("button", { name: /Assign to Reproducibility Bench/ }),
  ).toBeVisible();
  await assertRoomDeck(page, hub);
  await page.screenshot({
    path: "output/playwright/round-205/idle-393.png",
    animations: "disabled",
  });

  await hub
    .getByRole("button", { name: /Assign to Reproducibility Bench/ })
    .click();
  await expect(hub.getByText(/Assigned · Reproducibility Bench/)).toBeVisible();
  await assertRoomDeck(page, hub);
  await page.screenshot({
    path: "output/playwright/round-205/assign-393.png",
    animations: "disabled",
  });
});

test("proposed role preview remains visible and Apply stays actionable before commit", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const hub = await seedLab(page, "idle");
  await hub.getByRole("button", { name: /Parallel Rack, .*research/ }).click();
  const specialization = hub.locator(".laboratory-specialization");
  await specialization.getByRole("button", { name: /Research role/ }).click();
  await expect(
    specialization.getByText(/Preview · General → Explore/),
  ).toBeVisible();
  await expect(specialization.getByText(/Duration 100% → 82%/)).toBeVisible();
  const apply = specialization.getByRole("button", { name: "Apply Explore" });
  await expect(apply).toBeVisible();
  await expect(apply).toBeEnabled();
  await assertRoomDeck(page, hub);
  await page.screenshot({
    path: "output/playwright/round-205/preview-before-apply-393.png",
    animations: "disabled",
  });
});

test("queued and active lock modes stay distinct at portrait large text", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const queuedHub = await seedLab(page, "queued");
  await queuedHub
    .getByRole("button", { name: /Bench Node, .*reproducibility/ })
    .click();
  const queuedSpecialization = queuedHub.locator(".laboratory-specialization");
  await expect(
    queuedSpecialization.getByText("Finish queued work to reconfigure"),
  ).toBeVisible();
  await expect(
    queuedSpecialization.getByRole("button", { name: /role ·/ }).first(),
  ).toBeDisabled();
  await assertRoomDeck(page, queuedHub);
  await page.screenshot({
    path: "output/playwright/round-205/queued-320.png",
    animations: "disabled",
  });

  const activeHub = await seedLab(page, "active");
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
    document.documentElement.dataset.textScale = "large";
  });
  await activeHub.getByRole("button", { name: /Bench Node, .*%/ }).click();
  const activeSpecialization = activeHub.locator(".laboratory-specialization");
  await expect(
    activeSpecialization.getByText("Finish active work to reconfigure"),
  ).toBeVisible();
  await expect(
    activeSpecialization.getByRole("button", { name: /role ·/ }).first(),
  ).toBeDisabled();
  await assertRoomDeck(page, activeHub);
  await page.screenshot({
    path: "output/playwright/round-205/active-320-large.png",
    animations: "disabled",
  });
});

test("full-rack mode keeps the capacity recovery explanation visible", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const hub = await seedLab(page, "full");
  await hub.getByRole("button", { name: /Archive Node, available/ }).click();
  await expect(hub.getByText("Rack full: 3.0 / 3.0 slots")).toBeVisible();
  await expect(
    hub.getByRole("button", { name: /Need floor space/ }),
  ).toBeDisabled();
  await assertRoomDeck(page, hub);
  await page.screenshot({
    path: "output/playwright/round-205/full-rack-393.png",
    animations: "disabled",
  });
});
