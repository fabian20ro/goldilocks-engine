import { expect, test } from "@playwright/test";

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

test.describe("round 132 independent workshop-theme boundary", () => {
  test("keeps every destination on the ink/slate/ivory/honey palette", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    await page.addInitScript(() => {
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    });
    await page.goto("/");

    const violations: string[] = [];
    for (const destination of destinations) {
      await page
        .getByRole("navigation", { name: "Primary" })
        .getByRole("button", { name: destination, exact: true })
        .click();
      const values = await page.locator("*:visible").evaluateAll((nodes) =>
        nodes.flatMap((node) => {
          const style = getComputedStyle(node);
          return [
            style.color,
            style.backgroundColor,
            style.borderTopColor,
            style.borderRightColor,
            style.borderBottomColor,
            style.borderLeftColor,
            style.boxShadow,
            style.textShadow,
          ];
        }),
      );
      for (const value of values) {
        const match = value.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
        if (!match) continue;
        const [, red, green, blue] = match.map(Number);
        if (green > 220 && red < 210 && blue < 170)
          violations.push(`${destination}: neon green ${value}`);
        if (red > 110 && blue > green * 1.25 && red > green * 0.9)
          violations.push(`${destination}: purple ${value}`);
      }
    }
    expect(violations).toEqual([]);
  });

  test("keeps shell metadata aligned with the workshop theme", async ({
    page,
  }) => {
    await page.goto("/");
    const metadata = await page.evaluate(() => ({
      theme: document
        .querySelector('meta[name="theme-color"]')
        ?.getAttribute("content"),
      manifest: document
        .querySelector('link[rel="manifest"]')
        ?.getAttribute("href"),
      background: getComputedStyle(document.documentElement).backgroundColor,
    }));
    expect(metadata.theme).toBe("#121b2a");
    expect(metadata.manifest).toContain("manifest.webmanifest");
    expect(metadata.background).toBe("rgb(8, 14, 26)");
  });
});
