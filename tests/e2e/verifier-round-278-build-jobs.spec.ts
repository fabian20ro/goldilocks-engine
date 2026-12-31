import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const TUTORIAL_KEY = "goldilocks-quick-start-dismissed-v1";

async function seed(page: Page, dismissed: boolean) {
  await page.addInitScript(
    ({ key, tutorialKey, value, dismissed: shouldDismiss }) => {
      localStorage.setItem(key, value);
      if (shouldDismiss) localStorage.setItem(tutorialKey, "true");
      else localStorage.removeItem(tutorialKey);
    },
    {
      key: SAVE_KEY,
      tutorialKey: TUTORIAL_KEY,
      value: JSON.stringify(
        sealSaveRecord({ ...createEstablishedScenarioState(278_101) }),
      ),
      dismissed,
    },
  );
}

async function openBuild(page: Page) {
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Build", exact: true })
    .click();
}

test.describe.configure({ timeout: 60_000 });

test("startup guide does not steal an explicit Build Details action", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page, false);
  await page.goto("/");
  await expect(page.getByTestId("quick-start")).toBeVisible();
  const module = page
    .getByTestId("slot-prepare")
    .getByRole("button", { name: /^Basic Cleaner\./ });
  await module.click();
  const details = page.getByRole("region", { name: "Basic Cleaner details" });
  await expect(details).toBeVisible();
  const remove = details.getByRole("button", {
    name: "Remove Basic Cleaner from Prepare and bypass position",
    exact: true,
  });
  const hit = await remove.evaluate((button) => {
    const box = button.getBoundingClientRect();
    const target = document.elementFromPoint(
      box.left + box.width / 2,
      box.top + box.height / 2,
    );
    return {
      target: target === button || button.contains(target),
      bottom: box.bottom,
      navTop:
        document
          .querySelector<HTMLElement>(".bottom-nav")
          ?.getBoundingClientRect().top ?? Infinity,
    };
  });
  expect(hit.target).toBe(true);
  expect(hit.bottom).toBeLessThanOrEqual(hit.navTop + 1);
  await remove.click();
  await expect(page.getByTestId("slot-prepare")).toContainText(
    "Empty / bypassed",
  );
});

test("normal 393 module presentation stays flex and compact rails have no vertical owner", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page, true);
  await page.goto("/");
  await openBuild(page);
  await expect(page.locator(".pipeline-slot .module-card").first()).toHaveCSS(
    "display",
    "flex",
  );
  const normal = await page.locator(".pipeline").evaluate((node) => ({
    client: node.clientHeight,
    scroll: node.scrollHeight,
    document: document.documentElement.scrollHeight,
  }));
  expect(normal.scroll).toBeLessThanOrEqual(normal.client + 1);
  expect(normal.document).toBeLessThanOrEqual(742);

  for (const width of [320, 393]) {
    await page.setViewportSize({ width, height: 693 });
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "32px";
      document.documentElement.dataset.textScale = "large";
    });
    await page.waitForTimeout(100);
    const large = await page.locator(".pipeline").evaluate((node) => ({
      client: node.clientHeight,
      scroll: node.scrollHeight,
      document: document.documentElement.scrollHeight,
    }));
    expect(large.scroll).toBeLessThanOrEqual(large.client + 1);
    expect(large.document).toBeLessThanOrEqual(693);
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "";
      document.documentElement.removeAttribute("data-text-scale");
    });
  }
});

test("Jobs compact labels preserve full names and exact cost", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page, true);
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Jobs", exact: true })
    .click();
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
    document.documentElement.dataset.textScale = "large";
  });
  const title = page.locator(".jobs-selected-workload strong");
  await expect(title).toHaveText("Interactive Chat");
  await expect(page.locator(".jobs-empty-signal")).toContainText("$0.065/job");
  await expect(
    page.getByRole("button", { name: "Clear waiting tasks (0)", exact: true }),
  ).toBeVisible();
});
