import { expect, test, type Page } from "@playwright/test";
import {
  UX_AUDIT_VIEWPORTS,
  UX_MIN_TARGET_PX,
} from "../../src/ui/uxGuardrails";
import {
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";
import { dismissQuickStart, openHelpAndMotionSettings } from "./helpers";

const portraitAuditViewports = UX_AUDIT_VIEWPORTS.slice(0, 3);

async function assertDeckGeometry(page: Page) {
  const result = await page.evaluate((minimum) => {
    const visible = (element: Element) => {
      if (
        element.closest('[aria-hidden="true"]') ||
        element.getAttribute("aria-hidden") === "true"
      )
        return false;
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return (
        style.display !== "none" &&
        style.visibility !== "hidden" &&
        rect.width > 0 &&
        rect.height > 0 &&
        rect.bottom > 0 &&
        rect.top < innerHeight &&
        rect.right > 0 &&
        rect.left < innerWidth
      );
    };
    const targets = Array.from(
      document.querySelectorAll(
        'button, [role="button"], summary, select, input:not([type="checkbox"]):not([type="radio"])',
      ),
    )
      .filter(visible)
      .map((element) => {
        const rect = element.getBoundingClientRect();
        return {
          label: (
            element.textContent ??
            element.getAttribute("aria-label") ??
            ""
          )
            .trim()
            .slice(0, 80),
          width: rect.width,
          height: rect.height,
        };
      });
    return {
      horizontalOverflow: document.documentElement.scrollWidth - innerWidth,
      targetViolations: targets.filter(
        ({ width, height }) => width + 0.1 < minimum || height + 0.1 < minimum,
      ),
      bottomNav:
        document.querySelector(".bottom-nav")?.getBoundingClientRect() ?? null,
    };
  }, UX_MIN_TARGET_PX);
  expect(result.horizontalOverflow).toBeLessThanOrEqual(1);
  expect(result.targetViolations).toEqual([]);
  expect(result.bottomNav).not.toBeNull();
  expect(result.bottomNav!.bottom).toBeLessThanOrEqual(
    page.viewportSize()!.height + 1,
  );
}

for (const viewport of portraitAuditViewports) {
  test(`UX foundation keeps ${viewport.label} actions reachable`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");

    // Explicitly reopened help is an input barrier, not a visual veil. The
    // first-run guide is dismissed first so this verifies the same user path
    // as the header's Help / Quick start action.
    await dismissQuickStart(page);
    const settings = await openHelpAndMotionSettings(page);
    await settings.getByRole("button", { name: "Help / Quick start" }).click();
    await expect(
      page.getByRole("dialog", { name: /Quick start/i }),
    ).toBeVisible();
    const careerButton = page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("button", { name: "Career", exact: true });
    const careerBox = await careerButton.boundingBox();
    expect(careerBox).not.toBeNull();
    await page.mouse.click(
      careerBox!.x + careerBox!.width / 2,
      careerBox!.y + 22,
    );
    await expect(
      page
        .getByRole("navigation", { name: "Primary" })
        .getByRole("button", { name: "Build", exact: true }),
    ).toHaveAttribute("aria-current", "page");

    await dismissQuickStart(page);
    await careerButton.click();
    await expect(page.locator(".career-route")).toHaveCount(4);
    const routeGeometry = await page
      .locator(".career-route-list")
      .evaluate((element) => {
        const list = element.getBoundingClientRect();
        const cards = Array.from(element.querySelectorAll(".career-route")).map(
          (card) => card.getBoundingClientRect(),
        );
        return {
          listRight: list.right,
          scrollWidth: element.scrollWidth,
          cardsRight: cards.map((card) => card.right),
        };
      });
    expect(routeGeometry.scrollWidth).toBeLessThanOrEqual(
      routeGeometry.listRight - 8 + 1,
    );
    expect(
      routeGeometry.cardsRight.every((right) => right <= viewport.width + 1),
    ).toBe(true);
    const routeTabs = page.locator('.career-route-tabs [role="tab"]');
    if (
      await routeTabs
        .first()
        .isVisible()
        .catch(() => false)
    ) {
      await expect(routeTabs).toHaveCount(4);
      for (let index = 0; index < 4; index += 1) {
        await routeTabs.nth(index).click();
        const activeRoute = page.locator(".career-route.is-active");
        await expect(activeRoute).toHaveCount(1);
        const hours = activeRoute.locator('input[aria-label$="evening hours"]');
        await expect(hours).toBeVisible();
        await hours.fill("0.25");
      }
    } else {
      const hours = page.locator(
        '.career-route input[aria-label$="evening hours"]',
      );
      await expect(hours).toHaveCount(4);
      for (let index = 0; index < 4; index += 1)
        await hours.nth(index).fill("0.25");
    }
    await assertDeckGeometry(page);
  });
}

test("UX foundation restores focus for contextual info and quick start", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await page.goto("/");
  await dismissQuickStart(page);

  const infoTrigger = page.getByRole("button", {
    name: "Open contextual info",
  });
  await infoTrigger.click();
  const infoDialog = page.getByRole("dialog", { name: /Build info/i });
  await expect(infoDialog).toBeVisible();
  await expect(
    infoDialog.getByRole("button", { name: "Close Build info details" }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(infoDialog).toBeHidden();
  await expect(infoTrigger).toBeFocused();

  const settings = await openHelpAndMotionSettings(page);
  await settings.getByRole("button", { name: "Help / Quick start" }).click();
  const quickStart = page.getByRole("dialog", { name: /Quick start/i });
  await expect(quickStart).toBeVisible();
  await expect(
    quickStart.getByRole("button", { name: "Dismiss tutorial" }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(quickStart).toBeHidden();
  await expect(settings.locator(":scope > summary")).toBeFocused();
});

test("UX foundation isolates modal focus through reverse Tab and Profiles reopen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await page.goto("/");
  await dismissQuickStart(page);

  const infoTrigger = page.getByRole("button", {
    name: "Open contextual info",
  });
  await infoTrigger.click();
  const infoDialog = page.getByRole("dialog", { name: /Build info/i });
  await expect(infoDialog).toBeVisible();
  const assertFocusInside = async (dialog: typeof infoDialog) => {
    await expect
      .poll(() =>
        dialog.evaluate((element) => element.contains(document.activeElement)),
      )
      .toBe(true);
  };
  for (let index = 0; index < 5; index += 1) {
    await page.keyboard.press("Tab");
    await assertFocusInside(infoDialog);
  }
  for (let index = 0; index < 3; index += 1) {
    await page.keyboard.press("Shift+Tab");
    await assertFocusInside(infoDialog);
  }
  await page.keyboard.press("Escape");
  await expect(infoDialog).toBeHidden();
  await expect(infoTrigger).toBeFocused();

  await page.getByRole("button", { name: "Career", exact: true }).click();
  await page.getByRole("tab", { name: "Career section 7" }).click();
  await page
    .locator('summary[aria-label="Show Safe freelance-only automation"]')
    .click();
  const profileTrigger = page.getByTestId("automation-profile-open");
  await profileTrigger.click();
  const profileDialog = page.getByRole("dialog", {
    name: "Automation profiles",
  });
  await expect(profileDialog).toBeVisible();
  for (let index = 0; index < 5; index += 1) {
    await page.keyboard.press("Tab");
    await assertFocusInside(profileDialog);
  }
  await page.keyboard.press("Shift+Tab");
  await assertFocusInside(profileDialog);
  await page.keyboard.press("Escape");
  await expect(profileDialog).toBeHidden();
  await expect(profileTrigger).toBeFocused();

  await profileTrigger.click();
  await expect(profileDialog).toBeVisible();
  await expect(
    profileDialog.getByRole("button", { name: /Close/i }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(profileTrigger).toBeFocused();
});

test("UX foundation keeps 200% text inside the fixed deck", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await page.goto("/");
  await dismissQuickStart(page);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });
  await page.waitForTimeout(100);
  await page.getByRole("button", { name: "Career", exact: true }).click();
  await expect(page.locator(".career-route")).toHaveCount(4);
  await assertDeckGeometry(page);
});

test("UX foundation keeps Profiles and Championship Planner actions visible", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  const save = sealSaveRecord({ ...createEstablishedScenarioState(269_390) });
  await page.addInitScript(
    ({ key, value }) => {
      localStorage.setItem(key, value);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    {
      key: "goldilocks-simulation-save-v4",
      value: JSON.stringify(save),
    },
  );
  await page.goto("/");

  await page.getByRole("button", { name: "Career", exact: true }).click();
  await page.getByRole("tab", { name: "Career section 7" }).click();
  await page
    .locator('summary[aria-label="Show Safe freelance-only automation"]')
    .click();
  await page.getByTestId("automation-profile-open").click();
  const apply = page.getByTestId("automation-profile-apply");
  await expect(apply).toBeVisible();
  const applyBox = await apply.boundingBox();
  expect(applyBox).not.toBeNull();
  expect(applyBox!.y + applyBox!.height).toBeLessThanOrEqual(742);
  await page.keyboard.press("Escape");

  await page.getByRole("tab", { name: "Career section 10" }).click();
  const duelDisclosure = page.locator('summary[aria-label="Show Rival duels"]');
  await expect(duelDisclosure).toBeVisible();
  if (
    !(await duelDisclosure.evaluate((element) =>
      element.parentElement?.hasAttribute("open"),
    ))
  )
    await duelDisclosure.click();
  const duels = page.getByTestId("rival-duels-panel");
  await expect(duels).toBeVisible();
  await expect(duels.locator("button, summary").first()).toBeVisible();
  await page.getByTestId("rival-championship-toggle").click();
  await page.getByTestId("championship-planner-toggle").click();
  await expect(page.getByTestId("championship-season-preview")).toBeVisible();
  await page.getByTestId("championship-planner-compare").click();
  await expect(
    page.getByTestId("championship-forecast-comparison"),
  ).toBeVisible();
  await expect(page.getByTestId("championship-planner-close")).toBeVisible();
});

test("UX foundation keeps narrow Career blockers and Profile Info within visible ancestors", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await page.goto("/");
  await dismissQuickStart(page);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });
  await page.waitForTimeout(100);
  await page.getByRole("button", { name: "Career", exact: true }).click();
  const careerGeometry = await page.evaluate(() => {
    const status = document.querySelector<HTMLElement>(".career-run-status");
    const nav = document.querySelector<HTMLElement>(".bottom-nav");
    const maint = document.querySelector<HTMLElement>(
      '.career-route-details-grid button[aria-label="Product maintenance details"]',
    );
    const maintGlyph = maint?.querySelector<HTMLElement>(
      ".career-route-details-glyph",
    );
    const statusRect = status?.getBoundingClientRect();
    const navRect = nav?.getBoundingClientRect();
    const glyphRect = maintGlyph?.getBoundingClientRect();
    const actionsRect = status?.parentElement?.getBoundingClientRect();
    const maintRect = maint?.getBoundingClientRect();
    return {
      statusBottom: statusRect?.bottom ?? Infinity,
      navTop: navRect?.top ?? -Infinity,
      statusInsideActions:
        !!statusRect &&
        !!actionsRect &&
        statusRect.bottom <= actionsRect.bottom,
      glyphRight: glyphRect?.right ?? -Infinity,
      glyphLeft: glyphRect?.left ?? Infinity,
      viewportRight: innerWidth,
      glyphInsideButton:
        !!glyphRect &&
        !!maintRect &&
        glyphRect.left >= maintRect.left &&
        glyphRect.right <= maintRect.right,
    };
  });
  expect(careerGeometry.statusBottom).toBeLessThanOrEqual(
    careerGeometry.navTop + 1,
  );
  expect(careerGeometry.statusInsideActions).toBe(true);
  expect(careerGeometry.glyphLeft).toBeGreaterThanOrEqual(0);
  expect(careerGeometry.glyphRight).toBeLessThanOrEqual(
    careerGeometry.viewportRight + 1,
  );
  expect(careerGeometry.glyphInsideButton).toBe(true);

  await page.setViewportSize({ width: 393, height: 742 });
  await page.goto("/");
  await dismissQuickStart(page);
  await page.getByRole("button", { name: "Career", exact: true }).click();
  await page.getByRole("tab", { name: "Career section 7" }).click();
  await page
    .locator('summary[aria-label="Show Safe freelance-only automation"]')
    .click();
  await page.getByTestId("automation-profile-open").click();
  const profileInfoGeometry = await page.evaluate(() => {
    const target = document.querySelector<HTMLElement>(
      ".automation-profile-info-toggle",
    );
    const panel = document.querySelector<HTMLElement>(
      ".automation-profiles-panel",
    );
    const nav = document.querySelector<HTMLElement>(".bottom-nav");
    if (!target || !panel || !nav) return null;
    const targetRect = target.getBoundingClientRect();
    const panelRect = panel.getBoundingClientRect();
    const navRect = nav.getBoundingClientRect();
    const style = getComputedStyle(target);
    return {
      target: {
        top: targetRect.top,
        bottom: targetRect.bottom,
        left: targetRect.left,
        right: targetRect.right,
      },
      panel: { top: panelRect.top, bottom: panelRect.bottom },
      navTop: navRect.top,
      visible: style.display !== "none" && style.visibility !== "hidden",
      ancestorIntersection:
        targetRect.top >= panelRect.top &&
        targetRect.bottom <= panelRect.bottom,
    };
  });
  expect(profileInfoGeometry).not.toBeNull();
  expect(profileInfoGeometry!.visible).toBe(true);
  expect(profileInfoGeometry!.ancestorIntersection).toBe(true);
  expect(profileInfoGeometry!.target.bottom).toBeLessThanOrEqual(
    profileInfoGeometry!.navTop + 1,
  );
});

test("UX foundation keeps Career Info glyphs inside buttons with a wide fallback font", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await page.goto("/");
  await dismissQuickStart(page);
  await page.addStyleTag({
    content: `
      :root, body, button {
        font-family: "Goldilocks missing face", serif !important;
      }
      .career-route-details-grid button {
        font-weight: 700 !important;
        letter-spacing: 0.08em !important;
      }
    `,
  });
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });
  await page.waitForTimeout(100);
  await page.getByRole("button", { name: "Career", exact: true }).click();
  await expect(page.locator(".career-route-details-label")).toHaveText([
    "Free",
    "Cup",
    "Desk",
    "Maint",
  ]);

  const glyphGeometry = await page.evaluate(() =>
    Array.from(
      document.querySelectorAll<HTMLElement>(
        ".career-route-details-grid button",
      ),
    ).map((button) => {
      const buttonRect = button.getBoundingClientRect();
      const glyphRect = button
        .querySelector<HTMLElement>(".career-route-details-glyph")
        ?.getBoundingClientRect();
      return {
        label: button.getAttribute("aria-label"),
        button: {
          left: buttonRect.left,
          right: buttonRect.right,
          top: buttonRect.top,
          bottom: buttonRect.bottom,
        },
        glyph: glyphRect
          ? {
              left: glyphRect.left,
              right: glyphRect.right,
              top: glyphRect.top,
              bottom: glyphRect.bottom,
            }
          : null,
      };
    }),
  );
  expect(glyphGeometry).toHaveLength(4);
  for (const { button, glyph, label } of glyphGeometry) {
    const message = label ?? undefined;
    expect(glyph, message).not.toBeNull();
    expect(glyph!.left, message).toBeGreaterThanOrEqual(button.left);
    expect(glyph!.right, message).toBeLessThanOrEqual(button.right);
    expect(glyph!.top, message).toBeGreaterThanOrEqual(button.top);
    expect(glyph!.bottom, message).toBeLessThanOrEqual(button.bottom);
  }
});
