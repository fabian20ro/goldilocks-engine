import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const STRATEGY_KEY = "goldilocks-career-strategy-v1";

function establishedSave(seed: number, released = false): string {
  const initial = createEstablishedScenarioState(seed);
  const state = released
    ? {
        ...initial,
        career: {
          ...initial.career,
          product: {
            ...initial.career.product,
            buildProgress: 8,
            released: true,
            releases: 1,
            serviceDebt: 5,
            lifetimeRevenue: 12,
          },
        },
      }
    : initial;
  return JSON.stringify(sealSaveRecord({ ...state }));
}

function scheduledSave(seed: number): string {
  const initial = createEstablishedScenarioState(seed);
  return JSON.stringify(
    sealSaveRecord({
      ...initial,
      career: {
        ...initial.career,
        schedule: {
          ...initial.career.schedule,
          allocations: {
            freelance: 2,
            competition: 1,
            product: 1,
            maintenance: 0,
          },
          hoursRemaining: 0,
        },
      },
    }),
  );
}

async function seed(page: Page, serialized: string, strategy?: string) {
  await page.addInitScript(
    ({ key, value, strategyKey, strategyValue }) => {
      const marker = "round-149-seeded-v1";
      if (localStorage.getItem(marker) === "true") return;
      localStorage.clear();
      localStorage.setItem(marker, "true");
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem(key, value);
      if (strategyValue !== undefined)
        localStorage.setItem(strategyKey, strategyValue);
    },
    {
      key: SAVE_KEY,
      value: serialized,
      strategyKey: STRATEGY_KEY,
      strategyValue: strategy,
    },
  );
  await page.addInitScript(() => {
    // Strategy assertions compare sealed bytes. Hold the simulation clock at
    // the seeded boundary so a slow hosted browser cannot turn a presentation
    // probe into an unrelated persisted TICK while retaining every equality
    // assertion below.
    const postMessage = Worker.prototype.postMessage;
    Worker.prototype.postMessage = function isolatePreviewClock(
      request: unknown,
    ) {
      if (
        typeof request === "object" &&
        request !== null &&
        (request as { type?: unknown }).type === "TICK"
      )
        return;
      postMessage.call(this, request);
    };
  });
}

async function openStrategy(page: Page, width = 393, height = 742) {
  await page.setViewportSize({ width, height });
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Career", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Career loop", exact: true }),
  ).toBeVisible();
  await page.getByRole("tab", { name: "Career section 3" }).click();
  const summary = page.locator(
    'summary[aria-label="Show Career progress and route actions"]',
  );
  if (
    !(await summary
      .locator("xpath=..")
      .evaluate((element) => element.hasAttribute("open")))
  )
    await summary.click();
  await page.getByRole("button", { name: "Plan 3 nights" }).click();
  await expect(page.getByTestId("career-strategy-panel")).toBeVisible();
}

async function openCareerSection(page: Page, section: number) {
  const nav = page.getByRole("navigation", { name: "Primary" });
  await nav.getByRole("button", { name: "Build", exact: true }).click();
  await nav.getByRole("button", { name: "Career", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Career loop", exact: true }),
  ).toBeVisible();
  await page.getByRole("tab", { name: `Career section ${section}` }).click();
}

async function saveRaw(page: Page): Promise<string | null> {
  return page.evaluate((key) => localStorage.getItem(key), SAVE_KEY);
}

test("all strategy previews stay sequential and presentation-only", async ({
  page,
}) => {
  await seed(page, establishedSave(149_901));
  await openStrategy(page);

  const initialSave = await saveRaw(page);
  expect(initialSave).not.toBeNull();
  const initialProgress = await page.evaluate((key) => {
    const saved = JSON.parse(localStorage.getItem(key) ?? "{}");
    return {
      completedEvenings: saved.career?.schedule?.completedEvenings,
      ledgerLength: saved.ledger?.length,
      day: saved.career?.schedule?.day,
    };
  }, SAVE_KEY);
  const branchText = new Map<string, string>();

  for (const [id, label] of [
    ["cash", /^Cash/],
    ["cup", /^Cup/],
    ["product", /^Deskflow/],
  ] as const) {
    await page.getByRole("radio", { name: label }).click();
    const detail = page.getByTestId("career-strategy-detail");
    await expect(detail).toContainText("Night 3");
    await expect(detail).toContainText("Configured cost");
    branchText.set(id, await detail.innerText());
    expect(await saveRaw(page)).toBe(initialSave);
  }

  expect(new Set(branchText.values()).size).toBe(3);
  expect(
    await page.evaluate((key) => {
      const saved = JSON.parse(localStorage.getItem(key) ?? "{}");
      return {
        completedEvenings: saved.career?.schedule?.completedEvenings,
        ledgerLength: saved.ledger?.length,
        day: saved.career?.schedule?.day,
      };
    }, SAVE_KEY),
  ).toEqual(initialProgress);
});

test("Load tonight is the only draft replacement and reload restores Worker data", async ({
  page,
}) => {
  await seed(page, scheduledSave(149_902));
  await openStrategy(page);
  const initialSave = await saveRaw(page);

  await page.getByRole("radio", { name: /^Deskflow/ }).click();
  await page.getByTestId("career-strategy-load").click();
  expect(await saveRaw(page)).toBe(initialSave);

  await page
    .getByRole("button", {
      name: "Close Three-night Career strategy details",
    })
    .click();
  await openCareerSection(page, 2);
  await expect(page.getByLabel("Freelance delivery evening hours")).toHaveValue(
    "1",
  );
  await expect(
    page.getByLabel("Bedroom Benchmark Cup evening hours"),
  ).toHaveValue("0");
  await expect(page.getByLabel("Deskflow Local evening hours")).toHaveValue(
    "3",
  );
  await expect(page.getByLabel("Maintenance evening hours")).toHaveValue("0");

  const afterLoad = await page.evaluate((key) => {
    const saved = JSON.parse(localStorage.getItem(key) ?? "{}");
    return {
      completedEvenings: saved.career?.schedule?.completedEvenings,
      allocations: saved.career?.schedule?.allocations,
    };
  }, SAVE_KEY);
  expect(afterLoad.completedEvenings).toBe(0);
  expect(afterLoad.allocations).toEqual({
    freelance: 2,
    competition: 1,
    product: 1,
    maintenance: 0,
  });

  await page.reload();
  await openCareerSection(page, 2);
  await expect(page.getByLabel("Freelance delivery evening hours")).toHaveValue(
    "2",
  );
  await expect(
    page.getByLabel("Bedroom Benchmark Cup evening hours"),
  ).toHaveValue("1");
  await expect(page.getByLabel("Deskflow Local evening hours")).toHaveValue(
    "1",
  );
  await expect(page.getByLabel("Maintenance evening hours")).toHaveValue("0");

  await page.getByRole("tab", { name: "Career section 3" }).click();
  const summary = page.locator(
    'summary[aria-label="Show Career progress and route actions"]',
  );
  if (
    !(await summary
      .locator("xpath=..")
      .evaluate((element) => element.hasAttribute("open")))
  )
    await summary.click();
  await page.getByRole("button", { name: "Plan 3 nights" }).click();
  await expect(page.getByRole("radio", { name: /^Deskflow/ })).toHaveAttribute(
    "aria-checked",
    "true",
  );
});

test("invalid strategy preference falls back safely and released Deskflow shows support tradeoff", async ({
  page,
}) => {
  await seed(page, establishedSave(149_903, true), "corrupt-value");
  await openStrategy(page);
  await expect(page.getByRole("radio", { name: /^Cash/ })).toHaveAttribute(
    "aria-checked",
    "true",
  );

  const initialSave = await saveRaw(page);
  await page.getByRole("radio", { name: /^Deskflow/ }).click();
  const detail = page.getByTestId("career-strategy-detail");
  await expect(detail).toContainText("revenue");
  await expect(detail).toContainText("debt");
  await expect(detail).toContainText("maint.");
  await expect(detail).toContainText("Night 3");
  await expect
    .poll(() => page.evaluate((key) => localStorage.getItem(key), STRATEGY_KEY))
    .toBe("product");
  expect(await saveRaw(page)).toBe(initialSave);

  await page.evaluate(async () => {
    if ("serviceWorker" in navigator) await navigator.serviceWorker.ready;
  });
  await page.context().setOffline(true);
  await page.reload();
  expect(
    await page.evaluate((key) => localStorage.getItem(key), STRATEGY_KEY),
  ).toBe("product");
  await openCareerSection(page, 3);
  const summary = page.locator(
    'summary[aria-label="Show Career progress and route actions"]',
  );
  if (
    !(await summary
      .locator("xpath=..")
      .evaluate((element) => element.hasAttribute("open")))
  )
    await summary.click();
  await page.getByRole("button", { name: "Plan 3 nights" }).click();
  await expect(page.getByRole("radio", { name: /^Deskflow/ })).toHaveAttribute(
    "aria-checked",
    "true",
  );
  expect(await saveRaw(page)).toBe(initialSave);
  await page.context().setOffline(false);
});

test("strategy overlay keeps every action inside the fixed deck at portrait and 200% text", async ({
  page,
}) => {
  await seed(page, establishedSave(149_904));
  await openStrategy(page, 320, 693);

  for (const [width, height] of [
    [320, 693],
    [393, 742],
  ] as const) {
    await page.setViewportSize({ width, height });
    for (const textScale of ["normal", "large"] as const) {
      await page.evaluate((scale) => {
        document.documentElement.style.fontSize =
          scale === "large" ? "200%" : "16px";
      }, textScale);
      await expect(page.locator("html")).toHaveAttribute(
        "data-text-scale",
        textScale,
      );
      const geometry = await page.evaluate(() => {
        const overlay = document.querySelector<HTMLElement>(
          ".career-strategy-overlay",
        );
        const surface = overlay?.querySelector<HTMLElement>(".details-surface");
        const panel = overlay?.querySelector<HTMLElement>(
          ".career-strategy-panel",
        );
        const nav = document.querySelector<HTMLElement>(".bottom-nav");
        if (!overlay || !surface || !panel || !nav) return null;
        const rendered = (element: HTMLElement) => {
          const style = getComputedStyle(element);
          const box = element.getBoundingClientRect();
          return (
            style.display !== "none" &&
            style.visibility !== "hidden" &&
            box.width > 0 &&
            box.height > 0
          );
        };
        const interactive = [
          ...overlay.querySelectorAll<HTMLElement>("button, summary"),
        ].filter(rendered);
        const surfaceBox = surface.getBoundingClientRect();
        const navBox = nav.getBoundingClientRect();
        const panelBox = panel.getBoundingClientRect();
        const clipped = interactive
          .filter((element) => {
            const box = element.getBoundingClientRect();
            return (
              box.top < surfaceBox.top - 1 ||
              box.bottom > Math.min(surfaceBox.bottom, navBox.top) + 1 ||
              box.left < surfaceBox.left - 1 ||
              box.right > surfaceBox.right + 1
            );
          })
          .map(
            (element) =>
              element.getAttribute("aria-label") ?? element.textContent,
          );
        const undersized = interactive
          .filter((element) => {
            const box = element.getBoundingClientRect();
            return box.width < 44 || box.height < 44;
          })
          .map(
            (element) =>
              element.getAttribute("aria-label") ?? element.textContent,
          );
        const panelClipped = interactive
          .filter((element) => element.closest(".career-strategy-panel"))
          .filter(
            (element) =>
              element.getBoundingClientRect().bottom > panelBox.bottom + 1,
          )
          .map(
            (element) =>
              element.getAttribute("aria-label") ?? element.textContent,
          );
        const nestedScrollers = [...overlay.querySelectorAll<HTMLElement>("*")]
          .filter((element) => {
            const style = getComputedStyle(element);
            return (
              (style.overflowY === "auto" || style.overflowY === "scroll") &&
              element.scrollHeight > element.clientHeight + 1
            );
          })
          .map((element) => element.className);
        return {
          clipped,
          undersized,
          panelClipped,
          nestedScrollers,
          horizontalOverflow: Math.max(
            document.documentElement.scrollWidth - innerWidth,
            document.body.scrollWidth - innerWidth,
          ),
          overlayHeight: overlay.clientHeight,
          surfaceHeight: surface.clientHeight,
        };
      });
      expect(geometry).not.toBeNull();
      expect(geometry?.clipped).toEqual([]);
      expect(geometry?.undersized).toEqual([]);
      expect(geometry?.panelClipped).toEqual([]);
      expect(geometry?.nestedScrollers).toEqual([]);
      expect(geometry?.horizontalOverflow).toBe(0);
    }
  }
});
