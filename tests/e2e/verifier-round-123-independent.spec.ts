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

async function seedEstablished(page: Page, seed: number) {
  await page.addInitScript(
    ({ key, serialized }) => {
      localStorage.clear();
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

async function assertVisibleCommandSurface(page: Page, label: string) {
  const report = await page.evaluate(() => {
    const region = document.querySelector<HTMLElement>(".app-scroll-region");
    const nav = document.querySelector<HTMLElement>(".bottom-nav");
    const visible = [
      ...document.querySelectorAll<HTMLElement>(
        ".app-scroll-region button, .app-scroll-region input, .app-scroll-region select, .app-scroll-region summary",
      ),
    ].filter((element) => {
      const style = getComputedStyle(element);
      const box = element.getBoundingClientRect();
      return (
        style.display !== "none" &&
        style.visibility !== "hidden" &&
        box.width > 0 &&
        box.height > 0
      );
    });
    const nested = [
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
    const clipped = visible
      .filter(
        (element) =>
          nav &&
          element.getBoundingClientRect().bottom >
            nav.getBoundingClientRect().top + 1,
      )
      .map(
        (element) =>
          element.getAttribute("aria-label") ||
          element.textContent?.trim() ||
          element.tagName,
      );
    const undersized = visible
      .filter(
        (element) =>
          !(
            element instanceof HTMLInputElement &&
            (element.type === "checkbox" || element.type === "radio") &&
            element.closest("label") &&
            element.closest("label")!.getBoundingClientRect().height >= 44
          ),
      )
      .filter(
        (element) =>
          element.getBoundingClientRect().width < 44 ||
          element.getBoundingClientRect().height < 44,
      )
      .map(
        (element) =>
          element.getAttribute("aria-label") ||
          element.textContent?.trim() ||
          element.tagName,
      );
    return {
      regionHeight: region?.clientHeight ?? -1,
      regionScrollHeight: region?.scrollHeight ?? -1,
      overflowY: region ? getComputedStyle(region).overflowY : "missing",
      documentHorizontalOverflow:
        document.documentElement.scrollWidth - innerWidth,
      clipped,
      undersized,
      nested,
    };
  });
  expect(report, label).toMatchObject({
    regionScrollHeight: report.regionHeight,
    overflowY: "hidden",
    documentHorizontalOverflow: 0,
    clipped: [],
    undersized: [],
    nested: [],
  });
}

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  test(`independent all-page surface audit at ${viewport.width}px and 200% text`, async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await page.setViewportSize(viewport);
    await seedEstablished(page, 12341 + viewport.width);
    await page.goto("/");
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "32px";
    });
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.dataset.textScale),
      )
      .toBe("large");

    for (const destination of destinations) {
      await page
        .getByRole("button", { name: destination, exact: true })
        .click();
      await assertVisibleCommandSurface(
        page,
        `${destination} ${viewport.width}`,
      );
      const pager = page.getByTestId("surface-pager");
      if (await pager.count()) {
        const tabs = pager.getByRole("tab");
        for (let index = 0; index < (await tabs.count()); index += 1) {
          await tabs.nth(index).click();
          await assertVisibleCommandSurface(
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
  test(`malformed save recovery stays visible and the fixed shell survives reload at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.addInitScript(
      ({ key }) => {
        localStorage.clear();
        localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
        localStorage.setItem(key, "{malformed");
      },
      { key: SAVE_KEY },
    );
    await page.goto("/");
    await expect(page.getByTestId("save-recovery-status")).toContainText(
      "malformed save",
    );
    await page.getByRole("button", { name: "Dismiss recovery note" }).click();
    await page.getByRole("button", { name: "Research", exact: true }).click();
    await page.reload();
    await expect(
      page.getByRole("button", { name: "Research", exact: true }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Research", exact: true }).click();
    await assertVisibleCommandSurface(
      page,
      `reloaded recovered Research ${viewport.width}`,
    );
  });
}
