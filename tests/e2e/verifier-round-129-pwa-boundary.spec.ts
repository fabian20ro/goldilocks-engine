import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { createServer, type Server } from "node:http";
import { extname, relative, resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";

const ROOT = resolve(process.cwd());
const FIXTURE_ROOT = resolve(ROOT, ".cache/pwa-update");
const HOST = "127.0.0.1";
const PORT = 4629;

let server: Server;
let deployment: "a" | "b" = "a";
let delayedCandidate = false;

const contentTypes: Record<string, string> = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json; charset=utf-8",
};

function fixturePath(pathname: string): string {
  const fixture = resolve(FIXTURE_ROOT, `root-${deployment}`);
  const requested = pathname.slice(1) || "index.html";
  const file = resolve(fixture, requested);
  if (relative(fixture, file).startsWith("..") || file === fixture)
    throw new Error("fixture path escaped root");
  return file;
}

async function startFixtureServer(): Promise<void> {
  server = createServer(async (request, response) => {
    const url = new URL(request.url ?? "/", `http://${HOST}:${PORT}`);
    try {
      let body = await readFile(fixturePath(url.pathname));
      if (url.pathname === "/sw.js" && deployment === "b" && delayedCandidate) {
        let worker = body.toString("utf8");
        worker = worker.replace(
          /const INSTALL_REQUEST_TIMEOUT_MS = [^;]+;/,
          "const INSTALL_REQUEST_TIMEOUT_MS = 50;",
        );
        worker = worker.replace(
          "() => cache.put(url, requiredResponse(responses, url)),",
          "() => new Promise((resolve) => setTimeout(() => resolve(cache.put(url, requiredResponse(responses, url))), 5000)),",
        );
        body = Buffer.from(worker);
      }
      response.writeHead(200, {
        "Cache-Control": "no-store",
        "Content-Type":
          contentTypes[extname(fixturePath(url.pathname))] ??
          "application/octet-stream",
        "Service-Worker-Allowed": "/",
      });
      response.end(body);
    } catch {
      response.writeHead(404, { "Cache-Control": "no-store" });
      response.end("not found");
    }
  });
  await new Promise<void>((resolveServer, reject) => {
    server.once("error", reject);
    server.listen(PORT, HOST, () => {
      server.off("error", reject);
      resolveServer();
    });
  });
}

async function stopFixtureServer(): Promise<void> {
  await new Promise<void>((resolveServer, reject) =>
    server.close((error) => (error ? reject(error) : resolveServer())),
  );
}

async function fixtureBuildId(target: "a" | "b"): Promise<string> {
  return JSON.parse(
    await readFile(
      resolve(FIXTURE_ROOT, `root-${target}/build-info.json`),
      "utf8",
    ),
  ).version as string;
}

async function packageState(page: Page): Promise<{
  appVersion: string | null;
  controllerBuild: string | null;
  caches: string[];
}> {
  return page.evaluate(async () => {
    const controller = navigator.serviceWorker.controller;
    const message = controller
      ? await new Promise<{ buildId?: unknown } | null>((resolveMessage) => {
          const channel = new MessageChannel();
          const timeout = window.setTimeout(() => {
            channel.port1.close();
            resolveMessage(null);
          }, 2_000);
          channel.port1.onmessage = (event) => {
            window.clearTimeout(timeout);
            channel.port1.close();
            resolveMessage(event.data);
          };
          controller.postMessage({ type: "GOLDILOCKS_PWA_VERSION" }, [
            channel.port2,
          ]);
        })
      : null;
    return {
      appVersion: document.documentElement.dataset.appVersion ?? null,
      controllerBuild:
        message && typeof message.buildId === "string" ? message.buildId : null,
      caches: (await caches.keys())
        .filter((name) => name.startsWith("goldilocks-shell:/"))
        .sort(),
    };
  });
}

async function waitForBuild(page: Page, buildId: string): Promise<void> {
  await expect
    .poll(async () => {
      const state = await packageState(page);
      return state.appVersion === buildId && state.controllerBuild === buildId;
    })
    .toBe(true);
}

test.describe("verifier round 129 PWA late candidate cleanup", () => {
  test.setTimeout(45_000);

  test.beforeAll(async () => {
    execFileSync(process.execPath, ["scripts/build-pwa-update-fixtures.mjs"], {
      cwd: ROOT,
      stdio: "inherit",
    });
    await startFixtureServer();
  });

  test.afterAll(async () => {
    await stopFixtureServer();
  });

  test.afterEach(() => {
    deployment = "a";
    delayedCandidate = false;
  });

  test("rejects a stalled cache write without late candidate resurrection", async ({
    page,
    context,
  }) => {
    const buildA = await fixtureBuildId("a");
    const buildB = await fixtureBuildId("b");
    await page.goto(`http://${HOST}:${PORT}/`, {
      waitUntil: "domcontentloaded",
    });
    await waitForBuild(page, buildA);

    deployment = "b";
    delayedCandidate = true;
    await page.evaluate(async () => {
      const registration = await navigator.serviceWorker.getRegistration("/");
      if (!registration) throw new Error("missing service-worker registration");
      await registration.update();
    });

    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.dataset.pwaStage ?? null),
      )
      .toMatch(/install-failed|update-rejected/);
    await expect
      .poll(async () => (await packageState(page)).controllerBuild)
      .toBe(buildA);

    // The delayed cache.put finishes well after the worker rejected. A valid
    // atomic update must not recreate its build-specific cache afterward.
    await page.waitForTimeout(6_000);
    const afterLateWrite = await packageState(page);
    expect(afterLateWrite.appVersion).toBe(buildA);
    expect(afterLateWrite.controllerBuild).toBe(buildA);
    expect(afterLateWrite.caches).toEqual([`goldilocks-shell:/:${buildA}`]);

    await context.setOffline(true);
    await page.reload({ waitUntil: "domcontentloaded" });
    await waitForBuild(page, buildA);
    expect((await packageState(page)).caches).toEqual([
      `goldilocks-shell:/:${buildA}`,
    ]);
    await context.setOffline(false);
    expect(buildB).not.toBe(buildA);
  });
});
