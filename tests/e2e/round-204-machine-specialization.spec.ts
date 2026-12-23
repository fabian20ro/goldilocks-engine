import { mkdir } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import {
  createInitialState,
  sealSaveRecord,
} from "../../src/simulation/engine";
import type { SimulationState } from "../../src/simulation/types";
import { dismissQuickStart } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";

function specializationState(active = false): SimulationState {
  const initial = createInitialState(204_001 + (active ? 1 : 0));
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
      // The omitted first specialization exercises the legacy generalist
      // default; the second machine is explicit and ready to reconfigure.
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
          machineIds: active ? ["bench-node"] : [],
          activeRun: active
            ? {
                startedAtTick: 15,
                elapsedHours: 0.08,
                expectedDurationHours: 0.28,
                committedCost: 0.18,
              }
            : null,
          waitingRuns: 0,
        },
        {
          id: "research",
          machineIds: active
            ? ["parallel-rack"]
            : ["bench-node", "parallel-rack"],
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

async function seed(
  page: Parameters<typeof dismissQuickStart>[0],
  active = false,
) {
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
        sealSaveRecord(
          specializationState(active) as unknown as Record<string, unknown>,
        ),
      ),
      marker: `round-204-specialization-${active ? "active" : "idle"}`,
    },
  );
  await page.goto("/");
  await dismissQuickStart(page);
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Lab", exact: true })
    .click();
  await page.getByRole("tab", { name: "Lab room" }).click();
}

test.beforeAll(async () => {
  await mkdir("output/playwright/round-204", { recursive: true });
});

test("idle machines preview and persist an explicit strategic role", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await seed(page);
  const hub = page.getByRole("region", { name: "Lab room" });
  await hub.getByRole("button", { name: /Parallel Rack, .*research/ }).click();
  const specialization = hub.locator(".laboratory-specialization");
  await expect(specialization.getByText("Role · Generalist")).toBeVisible();
  await specialization.getByRole("button", { name: /Research role/ }).click();
  await expect(
    specialization.getByText(/Preview · General → Explore/),
  ).toBeVisible();
  await expect(specialization.getByText(/Duration 100% → 91%/)).toBeVisible();
  await expect(
    specialization.getByRole("button", { name: "Apply Explore" }),
  ).toBeVisible();
  await specialization.getByRole("button", { name: "Apply Explore" }).click();
  await expect(specialization.getByText("Role · Research")).toBeVisible();
  await expect(hub.getByText("Explore").first()).toBeVisible();
  const info = hub.locator(".laboratory-hub-info summary");
  await info.click();
  await expect(hub.locator(".laboratory-hub-info p")).toContainText(
    "duration, not speed",
  );
  await info.click();
  await expect
    .poll(
      () =>
        page.evaluate((key) => {
          const saved = JSON.parse(localStorage.getItem(key) ?? "null") as {
            laboratory?: {
              machines?: Array<{ id: string; specialization?: string }>;
            };
          } | null;
          return saved?.laboratory?.machines?.find(
            (machine) => machine.id === "parallel-rack",
          )?.specialization;
        }, SAVE_KEY),
      { timeout: 5000 },
    )
    .toBe("research");
  await page.reload();
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Lab", exact: true })
    .click();
  await page.getByRole("tab", { name: "Lab room" }).click();
  await page
    .getByRole("region", { name: "Lab room" })
    .getByRole("button", { name: /Parallel Rack, .*research/ })
    .click();
  await expect(
    page.getByRole("region", { name: "Lab room" }).getByText("Role · Research"),
  ).toBeVisible();
  const verticalGeometry = await page.evaluate(() => ({
    specializationBottom: document
      .querySelector<HTMLElement>(".laboratory-specialization")
      ?.getBoundingClientRect().bottom,
    navTop: document
      .querySelector<HTMLElement>(".bottom-nav")
      ?.getBoundingClientRect().top,
  }));
  expect(verticalGeometry.specializationBottom ?? 0).toBeLessThanOrEqual(
    (verticalGeometry.navTop ?? innerHeight) + 1,
  );
  const layout = await page.evaluate(() => ({
    width: innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(layout.scrollWidth).toBeLessThanOrEqual(layout.width + 1);
  await page.screenshot({
    path: "output/playwright/round-204/specialization-393.png",
    animations: "disabled",
  });
});

test("active work disables role changes at 320px with large text", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page, true);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
    document.documentElement.dataset.textScale = "large";
  });
  const hub = page.getByRole("region", { name: "Lab room" });
  await hub
    .getByRole("button", { name: /Bench Node, reproducibility \d+%/ })
    .click();
  const specialization = hub.locator(".laboratory-specialization");
  await expect(
    specialization.getByText("Finish active work to reconfigure"),
  ).toBeVisible();
  const roleButtons = specialization.getByRole("button", { name: /role ·/ });
  await expect(roleButtons).toHaveCount(5);
  for (let index = 0; index < 5; index += 1)
    await expect(roleButtons.nth(index)).toBeDisabled();
  const geometry = await page.evaluate(() => ({
    width: innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    navTop: document
      .querySelector<HTMLElement>(".bottom-nav")
      ?.getBoundingClientRect().top,
    infoBottom: document
      .querySelector<HTMLElement>(".laboratory-hub-info summary")
      ?.getBoundingClientRect().bottom,
    specializationBottom: document
      .querySelector<HTMLElement>(".laboratory-specialization")
      ?.getBoundingClientRect().bottom,
  }));
  expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.width + 1);
  expect(geometry.infoBottom ?? 0).toBeLessThanOrEqual(
    geometry.navTop ?? innerHeight,
  );
  expect(geometry.specializationBottom ?? 0).toBeLessThanOrEqual(
    (geometry.navTop ?? innerHeight) + 1,
  );
  await page.screenshot({
    path: "output/playwright/round-204/specialization-320-large.png",
    animations: "disabled",
  });
});
