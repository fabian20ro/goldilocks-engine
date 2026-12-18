import { expect, test, type Page } from "@playwright/test";
import {
  createInitialState,
  sealSimulationState,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const FALLBACK_METRIC_FONT_CSS = `
  html[data-text-scale="large"] .career-specialization-choice-metrics,
  html[data-text-scale="large"] .career-specialization-comparison dd,
  html[data-text-scale="large"] .career-specialization-confirm p {
    font-family: "Courier New", monospace !important;
  }
`;

function readyState(): string {
  const state = createInitialState(152_701);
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
    if (localStorage.getItem("goldilocks-simulation-save-v4")) return;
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

test.describe("Round 152 independent Career specialization lifecycle", () => {
  test("commits one path and preserves the locked identity across reload", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    await seed(page);
    await openChooser(page);

    const chooser = page.getByTestId("career-specialization-panel");
    await expect(
      chooser.getByRole("radio", { name: /Product studio/ }),
    ).toBeVisible();
    const before = await page.evaluate(
      (key) => localStorage.getItem(key),
      SAVE_KEY,
    );
    await chooser
      .getByTestId("career-specialization-product-specialist")
      .click();
    await chooser.getByTestId("career-specialization-confirm").click();

    await page.waitForFunction(
      ({ key, before }) => {
        const saved = localStorage.getItem(key);
        if (!saved || saved === before) return false;
        try {
          return (
            JSON.parse(saved)?.career?.specialization === "product-specialist"
          );
        } catch {
          return false;
        }
      },
      { key: SAVE_KEY, before },
    );
    await expect(
      page.getByRole("button", {
        name: /Career path locked to Product studio for this run/,
      }),
    ).toBeDisabled();

    await page.reload();
    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("button", { name: "Career", exact: true })
      .click();
    await page.getByTestId("surface-pager").getByRole("tab").first().click();
    const banner = page.getByTestId("career-specialization-banner");
    await expect(banner).toContainText("Product studio");
    await expect(
      banner.getByRole("button", {
        name: /Career path locked to Product studio for this run/,
      }),
    ).toBeDisabled();
    await expect(
      page.getByRole("button", { name: "Choose your path" }),
    ).toHaveCount(0);
  });

  test("keeps the fixed chooser within the viewport and without page scroll", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 693 });
    await seed(page);
    await openChooser(page);
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
      document.documentElement.dataset.textScale = "large";
    });

    const chooser = page.getByTestId("career-specialization-panel");
    await chooser
      .getByTestId("career-specialization-product-specialist")
      .click();
    const info = chooser.locator(".career-specialization-info");
    await info.locator("summary").click();
    await expect(info.locator("p")).toBeVisible();

    const geometry = await page.evaluate(() => {
      const viewport = { width: innerWidth, height: innerHeight };
      const selectors = [
        ".career-strategy-overlay",
        '[data-testid="career-specialization-panel"]',
        '[data-testid="career-specialization-confirm"]',
        '[data-testid="career-specialization-cancel"]',
        ".career-specialization-info summary",
        ".career-specialization-info p",
      ];
      const boxes = selectors.map((selector) => {
        const element = document.querySelector<HTMLElement>(selector);
        if (!element) return { selector, present: false };
        const rect = element.getBoundingClientRect();
        return {
          selector,
          present: true,
          visible: rect.width > 0 && rect.height > 0,
          inside:
            rect.left >= -1 &&
            rect.top >= -1 &&
            rect.right <= viewport.width + 1 &&
            rect.bottom <= viewport.height + 1,
        };
      });
      return {
        viewport,
        boxes,
        documentOverflow:
          document.documentElement.scrollHeight >
          document.documentElement.clientHeight,
        panelOverflow:
          (document.querySelector<HTMLElement>(
            '[data-testid="career-specialization-panel"]',
          )?.scrollHeight ?? 0) >
          (document.querySelector<HTMLElement>(
            '[data-testid="career-specialization-panel"]',
          )?.clientHeight ?? 0) +
            1,
      };
    });
    expect(geometry.documentOverflow).toBe(false);
    expect(geometry.panelOverflow).toBe(false);
    expect(
      geometry.boxes.every((box) => box.present && box.visible && box.inside),
    ).toBe(true);
  });

  test("keeps the large chooser bounded with fallback metric fonts", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 693 });
    await seed(page);
    await openChooser(page);
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
      document.documentElement.dataset.textScale = "large";
    });
    await page.addStyleTag({ content: FALLBACK_METRIC_FONT_CSS });

    const chooser = page.getByTestId("career-specialization-panel");
    await chooser
      .getByTestId("career-specialization-product-specialist")
      .click();
    const info = chooser.locator(".career-specialization-info");
    await info.locator("summary").click();
    await expect(info.locator("p")).toBeVisible();
    const geometry = await page.evaluate(() => {
      const panel = document.querySelector<HTMLElement>(
        '[data-testid="career-specialization-panel"]',
      );
      const viewport = { width: innerWidth, height: innerHeight };
      const required = [
        '[data-testid="career-specialization-confirm"]',
        '[data-testid="career-specialization-cancel"]',
        ".career-specialization-info summary",
        ".career-specialization-info p",
      ]
        .map((selector) => document.querySelector<HTMLElement>(selector))
        .filter((element): element is HTMLElement => element !== null);
      return {
        viewport,
        panelOverflow:
          (panel?.scrollHeight ?? 0) > (panel?.clientHeight ?? 0) + 1,
        required: required.map((element) => {
          const rect = element.getBoundingClientRect();
          return {
            visible: rect.width > 0 && rect.height > 0,
            inside:
              rect.left >= -1 &&
              rect.top >= -1 &&
              rect.right <= viewport.width + 1 &&
              rect.bottom <= viewport.height + 1,
          };
        }),
      };
    });
    expect(geometry.panelOverflow).toBe(false);
    expect(geometry.required.every((box) => box.visible && box.inside)).toBe(
      true,
    );
  });
});
