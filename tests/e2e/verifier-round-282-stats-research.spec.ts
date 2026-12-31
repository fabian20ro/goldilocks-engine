import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  createInitialState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";

function establishedState() {
  const base = createEstablishedScenarioState(282_991);
  return sealSaveRecord({
    ...base,
    resources: { ...base.resources, money: 120, reputation: 0.8 },
    jobs: { ...base.jobs, completed: 12 },
  });
}

function activeResearchState() {
  const base = establishedState();
  return sealSaveRecord({
    ...base,
    research: {
      ...base.research,
      goal: {
        text: "Find the safest useful evidence",
        createdAtTick: 0,
        status: "pending",
      },
      frontier: {
        ...base.research.frontier,
        inspectedProjectIds: ["context-reconstruction"],
      },
      recruitedResearcherIds: ["mira-voss"],
      availableResearcherIds: [],
      teamMemberIds: ["mira-voss"],
      activeProject: {
        projectId: "context-reconstruction",
        startedAtTick: 0,
        elapsedHours: 0.1,
        expectedDurationHours: 0.6,
        committedCost: 0.4,
      },
    },
  });
}

async function seed(page: Page, state: unknown, marker: string) {
  await page.addInitScript(
    ({ key, marker, serialized }) => {
      localStorage.clear();
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem(key, serialized);
      localStorage.setItem(marker, "1");
    },
    { key: SAVE_KEY, marker, serialized: JSON.stringify(state) },
  );
}

async function open(page: Page, destination: "Inspect" | "Research") {
  await page.goto("/");
  const button = page.getByRole("button", { name: destination, exact: true });
  await button.click();
  await expect(button).toHaveAttribute("aria-current", "page");
}

async function assertDeck(page: Page, label: string) {
  const report = await page.evaluate(() => {
    const region = document.querySelector<HTMLElement>(".app-scroll-region");
    const nav = document.querySelector<HTMLElement>(".bottom-nav");
    const activePage = document.querySelector<HTMLElement>(
      ".surface-pager-page",
    );
    const visible = [
      ...document.querySelectorAll<HTMLElement>(
        ".app-scroll-region button, .app-scroll-region input, .app-scroll-region select, .app-scroll-region summary",
      ),
    ].filter((element) => {
      const style = getComputedStyle(element);
      const box = element.getBoundingClientRect();
      return (
        style.display !== "none" &&
        style.visibility !== "hidden" &&
        box.width > 0 &&
        box.height > 0
      );
    });
    const nested = [
      ...document.querySelectorAll<HTMLElement>(".app-scroll-region *"),
    ]
      .filter((element) => {
        const style = getComputedStyle(element);
        return (
          (style.overflowY === "auto" || style.overflowY === "scroll") &&
          element.scrollHeight > element.clientHeight + 1
        );
      })
      .map((element) => String(element.className));
    const clipped = visible
      .filter(
        (element) =>
          nav &&
          element.getBoundingClientRect().bottom >
            nav.getBoundingClientRect().top + 1,
      )
      .map(
        (element) =>
          element.getAttribute("aria-label") ||
          element.textContent?.trim() ||
          element.tagName,
      );
    const undersized = visible
      .filter(
        (element) =>
          !(
            element instanceof HTMLInputElement &&
            (element.type === "checkbox" || element.type === "radio") &&
            element.closest("label") &&
            element.closest("label")!.getBoundingClientRect().height >= 44
          ),
      )
      .filter(
        (element) =>
          element.getBoundingClientRect().width < 44 ||
          element.getBoundingClientRect().height < 44,
      )
      .map(
        (element) =>
          element.getAttribute("aria-label") ||
          element.textContent?.trim() ||
          element.tagName,
      );
    const keyProject = document.querySelector<HTMLElement>(
      '[data-testid="research-snapshot-project"] strong',
    );
    const keyProjectRect = keyProject?.getBoundingClientRect();
    const activeRect = activePage?.getBoundingClientRect();
    return {
      regionHeight: region?.clientHeight ?? -1,
      regionScrollHeight: region?.scrollHeight ?? -1,
      regionOverflowY: region ? getComputedStyle(region).overflowY : "missing",
      documentHorizontalOverflow:
        document.documentElement.scrollWidth - innerWidth,
      nested,
      clipped,
      undersized,
      activePageBottom: activeRect?.bottom ?? -1,
      navTop: nav?.getBoundingClientRect().top ?? -1,
      keyProjectBottom: keyProjectRect?.bottom ?? -1,
      keyProjectTop: keyProjectRect?.top ?? -1,
    };
  });
  expect(report, label).toMatchObject({
    regionScrollHeight: report.regionHeight,
    regionOverflowY: "hidden",
    documentHorizontalOverflow: 0,
    clipped: [],
    undersized: [],
    nested: [],
  });
  if (report.keyProjectBottom > 0)
    expect(report.keyProjectBottom, label).toBeLessThanOrEqual(
      report.navTop + 1,
    );
}

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  test(`independent Stats/Research deck audit at ${viewport.width}px`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(`console: ${message.text()}`);
    });
    await page.setViewportSize(viewport);
    await seed(
      page,
      establishedState(),
      `verifier-282-inspect-${viewport.width}`,
    );
    await open(page, "Inspect");
    const board = page.getByTestId("inspect-signal-board");
    await expect(board).toContainText("0–100 pts");
    await expect(board).toContainText("Predicted");
    await expect(board).toContainText("Observed");
    await expect(board).toContainText("pts");
    await expect(page.getByTestId("inspect-priority")).toContainText(
      "No baseline yet",
    );
    await assertDeck(page, `Inspect normal ${viewport.width}`);

    await page.evaluate(() => {
      document.documentElement.style.fontSize = "32px";
    });
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.dataset.textScale),
      )
      .toBe("large");
    await assertDeck(page, `Inspect large ${viewport.width}`);

    await seed(
      page,
      activeResearchState(),
      `verifier-282-research-${viewport.width}`,
    );
    await open(page, "Research");
    const snapshot = page.getByTestId("research-snapshot");
    await expect(snapshot).toContainText("OPEN");
    await expect(snapshot).toContainText("Context Reconstruction");
    await expect(snapshot).toContainText("Committed");
    await expect(snapshot).toContainText("Measurement progress");
    await assertDeck(page, `Research active normal ${viewport.width}`);
    const tabs = page.getByRole("tab");
    for (let index = 0; index < (await tabs.count()); index += 1) {
      await tabs.nth(index).click();
      await assertDeck(
        page,
        `Research page ${index + 1} normal ${viewport.width}`,
      );
    }
    await page.reload();
    await page.getByRole("button", { name: "Research", exact: true }).click();
    await expect(page.getByTestId("research-snapshot")).toContainText("OPEN");
    await assertDeck(page, `Research reload ${viewport.width}`);

    await page.evaluate(() => {
      document.documentElement.style.fontSize = "32px";
    });
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.dataset.textScale),
      )
      .toBe("large");
    await page.getByRole("tab", { name: "Research section 1" }).click();
    await expect(page.getByTestId("research-snapshot")).toContainText(
      "Context Reconstruction",
    );
    await assertDeck(page, `Research active large ${viewport.width}`);
    expect(errors).toEqual([]);
  });
}

test("locked and malformed Research states fail closed without UI errors", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`console: ${message.text()}`);
  });
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(
    page,
    sealSaveRecord({ ...createInitialState(282_992) }),
    "verifier-282-locked",
  );
  await open(page, "Research");
  await expect(page.getByTestId("research-snapshot")).toContainText("LOCKED");
  await expect(page.getByTestId("research-snapshot")).toContainText(
    "Unlock progress",
  );
  await assertDeck(page, "Research locked");

  await page.addInitScript(
    ({ key }) => {
      localStorage.clear();
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem(key, "{malformed");
    },
    { key: SAVE_KEY },
  );
  await page.reload();
  await expect(page.getByTestId("save-recovery-status")).toContainText(
    "malformed save",
  );
  await page.getByRole("button", { name: "Research", exact: true }).click();
  await assertDeck(page, "Research malformed recovery");
  expect(errors).toEqual([]);
});
