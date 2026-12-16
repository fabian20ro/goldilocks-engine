import { expect, test, type Page } from "@playwright/test";
import { chooseSimulationSpeed, dismissQuickStart } from "./helpers";

const portraitViewports = [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
] as const;

async function openJobs(page: Page) {
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Jobs", exact: true })
    .click();
}

async function assertFixedJobsDeck(page: Page, label: string) {
  const report = await page.evaluate(() => {
    const region = document.querySelector<HTMLElement>(".app-scroll-region");
    const nav = document.querySelector<HTMLElement>(".bottom-nav");
    const regionBox = region?.getBoundingClientRect();
    const navTop = nav?.getBoundingClientRect().top ?? Infinity;
    const controls = [
      ...document.querySelectorAll<HTMLElement>(
        ".app-scroll-region button, .app-scroll-region summary, .app-scroll-region input, .app-scroll-region select",
      ),
    ].filter((control) => {
      if (
        control.closest(
          ".header-settings, .simulation-context, .global-notice-layer",
        )
      )
        return false;
      const style = getComputedStyle(control);
      const box = control.getBoundingClientRect();
      return (
        style.display !== "none" &&
        style.visibility !== "hidden" &&
        box.width > 0 &&
        box.height > 0 &&
        control.checkVisibility?.({ checkOpacity: true }) !== false
      );
    });
    const failures = controls.flatMap((control) => {
      const box = control.getBoundingClientRect();
      const hit = document.elementFromPoint(
        box.left + box.width / 2,
        box.top + box.height / 2,
      );
      const covered =
        hit instanceof HTMLElement &&
        hit.matches(
          "button,summary,input,select,[role='button'],[role='tab']",
        ) &&
        hit !== control &&
        !control.contains(hit);
      const outside = Boolean(
        regionBox &&
          (box.top < regionBox.top - 1 || box.bottom > regionBox.bottom + 1),
      );
      return outside || covered || box.bottom > navTop + 1
        ? [
            {
              text: control.textContent?.trim().slice(0, 80) || control.tagName,
              bottom: box.bottom,
              navTop,
              outside,
              covered,
            },
          ]
        : [];
    });
    return {
      failures,
      regionOverflow: (region?.scrollHeight ?? 0) - (region?.clientHeight ?? 0),
      documentOverflow: document.documentElement.scrollWidth - innerWidth,
    };
  });
  expect(report, label).toEqual({
    failures: [],
    regionOverflow: 0,
    documentOverflow: 0,
  });
}

for (const viewport of portraitViewports) {
  for (const rootSize of [16, 32]) {
    test(`post-settlement Jobs actions stay reachable after reload at ${viewport.width}px/${rootSize}px`, async ({
      page,
    }) => {
      test.setTimeout(120_000);
      const browserErrors: string[] = [];
      page.on("pageerror", (error) => browserErrors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") browserErrors.push(message.text());
      });

      await page.setViewportSize(viewport);
      await page.goto("/");
      await dismissQuickStart(page);
      await openJobs(page);
      const starter = page.getByRole("button", {
        name: "Queue one safe Interactive Chat job",
        exact: true,
      });
      await expect(starter).toBeVisible();
      await starter.click();
      await chooseSimulationSpeed(page, "64×");
      await expect(page.getByTestId("settlement-overview")).toContainText(
        /successful delivery|failed before delivery/i,
        { timeout: 15_000 },
      );

      await page.evaluate((size) => {
        document.documentElement.style.fontSize = `${size}px`;
      }, rootSize);
      await expect
        .poll(() =>
          page.evaluate(() => document.documentElement.dataset.textScale),
        )
        .toBe(rootSize === 32 ? "large" : "normal");
      await assertFixedJobsDeck(
        page,
        `post-settlement ${viewport.width}/${rootSize}`,
      );

      await page.reload({ waitUntil: "domcontentloaded" });
      await openJobs(page);
      if (rootSize === 32) {
        await page.evaluate(() => {
          document.documentElement.style.fontSize = "32px";
        });
        await expect
          .poll(() =>
            page.evaluate(() => document.documentElement.dataset.textScale),
          )
          .toBe("large");
      }
      await expect(page.getByTestId("settlement-overview")).toContainText(
        /successful delivery|failed before delivery/i,
      );
      await assertFixedJobsDeck(
        page,
        `reloaded post-settlement ${viewport.width}/${rootSize}`,
      );
      expect(
        browserErrors,
        `browser errors ${viewport.width}/${rootSize}`,
      ).toEqual([]);
    });
  }
}
