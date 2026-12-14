import { expect, type Page } from "@playwright/test";
import { sealSaveRecord } from "../../src/simulation/engine";

export const STARTER_QUEUE_NAME = "Queue one safe Interactive Chat job";

/** Close the optional quick-start overlay before testing gameplay controls. */
export async function dismissQuickStart(page: Page) {
  const dismiss = page.getByRole("button", { name: "Dismiss tutorial" });
  if ((await dismiss.count()) && (await dismiss.isVisible()))
    await dismiss.click();
}

/** Re-seal a deliberately edited valid fixture before the next app boot. */
export async function resealSavedRecord(
  page: Page,
  saveKey = "goldilocks-simulation-save-v4",
): Promise<void> {
  const raw = await page.evaluate((key) => localStorage.getItem(key), saveKey);
  if (raw === null) throw new Error("Expected a persisted simulation state");
  const value = JSON.parse(raw) as Record<string, unknown>;
  await page.evaluate(
    ({ key, serialized }) => localStorage.setItem(key, serialized),
    { key: saveKey, serialized: JSON.stringify(sealSaveRecord(value)) },
  );
}

/** Global controls are intentionally compact until the player asks for them. */
export async function openSimulationContext(page: Page) {
  await dismissQuickStart(page);
  // The anchored Help panel intentionally takes visual precedence while open.
  // Close that separate disclosure through its own summary before asking for
  // Simulation; this mirrors sequential keyboard/touch use rather than
  // bypassing native details state in a test.
  const settings = page.locator(".header-settings");
  if (
    await settings.evaluate((element) => (element as HTMLDetailsElement).open)
  )
    await settings.locator(":scope > summary").click();
  const context = page.getByTestId("simulation-context");
  // Compact destinations keep global context out of the active deck. The
  // Jobs surface remains its named home, so old cross-destination probes can
  // still exercise the same control without bypassing the UI.
  if (!(await context.isVisible())) {
    const jobs = page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("button", { name: "Jobs", exact: true });
    if (await jobs.isVisible()) await jobs.click();
  }
  await expect(context).toBeVisible();
  const open = await context.evaluate(
    (element) => (element as HTMLDetailsElement).open,
  );
  if (!open) await context.locator(":scope > summary").click();
  return context;
}

export async function openSurfacePage(
  page: Page,
  label: string,
  section: number,
) {
  await page
    .getByTestId("surface-pager")
    .getByRole("tab", { name: `${label} section ${section}`, exact: true })
    .click();
}

const jobsSurfaceSections = {
  primary: 1,
  settlement: 2,
  dispatch: 3,
  workloads: 4,
  queue: 5,
  policy: 6,
} as const;

export async function openJobsSurface(
  page: Page,
  surface: keyof typeof jobsSurfaceSections,
) {
  await openSurfacePage(page, "Jobs", jobsSurfaceSections[surface]);
}

export async function openJobsComparison(page: Page, section = 1) {
  const overlay = page.getByRole("region", {
    name: "Workload comparison details",
  });
  if (!(await overlay.count()) || !(await overlay.isVisible())) {
    await page
      .getByRole("button", { name: "Open workload comparison" })
      .click();
  }
  await overlay
    .getByRole("tab", {
      name: `Jobs comparison section ${section}`,
      exact: true,
    })
    .click();
}

export async function chooseSimulationSpeed(
  page: Page,
  speed: "1×" | "4×" | "16×" | "64×",
) {
  const context = await openSimulationContext(page);
  const control = context.getByRole("button", { name: speed, exact: true });
  await control.click();
  return control;
}

/** Help and motion share one progressive disclosure in the compact header. */
export async function openHelpAndMotionSettings(page: Page) {
  await dismissQuickStart(page);
  const settings = page.locator(".header-settings");
  await expect(settings).toBeVisible();
  const open = await settings.evaluate(
    (element) => (element as HTMLDetailsElement).open,
  );
  if (!open) await settings.locator(":scope > summary").click();
  return settings;
}

export async function settleStarterJob(page: Page) {
  await dismissQuickStart(page);
  await page.getByRole("button", { name: STARTER_QUEUE_NAME }).click();
  await chooseSimulationSpeed(page, "64×");
  await expect(page.getByTestId("first-session-guide")).toContainText(
    "step 3 of 3",
    { timeout: 10_000 },
  );
}

export async function beginLibraryPlacement(
  page: Page,
  moduleId: string,
  moduleName: string,
) {
  await dismissQuickStart(page);
  const drawer = page.getByRole("dialog", { name: "Build module drawer" });
  if ((await drawer.count()) === 0 || !(await drawer.isVisible())) {
    await page.getByRole("button", { name: "Open module drawer" }).click();
  }
  const card = page.locator(`.module-library [data-module-id="${moduleId}"]`);
  if ((await card.count()) === 0)
    await page.getByRole("button", { name: "Show every module (17)" }).click();
  await card.click();
  await expect(
    page.getByRole("region", { name: `${moduleName} details` }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: `Place ${moduleName} in Build` })
    .click();
}

export async function placeLibraryModule(
  page: Page,
  moduleId: string,
  moduleName: string,
  slotId: string,
) {
  await beginLibraryPlacement(page, moduleId, moduleName);
  await page
    .getByTestId(`slot-${slotId}`)
    .getByRole("button", { name: "Snap here" })
    .click();
}

export async function beginStagePlacement(
  page: Page,
  moduleName: string,
  slotId: string,
) {
  await dismissQuickStart(page);
  await page
    .getByTestId(`slot-${slotId}`)
    .getByRole("button", { name: new RegExp(`^${moduleName}\\.`) })
    .click();
  await expect(
    page.getByRole("region", { name: `${moduleName} details` }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: `Place ${moduleName} in Build` })
    .click();
}
