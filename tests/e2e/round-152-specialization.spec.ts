import { mkdir } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import {
  createInitialState,
  sealSimulationState,
} from "../../src/simulation/engine";

const CAPTURE_DIR = "output/playwright/round-152";
const FALLBACK_METRIC_FONT_CSS = `
  html[data-text-scale="large"] .career-specialization-choice-metrics,
  html[data-text-scale="large"] .career-specialization-comparison dd,
  html[data-text-scale="large"] .career-specialization-confirm p {
    font-family: "Courier New", monospace !important;
  }
`;

function readyState(): string {
  const state = createInitialState(152_101);
  return JSON.stringify(
    sealSimulationState({
      ...state,
      career: {
        ...state.career,
        schedule: {
          ...state.career.schedule,
          day: 4,
          completedEvenings: 3,
        },
      },
    }),
  );
}

async function seed(page: Page): Promise<void> {
  await page.addInitScript((save) => {
    localStorage.clear();
    localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    localStorage.setItem("goldilocks-simulation-save-v4", save);
  }, readyState());
}

async function openChooser(page: Page): Promise<void> {
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Career", exact: true })
    .click();
  await page.getByTestId("surface-pager").getByRole("tab").first().click();
  await expect(page.getByTestId("career-specialization-banner")).toBeVisible();
  await page.getByRole("button", { name: "Choose your path" }).click();
  await expect(page.getByTestId("career-specialization-panel")).toBeVisible();
}

async function assertOpenInfoFits(page: Page): Promise<void> {
  const panel = page.getByTestId("career-specialization-panel");
  const info = panel.locator(".career-specialization-info");
  await info.locator("summary").click();
  await expect(info.locator("p")).toBeVisible();
  const geometry = await page.evaluate(() => {
    const panel = document.querySelector<HTMLElement>(
      '[data-testid="career-specialization-panel"]',
    );
    const overlay = document.querySelector<HTMLElement>(
      ".career-strategy-overlay",
    );
    const required = [
      '[data-testid="career-specialization-confirm"]',
      '[data-testid="career-specialization-cancel"]',
      ".career-specialization-info summary",
      ".career-specialization-info p",
    ]
      .map((selector) => document.querySelector<HTMLElement>(selector))
      .filter((element): element is HTMLElement => element !== null);
    const viewport = { width: window.innerWidth, height: window.innerHeight };
    const failures: string[] = [];
    for (const element of required) {
      const rect = element.getBoundingClientRect();
      const visible = rect.width > 0 && rect.height > 0;
      const inside =
        rect.left >= -1 &&
        rect.top >= -1 &&
        rect.right <= viewport.width + 1 &&
        rect.bottom <= viewport.height + 1;
      const hit = document.elementFromPoint(
        Math.max(0, Math.min(viewport.width - 1, rect.left + rect.width / 2)),
        Math.max(0, Math.min(viewport.height - 1, rect.top + rect.height / 2)),
      );
      const hitBySelf =
        hit === element || Boolean(hit && element.contains(hit));
      if (!visible || !inside || !hitBySelf)
        failures.push(
          `${element.className || element.tagName}:${visible}/${inside}/${hitBySelf}`,
        );
    }
    return {
      failures,
      viewport,
      overlay: overlay?.getBoundingClientRect().toJSON() ?? null,
      panel: panel
        ? {
            clientHeight: panel.clientHeight,
            scrollHeight: panel.scrollHeight,
          }
        : null,
    };
  });
  expect(geometry.failures).toEqual([]);
  expect(geometry.overlay?.bottom).toBeLessThanOrEqual(
    geometry.viewport.height + 1,
  );
  expect(geometry.panel?.scrollHeight).toBeLessThanOrEqual(
    (geometry.panel?.clientHeight ?? 0) + 1,
  );
}

async function assertSelected(page: Page): Promise<void> {
  const panel = page.getByTestId("career-specialization-panel");
  await panel.getByTestId("career-specialization-product-specialist").click();
  await expect(
    panel.getByTestId("career-specialization-permanent"),
  ).toContainText("Permanent this run");
  await expect(
    panel.getByTestId("career-specialization-confirm"),
  ).toContainText("Commit Studio path");
  await expect(
    panel.locator(".career-specialization-choice strong").nth(2),
  ).toHaveText("Studio");
}

test.describe("round 152 Career specialization presentation", () => {
  test.beforeAll(async () => {
    await mkdir(CAPTURE_DIR, { recursive: true });
  });

  test("keeps selected path and Info usable at normal portrait sizes", async ({
    page,
  }) => {
    await seed(page);
    for (const width of [320, 393]) {
      await page.setViewportSize({ width, height: width === 320 ? 693 : 742 });
      await openChooser(page);
      await assertSelected(page);
      await assertOpenInfoFits(page);
      if (width === 393)
        await page.screenshot({
          path: `${CAPTURE_DIR}/selected-393.png`,
          animations: "disabled",
        });
    }
  });

  test("keeps selected path and open Info usable at 200% text", async ({
    page,
  }) => {
    await seed(page);
    for (const width of [320, 393]) {
      await page.setViewportSize({ width, height: width === 320 ? 693 : 742 });
      await openChooser(page);
      await page.evaluate(() => {
        document.documentElement.style.fontSize = "200%";
        document.documentElement.dataset.textScale = "large";
      });
      await assertSelected(page);
      await assertOpenInfoFits(page);
      if (width === 320)
        await page.screenshot({
          path: `${CAPTURE_DIR}/info-320-large.png`,
          animations: "disabled",
        });
    }
  });

  test("keeps the large chooser bounded with fallback metric fonts", async ({
    page,
  }) => {
    await seed(page);
    for (const width of [320, 393]) {
      await page.setViewportSize({ width, height: width === 320 ? 693 : 742 });
      await openChooser(page);
      await page.evaluate(() => {
        document.documentElement.style.fontSize = "200%";
        document.documentElement.dataset.textScale = "large";
      });
      await page.addStyleTag({ content: FALLBACK_METRIC_FONT_CSS });
      await assertSelected(page);
      await assertOpenInfoFits(page);
    }
  });
});
