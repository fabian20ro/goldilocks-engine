import { mkdir } from "node:fs/promises";
import { expect, test } from "@playwright/test";

const oldEmoji = [
  "💵",
  "⏱️",
  "⚙️",
  "🧠",
  "📥",
  "🧹",
  "🧪",
  "📤",
  "🛠️",
  "📋",
  "🌙",
  "⬆️",
  "🔬",
  "🧭",
  "🧬",
  "📡",
  "💼",
  "🏆",
  "📦",
  "🔧",
  "🖥️",
  "🧩",
  "💬",
  "🗂️",
  "📄",
];

test.beforeAll(async () => {
  await mkdir("output/playwright/round-136", { recursive: true });
});

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  test(`Build uses the local workshop illustration at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.addInitScript(() => {
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    });
    await page.goto("/");

    const hero = page.getByTestId("workstation-hero");
    const artwork = hero.locator(".workshop-art");
    await expect(artwork).toBeVisible();
    await expect(artwork).toHaveAttribute("src", /^data:image\/webp;base64,/);
    await expect(hero.locator(".workshop-art-status")).toContainText("TUNING");
    await expect(hero.locator(".workshop-art-meter")).toBeVisible();
    await expect(hero.locator(".workstation-visual-button")).toBeVisible();

    const overflow = await page
      .locator(".app-scroll-region")
      .evaluate((node) => ({
        x: node.scrollWidth - node.clientWidth,
        y: node.scrollHeight - node.clientHeight,
      }));
    expect(overflow.x).toBeLessThanOrEqual(0);
    expect(overflow.y).toBeLessThanOrEqual(0);

    const text = await page.locator("body").innerText();
    expect(oldEmoji.some((token) => text.includes(token))).toBe(false);
    await page.screenshot({
      path: `output/playwright/round-136/build-${viewport.width}.png`,
      animations: "disabled",
    });
  });
}

test("Quick Start and every destination use the same offline SVG icon language", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await page.goto("/");

  const tutorial = page.getByTestId("quick-start");
  await expect(tutorial.locator(".tutorial-welcome-art")).toBeVisible();
  await expect(tutorial.locator(".tutorial-welcome-art")).toHaveAttribute(
    "src",
    /^data:image\/webp;base64,/,
  );
  await page.screenshot({
    path: "output/playwright/round-136/quick-start.png",
    animations: "disabled",
  });
  await tutorial.getByRole("button", { name: "Dismiss tutorial" }).click();

  const nav = page.getByRole("navigation", { name: "Primary" });
  const destinations = [
    "Build",
    "Jobs",
    "Career",
    "Upgrades",
    "Inspect",
    "Research",
    "Lab",
    "World",
  ];
  for (const destination of destinations) {
    await nav.getByRole("button", { name: destination, exact: true }).click();
    expect(
      await page.locator(".main-content .semantic-glyph svg").count(),
    ).toBeGreaterThan(0);
  }
  await expect(nav.locator(".semantic-glyph svg")).toHaveCount(8);
  const bodyText = await page.locator("body").innerText();
  expect(oldEmoji.some((token) => bodyText.includes(token))).toBe(false);
});

test("the artwork remains present at 200% text and reduced motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
  });
  await page.goto("/");
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
  });
  await expect(
    page.getByTestId("workstation-hero").locator(".workshop-art"),
  ).toBeVisible();
  await expect(
    page.getByTestId("workstation-hero").locator(".workshop-art-meter"),
  ).toBeVisible();
  await page.screenshot({
    path: "output/playwright/round-136/build-320-large-reduced.png",
    animations: "disabled",
  });
});
