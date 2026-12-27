import { expect, test } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const TRACKING_KEY = "goldilocks-challenge-tracking-v1";

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  test(`pinned Jobs keeps batch, pause, and clear actions inside the ${viewport.width}px deck at 200%`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    const state = createEstablishedScenarioState(250);
    await page.addInitScript(
      ({ save, saveKey, trackingKey }) => {
        localStorage.setItem(saveKey, save);
        localStorage.setItem(
          trackingKey,
          JSON.stringify({
            trackedChallengeId: "green-computing",
            recommendationsEnabled: true,
          }),
        );
        localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      },
      {
        save: JSON.stringify(
          sealSaveRecord(state as unknown as Record<string, unknown>),
        ),
        saveKey: SAVE_KEY,
        trackingKey: TRACKING_KEY,
      },
    );
    await page.goto("/");
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "32px";
    });
    await page.getByRole("button", { name: "Jobs", exact: true }).click();

    const actions = page.locator(
      ".job-actions button:has-text('Queue 10'), .job-actions button:has-text('Pause'), .job-actions button:has-text('Clear waiting tasks')",
    );
    await expect(actions).toHaveCount(3);
    for (const action of await actions.all()) {
      const box = await action.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.x).toBeGreaterThanOrEqual(-1);
      expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width + 1);
      const hit = await action.evaluate((element) => {
        const rect = element.getBoundingClientRect();
        const target = document.elementFromPoint(
          rect.left + rect.width / 2,
          rect.top + rect.height / 2,
        );
        return target === element || element.contains(target);
      });
      expect(hit).toBe(true);
    }
  });
}
