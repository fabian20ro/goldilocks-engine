import { expect, test } from "@playwright/test";

const destinationNames = [
  "Build",
  "Jobs",
  "Career",
  "Upgrades",
  "Inspect",
  "Research",
  "Lab",
  "World",
] as const;

test.describe("round 131 night-workshop theme", () => {
  test("keeps the visible palette out of the retired neon-green and purple ranges", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    await page.addInitScript(() => {
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    });
    await page.goto("/");
    const violations: string[] = [];

    for (const destination of destinationNames) {
      await page
        .getByRole("navigation", { name: "Primary" })
        .getByRole("button", { name: destination, exact: true })
        .click();
      const palette = await page.locator("*:visible").evaluateAll((nodes) => {
        const colors = new Set<string>();
        for (const node of nodes) {
          const style = getComputedStyle(node);
          for (const value of [
            style.color,
            style.backgroundColor,
            style.borderTopColor,
            style.borderRightColor,
            style.borderBottomColor,
            style.borderLeftColor,
            style.boxShadow,
            style.textShadow,
          ]) {
            if (value && value !== "none") colors.add(value);
          }
        }
        return [...colors];
      });
      const neonSources = await page.locator("*:visible").evaluateAll((nodes) =>
        nodes.flatMap((node) => {
          const style = getComputedStyle(node);
          const values = [
            style.color,
            style.backgroundColor,
            style.boxShadow,
            style.textShadow,
          ];
          return values.some((value) => value.includes("183, 243, 107"))
            ? [
                {
                  tag: node.tagName,
                  className: (node as HTMLElement).className,
                  values,
                },
              ]
            : [];
        }),
      );

      if (palette.includes("rgb(183, 243, 107)"))
        violations.push(`${destination}: retired acid-green token`);
      if (palette.includes("rgb(127, 169, 76)"))
        violations.push(`${destination}: retired dim-green token`);
      if (neonSources.length > 0)
        violations.push(`${destination}: visible retired green sources`);

      for (const value of palette) {
        const matches = value.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
        if (!matches) continue;
        const [, red, green, blue] = matches.map(Number);
        if (green > 220 && red < 210 && blue < 170)
          violations.push(`${destination}: neon-green ${value}`);
        if (red > 110 && blue > green * 1.25 && red > green * 0.9)
          violations.push(`${destination}: purple ${value}`);
      }
    }
    expect(violations).toEqual([]);
  });

  test("keeps the workstation focal scene and primary controls usable at both portraits", async ({
    page,
  }) => {
    for (const viewport of [
      { width: 320, height: 693 },
      { width: 393, height: 742 },
    ]) {
      await page.setViewportSize(viewport);
      await page.addInitScript(() => {
        localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      });
      await page.goto("/");
      await expect(page.getByTestId("workstation-hero")).toBeVisible();
      await expect(
        page.getByRole("button", { name: "Configure" }),
      ).toBeVisible();
      await expect(
        page.getByRole("button", { name: "Open module drawer" }),
      ).toBeVisible();
      await expect
        .poll(() =>
          page
            .locator(".app-scroll-region")
            .evaluate((element) => element.scrollHeight - element.clientHeight),
        )
        .toBeLessThanOrEqual(0);
    }
  });
});
