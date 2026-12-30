import { expect, test, type Locator, type Page } from "@playwright/test";
import { dismissQuickStart, openHelpAndMotionSettings } from "./helpers";

async function assertFocusCyclesInside(
  page: Page,
  dialog: Locator,
  turns: number,
) {
  const outside: string[] = [];
  for (let index = 0; index < turns; index += 1) {
    await page.keyboard.press("Tab");
    const state = await page.evaluate(() => {
      const active = document.activeElement;
      return {
        inside: Boolean(active?.closest('[role="dialog"][aria-modal="true"]')),
        label:
          active?.getAttribute("aria-label") ??
          active?.textContent?.trim().replace(/\s+/g, " ").slice(0, 60),
      };
    });
    if (!state.inside) outside.push(state.label ?? "unnamed");
  }
  expect(outside, outside.join(" | ")).toEqual([]);
  await expect(dialog).toBeVisible();
}

async function openBuildInfo(page: Page) {
  await page.setViewportSize({ width: 393, height: 742 });
  await page.goto("/");
  await dismissQuickStart(page);
  const trigger = page.getByRole("button", { name: "Open contextual info" });
  await trigger.click();
  return { trigger, dialog: page.getByRole("dialog", { name: /Build info/i }) };
}

test("shared dialogs contain forward and reverse keyboard focus at phone widths", async ({
  page,
}) => {
  for (const width of [320, 393]) {
    await page.setViewportSize({ width, height: width === 320 ? 693 : 742 });
    await page.goto("/");
    const settings = await openHelpAndMotionSettings(page);
    await settings.getByRole("button", { name: "Help / Quick start" }).click();
    const quickStart = page.getByRole("dialog", { name: /Quick start/i });
    await expect(quickStart).toBeVisible();
    await assertFocusCyclesInside(page, quickStart, 18);
    for (let index = 0; index < 6; index += 1) {
      await page.keyboard.press("Shift+Tab");
      await expect
        .poll(() =>
          quickStart.evaluate((root) => root.contains(document.activeElement)),
        )
        .toBe(true);
    }
    await page.keyboard.press("Escape");
    await expect(quickStart).toBeHidden();
    await expect(settings.locator(":scope > summary")).toBeFocused();
  }
});

test("contextual info and automation overlays keep background navigation inert", async ({
  page,
}) => {
  const { trigger, dialog } = await openBuildInfo(page);
  await assertFocusCyclesInside(page, dialog, 16);
  await page.keyboard.press("Shift+Tab");
  await expect
    .poll(() =>
      dialog.evaluate((root) => root.contains(document.activeElement)),
    )
    .toBe(true);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();

  await page.getByRole("button", { name: "Career", exact: true }).click();
  await page.getByRole("tab", { name: "Career section 7" }).click();
  await page
    .locator('summary[aria-label="Show Safe freelance-only automation"]')
    .click();
  const profileTrigger = page.getByTestId("automation-profile-open");
  await profileTrigger.click();
  const profile = page.getByRole("dialog", { name: "Automation profiles" });
  await expect(profile).toBeVisible();
  await assertFocusCyclesInside(page, profile, 20);
  await page.keyboard.press("Escape");
  await expect(profile).toBeHidden();
  await expect(profileTrigger).toBeFocused();
});

test("dialog semantics remain truthful and no modal exposes an active background target", async ({
  page,
}) => {
  const { dialog } = await openBuildInfo(page);
  const semantics = await dialog.evaluate((root) => ({
    role: root.getAttribute("role"),
    modal: root.getAttribute("aria-modal"),
    label: root.getAttribute("aria-label"),
    closeCount: root.querySelectorAll('button[aria-label^="Close"]').length,
  }));
  expect(semantics).toEqual({
    role: "dialog",
    modal: "true",
    label: "Build info",
    closeCount: 1,
  });
  await page.keyboard.press("Tab");
  const active = await page.evaluate(
    () => document.activeElement?.outerHTML ?? "",
  );
  expect(active).toContain("button");
  expect(
    await dialog.evaluate((root) => root.contains(document.activeElement)),
  ).toBe(true);
});
