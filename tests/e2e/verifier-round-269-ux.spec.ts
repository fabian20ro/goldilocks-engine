import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";
import { dismissQuickStart, openHelpAndMotionSettings } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";

async function seed(page: Page) {
  const save = sealSaveRecord({ ...createEstablishedScenarioState(269_991) });
  await page.addInitScript(
    ({ key, value }) => {
      localStorage.setItem(key, value);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    { key: SAVE_KEY, value: JSON.stringify(save) },
  );
}

async function openCareer(page: Page, width = 320, height = 693) {
  await page.setViewportSize({ width, height });
  await seed(page);
  await page.goto("/");
  await page.getByRole("button", { name: "Career", exact: true }).click();
}

async function assertHitTarget(
  page: Page,
  locator: ReturnType<Page["locator"]>,
) {
  const box = await locator.boundingBox();
  expect(box).not.toBeNull();
  const hit = await page.evaluate(
    ({ x, y }) => {
      const element = document.elementFromPoint(x, y);
      return {
        tag: element?.tagName ?? null,
        text: element?.textContent?.trim().slice(0, 60) ?? null,
        insideTarget: Boolean(
          element?.closest("button, input, select, summary"),
        ),
      };
    },
    { x: box!.x + box!.width / 2, y: box!.y + box!.height / 2 },
  );
  expect(hit.insideTarget, `${hit.tag} ${hit.text}`).toBe(true);
}

test("UX verifier: every Career allocation survives real pointer activation at 320px", async ({
  page,
}) => {
  await openCareer(page);
  const inputs = page.locator(
    '.career-route input[aria-label$="evening hours"]',
  );
  await expect(inputs).toHaveCount(4);
  for (let index = 0; index < 4; index += 1) {
    const input = inputs.nth(index);
    await assertHitTarget(page, input);
    await input.click();
    await input.fill("0.25");
    await expect(input).toHaveValue("0.25");
  }
  const detailButtons = page.locator(".career-route-details-grid button");
  await expect(detailButtons).toHaveCount(4);
  for (let index = 0; index < 4; index += 1) {
    const detail = detailButtons.nth(index);
    await assertHitTarget(page, detail);
    await detail.click();
    await expect(page.getByRole("region", { name: /details/i })).toBeVisible();
    await page.getByRole("button", { name: /Close .* details/ }).click();
  }
});

test("UX verifier: 200% Career rows keep real input and details targets", async ({
  page,
}) => {
  await openCareer(page, 320, 693);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });
  const inputs = page.locator(
    '.career-route input[aria-label$="evening hours"]',
  );
  await expect(inputs).toHaveCount(4);
  for (let index = 0; index < 4; index += 1) {
    const input = inputs.nth(index);
    await assertHitTarget(page, input);
    await input.click();
    await input.fill("0.25");
    await expect(input).toHaveValue("0.25");
  }
  const detailButtons = page.locator(".career-route-details-grid button");
  await expect(detailButtons).toHaveCount(4);
  for (let index = 0; index < 4; index += 1) {
    const detail = detailButtons.nth(index);
    await assertHitTarget(page, detail);
    await detail.click();
    await expect(page.getByRole("region", { name: /details/i })).toBeVisible();
    await page.getByRole("button", { name: /Close .* details/ }).click();
  }
});

test("UX verifier: Quick Start blocks pointer input and returns focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await page.goto("/");
  await dismissQuickStart(page);
  const settings = await openHelpAndMotionSettings(page);
  await settings.getByRole("button", { name: "Help / Quick start" }).click();
  const dialog = page.getByRole("dialog", { name: /Quick start/i });
  await expect(dialog).toBeVisible();
  const career = page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Career", exact: true });
  const box = await career.boundingBox();
  expect(box).not.toBeNull();
  const blocker = await page.evaluate(
    ({ x, y }) => {
      const element = document.elementFromPoint(x, y);
      return {
        insideDialog: Boolean(element?.closest('[role="dialog"]')),
        navigationActive: document
          .querySelector('[aria-label="Primary"] [aria-current="page"]')
          ?.getAttribute("aria-label"),
      };
    },
    { x: box!.x + box!.width / 2, y: box!.y + box!.height / 2 },
  );
  expect(blocker.insideDialog).toBe(true);
  expect(blocker.navigationActive).toBe("Build");
  await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await expect(
    page.getByRole("navigation", { name: "Primary" }).getByRole("button", {
      name: "Build",
      exact: true,
    }),
  ).toHaveAttribute("aria-current", "page");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(settings.locator(":scope > summary")).toBeFocused();
});

test("UX verifier: Quick Start keeps keyboard focus inside its modal", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await page.goto("/");
  await dismissQuickStart(page);
  const settings = await openHelpAndMotionSettings(page);
  await settings.getByRole("button", { name: "Help / Quick start" }).click();
  const dialog = page.getByRole("dialog", { name: /Quick start/i });
  await expect(dialog).toBeVisible();
  const outsideFocus: string[] = [];
  for (let index = 0; index < 20; index += 1) {
    await page.keyboard.press("Tab");
    const active = await page.evaluate(() => {
      const element = document.activeElement;
      return {
        label:
          element?.getAttribute("aria-label") ??
          element?.textContent?.trim().slice(0, 40),
        inside: Boolean(element?.closest('[role="dialog"]')),
      };
    });
    if (!active.inside) outsideFocus.push(active.label ?? "unnamed");
  }
  expect(outsideFocus, outsideFocus.join(" | ")).toEqual([]);
});

test("UX verifier: contextual Info modal keeps keyboard focus inside", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await page.goto("/");
  await dismissQuickStart(page);
  const trigger = page.getByRole("button", { name: "Open contextual info" });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: /Build info/i });
  await expect(dialog).toBeVisible();
  const outsideFocus: string[] = [];
  for (let index = 0; index < 12; index += 1) {
    await page.keyboard.press("Tab");
    const active = await page.evaluate(() => {
      const element = document.activeElement;
      return {
        label:
          element?.getAttribute("aria-label") ??
          element?.textContent?.trim().slice(0, 40),
        inside: Boolean(element?.closest('[role="dialog"]')),
      };
    });
    if (!active.inside) outsideFocus.push(active.label ?? "unnamed");
  }
  expect(outsideFocus, outsideFocus.join(" | ")).toEqual([]);
});

test("UX verifier: 200% profile controls remain clickable and visible", async ({
  page,
}) => {
  await openCareer(page, 320, 693);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });
  await page.getByRole("tab", { name: "Career section 7" }).click();
  await page
    .locator('summary[aria-label="Show Safe freelance-only automation"]')
    .click();
  await page.getByTestId("automation-profile-open").click();
  const panel = page.getByTestId("automation-profiles-panel");
  await expect(panel).toBeVisible();
  for (const hours of [1, 4, 8]) {
    const button = page.getByTestId(`automation-forecast-duration-${hours}`);
    await assertHitTarget(page, button);
    await button.click();
    await expect(button).toHaveAttribute("aria-checked", "true");
  }
  await panel.getByRole("radio", { name: "Custom" }).click();
  const policy = panel.getByRole("tab", { name: /Policy/ });
  await assertHitTarget(page, policy);
  await policy.click();
  await expect(
    panel.locator('div[data-testid="automation-profile-custom"]'),
  ).toBeVisible();
  await expect(
    panel.getByRole("spinbutton", { name: "Custom automation reserve" }),
  ).toBeVisible();
  await expect(panel.getByTestId("automation-profile-apply")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
});
