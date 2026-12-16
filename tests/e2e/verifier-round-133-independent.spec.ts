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

async function seed(page: Page) {
  await page.addInitScript(
    ({ key, serialized }) => {
      localStorage.clear();
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem(key, serialized);
    },
    {
      key: SAVE_KEY,
      serialized: JSON.stringify(
        sealSaveRecord({ ...createEstablishedScenarioState(13317) }),
      ),
    },
  );
}

async function openDestination(page: Page, destination: string) {
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: destination, exact: true })
    .click();
}

async function assertFixedDeck(page: Page, label: string) {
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

test.describe("round 133 independent contextual-info boundaries", () => {
  test.describe.configure({ timeout: 120_000 });

  for (const viewport of [
    { width: 320, height: 693 },
    { width: 393, height: 742 },
  ]) {
    test(`one info trigger, recoverable focus, and no clipped controls at ${viewport.width}px`, async ({
      page,
    }) => {
      const browserErrors: string[] = [];
      page.on("pageerror", (error) => browserErrors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") browserErrors.push(message.text());
      });
      await page.setViewportSize(viewport);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await seed(page);
      await page.goto("/");

      for (const destination of destinations) {
        await openDestination(page, destination);
        const trigger = page.getByRole("button", {
          name: "Open contextual info",
          exact: true,
        });
        await expect(trigger).toHaveCount(1);
        await expect(trigger).toBeVisible();
        const triggerBox = await trigger.boundingBox();
        expect(
          triggerBox?.width,
          `${destination} info width`,
        ).toBeGreaterThanOrEqual(44);
        expect(
          triggerBox?.height,
          `${destination} info height`,
        ).toBeGreaterThanOrEqual(44);
        await trigger.click();
        const dialog = page.getByRole("dialog", {
          name: `${destination} info`,
        });
        await expect(dialog).toBeVisible();
        await expect(
          dialog.getByRole("button", {
            name: `Close ${destination} info details`,
          }),
        ).toBeFocused();
        await page.keyboard.press("Escape");
        await expect(dialog).toBeHidden();
        await expect(trigger).toBeFocused();
        await assertFixedDeck(page, `${destination} normal ${viewport.width}`);
      }

      await page.evaluate(() => {
        document.documentElement.style.fontSize = "32px";
      });
      await expect
        .poll(() =>
          page.evaluate(() => document.documentElement.dataset.textScale),
        )
        .toBe("large");
      await openDestination(page, "Jobs");
      await assertFixedDeck(page, `Jobs 200% ${viewport.width}`);
      expect(browserErrors, `browser errors ${viewport.width}`).toEqual([]);
    });
  }
});
