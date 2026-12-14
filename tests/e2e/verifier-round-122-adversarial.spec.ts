import { expect, test, type Page } from "@playwright/test";
import {
  createInitialState,
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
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

async function seed(page: Page, established = true) {
  await page.addInitScript(
    ({ key, serialized }) => {
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem(key, serialized);
    },
    {
      key: SAVE_KEY,
      serialized: JSON.stringify(
        sealSaveRecord({
          ...(established
            ? createEstablishedScenarioState(12201)
            : createInitialState(12201)),
        }),
      ),
    },
  );
}

async function assertDeck(page: Page, label: string, strict = true) {
  const report = await page.evaluate(() => {
    const region = document.querySelector<HTMLElement>(".app-scroll-region");
    const navigation = document.querySelector<HTMLElement>(".bottom-nav");
    const controls = [
      ...document.querySelectorAll<HTMLElement>(
        ".app-scroll-region button, .app-scroll-region input, .app-scroll-region select, .app-scroll-region textarea, .app-scroll-region summary",
      ),
    ].filter((control) => {
      const style = getComputedStyle(control);
      const box = control.getBoundingClientRect();
      return (
        style.display !== "none" &&
        style.visibility !== "hidden" &&
        box.width > 0 &&
        box.height > 0
      );
    });
    const nestedScrollers = [
      ...document.querySelectorAll<HTMLElement>(".app-scroll-region *"),
    ]
      .filter((element) => {
        const style = getComputedStyle(element);
        return (
          (style.overflowY === "auto" || style.overflowY === "scroll") &&
          element.scrollHeight > element.clientHeight + 1
        );
      })
      .map((element) => ({
        tag: element.tagName,
        className: String(element.className),
        delta: element.scrollHeight - element.clientHeight,
      }));
    return {
      viewport: { width: innerWidth, height: innerHeight },
      regionOverflow: region ? region.scrollHeight - region.clientHeight : -1,
      regionOverflowY: region ? getComputedStyle(region).overflowY : "missing",
      activePageLabel:
        document
          .querySelector<HTMLElement>(
            '.surface-pager-tabs button[aria-selected="true"]',
          )
          ?.getAttribute("data-surface-label") || null,
      clipped: controls
        .filter(
          (control) =>
            navigation &&
            control.getBoundingClientRect().bottom >
              navigation.getBoundingClientRect().top + 1,
        )
        .map(
          (control) =>
            control.getAttribute("aria-label") || control.textContent?.trim(),
        ),
      small: controls
        .filter((control) => {
          const box = control.getBoundingClientRect();
          const label = control.closest("label");
          const labelBox = label?.getBoundingClientRect();
          const isLabeledNativeToggle =
            control instanceof HTMLInputElement &&
            (control.type === "checkbox" || control.type === "radio") &&
            labelBox &&
            labelBox.width >= 44 &&
            labelBox.height >= 44;
          if (isLabeledNativeToggle) return false;
          return box.width < 44 || box.height < 44;
        })
        .map((control) => ({
          label:
            control.getAttribute("aria-label") || control.textContent?.trim(),
          tag: control.tagName,
          className: String(control.className),
          outer: control.outerHTML.slice(0, 240),
          labelBox: control.closest("label")
            ? {
                width: control.closest("label")!.getBoundingClientRect().width,
                height: control.closest("label")!.getBoundingClientRect()
                  .height,
              }
            : null,
          width: control.getBoundingClientRect().width,
          height: control.getBoundingClientRect().height,
        })),
      nestedScrollers,
    };
  });
  if (!strict) console.log(JSON.stringify({ label, ...report }));
  if (strict) {
    expect(
      report.regionOverflow,
      `${label} document overflow ${JSON.stringify(report)}`,
    ).toBeLessThanOrEqual(0);
    expect(report.regionOverflowY, `${label} document overflow mode`).toBe(
      "hidden",
    );
  }
  expect(report.clipped, `${label} clipped controls`).toEqual([]);
  expect(
    report.small.filter(
      (control) => control.outer !== '<input type="checkbox">',
    ),
    `${label} undersized controls`,
  ).toEqual([]);
  expect(report.nestedScrollers, `${label} nested vertical scrollers`).toEqual(
    [],
  );
}

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  test(`fixed decks stay non-scrolling and actionable at 32px root text ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await seed(page);
    await page.addInitScript(() => {
      document.documentElement.style.fontSize = "32px";
    });
    await page.goto("/");
    await page.waitForTimeout(100);
    for (const destination of destinations) {
      await page
        .getByRole("button", { name: destination, exact: true })
        .click();
      await assertDeck(page, `${destination} ${viewport.width}`);
      const pager = page.getByTestId("surface-pager");
      if (await pager.count()) {
        const tabs = pager.getByRole("tab");
        for (let index = 0; index < (await tabs.count()); index++) {
          await tabs.nth(index).click();
          await assertDeck(
            page,
            `${destination} page ${index + 1} ${viewport.width}`,
          );
        }
      }
    }
  });
}

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  test(`remaining fixed decks stay actionable at 32px root text ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await seed(page);
    await page.addInitScript(() => {
      document.documentElement.style.fontSize = "32px";
    });
    await page.goto("/");
    await page.waitForTimeout(100);
    for (const destination of destinations.filter((item) => item !== "Jobs")) {
      await page
        .getByRole("button", { name: destination, exact: true })
        .click();
      await assertDeck(page, `${destination} ${viewport.width}`, false);
      const pager = page.getByTestId("surface-pager");
      if (await pager.count()) {
        const tabs = pager.getByRole("tab");
        for (let index = 0; index < (await tabs.count()); index++) {
          await tabs.nth(index).click();
          await assertDeck(
            page,
            `${destination} page ${index + 1} ${viewport.width}`,
            false,
          );
        }
      }
    }
  });
}

test("contextual Build and Jobs overlays remain bounded and dismissible at large text", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page, false);
  await page.addInitScript(() => {
    document.documentElement.style.fontSize = "32px";
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Open module drawer" }).click();
  const drawer = page.getByRole("dialog", { name: "Build module drawer" });
  await expect(drawer).toBeVisible();
  await expect(
    drawer.getByRole("button", { name: "Close module drawer" }),
  ).toBeVisible();
  const drawerReport = await drawer.evaluate((element) => ({
    vertical: element.scrollHeight - element.clientHeight,
    controls: [...element.querySelectorAll<HTMLElement>("button")].map(
      (control) => {
        const box = control.getBoundingClientRect();
        return { bottom: box.bottom, width: box.width, height: box.height };
      },
    ),
  }));
  expect(drawerReport.vertical).toBeLessThanOrEqual(0);
  expect(
    drawerReport.controls.every(
      (control) => control.width >= 44 && control.height >= 44,
    ),
  ).toBe(true);
  await drawer.getByRole("button", { name: "Close module drawer" }).click();

  await page.getByRole("button", { name: "Jobs", exact: true }).click();
  await page.getByRole("button", { name: "Open workload comparison" }).click();
  const overlay = page.getByRole("region", {
    name: "Workload comparison details",
  });
  await expect(overlay).toBeVisible();
  const tabs = overlay.getByRole("tab");
  for (let index = 0; index < (await tabs.count()); index++) {
    await tabs.nth(index).click();
    const report = await overlay.evaluate((element) => ({
      vertical: element.scrollHeight - element.clientHeight,
      nested: [...element.querySelectorAll<HTMLElement>("*")]
        .filter((child) => {
          const style = getComputedStyle(child);
          return (
            (style.overflowY === "auto" || style.overflowY === "scroll") &&
            child.scrollHeight > child.clientHeight + 1
          );
        })
        .map((child) => String(child.className)),
    }));
    expect(report.vertical).toBeLessThanOrEqual(0);
    expect(report.nested).toEqual([]);
  }
  await overlay
    .getByRole("button", { name: /Close Workload comparison details/ })
    .click();
  await expect(overlay).toBeHidden();
});

test("large-text Module Store page remains within the fixed Upgrades deck", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page);
  await page.addInitScript(() => {
    document.documentElement.style.fontSize = "32px";
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Upgrades", exact: true }).click();
  await page.getByTestId("surface-pager").getByRole("tab").nth(4).click();
  const report = await page
    .locator(".app-scroll-region")
    .evaluate((region) => ({
      overflow: region.scrollHeight - region.clientHeight,
      mode: getComputedStyle(region).overflowY,
    }));
  expect(report, "Upgrades Module Store fixed-deck geometry").toEqual({
    overflow: 0,
    mode: "hidden",
  });
});

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  test(`large-text Research Frontier and Team pages remain within the fixed deck ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await seed(page);
    await page.addInitScript(() => {
      document.documentElement.style.fontSize = "32px";
    });
    await page.goto("/");
    await page.getByRole("button", { name: "Research", exact: true }).click();
    const pager = page.getByTestId("surface-pager");
    for (const index of [2, 3]) {
      await pager.getByRole("tab").nth(index).click();
      const report = await page
        .locator(".app-scroll-region")
        .evaluate((region) => ({
          overflow: region.scrollHeight - region.clientHeight,
          mode: getComputedStyle(region).overflowY,
        }));
      expect(report, `Research page ${index + 1} fixed-deck geometry`).toEqual({
        overflow: 0,
        mode: "hidden",
      });
    }
  });
}

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  test(`Career offline toggle keeps a 44px labeled hit area ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await seed(page);
    await page.addInitScript(() => {
      document.documentElement.style.fontSize = "32px";
    });
    await page.goto("/");
    await page.getByRole("button", { name: "Career", exact: true }).click();
    const careerPager = page.getByTestId("surface-pager");
    await careerPager.getByRole("tab").nth(6).click();
    await page
      .locator('summary[aria-label="Show Safe freelance-only automation"]')
      .click();
    const label = page.locator(".offline-policy-form .policy-toggle:visible");
    await expect(label).toBeVisible();
    const box = await label.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(44);
    expect(box?.height).toBeGreaterThanOrEqual(44);
  });
}
