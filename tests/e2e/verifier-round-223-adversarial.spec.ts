import { expect, test, type Page } from "@playwright/test";
import {
  applyCommand,
  createInitialState,
  sealSaveRecord,
  tick,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const FOCUS_KEY = "goldilocks-investment-focus-v1";

function establishedFundingState() {
  let state = createInitialState(223_001);
  state = applyCommand(state, { type: "QUEUE_JOBS", count: 1 });
  state = tick(state, 60);
  state = { ...state, resources: { ...state.resources, money: 10 } };
  state = applyCommand(state, {
    type: "BUY_MODULE",
    moduleId: "precision-cleaner",
  });
  state = applyCommand(state, {
    type: "PLACE_MODULE",
    moduleId: "precision-cleaner",
    slotId: "prepare",
  });
  for (let index = 0; index < 3; index += 1) {
    state = applyCommand(state, { type: "QUEUE_JOBS", count: 1 });
    state = tick(state, 60);
  }
  return state;
}

async function assertFixedDeck(page: Page) {
  const report = await page.evaluate(() => {
    const region = document.querySelector<HTMLElement>(".app-scroll-region")!;
    const nav = document.querySelector<HTMLElement>(".bottom-nav")!;
    const navTop = nav.getBoundingClientRect().top;
    const controls = [
      ...document.querySelectorAll<HTMLElement>(
        ".app-scroll-region button, .app-scroll-region summary",
      ),
    ].filter((control) => {
      if (control.closest(".header-settings, .simulation-context"))
        return false;
      const style = getComputedStyle(control);
      const box = control.getBoundingClientRect();
      return (
        style.display !== "none" &&
        style.visibility !== "hidden" &&
        box.width > 0 &&
        box.height > 0
      );
    });
    return {
      failures: controls.flatMap((control) => {
        const box = control.getBoundingClientRect();
        const hit = document.elementFromPoint(
          box.left + box.width / 2,
          box.top + box.height / 2,
        );
        const covered =
          hit instanceof HTMLElement &&
          hit.matches("button,summary,[role='button'],[role='tab']") &&
          hit !== control &&
          !control.contains(hit);
        return box.bottom > navTop + 1 || covered
          ? [
              {
                text: control.textContent?.trim(),
                bottom: box.bottom,
                navTop,
                covered,
              },
            ]
          : [];
      }),
      regionOverflow: region.scrollHeight - region.clientHeight,
      documentOverflow: document.documentElement.scrollWidth - innerWidth,
    };
  });
  expect(report).toEqual({
    failures: [],
    regionOverflow: 0,
    documentOverflow: 0,
  });
}

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  for (const largeText of [false, true]) {
    test(`post-onboarding funding shortcut keeps the fixed Jobs deck reachable at ${viewport.width}px/${largeText ? "200%" : "100%"}`, async ({
      browser,
    }) => {
      const context = await browser.newContext({ viewport });
      await context.addInitScript(
        ({ key, focusKey, serialized }) => {
          localStorage.setItem(key, serialized);
          localStorage.setItem(focusKey, "raise-capacity");
          localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
        },
        {
          key: SAVE_KEY,
          focusKey: FOCUS_KEY,
          serialized: JSON.stringify(
            sealSaveRecord(
              establishedFundingState() as unknown as Record<string, unknown>,
            ),
          ),
        },
      );
      const page = await context.newPage();
      await page.goto("/", { waitUntil: "domcontentloaded" });
      try {
        await expect(page.getByTestId("opening-run-cue")).toBeVisible();
        if (largeText) {
          await page.evaluate(() => {
            document.documentElement.style.fontSize = "32px";
          });
          await expect
            .poll(() =>
              page.evaluate(() => document.documentElement.dataset.textScale),
            )
            .toBe("large");
        }
        await page.getByRole("button", { name: "Jobs", exact: true }).click();
        await page.getByTestId("surface-pager").getByRole("tab").nth(0).click();
        await expect(
          page.getByTestId("opening-funding-shortcut"),
        ).toBeVisible();
        await expect(
          page.getByRole("button", { name: /Clear waiting tasks/ }),
        ).toBeVisible();
        await assertFixedDeck(page);
      } finally {
        await context.close();
      }
    });
  }
}
