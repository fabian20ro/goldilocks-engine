import { expect, test } from "@playwright/test";
import { dismissQuickStart } from "./helpers";

test("Lab room tab exposes its physical room name to every tab surface", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await page.addInitScript(() => {
    localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
  });
  await page.goto("/");
  await dismissQuickStart(page);
  await page.getByRole("button", { name: "Lab", exact: true }).click();

  const roomTab = page.getByRole("tab").nth(1);
  await expect(roomTab).toBeVisible();
  await expect(roomTab).toHaveAttribute("data-surface-label", "Lab room");
  await expect(roomTab).toHaveAttribute("title", "Lab room");
  await expect(roomTab).toHaveAttribute("aria-label", "Lab room");
  await expect(roomTab).toContainText("Lab room");
});
