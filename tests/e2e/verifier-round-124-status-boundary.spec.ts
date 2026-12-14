import { expect, test } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const STATUS_KEY = "goldilocks-simulation-save-recovery-status-v1";

const longText = "recovery detail ".repeat(900);
const status = {
  formatVersion: 1,
  disposition: "reset",
  reason: longText,
  preserved: [longText, longText],
  reset: [longText, longText],
  nextAction: longText,
  backupCreated: true,
};

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  test(`tampered recovery copy stays bounded at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.addInitScript(
      ({ saveKey, statusKey, save, recovery }) => {
        localStorage.clear();
        localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
        localStorage.setItem(saveKey, save);
        localStorage.setItem(statusKey, JSON.stringify(recovery));
      },
      {
        save: JSON.stringify(
          sealSaveRecord({ ...createEstablishedScenarioState(12470) }),
        ),
        saveKey: SAVE_KEY,
        statusKey: STATUS_KEY,
        recovery: status,
      },
    );
    await page.goto("/");
    await expect(page.getByTestId("save-recovery-status")).toBeVisible();
    const report = await page.evaluate(() => {
      const region = document.querySelector<HTMLElement>(".app-scroll-region");
      const notice = document.querySelector<HTMLElement>(
        ".global-notice-layer .save-recovery-notice",
      );
      const button = notice?.querySelector("button");
      const noticeBox = notice?.getBoundingClientRect();
      const buttonBox = button?.getBoundingClientRect();
      const nav = document.querySelector<HTMLElement>(".bottom-nav");
      const navBox = nav?.getBoundingClientRect();
      return {
        regionOverflow:
          (region?.scrollHeight ?? 0) - (region?.clientHeight ?? 0),
        noticeBottom: noticeBox?.bottom ?? Infinity,
        navTop: navBox?.top ?? -Infinity,
        buttonHeight: buttonBox?.height ?? 0,
        buttonBottom: buttonBox?.bottom ?? Infinity,
        documentOverflow: document.documentElement.scrollWidth - innerWidth,
      };
    });
    expect(report.regionOverflow).toBeLessThanOrEqual(0);
    expect(report.noticeBottom).toBeLessThanOrEqual(report.navTop);
    expect(report.buttonHeight).toBeGreaterThanOrEqual(44);
    expect(report.buttonBottom).toBeLessThanOrEqual(viewport.height);
    expect(report.documentOverflow).toBeLessThanOrEqual(0);
  });
}
