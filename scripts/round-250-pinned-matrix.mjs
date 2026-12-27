/* global DOMRect, HTMLElement, document, localStorage, window */

import { mkdirSync } from "node:fs";
import { chromium } from "playwright";
import {
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../src/simulation/engine.ts";

const baseURL = process.env.BASE_URL ?? "http://127.0.0.1:4173";
const browser = await chromium.launch({ headless: true });
const saveKey = "goldilocks-simulation-save-v4";
const trackingKey = "goldilocks-challenge-tracking-v1";
const state = JSON.stringify(
  sealSaveRecord(createEstablishedScenarioState(250)),
);
const outputDir = "output/playwright/round-250-pinned";
mkdirSync(outputDir, { recursive: true });
const cases = [
  ["build", 320, 693, 1],
  ["build", 320, 693, 2],
  ["build", 393, 742, 1],
  ["build", 393, 742, 2],
  ["jobs", 320, 693, 1],
  ["jobs", 320, 693, 2],
  ["jobs", 393, 742, 1],
  ["jobs", 393, 742, 2],
  ["upgrades", 320, 693, 1],
  ["upgrades", 320, 693, 2],
  ["upgrades", 393, 742, 1],
  ["upgrades", 393, 742, 2],
];

for (const [tab, width, height, scale] of cases) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.addInitScript(
    ({ saveKey, trackingKey, state }) => {
      localStorage.setItem(saveKey, state);
      localStorage.setItem(
        trackingKey,
        JSON.stringify({
          trackedChallengeId: "green-computing",
          recommendationsEnabled: true,
        }),
      );
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    { saveKey, trackingKey, state },
  );
  await page.goto(baseURL, { waitUntil: "domcontentloaded" });
  if (scale === 2) {
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "32px";
    });
  }
  if (tab !== "build") {
    await page
      .getByRole("button", {
        name: tab[0].toUpperCase() + tab.slice(1),
        exact: true,
      })
      .click();
  }
  await page.waitForTimeout(100);
  const result = await page.evaluate(() => {
    const root = document.documentElement;
    const content = document.querySelector("main");
    const tracker = document.querySelector(".challenge-tracker");
    const info = tracker?.querySelector(
      "[data-testid='challenge-tracker-info']",
    );
    const nav = document.querySelector(".bottom-nav");
    const rect = (element) => {
      if (!(element instanceof HTMLElement)) return null;
      const bounds = element.getBoundingClientRect();
      return {
        x: bounds.x,
        y: bounds.y,
        width: bounds.width,
        height: bounds.height,
        bottom: bounds.bottom,
      };
    };
    const infoRect = info?.getBoundingClientRect();
    const trackerRect = tracker?.getBoundingClientRect();
    const navRect = nav?.getBoundingClientRect();
    const hit = infoRect
      ? document.elementFromPoint(
          infoRect.left + infoRect.width / 2,
          infoRect.top + infoRect.height / 2,
        )
      : null;
    return {
      content: rect(content),
      tracker: rect(tracker),
      info: rect(info),
      infoHit: Boolean(hit && (hit === info || info.contains(hit))),
      nav: rect(nav),
      trackerAboveNav:
        trackerRect instanceof DOMRect &&
        navRect instanceof DOMRect &&
        trackerRect.bottom <= navRect.top + 1,
      documentOverflow: root.scrollHeight > window.innerHeight + 1,
      contentOverflow:
        content instanceof HTMLElement &&
        content.scrollHeight > content.clientHeight + 1,
      title: tracker
        ?.querySelector(".challenge-tracker-heading strong")
        ?.textContent?.trim(),
      recommendation: tracker
        ?.querySelector(".challenge-tracker-recommendation")
        ?.textContent?.trim(),
    };
  });
  const filename = `${tab}-${width}-${scale === 2 ? 32 : 16}.png`;
  await page.screenshot({ path: `${outputDir}/${filename}`, fullPage: false });
  console.log(JSON.stringify({ tab, width, scale, ...result }));
  await page.close();
}
await browser.close();
