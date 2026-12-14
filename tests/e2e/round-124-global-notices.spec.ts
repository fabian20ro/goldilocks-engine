import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const RECOVERY_STATUS_KEY = "goldilocks-simulation-save-recovery-status-v1";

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

const recoveryStatus = {
  formatVersion: 1 as const,
  disposition: "reset" as const,
  reason: "malformed-save",
  preserved: [],
  reset: ["the saved run"],
  nextAction:
    "Start a new run; the recovery backup is available for inspection.",
  backupCreated: true,
};

async function seedGlobalNotices(
  page: Page,
  seed: number,
  includeUpgradeNotice = false,
  dismissTutorial = true,
) {
  const state = createEstablishedScenarioState(seed);
  await page.addInitScript(
    ({ key, recoveryKey, serialized, recovery, dismissTutorial }) => {
      if (localStorage.getItem(key) === null) {
        localStorage.clear();
        if (dismissTutorial)
          localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
        localStorage.setItem(key, serialized);
        localStorage.setItem(recoveryKey, JSON.stringify(recovery));
      }
    },
    {
      key: SAVE_KEY,
      recoveryKey: RECOVERY_STATUS_KEY,
      serialized: JSON.stringify(
        sealSaveRecord({
          ...state,
          lastUpgradeNotice: includeUpgradeNotice
            ? {
                kind: "success" as const,
                message:
                  "Upgrade result remains visible while the next destination loads.",
              }
            : null,
        }),
      ),
      recovery: recoveryStatus,
      dismissTutorial,
    },
  );
}

async function assertFixedNoticeShell(
  page: Page,
  label: string,
  requireRecovery = true,
) {
  const report = await page.evaluate(() => {
    const region = document.querySelector<HTMLElement>(".app-scroll-region");
    const nav = document.querySelector<HTMLElement>(".bottom-nav");
    const recovery = document.querySelector<HTMLElement>(
      ".global-notice-layer .save-recovery-notice",
    );
    const recoveryButton = recovery?.querySelector("button");
    const upgrade = document.querySelector<HTMLElement>(".upgrade-feedback");
    const box = (element: Element | null) => {
      if (!(element instanceof HTMLElement)) return null;
      const rect = element.getBoundingClientRect();
      return {
        top: rect.top,
        right: rect.right,
        bottom: rect.bottom,
        left: rect.left,
        width: rect.width,
        height: rect.height,
      };
    };
    const navBox = box(nav);
    const recoveryBox = box(recovery);
    const recoveryButtonBox = box(recoveryButton ?? null);
    const upgradeBox = box(upgrade);
    return {
      regionHeight: region?.clientHeight ?? -1,
      regionScrollHeight: region?.scrollHeight ?? -1,
      overflowY: region ? getComputedStyle(region).overflowY : "missing",
      noticeInGameplay: Boolean(region?.querySelector(".save-recovery-notice")),
      recoveryBox,
      recoveryButtonBox,
      upgradeBox,
      noticeBelowNavigation:
        Boolean(navBox && recoveryBox) && recoveryBox!.bottom > navBox!.top + 1,
      buttonOutsideViewport:
        Boolean(recoveryButtonBox) &&
        (recoveryButtonBox!.top < 0 ||
          recoveryButtonBox!.bottom > innerHeight ||
          recoveryButtonBox!.left < 0 ||
          recoveryButtonBox!.right > innerWidth),
    };
  });
  expect(report, label).toMatchObject({
    regionScrollHeight: report.regionHeight,
    overflowY: "hidden",
    noticeInGameplay: false,
    noticeBelowNavigation: false,
    buttonOutsideViewport: false,
  });
  if (requireRecovery)
    expect(report.recoveryBox?.height ?? 0, label).toBeGreaterThan(0);
}

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  test(
    "global notices keep 44px actions at large text at " +
      viewport.width +
      "px",
    async ({ page }) => {
      await page.setViewportSize(viewport);
      await seedGlobalNotices(page, 12450 + viewport.width);
      await page.goto("/");
      await page.evaluate(() => {
        document.documentElement.style.fontSize = "32px";
      });
      await expect
        .poll(() =>
          page.evaluate(() => document.documentElement.dataset.textScale),
        )
        .toBe("large");
      await expect(page.getByTestId("save-recovery-status")).toContainText(
        "malformed save",
      );
      const dismiss = page.getByRole("button", {
        name: "Dismiss recovery note",
      });
      await expect(dismiss).toBeVisible();
      await expect(page.getByLabel("Recovery details")).toBeVisible();
      const geometry = await page.evaluate(() => {
        const notice = document.querySelector<HTMLElement>(
          ".global-notice-layer .save-recovery-notice",
        );
        const button = notice?.querySelector("button");
        const noticeBox = notice?.getBoundingClientRect();
        const buttonBox = button?.getBoundingClientRect();
        return {
          noticeHeight: noticeBox?.height ?? 0,
          buttonHeight: buttonBox?.height ?? 0,
          buttonBottom: buttonBox?.bottom ?? Infinity,
        };
      });
      expect(geometry.noticeHeight).toBeGreaterThan(0);
      expect(geometry.buttonHeight).toBeGreaterThanOrEqual(44);
      expect(geometry.buttonBottom).toBeLessThanOrEqual(viewport.height);
      await expect(page.getByTestId("save-recovery-status")).toContainText(
        "Next action:",
      );
    },
  );
}

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  test(`global notices stay truthful and outside every fixed deck at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await seedGlobalNotices(page, 12400 + viewport.width);
    await page.goto("/");

    await expect(page.getByTestId("save-recovery-status")).toContainText(
      "malformed save",
    );
    if (process.env.NOTICE_VISUAL_PROBE === "1")
      await page.screenshot({
        path: `.cache/verification/round-124-global-notices-${viewport.width}.png`,
        fullPage: false,
      });
    await expect(page.getByTestId("save-recovery-status")).toContainText(
      "Start a new run",
    );

    for (const destination of destinations) {
      await page
        .getByRole("button", { name: destination, exact: true })
        .click();
      await assertFixedNoticeShell(page, `${destination} ${viewport.width}`);
    }

    await page.reload();
    await expect(page.getByTestId("save-recovery-status")).toBeVisible();
    await expect(page.getByTestId("save-recovery-status")).toContainText(
      "the saved run",
    );
    await assertFixedNoticeShell(page, `reloaded ${viewport.width}`);

    await page.getByRole("button", { name: "Dismiss recovery note" }).click();
    await expect(page.getByTestId("save-recovery-status")).toHaveCount(0);
    await assertFixedNoticeShell(
      page,
      `dismissed recovery ${viewport.width}`,
      false,
    );

    await page.reload();
    await expect(page.getByTestId("save-recovery-status")).toHaveCount(0);
    await assertFixedNoticeShell(
      page,
      `reloaded after dismissal ${viewport.width}`,
      false,
    );
  });
}

test("recovery stays separate when an adjacent upgrade result is present", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seedGlobalNotices(page, 12499, true);
  await page.goto("/");
  await expect(page.getByTestId("save-recovery-status")).toBeVisible();
  await expect(page.getByLabel("Latest upgrade action")).toContainText(
    "next destination",
  );
  await expect(
    page.locator(".global-notice-layer .save-recovery-notice"),
  ).toBeVisible();
  await expect(
    page.locator(".app-scroll-region .save-recovery-notice"),
  ).toHaveCount(0);
});

test("recovery and first-run help remain sequentially dismissible", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await seedGlobalNotices(page, 12498, false, false);
  await page.goto("/");
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
  });
  await expect
    .poll(() => page.evaluate(() => document.documentElement.dataset.textScale))
    .toBe("large");
  await expect(page.getByTestId("quick-start")).toBeVisible();
  const recoveryDismiss = page.getByRole("button", {
    name: "Dismiss recovery note",
  });
  await expect(recoveryDismiss).toBeVisible();
  await expect
    .poll(() => recoveryDismiss.boundingBox())
    .toEqual(expect.objectContaining({ x: expect.any(Number) }));
  await recoveryDismiss.click();
  await expect(page.getByTestId("save-recovery-status")).toHaveCount(0);
  await page.getByRole("button", { name: "Dismiss tutorial" }).click();
  await expect(page.getByTestId("quick-start")).toHaveCount(0);
});
