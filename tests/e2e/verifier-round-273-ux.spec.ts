import { expect, test } from "@playwright/test";
import { dismissQuickStart } from "./helpers";

for (const viewport of [
  { width: 320, height: 693, large: true },
  { width: 393, height: 742, large: false },
]) {
  test(`Career route details is tappable and restores focus at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({
      width: viewport.width,
      height: viewport.height,
    });
    await page.goto("/");
    await dismissQuickStart(page);
    await page.getByRole("button", { name: "Career", exact: true }).click();
    if (viewport.large) {
      await page.evaluate(() => {
        document.documentElement.style.fontSize = "200%";
      });
      await page.waitForTimeout(100);
    }

    const trigger = page.getByRole("button", {
      name: "Product maintenance details",
      exact: true,
    });
    await expect(trigger).toBeVisible();
    const geometry = await trigger.evaluate((element) => {
      const rect = element.getBoundingClientRect();
      const ancestors: {
        left: number;
        right: number;
        top: number;
        bottom: number;
      }[] = [];
      let current: HTMLElement | null = element.parentElement;
      while (current) {
        const style = getComputedStyle(current);
        if (style.overflow !== "visible" || style.overflowX !== "visible") {
          const box = current.getBoundingClientRect();
          ancestors.push({
            left: box.left,
            right: box.right,
            top: box.top,
            bottom: box.bottom,
          });
        }
        current = current.parentElement;
      }
      return {
        rect: {
          left: rect.left,
          right: rect.right,
          top: rect.top,
          bottom: rect.bottom,
        },
        viewport: { width: innerWidth, height: innerHeight },
        ancestors,
      };
    });
    expect(geometry.rect.left).toBeGreaterThanOrEqual(0);
    expect(geometry.rect.right).toBeLessThanOrEqual(
      geometry.viewport.width + 1,
    );
    expect(geometry.rect.top).toBeGreaterThanOrEqual(0);
    expect(geometry.rect.bottom).toBeLessThanOrEqual(
      geometry.viewport.height + 1,
    );
    for (const ancestor of geometry.ancestors) {
      expect(geometry.rect.left).toBeGreaterThanOrEqual(ancestor.left - 1);
      expect(geometry.rect.right).toBeLessThanOrEqual(ancestor.right + 1);
      expect(geometry.rect.top).toBeGreaterThanOrEqual(ancestor.top - 1);
      expect(geometry.rect.bottom).toBeLessThanOrEqual(ancestor.bottom + 1);
    }

    await trigger.click();
    const details = page.locator(
      'section.details-surface[aria-label="Product maintenance details"]',
    );
    await expect(details).toBeVisible();
    await expect(
      details.getByRole("button", {
        name: "Close Product maintenance details",
      }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(details).toBeHidden();
    await expect(trigger).toBeFocused();

    await page.reload();
    await dismissQuickStart(page);
    await page.getByRole("button", { name: "Career", exact: true }).click();
    await expect(
      page.getByRole("button", {
        name: "Product maintenance details",
        exact: true,
      }),
    ).toBeVisible();
    expect(
      await page
        .locator("html")
        .evaluate((element) => element.scrollWidth - innerWidth),
    ).toBeLessThanOrEqual(1);
  });
}
