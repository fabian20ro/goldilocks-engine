import { expect, test } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const TRACKING_KEY = "goldilocks-challenge-tracking-v1";

test("challenge guidance closes with Escape after keyboard invocation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  const state = createEstablishedScenarioState(248_904);
  await page.addInitScript(
    ({ saveKey, trackingKey, value }) => {
      localStorage.setItem(saveKey, value);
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
      saveKey: SAVE_KEY,
      trackingKey: TRACKING_KEY,
      value: JSON.stringify(
        sealSaveRecord(state as unknown as Record<string, unknown>),
      ),
    },
  );

  await page.goto("/");
  await page.getByRole("button", { name: "Inspect", exact: true }).click();
  await page
    .getByRole("tab", { name: "Inspect section 5", exact: true })
    .click();
  const info = page.getByTestId("challenge-tracker-info");
  await info.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("challenge-tracker-guidance")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("challenge-tracker-guidance")).toHaveCount(0);
});
