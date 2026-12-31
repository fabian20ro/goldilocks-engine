import { expect, test, type Page } from "@playwright/test";
import {
  applyCommand,
  createEstablishedScenarioState,
  createInitialState,
  sealSaveRecord,
  tick,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";

function settledScenario() {
  let state = createInitialState(233_901);
  state = applyCommand(state, { type: "QUEUE_JOBS", count: 1 });
  while (state.jobs.completed + state.jobs.failed === 0) state = tick(state, 1);
  return sealSaveRecord({ ...state });
}

function moduleScenario() {
  const state = createEstablishedScenarioState(233_902);
  return sealSaveRecord({
    ...state,
    resources: { ...state.resources, money: 20 },
  });
}

async function seed(page: Page, value: unknown) {
  await page.addInitScript(
    ({ key, serialized }) => {
      localStorage.setItem(key, serialized);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    { key: SAVE_KEY, serialized: JSON.stringify(value) },
  );
}

async function setLargeText(page: Page) {
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
    document.documentElement.dataset.textScale = "large";
  });
}

test.describe("round 233 independent economy seam probes", () => {
  test("closed Info has no hidden scroll owner and close restores focus", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 693 });
    await seed(page, settledScenario());
    await page.goto("/");
    await page.getByRole("button", { name: "Jobs", exact: true }).click();

    const strip = page.getByTestId("jobs-metric-strip");
    await expect(strip).toBeVisible();
    await expect(strip.locator(".economy-dashboard-tabs")).toBeVisible();
    await expect(page.getByTestId("economy-metric-net")).toContainText("Net");
    await expect(strip.locator(".economy-sparkline")).toBeVisible();
    await expect(page.locator(".economy-info-popover")).toHaveCount(0);

    const closedState = await page.evaluate(() => {
      const details = document.querySelector<HTMLElement>(".economy-info");
      const scrollOwners = [...document.querySelectorAll<HTMLElement>("*")]
        .filter((element) => {
          const style = getComputedStyle(element);
          return (
            [style.overflowY, style.overflowX].some((value) =>
              ["auto", "scroll"].includes(value),
            ) &&
            (element.scrollHeight > element.clientHeight + 1 ||
              element.scrollWidth > element.clientWidth + 1)
          );
        })
        .map((element) => element.className || element.tagName);
      return {
        open: details?.hasAttribute("open") ?? false,
        scrollOwners,
      };
    });
    expect(closedState.open).toBe(false);
    expect(closedState.scrollOwners).not.toContain("economy-info-popover");
    expect(closedState.scrollOwners).not.toContain("economy-info");

    const summary = strip.locator(".economy-info > summary");
    await summary.click();
    const popover = page.locator(".economy-info-popover");
    await expect(popover).toBeVisible();
    await expect(popover).toContainText("Gross / Full cost / Paid cost");
    await expect(popover).toContainText("$0.065");
    await expect(
      page.getByRole("button", { name: "Close economy details" }),
    ).toHaveCSS("min-height", "44px");

    const popoverGeometry = await popover.evaluate((element) => {
      const box = element.getBoundingClientRect();
      const close = element.querySelector<HTMLElement>(".economy-info-close");
      const closeBox = close?.getBoundingClientRect();
      return {
        insideViewport:
          box.top >= 0 &&
          box.left >= 0 &&
          box.right <= innerWidth &&
          box.bottom <= innerHeight,
        closeInside:
          closeBox !== undefined &&
          closeBox.top >= box.top &&
          closeBox.left >= box.left &&
          closeBox.right <= box.right &&
          closeBox.bottom <= box.bottom,
      };
    });
    expect(popoverGeometry).toEqual({
      insideViewport: true,
      closeInside: true,
    });

    await page.getByRole("button", { name: "Close economy details" }).click();
    await expect(popover).toHaveCount(0);
    await expect(summary).toBeFocused();
  });

  test("compact ROI survives 200% text and remains above the purchase action", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 693 });
    await seed(page, moduleScenario());
    await page.goto("/");
    await setLargeText(page);
    await page.getByRole("button", { name: "Upgrades", exact: true }).click();
    await page
      .getByRole("tab", { name: "Upgrades section 5", exact: true })
      .click();

    const card = page
      .locator(".upgrade-inventory-section.available .upgrade-card")
      .first();
    await expect(card).toBeVisible();
    const report = await card.evaluate((element) => {
      const cardBox = element.getBoundingClientRect();
      const action = element.querySelector<HTMLElement>(
        "button.purchase-action, button.equip-action, button.owned-action",
      );
      const actionBox = action?.getBoundingClientRect();
      const failures: string[] = [];
      for (const selector of [
        ".upgrade-roi-compact-line span",
        ".upgrade-roi-compact-line strong",
      ]) {
        const target = element.querySelector<HTMLElement>(selector);
        if (!target) {
          failures.push(`${selector}:missing`);
          continue;
        }
        const textBox = document.createRange();
        textBox.selectNodeContents(target);
        for (const rect of textBox.getClientRects()) {
          if (
            rect.left < cardBox.left - 1 ||
            rect.right > cardBox.right + 1 ||
            rect.top < cardBox.top - 1 ||
            rect.bottom > cardBox.bottom + 1 ||
            (actionBox && rect.bottom > actionBox.top + 1)
          ) {
            failures.push(`${selector}:clipped-or-below-action`);
          }
        }
      }
      return {
        failures,
        roi:
          element.querySelector(".upgrade-roi-compact-line")?.textContent ?? "",
      };
    });
    expect(report.failures, JSON.stringify(report)).toEqual([]);
    expect(report.roi).toMatch(/(?:payback|No payback|ROI unavailable)/);
  });
});
