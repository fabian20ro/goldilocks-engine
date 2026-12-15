import { expect, test } from "@playwright/test";

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  test(`Build presents one readable workstation scene at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.addInitScript(() => {
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    });
    await page.goto("/");

    const stage = page.locator(
      '.build-content > [data-testid="workstation-hero"]',
    );
    await expect(stage).toHaveCount(1);
    await expect(stage).toHaveAttribute("data-workstation-variant", "stage");
    await expect(stage).toHaveAttribute("data-workstation-state", "bedroom");
    await expect(stage).toHaveAttribute("data-workstation-phase", "tuning");
    for (const piece of [
      ".bedroom-window",
      ".bedroom-shelf",
      ".bedroom-lamp",
      ".bedroom-plant",
      ".bedroom-desk",
      ".workstation-stand",
    ]) {
      await expect(stage.locator(piece)).toBeVisible();
    }
    await expect(stage.locator(".workstation-screen")).toBeVisible();
    await expect(stage.locator(".case-fan")).toBeVisible();
    await expect(stage.locator(".workstation-keyboard")).toBeVisible();
    await expect(
      page.locator('.app-header > [data-testid="workstation-hero"]'),
    ).toHaveCount(0);

    await stage
      .getByRole("button", { name: "Inspect workstation state" })
      .click();
    await expect(stage).toBeVisible();

    const region = page.locator(".app-scroll-region");
    await expect
      .poll(() =>
        region.evaluate(
          (element) => element.scrollHeight - element.clientHeight,
        ),
      )
      .toBeLessThanOrEqual(0);
  });
}

test("other destinations keep a clean title rail and full nav names", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await page.addInitScript(() => {
    localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Jobs", exact: true }).click();

  await expect(
    page.locator('.app-header > [data-testid="workstation-hero"]'),
  ).toHaveCount(0);
  await expect(page.locator(".workload-art")).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Queue one safe Interactive Chat job/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Upgrades", exact: true }).click();
  await expect(page.locator(".upgrade-art")).toBeVisible();
  await expect(
    page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("button", { name: "Upgrades", exact: true })
      .locator(".tab-label"),
  ).toHaveText("Upg");
  await expect(
    page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("button", { name: "Research", exact: true }),
  ).toHaveAttribute("aria-label", "Research");
});

test("desktop Build keeps the full rail and drawer action in view", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => {
    localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
  });
  await page.goto("/");

  const nav = page.getByRole("navigation", { name: "Primary" });
  const navBox = await nav.boundingBox();
  expect(navBox).not.toBeNull();
  if (!navBox) return;

  await expect(page.locator(".pipeline-slot")).toHaveCount(5);
  const slots = await page
    .locator(".pipeline-slot")
    .evaluateAll((nodes) =>
      nodes.map((node) => node.getBoundingClientRect().bottom),
    );
  expect(Math.max(...slots)).toBeLessThanOrEqual(navBox.y);
  await expect(
    page.getByRole("button", { name: "Open module drawer" }),
  ).toBeVisible();
});

test("quick start leads with the workstation welcome and keeps mechanics expandable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await page.goto("/");
  const tutorial = page.getByTestId("quick-start");
  await expect(page.locator(".quick-start-backdrop")).toBeVisible();
  await expect(tutorial.locator(".tutorial-welcome")).toBeVisible();
  await expect(tutorial).toContainText("BOOT / YOUR FIRST NODE");
  await tutorial.getByText("Show payout mechanics", { exact: true }).click();
  await expect(tutorial).toContainText(
    "Gross per success: Interactive Chat $1.40",
  );
});
