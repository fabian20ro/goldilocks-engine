import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const DUEL_KEY = "goldilocks-rival-duels-v1";
const PRESET_KEY = "goldilocks-pipeline-presets-v2";

async function seed(page: Page) {
  const state = createEstablishedScenarioState(252);
  await page.addInitScript(
    ({ saveKey, value }) => {
      localStorage.setItem(saveKey, value);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      if (!sessionStorage.getItem("round-252-duel-seeded")) {
        localStorage.removeItem("goldilocks-rival-duels-v1");
        sessionStorage.setItem("round-252-duel-seeded", "true");
      }
    },
    {
      saveKey: SAVE_KEY,
      value: JSON.stringify(
        sealSaveRecord(state as unknown as Record<string, unknown>),
      ),
    },
  );
}

async function openDuels(page: Page, width = 393) {
  await page.setViewportSize({ width, height: 742 });
  await page.goto("/");
  await page.getByRole("button", { name: "Career", exact: true }).click();
  await page.locator('button[aria-label="Career section 10"]').click();
  await page.locator('summary[aria-label="Show Rival duels"]').click();
}

test("starts a deterministic Oren race without touching the live simulation", async ({
  page,
}) => {
  await seed(page);
  await openDuels(page);
  const panel = page.getByTestId("rival-duels-panel");
  await expect(panel).toContainText("Finish the same 20 jobs first");
  await expect(panel.getByTestId("duel-start")).toBeEnabled();
  await test.info().attach("rival-duel-entry-393", {
    body: await page.screenshot(),
    contentType: "image/png",
  });
  await page.screenshot({
    path: "output/playwright/round-252-duels/entry-393.png",
  });
  const before = await page.evaluate((key) => {
    const save = JSON.parse(localStorage.getItem(key) ?? "null");
    return {
      jobs: save?.jobs,
      money: save?.resources?.money,
      reputation: save?.resources?.reputation,
      performance: save?.meta?.performance,
      challenges: save?.meta?.challenges,
      ledger: save?.ledger,
      lastSettlement: save?.lastSettlement,
    };
  }, SAVE_KEY);
  await panel.getByTestId("duel-start").click();
  await expect(panel.getByTestId("duel-race")).toBeVisible();
  await expect(panel.getByTestId("duel-race")).toContainText("Same workload");
  await expect(panel.getByTestId("duel-player-avatar")).toHaveAttribute(
    "aria-label",
    "Your equipped rig",
  );
  await expect(
    panel.locator(".rival-duel-lane.rival .relationship-portrait"),
  ).toHaveAttribute("aria-label", "Oren Vale portrait");
  await expect(
    panel.getByTestId("duel-race").locator(".rival-duel-meter"),
  ).toHaveCount(2);
  await page.waitForTimeout(450);
  await test.info().attach("rival-duel-race-393", {
    body: await page.screenshot(),
    contentType: "image/png",
  });
  await page.screenshot({
    path: "output/playwright/round-252-duels/race-393.png",
  });
  await page.waitForTimeout(7400);
  await expect(panel.getByTestId("duel-result")).toBeVisible({ timeout: 3000 });
  await test.info().attach("rival-duel-result-393", {
    body: await page.screenshot(),
    contentType: "image/png",
  });
  await page.screenshot({
    path: "output/playwright/round-252-duels/result-393.png",
  });
  const after = await page.evaluate((key) => {
    const save = JSON.parse(localStorage.getItem(key) ?? "null");
    return {
      jobs: save?.jobs,
      money: save?.resources?.money,
      reputation: save?.resources?.reputation,
      performance: save?.meta?.performance,
      challenges: save?.meta?.challenges,
      ledger: save?.ledger,
      lastSettlement: save?.lastSettlement,
    };
  }, SAVE_KEY);
  expect(after).toEqual(before);
  await expect(page.getByTestId("duel-rematch")).toBeVisible();
});

test("keeps a cleared trophy and opens the next level after a rematch result", async ({
  page,
}) => {
  await seed(page);
  await page.addInitScript(
    ({ key }) => {
      localStorage.setItem(
        key,
        JSON.stringify({
          version: 1,
          wins: { oren: 1, sana: 0 },
          clearedLevels: { oren: [1], sana: [] },
          trophies: { oren: 1, sana: 0 },
          rivalryPoints: 1,
          results: [],
          active: null,
        }),
      );
    },
    { key: DUEL_KEY },
  );
  await openDuels(page);
  const panel = page.getByTestId("rival-duels-panel");
  await panel.getByTestId("duel-level-oren-2").click();
  await expect(panel.getByTestId("duel-start")).toContainText("Level 2");
  await panel.getByTestId("duel-start").click();
  await expect(panel.getByTestId("duel-race")).toBeVisible();
  await page.waitForTimeout(7400);
  await expect(panel.getByTestId("duel-result")).toBeVisible({ timeout: 3000 });
  await panel.getByTestId("duel-rematch").click();
  await expect(panel.getByTestId("duel-start")).toBeVisible();
  await expect(panel).toContainText("Already cleared");
  await expect(page.getByTestId("duel-trophy-count")).toContainText("troph");
  await page.reload();
  await page.getByRole("button", { name: "Career", exact: true }).click();
  await page.locator('button[aria-label="Career section 10"]').click();
  await page.locator('summary[aria-label="Show Rival duels"]').click();
  await expect(page.getByTestId("duel-trophy-count")).toContainText(
    "1 insight",
  );
});

test("renders Sana with the equipped rig in a distinct race lane", async ({
  page,
}) => {
  await seed(page);
  await openDuels(page);
  const panel = page.getByTestId("rival-duels-panel");
  await panel.getByTestId("duel-rival-sana").click();
  await panel.getByTestId("duel-start").click();
  await expect(panel.getByTestId("duel-race")).toBeVisible();
  await page.waitForTimeout(450);
  await expect(panel.getByTestId("duel-player-avatar")).toBeVisible();
  const meterWidths = await panel
    .locator(".rival-duel-meter")
    .evaluateAll((meters) =>
      meters.map((meter) => {
        const track = meter.getBoundingClientRect();
        const fill = meter.querySelector("i")?.getBoundingClientRect();
        return { fill: fill?.width ?? 0, track: track.width };
      }),
    );
  expect(meterWidths.every(({ fill, track }) => fill > 0 && fill < track)).toBe(
    true,
  );
  await expect(
    panel.locator(".rival-duel-lane.rival .relationship-portrait"),
  ).toHaveAttribute("aria-label", "Sana Reyes portrait");
  await test.info().attach("rival-duel-sana-race-393", {
    body: await page.screenshot(),
    contentType: "image/png",
  });
  await page.screenshot({
    path: "output/playwright/round-252-duels/sana-race-393.png",
  });
});

test("shows the permanent reward cap after both five-level series", async ({
  page,
}) => {
  await seed(page);
  await page.addInitScript(
    ({ key }) =>
      localStorage.setItem(
        key,
        JSON.stringify({
          version: 1,
          wins: { oren: 5, sana: 5 },
          clearedLevels: {
            oren: [1, 2, 3, 4, 5],
            sana: [1, 2, 3, 4, 5],
          },
          trophies: { oren: 5, sana: 5 },
          rivalryPoints: 10,
          results: [],
          active: null,
        }),
      ),
    { key: DUEL_KEY },
  );
  await openDuels(page);
  const panel = page.getByTestId("rival-duels-panel");
  await expect(panel).toContainText("reliability prep capped at +5%");
  await expect(panel).not.toContainText("First clear · +1%");
});

test("uses an owned preset in prep and returns from Build Lab after a loss", async ({
  page,
}) => {
  await seed(page);
  const state = createEstablishedScenarioState(25208);
  await page.addInitScript(
    ({ key, preset }) => localStorage.setItem(key, JSON.stringify([preset])),
    {
      key: PRESET_KEY,
      preset: {
        id: "slow-duel-preset",
        name: "Slow duel test",
        slots: state.slots,
        hardwareId: state.hardwareId,
        workloadId: state.workloadId,
        branchEnabled: state.branchEnabled,
        computeAllocation: 25,
        memoryReserve: state.memoryReserve,
        activeExpansionId: state.activeExpansionId,
        modelTierId: state.career.activeModelTierId,
        quantization: state.career.quantization,
        careerSpecialization: state.career.specialization,
      },
    },
  );
  await openDuels(page);
  const panel = page.getByTestId("rival-duels-panel");
  await panel.getByTestId("duel-build-select").selectOption("slow-duel-preset");
  await expect(panel.getByTestId("duel-build-select")).toHaveValue(
    "slow-duel-preset",
  );
  await panel.getByTestId("duel-start").click();
  await page.waitForTimeout(7400);
  await expect(panel.getByTestId("duel-result")).toHaveClass(/lost/, {
    timeout: 3000,
  });
  await panel.getByTestId("duel-open-build-lab").click();
  await expect(page.getByTestId("duel-build-lab-return")).toBeVisible();
  await page.getByTestId("return-to-duels").click();
  await expect(page.getByTestId("rival-duels-panel")).toBeVisible();
  await expect(page.getByTestId("duel-result")).toContainText("Rival takes");
});

test("malformed duel memory recovers without hiding Career", async ({
  page,
}) => {
  await seed(page);
  await page.addInitScript(
    ({ key }) => localStorage.setItem(key, "{malformed"),
    { key: DUEL_KEY },
  );
  await openDuels(page);
  await expect(page.getByTestId("rival-duels-panel")).toContainText(
    "Oren duel",
  );
  await expect(page.getByTestId("duel-trophy-count")).toContainText(
    "0 insight",
  );
});

test("resumes an active duel after reload while the browser is offline", async ({
  page,
  context,
}) => {
  await seed(page);
  await openDuels(page);
  const panel = page.getByTestId("rival-duels-panel");
  await panel.getByTestId("duel-start").click();
  await expect(panel.getByTestId("duel-race")).toBeVisible();
  await page.waitForTimeout(350);

  await page.reload();
  await page.getByRole("button", { name: "Career", exact: true }).click();
  await page.locator('button[aria-label="Career section 10"]').click();
  await page.locator('summary[aria-label="Show Rival duels"]').click();
  const resumed = page.getByTestId("rival-duels-panel");
  await expect(resumed.getByTestId("duel-race")).toBeVisible();
  await context.setOffline(true);
  try {
    await page.waitForTimeout(7400);
    await expect(resumed.getByTestId("duel-result")).toBeVisible({
      timeout: 3000,
    });
  } finally {
    await context.setOffline(false);
  }
});

test("keeps entry and result controls within the portrait deck at 320px", async ({
  page,
}) => {
  await seed(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openDuels(page, 320);
  const panel = page.getByTestId("rival-duels-panel");
  await expect(panel.getByTestId("duel-start")).toBeVisible();

  const entryGeometry = await page.evaluate(() => {
    const root = document.documentElement;
    const panel = document.querySelector<HTMLElement>(
      '[data-testid="rival-duels-panel"]',
    );
    if (!panel) return null;
    const rect = panel.getBoundingClientRect();
    return {
      viewportWidth: root.clientWidth,
      bodyWidth: document.body.scrollWidth,
      left: rect.left,
      right: rect.right,
      bottom: rect.bottom,
    };
  });
  expect(entryGeometry).not.toBeNull();
  expect(entryGeometry!.bodyWidth).toBeLessThanOrEqual(
    entryGeometry!.viewportWidth,
  );
  expect(entryGeometry!.left).toBeGreaterThanOrEqual(0);
  expect(entryGeometry!.right).toBeLessThanOrEqual(
    entryGeometry!.viewportWidth,
  );

  await panel.getByTestId("duel-rival-sana").focus();
  await page.keyboard.press("Enter");
  await expect(panel.getByTestId("duel-start")).toContainText("Sana");
  await panel.getByTestId("duel-start").click();
  await expect(panel.getByTestId("duel-race")).toBeVisible();
  await expect(panel.locator(".rival-duel-meter i").first()).toHaveCSS(
    "transition-property",
    "none",
  );
  await page.waitForTimeout(7400);
  await expect(panel.getByTestId("duel-result")).toBeVisible({ timeout: 3000 });
  const resultGeometry = await page.evaluate(() => {
    const result = document.querySelector<HTMLElement>(
      '[data-testid="duel-result"]',
    );
    const action = document.querySelector<HTMLElement>(
      '[data-testid="duel-rematch"]',
    );
    if (!result || !action) return null;
    const resultRect = result.getBoundingClientRect();
    const actionRect = action.getBoundingClientRect();
    let clippingAncestor: HTMLElement | null = null;
    let ancestor = result.parentElement;
    while (ancestor) {
      const style = getComputedStyle(ancestor);
      if (
        ancestor.contains(action) &&
        (style.overflowY === "hidden" || style.overflowY === "clip")
      ) {
        clippingAncestor = ancestor;
        break;
      }
      ancestor = ancestor.parentElement;
    }
    return {
      resultBottom: resultRect.bottom,
      actionBottom: actionRect.bottom,
      viewportBottom: document.documentElement.clientHeight,
      clipped: Boolean(
        clippingAncestor &&
          actionRect.bottom >
            clippingAncestor.getBoundingClientRect().bottom + 1,
      ),
    };
  });
  expect(resultGeometry).not.toBeNull();
  expect(resultGeometry!.actionBottom).toBeLessThanOrEqual(
    resultGeometry!.viewportBottom,
  );
  expect(resultGeometry!.clipped).toBe(false);
  await test.info().attach("rival-duel-result-320-reduced-motion", {
    body: await page.screenshot(),
    contentType: "image/png",
  });
});

test("keeps the duel action reachable at 200% root text size", async ({
  page,
}) => {
  await seed(page);
  await openDuels(page, 393);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });
  const panel = page.getByTestId("rival-duels-panel");
  const prepControls = [
    "duel-rival-oren",
    "duel-rival-sana",
    "duel-level-oren-1",
    "duel-level-oren-2",
    "duel-level-oren-3",
    "duel-level-oren-4",
    "duel-level-oren-5",
    "duel-build-select",
    "duel-start",
    "duel-open-build-lab",
  ];
  for (const testId of prepControls)
    await expect(panel.getByTestId(testId)).toBeVisible();
  const prepGeometry = await page.evaluate((ids) => {
    const viewport = {
      width: document.documentElement.clientWidth,
      height: document.documentElement.clientHeight,
    };
    const scrollRegion =
      document.querySelector<HTMLElement>(".app-scroll-region");
    const page = document.querySelector<HTMLElement>(".surface-pager-page");
    return {
      viewport,
      scrollTop: scrollRegion?.scrollTop ?? 0,
      pageFits: page ? page.scrollHeight <= page.clientHeight + 1 : false,
      controls: ids.map((testId) => {
        const element = document.querySelector<HTMLElement>(
          `[data-testid="${testId}"]`,
        );
        if (!element) return { testId, missing: true };
        const rect = element.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        const hit = document.elementFromPoint(x, y);
        return {
          testId,
          missing: false,
          top: rect.top,
          bottom: rect.bottom,
          left: rect.left,
          right: rect.right,
          width: rect.width,
          height: rect.height,
          hit: Boolean(hit && (hit === element || element.contains(hit))),
        };
      }),
    };
  }, prepControls);
  expect(prepGeometry.scrollTop).toBe(0);
  expect(prepGeometry.pageFits).toBe(true);
  for (const control of prepGeometry.controls) {
    expect(control.missing).toBe(false);
    expect(control.width).toBeGreaterThanOrEqual(40);
    expect(control.height).toBeGreaterThanOrEqual(40);
    expect(control.top).toBeGreaterThanOrEqual(0);
    expect(control.bottom).toBeLessThanOrEqual(prepGeometry.viewport.height);
    expect(control.left).toBeGreaterThanOrEqual(0);
    expect(control.right).toBeLessThanOrEqual(prepGeometry.viewport.width);
    expect(control.hit).toBe(true);
  }

  // Hit-test both rival cards before starting the actual round.
  for (const testId of ["duel-rival-sana", "duel-rival-oren"]) {
    const box = await panel.getByTestId(testId).boundingBox();
    expect(box).not.toBeNull();
    await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2);
  }
  const start = panel.getByTestId("duel-start");
  await expect(start).toContainText("Oren");
  await start.click();
  await expect(panel.getByTestId("duel-race")).toBeVisible();
  await page.waitForTimeout(7400);
  await expect(panel.getByTestId("duel-result")).toBeVisible({ timeout: 3000 });
  for (const testId of [
    "duel-rematch",
    "duel-open-build-lab",
    "duel-next-level",
  ])
    await expect(panel.getByTestId(testId)).toBeVisible();
  const resultGeometry = await page.evaluate(
    (ids) => {
      const viewport = {
        width: document.documentElement.clientWidth,
        height: document.documentElement.clientHeight,
      };
      return ids.map((testId) => {
        const element = document.querySelector<HTMLElement>(
          `[data-testid="${testId}"]`,
        );
        if (!element) return { testId, missing: true };
        const rect = element.getBoundingClientRect();
        const hit = document.elementFromPoint(
          rect.left + rect.width / 2,
          rect.top + rect.height / 2,
        );
        return {
          testId,
          missing: false,
          top: rect.top,
          bottom: rect.bottom,
          left: rect.left,
          right: rect.right,
          width: rect.width,
          height: rect.height,
          hit: Boolean(hit && (hit === element || element.contains(hit))),
          viewportWidth: viewport.width,
          viewportHeight: viewport.height,
        };
      });
    },
    ["duel-rematch", "duel-open-build-lab", "duel-next-level"],
  );
  for (const control of resultGeometry) {
    expect(control.missing).toBe(false);
    expect(control.width).toBeGreaterThanOrEqual(40);
    expect(control.height).toBeGreaterThanOrEqual(40);
    expect(control.top).toBeGreaterThanOrEqual(0);
    expect(control.bottom).toBeLessThanOrEqual(control.viewportHeight ?? 0);
    expect(control.left).toBeGreaterThanOrEqual(0);
    expect(control.right).toBeLessThanOrEqual(control.viewportWidth ?? 0);
    expect(control.hit).toBe(true);
  }
  await page.screenshot({
    path: "output/playwright/round-252-duels/large-393.png",
  });
});

test("keeps both race lanes, footer, and prep action inside every clipper", async ({
  page,
}) => {
  for (const width of [320, 393]) {
    for (const largeText of [false, true]) {
      await seed(page);
      await page.setViewportSize({ width, height: width === 320 ? 693 : 742 });
      await page.goto("/");
      await page.evaluate((key) => localStorage.removeItem(key), DUEL_KEY);
      if (largeText) {
        await page.evaluate(() => {
          document.documentElement.style.fontSize = "200%";
          document.documentElement.dataset.textScale = "large";
        });
      }
      await page.getByRole("button", { name: "Career", exact: true }).click();
      await page.locator('button[aria-label="Career section 10"]').click();
      await page.locator('summary[aria-label="Show Rival duels"]').click();
      const panel = page.getByTestId("rival-duels-panel");
      const prep = panel.getByTestId("duel-open-build-lab");
      await expect(prep).toBeVisible();
      const prepGeometry = await prep.evaluate((element) => {
        const clippingAncestors = [];
        let ancestor = element.parentElement;
        while (ancestor) {
          const style = getComputedStyle(ancestor);
          if (
            [style.overflowX, style.overflowY].some((value) =>
              ["hidden", "clip"].includes(value),
            )
          ) {
            const rect = ancestor.getBoundingClientRect();
            clippingAncestors.push({
              selector: ancestor.className || ancestor.tagName,
              top: rect.top,
              bottom: rect.bottom,
              left: rect.left,
              right: rect.right,
            });
          }
          ancestor = ancestor.parentElement;
        }
        const rect = element.getBoundingClientRect();
        return {
          rect: {
            top: rect.top,
            bottom: rect.bottom,
            left: rect.left,
            right: rect.right,
          },
          clippingAncestors,
        };
      });
      expect(
        prepGeometry.clippingAncestors.every(
          (ancestor) =>
            prepGeometry.rect.top >= ancestor.top - 1 &&
            prepGeometry.rect.bottom <= ancestor.bottom + 1 &&
            prepGeometry.rect.left >= ancestor.left - 1 &&
            prepGeometry.rect.right <= ancestor.right + 1,
        ),
      ).toBe(true);

      await panel.getByTestId("duel-start").click();
      const race = panel.getByTestId("duel-race");
      await expect(race).toBeVisible();
      await page.waitForTimeout(450);
      await expect(race.locator(".rival-duel-lane")).toHaveCount(2);
      await expect(race.locator(":scope > small")).toContainText(
        "Same workload",
      );
      await expect(race.locator(":scope > small")).toContainText(
        "locked quote",
      );
      await expect(race.locator(":scope > small")).toContainText(/\d+s/);
      const raceGeometry = await race.evaluate((element) => {
        const clippingAncestors = [];
        let ancestor = element.parentElement;
        while (ancestor) {
          const style = getComputedStyle(ancestor);
          if (
            [style.overflowX, style.overflowY].some((value) =>
              ["hidden", "clip"].includes(value),
            )
          ) {
            const rect = ancestor.getBoundingClientRect();
            clippingAncestors.push({
              selector: ancestor.className || ancestor.tagName,
              top: rect.top,
              bottom: rect.bottom,
              left: rect.left,
              right: rect.right,
            });
          }
          ancestor = ancestor.parentElement;
        }
        const inspected = [
          ...element.querySelectorAll(".rival-duel-lane"),
          element.querySelector(":scope > small"),
        ].map((item) => {
          const rect = item!.getBoundingClientRect();
          return {
            top: rect.top,
            bottom: rect.bottom,
            left: rect.left,
            right: rect.right,
          };
        });
        return { inspected, clippingAncestors };
      });
      expect(raceGeometry.inspected).toHaveLength(3);
      for (const rect of raceGeometry.inspected) {
        const withinClippingAncestors = raceGeometry.clippingAncestors.every(
          (ancestor) =>
            rect.top >= ancestor.top - 1 &&
            rect.bottom <= ancestor.bottom + 1 &&
            rect.left >= ancestor.left - 1 &&
            rect.right <= ancestor.right + 1,
        );
        expect(
          withinClippingAncestors,
          `${width}px/${largeText ? "large" : "normal"}: ${JSON.stringify({ rect, ancestors: raceGeometry.clippingAncestors })}`,
        ).toBe(true);
      }
      const deck = await page.evaluate(() => {
        const pageElement = document.querySelector<HTMLElement>(
          ".surface-pager-page:has(.rival-duels-panel)",
        );
        const region =
          document.querySelector<HTMLElement>(".app-scroll-region");
        return {
          pageFits: Boolean(
            pageElement &&
              pageElement.scrollHeight <= pageElement.clientHeight + 1,
          ),
          regionTop: region?.scrollTop ?? -1,
          documentFits:
            document.documentElement.scrollHeight <= innerHeight + 1,
        };
      });
      expect(deck).toEqual({
        pageFits: true,
        regionTop: 0,
        documentFits: true,
      });
    }
  }
});

test("rematches the exact rounded contest after changing builds", async ({
  page,
}) => {
  await seed(page);
  const state = createEstablishedScenarioState(25209);
  await page.addInitScript(
    ({ key, preset }) => localStorage.setItem(key, JSON.stringify([preset])),
    {
      key: PRESET_KEY,
      preset: {
        id: "round-252-rematch-build",
        name: "Rematch low-power build",
        slots: state.slots,
        hardwareId: state.hardwareId,
        workloadId: state.workloadId,
        branchEnabled: state.branchEnabled,
        computeAllocation: 25,
        memoryReserve: state.memoryReserve,
        activeExpansionId: state.activeExpansionId,
        modelTierId: state.career.activeModelTierId,
        quantization: state.career.quantization,
        careerSpecialization: state.career.specialization,
      },
    },
  );
  await openDuels(page, 393);
  const panel = page.getByTestId("rival-duels-panel");
  await panel.getByTestId("duel-start").click();
  await page.waitForTimeout(7400);
  await expect(panel.getByTestId("duel-result")).toBeVisible({ timeout: 3000 });
  const first = await page.evaluate((key) => {
    const memory = JSON.parse(localStorage.getItem(key) ?? "null");
    return memory?.active;
  }, DUEL_KEY);
  expect(first?.quote).toBeGreaterThan(0);
  await panel.getByTestId("duel-rematch").click();
  await panel
    .getByTestId("duel-build-select")
    .selectOption("round-252-rematch-build");
  await panel.getByTestId("duel-start").click();
  const rematch = await page.evaluate((key) => {
    const memory = JSON.parse(localStorage.getItem(key) ?? "null");
    return memory?.active;
  }, DUEL_KEY);
  expect(rematch.quote).toBe(first.quote);
  expect(rematch.conditions).toEqual(first.conditions);
  expect(rematch.build.computeAllocation).toBe(25);
});

test("keeps every 320px prep control hit-testable at 200% text", async ({
  page,
}) => {
  await seed(page);
  await openDuels(page, 320);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });
  const panel = page.getByTestId("rival-duels-panel");
  const controls = [
    "duel-rival-oren",
    "duel-rival-sana",
    "duel-level-oren-1",
    "duel-level-oren-2",
    "duel-level-oren-3",
    "duel-level-oren-4",
    "duel-level-oren-5",
    "duel-build-select",
    "duel-start",
    "duel-open-build-lab",
  ];
  for (const testId of controls)
    await expect(panel.getByTestId(testId)).toBeVisible();
  const geometry = await page.evaluate((ids) => {
    const viewport = {
      width: document.documentElement.clientWidth,
      height: document.documentElement.clientHeight,
    };
    const pageSurface = document.querySelector<HTMLElement>(
      ".surface-pager-page",
    );
    const scrollRegion =
      document.querySelector<HTMLElement>(".app-scroll-region");
    return {
      viewport,
      pageFits: pageSurface
        ? pageSurface.scrollHeight <= pageSurface.clientHeight + 1
        : false,
      scrollTop: scrollRegion?.scrollTop ?? 0,
      controls: ids.map((testId) => {
        const element = document.querySelector<HTMLElement>(
          `[data-testid="${testId}"]`,
        );
        if (!element) return { testId, missing: true };
        const rect = element.getBoundingClientRect();
        const hit = document.elementFromPoint(
          rect.left + rect.width / 2,
          rect.top + rect.height / 2,
        );
        return {
          testId,
          missing: false,
          top: rect.top,
          bottom: rect.bottom,
          left: rect.left,
          right: rect.right,
          width: rect.width,
          height: rect.height,
          hit: Boolean(hit && (hit === element || element.contains(hit))),
        };
      }),
    };
  }, controls);
  expect(geometry.pageFits).toBe(true);
  expect(geometry.scrollTop).toBe(0);
  for (const control of geometry.controls) {
    expect(control.missing).toBe(false);
    expect(control.width).toBeGreaterThanOrEqual(40);
    expect(control.height).toBeGreaterThanOrEqual(40);
    expect(control.top).toBeGreaterThanOrEqual(0);
    expect(control.bottom).toBeLessThanOrEqual(geometry.viewport.height);
    expect(control.left).toBeGreaterThanOrEqual(0);
    expect(control.right).toBeLessThanOrEqual(geometry.viewport.width);
    expect(control.hit).toBe(true);
  }
});
