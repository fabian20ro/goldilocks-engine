import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const STATUS_KEY = "goldilocks-simulation-save-recovery-status-v1";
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

async function seedEstablished(page: Page) {
  await page.addInitScript(
    ({ saveKey, save }) => {
      localStorage.clear();
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem(saveKey, save);
    },
    {
      saveKey: SAVE_KEY,
      save: JSON.stringify(
        sealSaveRecord({ ...createEstablishedScenarioState(12831) }),
      ),
    },
  );
}

async function assertDeck(page: Page, label: string) {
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
      const interactive =
        hit instanceof HTMLElement &&
        hit.matches("button,summary,input,select,[role='button'],[role='tab']");
      const outside =
        regionBox &&
        (box.top < regionBox.top - 1 || box.bottom > regionBox.bottom + 1);
      const covered = Boolean(
        interactive && hit !== control && !control.contains(hit),
      );
      return outside || covered || box.bottom > navTop + 1
        ? [
            {
              text: control.textContent?.trim().slice(0, 60) || control.tagName,
              outside,
              covered,
              bottom: box.bottom,
              navTop,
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

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  for (const rootSize of [16, 32]) {
    test(`independent fixed-deck boundary ${viewport.width}/${rootSize}`, async ({
      page,
    }) => {
      test.setTimeout(120_000);
      await page.setViewportSize(viewport);
      await seedEstablished(page);
      await page.goto("/");
      await page.evaluate((size) => {
        document.documentElement.style.fontSize = `${size}px`;
      }, rootSize);
      await expect
        .poll(() =>
          page.evaluate(() => document.documentElement.dataset.textScale),
        )
        .toBe(rootSize === 32 ? "large" : "normal");

      for (const destination of destinations) {
        await page
          .getByRole("button", { name: destination, exact: true })
          .click();
        await assertDeck(page, `${destination} ${viewport.width}/${rootSize}`);
        const pager = page.getByTestId("surface-pager");
        if (!(await pager.count())) continue;
        const tabs = pager.getByRole("tab");
        for (let index = 0; index < (await tabs.count()); index += 1) {
          await tabs.nth(index).click();
          await assertDeck(
            page,
            `${destination} page ${index + 1} ${viewport.width}/${rootSize}`,
          );
        }
      }
    });
  }
}

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  test(`independent recovery copy boundary survives reload ${viewport.width}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.addInitScript(
      ({ saveKey, statusKey, save, status }) => {
        localStorage.clear();
        localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
        localStorage.setItem(saveKey, save);
        localStorage.setItem(statusKey, JSON.stringify(status));
      },
      {
        saveKey: SAVE_KEY,
        statusKey: STATUS_KEY,
        save: JSON.stringify(
          sealSaveRecord({ ...createEstablishedScenarioState(12832) }),
        ),
        status: {
          formatVersion: 1,
          disposition: "reset",
          reason: "\n\t" + "tampered copy ".repeat(1800),
          preserved: ["preserved\n".repeat(800)],
          reset: ["reset\t".repeat(800)],
          nextAction: "recover\n".repeat(800),
          backupCreated: true,
        },
      },
    );
    await page.goto("/");
    const notice = page.getByTestId("save-recovery-status");
    await expect(notice).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Dismiss recovery note" }),
    ).toBeVisible();
    await assertDeck(page, `recovery ${viewport.width}`);
    await page.getByRole("button", { name: "Research", exact: true }).click();
    await page.reload();
    await expect(
      page.getByRole("button", { name: "Research", exact: true }),
    ).toBeVisible();
    await assertDeck(page, `reloaded recovery ${viewport.width}`);
  });
}
