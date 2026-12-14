import { expect, test, type Page } from "@playwright/test";
import {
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

async function seed(page: Page, seed: number) {
  await page.addInitScript(
    ({ key, serialized }) => {
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem(key, serialized);
    },
    {
      key: SAVE_KEY,
      serialized: JSON.stringify(
        sealSaveRecord({ ...createEstablishedScenarioState(seed) }),
      ),
    },
  );
}

async function setScale(page: Page, pixels: number) {
  if (pixels === 16) return;
  await page.evaluate((size) => {
    document.documentElement.style.fontSize = `${size}px`;
  }, pixels);
  await expect
    .poll(() => page.evaluate(() => document.documentElement.dataset.textScale))
    .toBe("large");
}

async function assertDeck(page: Page, label: string) {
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
      .map((element) => String(element.className));
    const clipped = controls
      .filter(
        (control) =>
          navigation &&
          control.getBoundingClientRect().bottom >
            navigation.getBoundingClientRect().top + 1,
      )
      .map((control) => control.textContent?.trim() || control.tagName);
    const small = controls.filter((control) => {
      const box = control.getBoundingClientRect();
      const label = control.closest("label")?.getBoundingClientRect();
      const nativeToggle =
        control instanceof HTMLInputElement &&
        (control.type === "checkbox" || control.type === "radio") &&
        label &&
        label.width >= 44 &&
        label.height >= 44;
      return !nativeToggle && (box.width < 44 || box.height < 44);
    });
    return {
      overflow: region ? region.scrollHeight - region.clientHeight : -1,
      overflowY: region ? getComputedStyle(region).overflowY : "missing",
      horizontalOverflow: document.documentElement.scrollWidth - innerWidth,
      clipped,
      small: small.map(
        (control) => control.textContent?.trim() || control.tagName,
      ),
      nestedScrollers,
    };
  });
  expect(report, label).toEqual({
    overflow: 0,
    overflowY: "hidden",
    horizontalOverflow: 0,
    clipped: [],
    small: [],
    nestedScrollers: [],
  });
}

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  for (const scale of [16, 32]) {
    test(`surface sweep ${viewport.width}px at ${scale}px root text`, async ({
      page,
    }) => {
      test.setTimeout(120_000);
      await page.setViewportSize(viewport);
      await seed(page, 12301 + viewport.width + scale);
      await page.goto("/");
      await setScale(page, scale);

      for (const destination of destinations) {
        await page
          .getByRole("button", { name: destination, exact: true })
          .click();
        await assertDeck(page, `${destination} ${viewport.width}/${scale}`);
        const pager = page.getByTestId("surface-pager");
        if (!(await pager.count())) continue;
        const tabs = pager.getByRole("tab");
        for (let index = 0; index < (await tabs.count()); index++) {
          await tabs.nth(index).click();
          await assertDeck(
            page,
            `${destination} page ${index + 1} ${viewport.width}/${scale}`,
          );
        }
      }
    });
  }
}

test("compact horizontal rails preserve touch-equivalent reachability", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page, 12377);
  await page.goto("/");
  await page.getByRole("button", { name: "Jobs", exact: true }).click();
  await page.getByRole("tab").nth(2).click();
  const rail = page.locator(".dispatch-plan-list");
  const box = await rail.boundingBox();
  expect(box).not.toBeNull();
  const before = await rail.evaluate((element) => [
    element.scrollLeft,
    element.scrollWidth,
    element.clientWidth,
  ]);
  expect(before[1]).toBeGreaterThan(before[2]);
  await rail.evaluate((element) => {
    element.scrollLeft = element.scrollWidth;
  });
  const after = await rail.evaluate((element) => element.scrollLeft);
  expect(after).toBeGreaterThan(before[0]);
  await expect(
    page.getByRole("button", { name: "Dispatch market rotation", exact: true }),
  ).toBeVisible();
  await assertDeck(page, "Jobs dispatch rail after horizontal swipe");
});

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  test(`offline policy toggle remains a full hit target at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await seed(page, 12388 + viewport.width);
    await page.goto("/");
    await page.getByRole("button", { name: "Career", exact: true }).click();
    await page.getByTestId("surface-pager").getByRole("tab").nth(6).click();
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
