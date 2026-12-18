import { mkdir } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import {
  createInitialState,
  sealSimulationState,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const TUTORIAL_KEY = "goldilocks-quick-start-dismissed-v1";
const SEED_MARKER = "round-151-specialization-seeded";
const CAPTURE_DIR = "output/playwright/round-151";

function readyState(): string {
  const state = createInitialState(151_101);
  return JSON.stringify(
    sealSimulationState({
      ...state,
      career: {
        ...state.career,
        schedule: {
          ...state.career.schedule,
          day: 4,
          completedEvenings: 3,
        },
      },
    }),
  );
}

async function seed(page: Page): Promise<void> {
  await page.addInitScript(
    ({ marker, save, saveKey, tutorialKey }) => {
      if (sessionStorage.getItem(marker) === "1") return;
      localStorage.setItem(saveKey, save);
      localStorage.setItem(tutorialKey, "true");
      sessionStorage.setItem(marker, "1");
    },
    {
      marker: SEED_MARKER,
      save: readyState(),
      saveKey: SAVE_KEY,
      tutorialKey: TUTORIAL_KEY,
    },
  );
}

async function openCareer(page: Page): Promise<void> {
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Career", exact: true })
    .click();
  await page.getByTestId("surface-pager").getByRole("tab").first().click();
  await expect(page.getByTestId("career-specialization-banner")).toBeVisible();
}

async function expectNoViewportOverflow(page: Page): Promise<void> {
  expect(
    await page.evaluate(() => {
      const surface = document.querySelector(".career-strategy-overlay");
      if (!surface) return true;
      const surfaceRect = surface.getBoundingClientRect();
      if (surfaceRect.left < -1 || surfaceRect.right > window.innerWidth + 1)
        return true;
      const offender = [...surface.querySelectorAll("*")].find((element) => {
        const rect = element.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return false;
        return (
          rect.right > surfaceRect.right + 1 || rect.left < surfaceRect.left - 1
        );
      });
      return offender
        ? offender.tagName + "." + (offender.className ?? "")
        : false;
    }),
  ).toBe(false);
}

test.describe("round 151 Career specialization", () => {
  test.beforeAll(async () => {
    await mkdir(CAPTURE_DIR, { recursive: true });
  });

  test("previews safely, commits once, and persists through reload and Plan 3 nights", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    await seed(page);
    await openCareer(page);

    await page.getByRole("button", { name: "Choose your path" }).click();
    const chooser = page.getByTestId("career-specialization-panel");
    await expect(chooser).toBeVisible();
    await expect(
      chooser.getByTestId("career-specialization-confirm"),
    ).toBeDisabled();
    await chooser
      .getByTestId("career-specialization-competition-specialist")
      .click();
    await expect(chooser).toContainText("3-night cash");
    await chooser.getByTestId("career-specialization-cancel").click();
    expect(
      await page.evaluate(
        (key) => JSON.parse(localStorage.getItem(key)!).career.specialization,
        SAVE_KEY,
      ),
    ).toBeNull();

    await page.getByRole("button", { name: "Choose your path" }).click();
    const reopened = page.getByTestId("career-specialization-panel");
    await reopened
      .getByTestId("career-specialization-product-specialist")
      .click();
    await reopened.getByTestId("career-specialization-confirm").click();
    await expect
      .poll(() =>
        page.evaluate(
          (key) => JSON.parse(localStorage.getItem(key)!).career.specialization,
          SAVE_KEY,
        ),
      )
      .toBe("product-specialist");
    await expect(
      page.getByTestId("career-specialization-banner"),
    ).toContainText("Product studio");

    await page.reload();
    await openCareer(page);
    await page.getByTestId("surface-pager").getByRole("tab").nth(2).click();
    const disclosure = page.locator(
      'summary[aria-label="Show Career progress and route actions"]',
    );
    await disclosure.click();
    await page.getByRole("button", { name: "Plan 3 nights" }).click();
    await expect(page.getByTestId("career-strategy-panel")).toContainText(
      "Product studio",
    );
    await expect(page.getByTestId("career-strategy-panel")).toContainText(
      "+20% build",
    );
    await page.screenshot({
      path: CAPTURE_DIR + "/confirmed-393.png",
      animations: "disabled",
    });
  });

  test("keeps all path choices and confirmation reachable at 320px and 200% text", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 693 });
    await seed(page);
    await openCareer(page);
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
      document.documentElement.dataset.textScale = "large";
    });
    await page.getByRole("button", { name: "Choose your path" }).click();
    const chooser = page.getByTestId("career-specialization-panel");
    await expect(chooser).toBeVisible();
    await expect(
      chooser.getByTestId("career-specialization-freelance-specialist"),
    ).toBeVisible();
    await expect(
      chooser.getByTestId("career-specialization-competition-specialist"),
    ).toBeVisible();
    await expect(
      chooser.getByTestId("career-specialization-product-specialist"),
    ).toBeVisible();
    await expectNoViewportOverflow(page);
    const box = await chooser.boundingBox();
    expect(box?.width).toBeLessThanOrEqual(320);
    const scrolling = await chooser.evaluate((element) => ({
      scrollHeight: element.scrollHeight,
      clientHeight: element.clientHeight,
    }));
    expect(scrolling.scrollHeight).toBeLessThanOrEqual(
      scrolling.clientHeight + 1,
    );
    await page.screenshot({
      path: CAPTURE_DIR + "/chooser-320-large.png",
      animations: "disabled",
    });
  });
});
