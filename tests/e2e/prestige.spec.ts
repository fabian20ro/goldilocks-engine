import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSimulationState,
} from "../../src/simulation/engine";
import { dismissQuickStart } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";

function prestigeReadySave(): string {
  const base = createEstablishedScenarioState(195_501);
  return JSON.stringify(
    sealSimulationState({
      ...base,
      jobs: { ...base.jobs, completed: 12 },
      resources: { ...base.resources, reputation: 0.8 },
      career: {
        ...base.career,
        exitAchieved: true,
        savings: 24,
        competition: { ...base.career.competition, submissions: 1 },
        product: { ...base.career.product, released: true },
        unlockedModelTierIds: [...base.career.unlockedModelTierIds, "kiln-13b"],
        evaluation: {
          ...base.career.evaluation,
          coverage: 0.72,
          privateAssessment: "credible",
          privateEvaluations: 2,
          evaluationSpend: 1.5,
        },
        unpaidCosts: 0,
        costsPaid: 4,
      },
      workloadDemand: base.workloadDemand.map((item, index) => ({
        ...item,
        successfulCompletions: index < 3 ? 1 : 0,
      })),
      meta: {
        ...base.meta,
        prestige: {
          count: 0,
          earnedLessonIds: [
            "evidence-notebook",
            "cost-map",
            "recovery-playbook",
            "demand-scout",
          ],
          activeLessonId: null,
        },
      },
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
    { key: SAVE_KEY, value: prestigeReadySave() },
  );
}

async function openPrestige(page: Page): Promise<void> {
  await dismissQuickStart(page);
  await page.getByRole("button", { name: "Career", exact: true }).click();
  const conclusionTab = page
    .getByRole("tab")
    .filter({ hasText: "Independent conclusion" });
  await expect(conclusionTab).toHaveCount(1);
  await conclusionTab.click();
  const conclusionSummary = page.locator(
    'summary[aria-label="Show Independent conclusion"]',
  );
  await expect(conclusionSummary).toHaveCount(1);
  const conclusion = conclusionSummary.locator("xpath=..");
  if (!(await conclusion.evaluate((node) => node.hasAttribute("open"))))
    await conclusionSummary.click();
  await expect(conclusion).toHaveAttribute("open", "");
  const prestigeToggle = page.getByRole("button", { name: "Show Prestige" });
  await expect(prestigeToggle).toHaveCount(1);
  await prestigeToggle.click();
  await expect(
    page.getByRole("heading", { name: "Prestige", exact: true }),
  ).toBeVisible();
}

test.describe("Prestige", () => {
  test("normal: previews one retained lesson and resets only after confirmation", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    await seed(page);
    await page.goto("/");
    await openPrestige(page);
    await expect(
      page.getByText("Ready. Choose one lesson", { exact: false }),
    ).toBeVisible();
    await page.getByRole("button", { name: /Costs/ }).click();
    await page
      .getByRole("button", { name: "Preview Prestige restart" })
      .click();
    await expect(page.getByRole("button", { name: "Cancel" })).toBeVisible();
    await expect(page.getByText(/money, equipment, queue/)).toBeVisible();
    await page.getByRole("button", { name: "Cancel" }).click();
    await expect(
      page.getByRole("button", { name: "Preview Prestige restart" }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Preview Prestige restart" })
      .click();
    await page
      .getByRole("button", { name: "Confirm Prestige restart" })
      .click();
    await expect
      .poll(() =>
        page.evaluate((key) => {
          const value = JSON.parse(localStorage.getItem(key) ?? "null") as {
            jobs?: { completed?: number };
            meta?: { prestige?: { activeLessonId?: string; count?: number } };
          };
          return (
            value.meta?.prestige?.activeLessonId ?? `${value.jobs?.completed}`
          );
        }, SAVE_KEY),
      )
      .toBe("cost-map");
    const saved = await page.evaluate(
      (key) => JSON.parse(localStorage.getItem(key) ?? "null"),
      SAVE_KEY,
    );
    expect(saved.jobs.completed).toBe(0);
    expect(saved.meta.prestige.count).toBe(1);
  });

  test("boundary and lifecycle: 320px, enlarged text, reload, and offline preserve the lesson", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 693 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await seed(page);
    await page.goto("/");
    await openPrestige(page);
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
    });
    const geometry = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - innerWidth,
      controls: [
        ...document.querySelectorAll<HTMLElement>(
          ".prestige-panel button, .prestige-panel summary",
        ),
      ].map((node) => {
        const box = node.getBoundingClientRect();
        return { width: box.width, height: box.height };
      }),
    }));
    expect(geometry.overflow).toBeLessThanOrEqual(1);
    expect(
      geometry.controls.every((box) => box.width >= 44 && box.height >= 44),
    ).toBe(true);
    await page.reload();
    await openPrestige(page);
    await expect(
      page.getByText("Ready. Choose one lesson", { exact: false }),
    ).toBeVisible();
    await page.context().setOffline(true);
    await expect(page.getByRole("heading", { name: "Prestige" })).toBeVisible();
    await page.context().setOffline(false);
  });
});
