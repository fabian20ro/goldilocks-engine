import { expect, test, type Page } from "@playwright/test";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const STRATEGY_KEY = "goldilocks-career-strategy-v1";

async function openStrategy(page: Page, width: number): Promise<void> {
  await page.setViewportSize({ width, height: 742 });
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  const dismiss = page.getByRole("button", { name: "Dismiss tutorial" });
  if (await dismiss.count()) await dismiss.click();
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Career", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Career loop", exact: true }),
  ).toBeVisible();
  await page.getByRole("tab", { name: "Career section 3" }).click();
  const summary = page.locator(
    'summary[aria-label="Show Career progress and route actions"]',
  );
  if (
    !(await summary
      .locator("xpath=..")
      .evaluate((element) => element.hasAttribute("open")))
  )
    await summary.click();
  await page.getByRole("button", { name: "Plan 3 nights" }).click();
  await expect(page.getByTestId("career-strategy-panel")).toBeVisible();
}

async function savedSchedule(page: Page): Promise<unknown> {
  return page.evaluate((key) => {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const saved = JSON.parse(raw) as { career?: { schedule?: unknown } };
    return saved.career?.schedule ?? null;
  }, SAVE_KEY);
}

test.describe("Round 149 Career strategy arc", () => {
  test("compares branches, loads one editable night, and survives reload", async ({
    page,
  }) => {
    await openStrategy(page, 393);
    const initialSchedule = await savedSchedule(page);
    await expect(page.getByTestId("career-strategy-detail")).toContainText(
      "Night 3",
    );
    await expect(page.getByTestId("career-strategy-detail")).toContainText(
      "Configured cost",
    );

    await page.getByRole("radio", { name: /^Cup/ }).click();
    await expect(page.getByTestId("career-strategy-detail")).toContainText(
      "Cup push",
    );
    await page.screenshot({
      path: "output/playwright/round-149/strategy-cup-393.png",
    });

    await page.getByTestId("career-strategy-load").click();
    await page
      .getByRole("button", {
        name: "Close Three-night Career strategy details",
      })
      .click();
    await page.getByRole("tab", { name: "Career section 2" }).click();
    await expect(
      page.getByLabel("Freelance delivery evening hours"),
    ).toHaveValue("1");
    await expect(
      page.getByLabel("Bedroom Benchmark Cup evening hours"),
    ).toHaveValue("3");
    await expect(page.getByLabel("Deskflow Local evening hours")).toHaveValue(
      "0",
    );
    await expect(page.getByLabel("Maintenance evening hours")).toHaveValue("0");

    // Loading is an App-session draft only: the Worker save remains untouched.
    expect(await savedSchedule(page)).toEqual(initialSchedule);
    expect(
      await page.evaluate((key) => localStorage.getItem(key), STRATEGY_KEY),
    ).toBe("cup");

    await page.reload();
    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("button", { name: "Career", exact: true })
      .click();
    await expect(
      page.getByRole("heading", { name: "Career loop" }),
    ).toBeVisible();
    await page.getByRole("tab", { name: "Career section 3" }).click();
    const summary = page.locator(
      'summary[aria-label="Show Career progress and route actions"]',
    );
    if (
      !(await summary
        .locator("xpath=..")
        .evaluate((element) => element.hasAttribute("open")))
    )
      await summary.click();
    await page.getByRole("button", { name: "Plan 3 nights" }).click();
    await expect(page.getByRole("radio", { name: /^Cup/ })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    // Reload resumes the Worker allocation, not an unsent local draft.
    await page.getByRole("radio", { name: /^Cash/ }).click();
    await page.getByTestId("career-strategy-load").click();
    await page
      .getByRole("button", {
        name: "Close Three-night Career strategy details",
      })
      .click();
    await page.getByRole("tab", { name: "Career section 2" }).click();
    await expect(
      page.getByLabel("Freelance delivery evening hours"),
    ).toHaveValue("4");
    await expect(
      page.getByLabel("Bedroom Benchmark Cup evening hours"),
    ).toHaveValue("0");
  });

  test("keeps compact controls usable at 320px and 200% text", async ({
    page,
  }) => {
    await openStrategy(page, 320);
    const controls = page.getByRole("radio");
    await expect(controls).toHaveCount(3);
    for (const control of await controls.all()) {
      const box = await control.boundingBox();
      expect(box?.height).toBeGreaterThanOrEqual(44);
      expect(box?.width).toBeGreaterThanOrEqual(44);
    }
    const loadBox = await page
      .getByTestId("career-strategy-load")
      .boundingBox();
    expect(loadBox?.height).toBeGreaterThanOrEqual(44);
    await expect(page.locator("body")).toHaveCSS("overflow-x", "hidden");
    await page.screenshot({
      path: "output/playwright/round-149/strategy-320.png",
    });

    await page.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
    });
    await page.waitForTimeout(100);
    await expect(page.getByTestId("career-strategy-panel")).toBeVisible();
    const scaledLoadBox = await page
      .getByTestId("career-strategy-load")
      .boundingBox();
    expect(scaledLoadBox?.height).toBeGreaterThanOrEqual(44);
    await expect(page.locator("body")).toHaveCSS("overflow-x", "hidden");
    await page.screenshot({
      path: "output/playwright/round-149/strategy-320-text-200.png",
    });
  });
});
