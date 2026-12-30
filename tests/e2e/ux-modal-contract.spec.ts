import { expect, test, type Page } from "@playwright/test";
import { openHelpAndMotionSettings } from "./helpers";

async function boot(page: Page, width: 320 | 393) {
  await page.setViewportSize({ width, height: width === 320 ? 693 : 742 });
  await page.addInitScript(() => {
    localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
  });
  await page.goto("/");
}

for (const width of [320, 393] as const) {
  test(`nested inline Details closes before its owning drawer at ${width}px`, async ({
    page,
  }) => {
    await boot(page, width);
    const opener = page.getByRole("button", { name: "Open module drawer" });
    await opener.click();
    const drawer = page.getByRole("dialog", { name: "Build module drawer" });
    await expect(drawer).toBeVisible();

    await drawer.locator('[data-module-id="basic-cleaner"]').first().click();
    const details = page.getByRole("region", {
      name: "Basic Cleaner details",
    });
    await expect(details).toBeVisible();
    await details
      .getByRole("button", { name: "Close Basic Cleaner details" })
      .focus();
    await page.keyboard.press("Escape");
    await expect(details).toHaveCount(0);
    await expect(drawer).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test(`module placement hands off from the modal drawer at ${width}px`, async ({
    page,
  }) => {
    await boot(page, width);
    const opener = page.getByRole("button", { name: "Open module drawer" });
    await opener.click();
    const drawer = page.getByRole("dialog", { name: "Build module drawer" });
    await drawer.locator('[data-module-id="basic-cleaner"]').first().click();
    await page
      .getByRole("button", { name: "Place Basic Cleaner in Build" })
      .click();

    await expect(drawer).toBeHidden();
    const cancel = page.getByRole("button", { name: "Cancel placement" });
    await expect(cancel).toBeVisible();
    await page.getByRole("button", { name: "Snap here" }).first().click();
    await expect(cancel).toHaveCount(0);
    await expect(drawer).toHaveCount(0);
  });
}

test("startup guidance is non-modal while explicit Help is modal", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await page.goto("/");
  const guidance = page.getByTestId("quick-start");
  await expect(guidance).toBeVisible();
  await expect(guidance).not.toHaveAttribute("role", "dialog");
  await expect(guidance).not.toHaveAttribute("aria-modal", "true");

  await page.getByRole("button", { name: "World", exact: true }).click();
  await expect(guidance).toBeHidden();

  const settings = await openHelpAndMotionSettings(page);
  await settings.getByRole("button", { name: "Help / Quick start" }).click();
  const help = page.getByRole("dialog", { name: /Quick start/i });
  await expect(help).toBeVisible();
  await expect(help).toHaveAttribute("aria-modal", "true");
  await page.keyboard.press("Escape");
  await expect(help).toBeHidden();
  await expect(settings.locator(":scope > summary")).toBeFocused();
});
