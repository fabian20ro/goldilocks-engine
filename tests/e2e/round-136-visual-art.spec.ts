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
      if (localStorage.getItem("round136-open-tutorial") !== "true") {
        localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      }
    });
    await page.goto("/");

    const hero = page.getByTestId("workstation-hero");
    const artwork = hero.locator(".workshop-art");
    await expect(artwork).toBeVisible();
    await expect(artwork).toHaveAttribute("src", /^data:image\/webp;base64,/);
    await expect
      .poll(() =>
        artwork.evaluate((image) => {
          const asset = image as HTMLImageElement;
          return asset.complete && asset.naturalWidth > 0;
        }),
      )
      .toBe(true);
    await expect(hero.locator(".workshop-art-status")).toContainText("TUNING");
    await expect(hero.locator(".workshop-art-track")).toHaveAttribute(
      "data-meter-label",
      "PATH",
    );
    await expect(hero.locator(".workshop-art-meter")).toBeVisible();
    await expect(hero.locator(".workstation-visual-button")).toBeVisible();
    await expect(
      page.locator(".pipeline-slot .module-code svg").first(),
    ).toBeVisible();
    const compactModule = page
      .locator(".pipeline-slot .pipeline-module-card")
      .first();
    await expect(compactModule.locator(".module-name-full")).toBeHidden();
    await expect(compactModule.locator(".module-name-compact")).toBeVisible();
    await expect(compactModule).toHaveAttribute(
      "aria-label",
      /Request Buffer\./,
    );
    await compactModule.click();
    await expect(
      page.locator('[aria-label="Request Buffer details"]'),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Close Request Buffer details" })
      .click();
    await expect(
      page.locator('.pipeline-slot[data-bottleneck="true"]'),
    ).toHaveCount(1);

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
  await expect
    .poll(() =>
      tutorial.locator(".tutorial-welcome-art").evaluate((image) => {
        const asset = image as HTMLImageElement;
        return asset.complete && asset.naturalWidth > 0;
      }),
    )
    .toBe(true);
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
  await expect
    .poll(() =>
      page
        .getByTestId("workstation-hero")
        .locator(".workshop-art")
        .evaluate((image) => {
          const asset = image as HTMLImageElement;
          return asset.complete && asset.naturalWidth > 0;
        }),
    )
    .toBe(true);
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

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  test(
    "captures the visual flow at " + viewport.width + "px",
    async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.addInitScript(() => {
        if (localStorage.getItem("round136-open-tutorial") !== "true") {
          localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
        }
      });
      await page.goto("/");
      await expect
        .poll(() =>
          page
            .getByTestId("workstation-hero")
            .locator(".workshop-art")
            .evaluate((image) => {
              const asset = image as HTMLImageElement;
              return asset.complete && asset.naturalWidth > 0;
            }),
        )
        .toBe(true);

      await page.screenshot({
        path:
          "output/playwright/round-136/build-idle-" + viewport.width + ".png",
        animations: "disabled",
      });

      const nav = page.getByRole("navigation", { name: "Primary" });
      await nav.getByRole("button", { name: "Jobs", exact: true }).click();
      await expect(
        page.getByRole("button", {
          name: "Queue one safe Interactive Chat job",
          exact: true,
        }),
      ).toBeVisible();
      await expect(
        page.locator(".selected-dispatch .workload-art svg").first(),
      ).toBeVisible();
      await page.screenshot({
        path: "output/playwright/round-136/jobs-" + viewport.width + ".png",
        animations: "disabled",
      });

      await page
        .getByRole("button", {
          name: "Queue one safe Interactive Chat job",
          exact: true,
        })
        .click();
      await nav.getByRole("button", { name: "Build", exact: true }).click();
      await expect(page.getByTestId("workstation-hero")).toHaveAttribute(
        "data-workstation-phase",
        "running",
      );
      await expect(
        page.getByTestId("workstation-hero").locator(".workshop-art-track"),
      ).toHaveAttribute("data-meter-label", "RUN");
      await expect(
        page.locator('[data-pipeline-state="running"]'),
      ).toBeVisible();
      await expect
        .poll(() =>
          page
            .getByTestId("workstation-hero")
            .locator(".workshop-art")
            .evaluate((image) => {
              const asset = image as HTMLImageElement;
              return asset.complete && asset.naturalWidth > 0;
            }),
        )
        .toBe(true);
      await page.screenshot({
        path:
          "output/playwright/round-136/build-running-" +
          viewport.width +
          ".png",
        animations: "disabled",
      });

      await nav.getByRole("button", { name: "Upgrades", exact: true }).click();
      await expect(page.locator(".upgrade-art").first()).toBeVisible();
      await expect(
        page.locator(".upgrade-art[data-module-id] svg").first(),
      ).toBeVisible();
      await page.screenshot({
        path: "output/playwright/round-136/upgrades-" + viewport.width + ".png",
        animations: "disabled",
      });

      await page.evaluate(() => {
        localStorage.setItem("round136-open-tutorial", "true");
        localStorage.removeItem("goldilocks-quick-start-dismissed-v1");
      });
      await page.reload({ waitUntil: "domcontentloaded" });
      await expect(page.getByTestId("quick-start")).toBeVisible();
      await expect(
        page.getByTestId("quick-start").locator(".tutorial-welcome-art"),
      ).toBeVisible();
      await expect
        .poll(() =>
          page
            .getByTestId("quick-start")
            .locator(".tutorial-welcome-art")
            .evaluate((image) => {
              const asset = image as HTMLImageElement;
              return asset.complete && asset.naturalWidth > 0;
            }),
        )
        .toBe(true);
      await page.screenshot({
        path: "output/playwright/round-136/tutorial-" + viewport.width + ".png",
        animations: "disabled",
      });
    },
  );
}
