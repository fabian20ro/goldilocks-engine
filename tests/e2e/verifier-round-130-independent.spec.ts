import { expect, test, type Page } from "@playwright/test";

const destinations = [
  "Build",
  "Jobs",
  "Career",
  "Upgrades",
  "Inspect",
  "Research",
  "Lab",
  "World",
] as const;

async function assertDeckFits(page: Page) {
  const geometry = await page.evaluate(() => {
    const region = document.querySelector<HTMLElement>(".app-scroll-region");
    const visibleButtons = [...document.querySelectorAll("button")].filter(
      (button) => {
        const style = getComputedStyle(button);
        const box = button.getBoundingClientRect();
        return (
          style.visibility !== "hidden" &&
          style.display !== "none" &&
          box.width > 0 &&
          box.height > 0
        );
      },
    );
    return {
      regionOverflow: region
        ? region.scrollHeight - region.clientHeight
        : Number.POSITIVE_INFINITY,
      documentOverflow:
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
      clippedButtons: visibleButtons
        .filter((button) => {
          const box = button.getBoundingClientRect();
          return (
            box.width < 44 ||
            box.height < 44 ||
            box.top < 0 ||
            box.bottom > window.innerHeight
          );
        })
        .map((button) => button.textContent?.trim()),
    };
  });
  expect(geometry.documentOverflow).toBeLessThanOrEqual(0);
  expect(geometry.regionOverflow).toBeLessThanOrEqual(0);
  expect(geometry.clippedButtons).toEqual([]);
}

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  test(`all redesigned destinations remain actionable at ${viewport.width}px and 200% text`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.addInitScript(() => {
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      document.documentElement.style.fontSize = "32px";
    });
    await page.goto("/");
    await page.waitForTimeout(100);

    const navigation = page.getByRole("navigation", { name: "Primary" });
    for (const destination of destinations) {
      await navigation
        .getByRole("button", { name: destination, exact: true })
        .click();
      await expect(
        navigation.getByRole("button", { name: destination, exact: true }),
      ).toHaveAttribute("aria-current", "page");
      await assertDeckFits(page);
    }
  });
}

test("tutorial is a bounded visual layer with a reachable dismissal and mechanics disclosure", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await page.goto("/");
  const tutorial = page.getByTestId("quick-start");
  await expect(page.locator(".quick-start-backdrop")).toBeVisible();
  await expect(tutorial).toBeVisible();
  const tutorialBox = await tutorial.boundingBox();
  expect(tutorialBox).not.toBeNull();
  if (!tutorialBox) return;
  expect(tutorialBox.y).toBeGreaterThanOrEqual(0);
  expect(tutorialBox.y + tutorialBox.height).toBeLessThanOrEqual(742);
  await tutorial.getByRole("button", { name: "Next step" }).click();
  await expect(tutorial).toContainText("Read CU, memory, and pressure");
  await tutorial.getByText("Show resource mechanics", { exact: true }).click();
  await expect(tutorial).toContainText("normalized Compute Units");
  await tutorial.getByRole("button", { name: "Dismiss tutorial" }).click();
  await expect(page.locator(".quick-start-backdrop")).toHaveCount(0);
  await expect(page.getByTestId("workstation-hero")).toBeVisible();
});
