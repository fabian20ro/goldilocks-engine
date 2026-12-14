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

// Ubuntu's hosted Chromium runs the full eight-destination/pager sweep more
// slowly than local macOS. Keep the same center-hit assertions and give the
// hermetic probe a bounded budget rather than letting the runner kill a valid
// long sweep at its generic 30s default.
test.describe.configure({ timeout: 120_000 });

async function seed(page: Page) {
  await page.addInitScript(
    ({ key, serialized }) => {
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem(key, serialized);
    },
    {
      key: SAVE_KEY,
      serialized: JSON.stringify(
        sealSaveRecord({ ...createEstablishedScenarioState(12619) }),
      ),
    },
  );
}

async function assertVisibleControlsAreHitTestable(page: Page, label: string) {
  const result = await page.evaluate(() => {
    const region = document.querySelector<HTMLElement>(".app-scroll-region");
    const navigation = document.querySelector<HTMLElement>(".bottom-nav");
    const regionBox = region?.getBoundingClientRect();
    const navigationBox = navigation?.getBoundingClientRect();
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
        control.checkVisibility?.({
          checkOpacity: true,
          checkVisibilityCSS: true,
        }) !== false &&
        box.width > 0 &&
        box.height > 0
      );
    });
    const failures = controls.flatMap((control) => {
      const box = control.getBoundingClientRect();
      const centerX = box.left + box.width / 2;
      const centerY = box.top + box.height / 2;
      const hit = document.elementFromPoint(centerX, centerY);
      const hitIsInteractive =
        hit instanceof HTMLElement &&
        hit.matches(
          "button,summary,input,select,textarea,[role='button'],[role='tab']",
        );
      const clipped = Boolean(
        navigationBox && box.bottom > navigationBox.top + 1,
      );
      const outside = Boolean(
        regionBox &&
          (box.top < regionBox.top - 1 || box.bottom > regionBox.bottom + 1),
      );
      const covered = Boolean(
        hitIsInteractive && hit !== control && !control.contains(hit),
      );
      return clipped || outside || covered
        ? [
            {
              text: control.textContent?.trim().slice(0, 80) || control.tagName,
              control: control.outerHTML.slice(0, 220),
              hit: hit?.outerHTML.slice(0, 220) ?? null,
              clipped,
              outside,
              covered,
            },
          ]
        : [];
    });
    return {
      failures,
      documentOverflow: document.documentElement.scrollHeight - innerHeight,
      horizontalOverflow: document.documentElement.scrollWidth - innerWidth,
    };
  });
  const controls = page.locator(
    ".app-scroll-region button, .app-scroll-region summary, .app-scroll-region input, .app-scroll-region select",
  );
  for (let index = 0; index < (await controls.count()); index++) {
    const control = controls.nth(index);
    if (!(await control.isVisible()) || !(await control.isEnabled())) continue;
    const box = await control.boundingBox();
    if (!box || box.y + box.height > page.viewportSize()!.height) continue;
    await control.click({
      trial: true,
      timeout: 1_000,
      position: { x: box.width / 2, y: box.height / 2 },
    });
  }

  expect(result, label).toEqual({
    failures: [],
    documentOverflow: 0,
    horizontalOverflow: 0,
  });
}

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  for (const rootSize of [16, 32]) {
    test(`visible command controls are hit-testable at ${viewport.width}px/${rootSize}px`, async ({
      page,
    }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      await page.setViewportSize(viewport);
      await seed(page);
      await page.goto("/");
      if (rootSize !== 16)
        await page.evaluate((size) => {
          document.documentElement.style.fontSize = `${size}px`;
        }, rootSize);

      const failures: string[] = [];
      for (const destination of destinations) {
        await page
          .getByRole("button", { name: destination, exact: true })
          .click();
        try {
          await assertVisibleControlsAreHitTestable(
            page,
            `${destination} ${viewport.width}/${rootSize}`,
          );
        } catch (error) {
          failures.push(`${destination} ${error}`);
        }
        const pager = page.getByTestId("surface-pager");
        if ((await pager.count()) === 0) continue;
        const tabs = pager.getByRole("tab");
        for (let index = 0; index < (await tabs.count()); index++) {
          await tabs.nth(index).click();
          try {
            await assertVisibleControlsAreHitTestable(
              page,
              `${destination} page ${index + 1} ${viewport.width}/${rootSize}`,
            );
          } catch (error) {
            failures.push(`${destination} page ${index + 1} ${error}`);
          }
        }
      }
      expect(errors, `browser errors ${viewport.width}/${rootSize}`).toEqual(
        [],
      );
      expect(
        failures,
        `hit-testing failures ${viewport.width}/${rootSize}`,
      ).toEqual([]);
    });
  }
}
