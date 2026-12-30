import { expect, test, type Locator, type Page } from "@playwright/test";

async function assertModalFocusStaysInside(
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

async function boot(page: Page, width: 320 | 393) {
  await page.setViewportSize({ width, height: width === 320 ? 693 : 742 });
  await page.addInitScript(() => {
    localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
  });
  await page.goto("/");
}

for (const width of [320, 393] as const) {
  test(`module drawer traps keyboard focus and restores its opener at ${width}px`, async ({
    page,
  }) => {
    await boot(page, width);
    const opener = page.getByRole("button", { name: "Open module drawer" });
    await opener.click();
    const dialog = page.getByRole("dialog", { name: "Build module drawer" });
    await expect(dialog).toBeVisible();
    await assertModalFocusStaysInside(page, dialog, 16);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
  });
}

for (const width of [320, 393] as const) {
  test(`module drawer closes on Escape at ${width}px`, async ({ page }) => {
    await boot(page, width);
    const opener = page.getByRole("button", { name: "Open module drawer" });
    await opener.click();
    const dialog = page.getByRole("dialog", { name: "Build module drawer" });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
  });
}

for (const width of [320, 393] as const) {
  test(`personal records closes and restores focus on Escape at ${width}px`, async ({
    page,
  }) => {
    await boot(page, width);
    await page.getByRole("button", { name: "Jobs", exact: true }).click();
    const opener = page.getByTestId("economy-metric-records");
    await opener.click();
    const dialog = page.getByTestId("performance-popover");
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
  });
}

for (const width of [320, 393] as const) {
  test(`personal records popover traps keyboard focus and restores its opener at ${width}px`, async ({
    page,
  }) => {
    await boot(page, width);
    await page.getByRole("button", { name: "Jobs", exact: true }).click();
    const opener = page.getByTestId("economy-metric-records");
    await opener.click();
    const dialog = page.getByTestId("performance-popover");
    await expect(dialog).toBeVisible();
    await assertModalFocusStaysInside(page, dialog, 16);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
  });
}
