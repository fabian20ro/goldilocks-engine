import { expect, test, type Page } from "@playwright/test";
import { dismissQuickStart, resealSavedRecord } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";

async function openResearch(page: Page) {
  await dismissQuickStart(page);
  await page.getByRole("button", { name: "Research", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Research console" }),
  ).toBeVisible();
}

async function selectResearchSection(page: Page, section: number) {
  await page.getByRole("tab", { name: `Research section ${section}` }).click();
}

test.describe("Research frontier", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 393, height: 850 });
    await page.goto("/");
    await expect
      .poll(() => page.evaluate((key) => localStorage.getItem(key), SAVE_KEY))
      .not.toBeNull();
    // Freeze the fixture page before editing the save. The live simulation
    // worker writes a fresh tick every 500ms; a same-page edit can otherwise
    // race that write and make this deterministic fixture recover the prior
    // state on reload.
    await page.goto("/manifest.webmanifest");
    await page.evaluate((key) => {
      const state = JSON.parse(localStorage.getItem(key) ?? "null") as {
        resources: { money: number; reputation: number };
        jobs: { completed: number; paused: boolean };
      };
      state.resources.money = 8;
      state.resources.reputation = 0.2;
      state.jobs.completed = 1;
      state.jobs.paused = true;
      localStorage.setItem(key, JSON.stringify(state));
    }, SAVE_KEY);
    await resealSavedRecord(page, SAVE_KEY);
    await page.goto("/");
  });

  test("normal and adversarial: goal, bounded ranges, inspect, hidden frontier, and prerequisite failure", async ({
    page,
  }) => {
    await openResearch(page);
    await selectResearchSection(page, 2);
    await expect(
      page.getByRole("heading", { name: "Short research goal" }),
    ).toBeVisible();
    await page
      .getByRole("textbox", { name: "Research goal" })
      .fill("Find the safest useful evidence");
    await page.getByRole("button", { name: "Save research goal" }).click();
    await expect(page.locator(".pending-decision")).toContainText(
      "Inspect the frontier",
    );
    await selectResearchSection(page, 3);
    await expect(page.getByText("Duration range")).toBeVisible();
    await expect(page.getByText("Usefulness range")).toBeVisible();
    await page
      .getByRole("button", {
        name: "Inspect evidence for Context Reconstruction",
      })
      .click();
    await expect(
      page.getByTestId("research-project-evidence-weave"),
    ).toBeVisible();
    const blocked = page.getByRole("button", {
      name: "Inspect evidence for Evidence Weave",
    });
    await expect(blocked).toBeDisabled();
    await expect(
      page.getByText(/Collect 20% private evaluation coverage/),
    ).toBeVisible();
  });

  test("lifecycle: reload persistence, keyboard focus, reduced motion, 320px and 200% text", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 693 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openResearch(page);
    await selectResearchSection(page, 2);
    await page
      .getByRole("textbox", { name: "Research goal" })
      .fill("Keep a durable evidence trail");
    await page.getByRole("button", { name: "Save research goal" }).click();
    await expect
      .poll(() =>
        page.evaluate(
          (key) =>
            (
              JSON.parse(localStorage.getItem(key) ?? "null") as {
                research?: { goal?: { text?: string } | null };
              }
            ).research?.goal?.text,
          SAVE_KEY,
        ),
      )
      .toBe("Keep a durable evidence trail");
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
    });
    await expect(page.getByText("Keep a durable evidence trail")).toBeVisible();
    await selectResearchSection(page, 3);
    await page
      .getByRole("button", {
        name: "Inspect evidence for Context Reconstruction",
      })
      .focus();
    await expect(
      page.getByRole("button", {
        name: "Inspect evidence for Context Reconstruction",
      }),
    ).toBeFocused();
    await page.reload();
    await openResearch(page);
    await selectResearchSection(page, 2);
    await expect(
      page.getByRole("textbox", { name: "Research goal" }),
    ).toHaveValue("Keep a durable evidence trail");
    await page.context().setOffline(true);
    await selectResearchSection(page, 1);
    await expect(
      page.getByRole("heading", { name: "Research console" }),
    ).toBeVisible();
    await page.context().setOffline(false);
  });

  test("breakthroughs: scanable progress, reversible choice, forecast, and portrait fit", async ({
    page,
  }) => {
    await page.goto("/manifest.webmanifest");
    await page.evaluate((key) => {
      const state = JSON.parse(localStorage.getItem(key) ?? "null") as {
        jobs: { completed: number };
        resources: { reputation: number; electricityKwh: number };
        ownedExpansionIds: string[];
        workloadDemand: Array<{ successfulCompletions: number }>;
        autoJobs: Record<string, unknown>;
        breakthroughs: Record<string, unknown>;
      };
      state.jobs.completed = 14;
      state.resources.reputation = 0.6;
      state.resources.electricityKwh = 0.2;
      state.ownedExpansionIds = ["workstation-expansion-i"];
      state.workloadDemand[0].successfulCompletions = 3;
      state.autoJobs = {
        ...state.autoJobs,
        unlocked: true,
        manualCompleted: 11,
        unlockEarnedAtManualCompleted: 3,
        accepted: 3,
        completed: 3,
        failed: 0,
      };
      state.breakthroughs = {
        discoveredIds: [
          "parallel-processing",
          "adaptive-cooling",
          "self-optimization",
          "predictive-routing",
          "experimental-overclocking",
        ],
        activeIds: ["predictive-routing"],
        optimizationByWorkload: {},
        overclockStress: 0,
        lastEvent: "Predictive Routing engaged.",
        lastEventTick: 0,
      };
      localStorage.setItem(key, JSON.stringify(state));
    }, SAVE_KEY);
    await resealSavedRecord(page, SAVE_KEY);
    await page.goto("/");
    await openResearch(page);
    await page.getByText("Open Breakthroughs", { exact: true }).click();
    await expect(
      page.getByRole("heading", { name: "Breakthroughs" }),
    ).toBeVisible();
    await expect(page.locator("[data-testid^='breakthrough-']")).toHaveCount(5);
    await expect(page.locator(".breakthrough-progress").first()).toContainText(
      "/",
    );
    await page.locator(".breakthrough-info summary").first().click();
    await expect(page.locator(".breakthrough-info p").first()).toBeVisible();
    const predictive = page.getByTestId("breakthrough-predictive-routing");
    await predictive.getByRole("button", { name: "Shelve" }).click();
    await predictive.getByRole("button", { name: "Engage" }).click();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);

    await page.getByRole("button", { name: "Jobs", exact: true }).click();
    await expect(page.getByTestId("jobs-demand-line")).toContainText(
      "forecast",
    );
    await page.setViewportSize({ width: 320, height: 693 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  });
});
