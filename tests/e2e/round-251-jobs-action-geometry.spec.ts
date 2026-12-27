import { expect, test, type Page } from "@playwright/test";
import {
  applyCommand,
  createEstablishedScenarioState,
  sealSaveRecord,
  tick,
} from "../../src/simulation/engine";

type Mode = "unpinned" | "active" | "paused" | "reload";

const viewports = [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
] as const;

const scales = [
  { label: "100%", rootSize: null },
  { label: "200%", rootSize: "32px" },
] as const;

const modes: Mode[] = ["unpinned", "active", "paused", "reload"];

function fixtureState(mode: Mode) {
  const initial = createEstablishedScenarioState(251_001);
  if (mode === "unpinned" || mode === "reload") return initial;
  const queued = applyCommand(initial, { type: "QUEUE_JOBS", count: 1 });
  const active = tick(queued, 1);
  return mode === "paused"
    ? { ...active, jobs: { ...active.jobs, paused: true } }
    : active;
}

async function seed(page: Page, mode: Mode) {
  await page.addInitScript(
    ({ serialized, tracking }) => {
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem("goldilocks-simulation-save-v4", serialized);
      localStorage.setItem(
        "goldilocks-challenge-tracking-v1",
        JSON.stringify(tracking),
      );
    },
    {
      serialized: JSON.stringify(
        sealSaveRecord(
          fixtureState(mode) as unknown as Record<string, unknown>,
        ),
      ),
      tracking: {
        trackedChallengeId: mode === "unpinned" ? null : "green-computing",
        recommendationsEnabled: true,
      },
    },
  );
}

async function openJobs(page: Page, rootSize: string | null, mode: Mode) {
  await page.goto("/");
  if (rootSize) {
    await page.evaluate((size) => {
      document.documentElement.style.fontSize = size;
    }, rootSize);
  }
  await page.getByRole("button", { name: "Jobs", exact: true }).click();
  if (mode !== "unpinned") {
    await page.getByRole("tab").first().click();
  }
}

for (const viewport of viewports) {
  for (const scale of scales) {
    for (const mode of modes) {
      test(`Jobs actions stay bounded at ${viewport.width}px/${scale.label} (${mode})`, async ({
        page,
      }) => {
        await page.setViewportSize(viewport);
        await seed(page, mode);
        await openJobs(page, scale.rootSize, mode);
        if (mode === "reload") {
          await page.reload({ waitUntil: "domcontentloaded" });
          if (scale.rootSize) {
            await page.evaluate((size) => {
              document.documentElement.style.fontSize = size;
            }, scale.rootSize);
          }
          await page.getByRole("button", { name: "Jobs", exact: true }).click();
          await page.getByRole("tab").first().click();
        }

        const actions = page.locator(".jobs-primary-page .job-actions button");
        await expect(actions).toHaveCount(3);
        await expect(actions.nth(0)).toContainText("Queue 10");
        await expect(actions.nth(1)).toContainText(/Pause|Resume/);
        await expect(actions.nth(2)).toContainText("Clear waiting tasks");
        const geometry = await actions.evaluateAll((elements) => {
          return elements.map((element) => {
            const rect = element.getBoundingClientRect();
            const hit = document.elementFromPoint(
              rect.left + rect.width / 2,
              rect.top + rect.height / 2,
            );
            return {
              left: rect.left,
              right: rect.right,
              top: rect.top,
              bottom: rect.bottom,
              width: rect.width,
              height: rect.height,
              hit: hit === element || element.contains(hit),
            };
          });
        });
        const navTop = await page
          .locator(".bottom-nav")
          .evaluate((element) => element.getBoundingClientRect().top);
        for (const rect of geometry) {
          expect(rect.left).toBeGreaterThanOrEqual(-1);
          expect(rect.right).toBeLessThanOrEqual(viewport.width + 1);
          expect(rect.top).toBeGreaterThanOrEqual(0);
          expect(rect.bottom).toBeLessThanOrEqual(navTop + 1);
          expect(rect.width).toBeGreaterThanOrEqual(44);
          expect(rect.height).toBeGreaterThanOrEqual(44);
          expect(rect.hit).toBe(true);
        }
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= window.innerWidth,
          ),
        ).toBe(true);
      });
    }
  }
}
