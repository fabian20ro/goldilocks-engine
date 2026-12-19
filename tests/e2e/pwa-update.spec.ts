import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { createServer, type Server } from "node:http";
import { extname, relative, resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { resealSavedRecord } from "./helpers";

const ROOT = resolve(process.cwd());
const FIXTURE_ROOT = resolve(ROOT, ".cache/pwa-update");
const HOST = "127.0.0.1";
const PORT = 4181;
const SAVE_KEY = "goldilocks-simulation-save-v4";

type Deployment = "a" | "b";
type ManifestFault = "omitted-null" | "duplicate" | "out-of-scope";
type CacheFault = "put" | "match";

interface ScopeDefinition {
  readonly name: "root" | "pages";
  readonly basePath: string;
}

interface BuildInfo {
  readonly version: string;
  readonly scope: string;
  readonly cacheName: string;
}

interface PackageState {
  readonly appVersion: string | null;
  readonly offlineReady: string | null;
  readonly pwaStage: string | null;
  readonly pwaDetail: string | null;
  readonly buildInfo: BuildInfo;
  readonly controllerBuild: string | null;
  readonly controllerPath: string | null;
  readonly workerMessage: { buildId: string; cacheName: string } | null;
  readonly scopedCacheNames: readonly string[];
  readonly cachedPaths: readonly string[];
  readonly assets: readonly string[];
}

const SCOPES: readonly ScopeDefinition[] = [
  { name: "root", basePath: "/" },
  { name: "pages", basePath: "/goldilocks-engine/" },
];

const contentTypes: Record<string, string> = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json; charset=utf-8",
};

let deployment: Deployment = "a";
let failedManifestScope: string | null = null;
let failedManifestRequests = 0;
let manifestFaultScope: string | null = null;
let manifestFault: ManifestFault | null = null;
let manifestFaultRequests = 0;
let failedShellPath: string | null = null;
let failedShellRequests = 0;
let stalledShellPath: string | null = null;
let stalledShellRequests = 0;
let workerInstallTimeoutMs: number | null = null;
let holdCandidateActivation = false;
let heldCandidateWorkerRequests = 0;
let cacheFault: CacheFault | null = null;
let cacheFaultDelayMs = 0;
let server: Server;

function fixtureDirectory(scope: ScopeDefinition, target = deployment): string {
  return resolve(FIXTURE_ROOT, `${scope.name}-${target}`);
}

function scopeForPath(pathname: string): ScopeDefinition | null {
  return (
    [...SCOPES]
      .sort((left, right) => right.basePath.length - left.basePath.length)
      .find((scope) => pathname.startsWith(scope.basePath)) ?? null
  );
}

function fileForRequest(pathname: string): string | null {
  const scope = scopeForPath(pathname);
  if (!scope) return null;
  const requested = pathname.slice(scope.basePath.length) || "index.html";
  const fixture = fixtureDirectory(scope);
  const path = resolve(fixture, requested);
  if (relative(fixture, path).startsWith("..") || path === fixture) return null;
  return path;
}

function startFixtureServer(): Promise<void> {
  server = createServer(async (request, response) => {
    const requestUrl = new URL(request.url ?? "/", `http://${HOST}:${PORT}`);
    const scope = scopeForPath(requestUrl.pathname);
    if (
      scope &&
      failedManifestScope === scope.basePath &&
      requestUrl.pathname === `${scope.basePath}asset-manifest.json`
    ) {
      failedManifestRequests += 1;
      response.writeHead(503, { "Cache-Control": "no-store" });
      response.end("deployment manifest unavailable");
      return;
    }

    if (scope && failedShellPath === requestUrl.pathname) {
      failedShellRequests += 1;
      response.writeHead(503, { "Cache-Control": "no-store" });
      response.end("candidate shell response unavailable");
      return;
    }

    if (scope && stalledShellPath === requestUrl.pathname) {
      stalledShellRequests += 1;
      response.writeHead(200, {
        "Cache-Control": "no-store",
        "Content-Type": "application/octet-stream",
      });
      response.flushHeaders();
      // Leave the body open long enough to exercise the worker's bounded
      // response deadline without leaving a test socket open forever.
      setTimeout(() => response.end("candidate asset stalled"), 200);
      return;
    }

    const path = fileForRequest(requestUrl.pathname);
    if (!path) {
      response.writeHead(404, { "Cache-Control": "no-store" });
      response.end("not found");
      return;
    }

    try {
      let body = await readFile(path);
      if (
        requestUrl.pathname.endsWith("/sw.js") &&
        workerInstallTimeoutMs !== null
      ) {
        let workerSource = body
          .toString("utf8")
          .replace(
            /const INSTALL_REQUEST_TIMEOUT_MS = [^;]+;/,
            `const INSTALL_REQUEST_TIMEOUT_MS = ${workerInstallTimeoutMs};`,
          );
        if (cacheFault === "put")
          workerSource = workerSource.replace(
            "() => cache.put(url, requiredResponse(responses, url)),",
            `() => new Promise((resolve) => setTimeout(() => resolve(cache.put(url, requiredResponse(responses, url))), ${cacheFaultDelayMs})),`,
          );
        if (cacheFault === "match")
          workerSource = workerSource.replace(
            "withInstallDeadline(() => cache.match(url),",
            `withInstallDeadline(() => new Promise((resolve) => setTimeout(() => resolve(cache.match(url)), ${cacheFaultDelayMs})),`,
          );
        body = Buffer.from(workerSource);
      }
      if (
        requestUrl.pathname.endsWith("/sw.js") &&
        deployment === "b" &&
        holdCandidateActivation
      ) {
        heldCandidateWorkerRequests += 1;
        body = Buffer.from(
          body
            .toString("utf8")
            .replace(
              "await self.skipWaiting();",
              "/* fixture holds candidate activation */",
            ),
        );
      }
      if (
        scope &&
        manifestFaultScope === scope.basePath &&
        requestUrl.pathname === `${scope.basePath}asset-manifest.json` &&
        manifestFault
      ) {
        manifestFaultRequests += 1;
        const manifest = JSON.parse(body.toString("utf8")) as string[];
        if (manifestFault === "omitted-null") {
          const requiredIndex = manifest.findIndex((entry) =>
            /\/assets\/index-.*\.js$/.test(entry),
          );
          if (requiredIndex < 0) throw new Error("fixture lacks index script");
          body = Buffer.from(
            JSON.stringify([
              ...manifest.slice(0, requiredIndex),
              ...manifest.slice(requiredIndex + 1),
              null,
            ]),
          );
        } else if (manifestFault === "duplicate") {
          body = Buffer.from(
            JSON.stringify([manifest[0], manifest[0], ...manifest.slice(2)]),
          );
        } else {
          body = Buffer.from(
            JSON.stringify([
              "https://example.invalid/out-of-scope.js",
              ...manifest.slice(1),
            ]),
          );
        }
      }
      const extension = extname(path);
      const headers: Record<string, string> = {
        "Cache-Control": "no-store",
        "Content-Type": contentTypes[extension] ?? "application/octet-stream",
      };
      if (requestUrl.pathname.endsWith("/sw.js"))
        headers["Service-Worker-Allowed"] = scope?.basePath ?? "/";
      response.writeHead(200, headers);
      response.end(body);
    } catch {
      response.writeHead(404, { "Cache-Control": "no-store" });
      response.end("not found");
    }
  });

  return new Promise((resolveServer, reject) => {
    server.once("error", reject);
    server.listen(PORT, HOST, () => {
      server.off("error", reject);
      resolveServer();
    });
  });
}

function stopFixtureServer(): Promise<void> {
  return new Promise((resolveServer, reject) => {
    server.close((error) => (error ? reject(error) : resolveServer()));
  });
}

async function fixtureBuildInfo(
  scope: ScopeDefinition,
  target: Deployment,
): Promise<BuildInfo> {
  return JSON.parse(
    await readFile(
      resolve(fixtureDirectory(scope, target), "build-info.json"),
      "utf8",
    ),
  ) as BuildInfo;
}

function urlFor(scope: ScopeDefinition): string {
  return `http://${HOST}:${PORT}${scope.basePath}`;
}

async function workerVersionMessage(
  page: Page,
): Promise<{ buildId: string; cacheName: string } | null> {
  return page.evaluate(async () => {
    const worker = navigator.serviceWorker.controller;
    if (!worker) return null;
    return new Promise<{ buildId: string; cacheName: string }>((resolve) => {
      const channel = new MessageChannel();
      channel.port1.onmessage = (event) => resolve(event.data);
      worker.postMessage({ type: "GOLDILOCKS_PWA_VERSION" }, [channel.port2]);
    });
  });
}

async function packageState(
  page: Page,
  scope: ScopeDefinition,
  expected: BuildInfo,
): Promise<PackageState> {
  const state = await page.evaluate(
    async ({ basePath, expectedBuild }) => {
      const cacheNames = await caches.keys();
      const cache = cacheNames.includes(expectedBuild.cacheName)
        ? await caches.open(expectedBuild.cacheName)
        : null;
      const [metadata, assetManifest] = cache
        ? await Promise.all([
            cache.match(`${basePath}build-info.json`),
            cache.match(`${basePath}asset-manifest.json`),
          ])
        : [undefined, undefined];
      if (!metadata || !assetManifest)
        throw new Error("Expected shell metadata is absent from the cache");
      const [buildInfo, assets] = (await Promise.all([
        metadata.clone().json(),
        assetManifest.clone().json(),
      ])) as [BuildInfo, string[]];
      const controller = navigator.serviceWorker.controller;
      const controllerVersion = controller
        ? await new Promise<{ buildId?: unknown } | null>((resolveVersion) => {
            const channel = new MessageChannel();
            const timeout = window.setTimeout(() => {
              channel.port1.close();
              resolveVersion(null);
            }, 2_000);
            channel.port1.onmessage = (event) => {
              window.clearTimeout(timeout);
              channel.port1.close();
              resolveVersion(event.data);
            };
            controller.postMessage({ type: "GOLDILOCKS_PWA_VERSION" }, [
              channel.port2,
            ]);
          })
        : null;
      return {
        appVersion: document.documentElement.dataset.appVersion ?? null,
        offlineReady: document.documentElement.dataset.offlineReady ?? null,
        pwaStage: document.documentElement.dataset.pwaStage ?? null,
        pwaDetail: document.documentElement.dataset.pwaDetail ?? null,
        buildInfo,
        controllerBuild:
          controllerVersion && typeof controllerVersion.buildId === "string"
            ? controllerVersion.buildId
            : null,
        controllerPath: controller
          ? new URL(controller.scriptURL).pathname
          : null,
        scopedCacheNames: cacheNames
          .filter((name) => name.startsWith(`goldilocks-shell:${basePath}:`))
          .sort(),
        cachedPaths: cache
          ? (await cache.keys())
              .map((request) => new URL(request.url).pathname)
              .sort()
          : [],
        assets,
      };
    },
    { basePath: scope.basePath, expectedBuild: expected },
  );
  return { ...state, workerMessage: await workerVersionMessage(page) };
}

async function packageTransitionState(
  page: Page,
  scope: ScopeDefinition,
): Promise<{
  readonly appVersion: string | null;
  readonly offlineReady: string | null;
  readonly pwaStage: string | null;
  readonly pwaDetail: string | null;
  readonly controllerBuild: string | null;
  readonly controllerPath: string | null;
  readonly scopedCacheNames: readonly string[];
}> {
  return page.evaluate(async (basePath) => {
    const controller = navigator.serviceWorker.controller;
    const controllerVersion = controller
      ? await new Promise<{ buildId?: unknown } | null>((resolveVersion) => {
          const channel = new MessageChannel();
          const timeout = window.setTimeout(() => {
            channel.port1.close();
            resolveVersion(null);
          }, 2_000);
          channel.port1.onmessage = (event) => {
            window.clearTimeout(timeout);
            channel.port1.close();
            resolveVersion(event.data);
          };
          controller.postMessage({ type: "GOLDILOCKS_PWA_VERSION" }, [
            channel.port2,
          ]);
        })
      : null;
    const cacheNames = await caches.keys();
    return {
      appVersion: document.documentElement.dataset.appVersion ?? null,
      offlineReady: document.documentElement.dataset.offlineReady ?? null,
      pwaStage: document.documentElement.dataset.pwaStage ?? null,
      pwaDetail: document.documentElement.dataset.pwaDetail ?? null,
      controllerBuild:
        controllerVersion && typeof controllerVersion.buildId === "string"
          ? controllerVersion.buildId
          : null,
      controllerPath: controller
        ? new URL(controller.scriptURL).pathname
        : null,
      scopedCacheNames: cacheNames
        .filter((name) => name.startsWith(`goldilocks-shell:${basePath}:`))
        .sort(),
    };
  }, scope.basePath);
}

function isTransientPwaTransitionError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return (
    message.includes("Execution context was destroyed") ||
    message.includes("Failed to fetch")
  );
}

function isAcceptedWorkerPath(
  pathname: string | null,
  basePath: string,
): boolean {
  return (
    pathname === `${basePath}sw.js` ||
    new RegExp(`^${basePath}sw-[a-f0-9]{20}\\.js$`).test(pathname ?? "")
  );
}

async function waitForPackage(
  page: Page,
  scope: ScopeDefinition,
  expected: BuildInfo,
): Promise<PackageState> {
  let latestState: unknown = null;
  try {
    await expect
      .poll(
        async () => {
          try {
            const state = await packageTransitionState(page, scope);
            latestState = state;
            return (
              state.appVersion === expected.version &&
              state.offlineReady === "true" &&
              state.controllerBuild === expected.version &&
              isAcceptedWorkerPath(state.controllerPath, scope.basePath) &&
              state.scopedCacheNames.length === 1 &&
              state.scopedCacheNames[0] === expected.cacheName
            );
          } catch (error) {
            if (isTransientPwaTransitionError(error)) return false;
            throw error;
          }
        },
        { timeout: 20_000 },
      )
      .toBe(true);
  } catch (error) {
    let registration: unknown = "unavailable during navigation";
    try {
      registration = await page.evaluate(async (basePath) => {
        const entry = await navigator.serviceWorker.getRegistration(basePath);
        return entry
          ? {
              active: entry.active?.scriptURL ?? null,
              installing: entry.installing?.scriptURL ?? null,
              waiting: entry.waiting?.scriptURL ?? null,
            }
          : null;
      }, scope.basePath);
    } catch (diagnosticError) {
      registration = `unavailable: ${
        diagnosticError instanceof Error
          ? diagnosticError.message
          : String(diagnosticError)
      }`;
    }
    throw new Error(
      `${error instanceof Error ? error.message : String(error)}\nLast PWA state: ${JSON.stringify(latestState)}\nRegistration: ${JSON.stringify(registration)}`,
    );
  }
  const state = await packageState(page, scope, expected);
  expect(state.buildInfo).toEqual(expected);
  expect(state.workerMessage).toEqual({
    buildId: expected.version,
    cacheName: expected.cacheName,
  });
  return state;
}

async function applyManualUpdate(page: Page): Promise<void> {
  const notice = page.getByTestId("pwa-update-notice");
  await expect(notice).toBeVisible({ timeout: 20_000 });
  await expect(
    notice.getByRole("button", { name: /update|retry/i }),
  ).toBeEnabled();
  await notice.getByRole("button", { name: /update|retry/i }).click();
}

async function activeShellState(
  page: Page,
  scope: ScopeDefinition,
): Promise<{
  readonly controllerBuild: string | null;
  readonly scopedCacheNames: readonly string[];
}> {
  return page.evaluate(async (basePath) => {
    const controller = navigator.serviceWorker.controller;
    const cacheNames = await caches.keys();
    return {
      controllerBuild: controller
        ? new URL(controller.scriptURL).searchParams.get("build")
        : null,
      scopedCacheNames: cacheNames
        .filter((name) => name.startsWith(`goldilocks-shell:${basePath}:`))
        .sort(),
    };
  }, scope.basePath);
}

async function expectActiveShell(
  page: Page,
  scope: ScopeDefinition,
  expected: BuildInfo,
): Promise<void> {
  await expect
    .poll(() => activeShellState(page, scope), { timeout: 20_000 })
    .toEqual({
      controllerBuild: expected.version,
      scopedCacheNames: [expected.cacheName],
    });
}

async function controllerReloadMarker(
  page: Page,
  buildId: string,
): Promise<string | null> {
  return page.evaluate(
    (key) => sessionStorage.getItem(key),
    `goldilocks-pwa-controller-version:${buildId}`,
  );
}

function expectCompleteCache(
  state: PackageState,
  scope: ScopeDefinition,
): void {
  const expectedPaths = [
    scope.basePath,
    `${scope.basePath}manifest.webmanifest`,
    `${scope.basePath}icon.svg`,
    `${scope.basePath}asset-manifest.json`,
    `${scope.basePath}build-info.json`,
    ...state.assets,
  ];
  for (const path of expectedPaths) expect(state.cachedPaths).toContain(path);
}

async function waitForSave(page: Page): Promise<void> {
  await expect
    .poll(() => page.evaluate((key) => localStorage.getItem(key), SAVE_KEY))
    .not.toBeNull();
}

async function establishNonDefaultPausedSave(page: Page): Promise<unknown> {
  await waitForSave(page);
  await page.evaluate((key) => {
    const state = JSON.parse(localStorage.getItem(key) ?? "null") as {
      resources: { money: number };
      computeAllocation: number;
      memoryReserve: number;
      jobs: { paused: boolean };
    };
    state.resources.money = 37.25;
    state.computeAllocation = 73;
    state.memoryReserve = 17;
    state.jobs.paused = true;
    localStorage.setItem(key, JSON.stringify(state));
  }, SAVE_KEY);
  await resealSavedRecord(page, SAVE_KEY);
  await page.reload({ waitUntil: "domcontentloaded" });
  await waitForSave(page);
  return page.evaluate((key) => {
    const state = JSON.parse(localStorage.getItem(key) ?? "null") as {
      schemaVersion: number;
      contentVersion: string;
      resources: { money: number };
      computeAllocation: number;
      memoryReserve: number;
      jobs: {
        paused: boolean;
        queued: number;
        completed: number;
        failed: number;
        activeTask: unknown;
        waitingTasks: unknown;
      };
      eventSequence: number;
      ledger: unknown;
    };
    return {
      schemaVersion: state.schemaVersion,
      contentVersion: state.contentVersion,
      money: state.resources.money,
      computeAllocation: state.computeAllocation,
      memoryReserve: state.memoryReserve,
      jobs: state.jobs,
      eventSequence: state.eventSequence,
      ledger: state.ledger,
    };
  }, SAVE_KEY);
}

async function savedProjection(page: Page): Promise<unknown> {
  return page.evaluate((key) => {
    const state = JSON.parse(localStorage.getItem(key) ?? "null") as {
      schemaVersion: number;
      contentVersion: string;
      resources: { money: number };
      computeAllocation: number;
      memoryReserve: number;
      jobs: unknown;
      eventSequence: number;
      ledger: unknown;
    };
    return {
      schemaVersion: state.schemaVersion,
      contentVersion: state.contentVersion,
      money: state.resources.money,
      computeAllocation: state.computeAllocation,
      memoryReserve: state.memoryReserve,
      jobs: state.jobs,
      eventSequence: state.eventSequence,
      ledger: state.ledger,
    };
  }, SAVE_KEY);
}

test.describe("atomic PWA redeployment contract", () => {
  test.describe.configure({ mode: "serial" });
  test.setTimeout(120_000);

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
    failedManifestScope = null;
    failedManifestRequests = 0;
    manifestFaultScope = null;
    manifestFault = null;
    manifestFaultRequests = 0;
    failedShellPath = null;
    failedShellRequests = 0;
    stalledShellPath = null;
    stalledShellRequests = 0;
    workerInstallTimeoutMs = null;
    holdCandidateActivation = false;
    heldCandidateWorkerRequests = 0;
    cacheFault = null;
    cacheFaultDelayMs = 0;
  });

  test("keeps a verified update waiting until the player chooses it", async ({
    page,
  }) => {
    const root = SCOPES[0];
    const buildA = await fixtureBuildInfo(root, "a");
    const buildB = await fixtureBuildInfo(root, "b");

    await page.goto(urlFor(root), { waitUntil: "domcontentloaded" });
    await waitForPackage(page, root, buildA);
    deployment = "b";
    await page.reload({ waitUntil: "domcontentloaded" });

    await expect(page.getByTestId("pwa-update-notice")).toBeVisible({
      timeout: 20_000,
    });
    const updateAction = page
      .getByTestId("pwa-update-notice")
      .getByRole("button", { name: "Update available" });
    await expect(updateAction).toHaveText("Update");
    await expect(updateAction).toHaveAttribute("title", "Update available");
    const beforeChoice = await page.evaluate(() => ({
      marker: (() => {
        const controller = navigator.serviceWorker.controller;
        return controller
          ? sessionStorage.getItem(
              "goldilocks-pwa-controller-version:" +
                new URL(controller.scriptURL).searchParams.get("build"),
            )
          : null;
      })(),
      waiting: Boolean(
        navigator.serviceWorker.controller &&
          document.documentElement.dataset.pwaStage === "update-available",
      ),
    }));
    expect(beforeChoice.marker).toBeNull();
    expect(beforeChoice.waiting).toBe(true);

    await applyManualUpdate(page);
    await waitForPackage(page, root, buildB);
  });

  test("waits for a transient save before applying a manually requested update", async ({
    page,
  }) => {
    const root = SCOPES[0];
    const buildA = await fixtureBuildInfo(root, "a");
    const buildB = await fixtureBuildInfo(root, "b");

    await page.goto(urlFor(root), { waitUntil: "domcontentloaded" });
    await waitForPackage(page, root, buildA);
    deployment = "b";
    await page.reload({ waitUntil: "domcontentloaded" });

    const notice = page.getByTestId("pwa-update-notice");
    await expect(notice).toBeVisible({ timeout: 20_000 });
    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("button", { name: "Jobs", exact: true })
      .click();

    // Hold the next simulation command after the app marks it pending. This
    // models a normal in-flight save without changing the PWA worker or the
    // persisted record; the release below is the eventual durable response.
    await page.evaluate(() => {
      type WorkerCall = Parameters<Worker["postMessage"]>;
      const original = Worker.prototype.postMessage;
      let held: { worker: Worker; args: WorkerCall } | null = null;
      const patchedPostMessage = function (
        this: Worker,
        ...args: WorkerCall
      ): void {
        const message = args[0] as { type?: unknown } | undefined;
        if (!held && message?.type === "COMMAND") {
          held = { worker: this, args };
          return;
        }
        original.apply(this, args);
      };
      Worker.prototype.postMessage = patchedPostMessage as typeof original;
      (window as Window & { releaseHeldSave?: () => void }).releaseHeldSave =
        () => {
          if (!held) throw new Error("Expected a held simulation command");
          const current = held;
          held = null;
          original.apply(current.worker, current.args);
        };
    });

    await page.getByRole("button", { name: "Pause", exact: true }).click();
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.dataset.offlineReady),
      )
      .toBe("false");

    await notice.getByRole("button", { name: "Update available" }).click();
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.dataset.pwaUpdateStatus),
      )
      .toBe("activating");

    await page.evaluate(() => {
      const release = (window as Window & { releaseHeldSave?: () => void })
        .releaseHeldSave;
      if (!release) throw new Error("Save release bridge is absent");
      release();
    });
    await waitForPackage(page, root, buildB);
  });

  for (const scope of SCOPES) {
    test(`installs and atomically refreshes ${scope.name} from A to B`, async ({
      page,
      context,
    }) => {
      const buildA = await fixtureBuildInfo(scope, "a");
      const buildB = await fixtureBuildInfo(scope, "b");
      expect(buildA.version).not.toBe(buildB.version);
      expect(buildA.cacheName).not.toBe(buildB.cacheName);

      await page.goto(urlFor(scope), { waitUntil: "domcontentloaded" });
      let stateA = await waitForPackage(page, scope, buildA);
      expectCompleteCache(stateA, scope);

      const cdp = await context.newCDPSession(page);
      const installability = await cdp.send("Page.getInstallabilityErrors");
      await cdp.detach();
      expect(installability.installabilityErrors).toEqual([]);

      const savedBeforeUpdate = await establishNonDefaultPausedSave(page);
      stateA = await waitForPackage(page, scope, buildA);
      expectCompleteCache(stateA, scope);

      const peer = await context.newPage();
      await peer.goto(urlFor(scope), { waitUntil: "domcontentloaded" });
      await waitForPackage(peer, scope, buildA);

      deployment = "b";
      await page.reload({ waitUntil: "domcontentloaded" });
      await applyManualUpdate(page);
      const stateB = await waitForPackage(page, scope, buildB);
      expectCompleteCache(stateB, scope);

      await applyManualUpdate(peer);
      const peerStateB = await waitForPackage(peer, scope, buildB);
      expectCompleteCache(peerStateB, scope);
      expect(await controllerReloadMarker(page, buildB.version)).toBe("1");
      expect(await controllerReloadMarker(peer, buildB.version)).toBe("1");
      await peer.close();

      expect(await savedProjection(page)).toEqual(savedBeforeUpdate);
      await context.setOffline(true);
      await page.reload({ waitUntil: "domcontentloaded" });
      const offlineState = await waitForPackage(page, scope, buildB);
      expectCompleteCache(offlineState, scope);
      expect(await savedProjection(page)).toEqual(savedBeforeUpdate);
      await context.setOffline(false);
    });

    test(`repairs a stale ${scope.name} worker URL identity after A to B`, async ({
      page,
      context,
    }) => {
      const buildA = await fixtureBuildInfo(scope, "a");
      const buildB = await fixtureBuildInfo(scope, "b");
      await page.goto(urlFor(scope), { waitUntil: "domcontentloaded" });
      await waitForPackage(page, scope, buildA);

      // A static host resolves the retained `sw.js?build=A` request by
      // pathname, so B bytes can activate while the browser retains A in the
      // controller URL. The app must restore B's versioned URL before its one
      // controller-change reload; no page reload is used to initiate this.
      deployment = "b";
      await page.evaluate(async (basePath) => {
        const registration =
          await navigator.serviceWorker.getRegistration(basePath);
        if (!registration)
          throw new Error("missing service-worker registration");
        await registration.update();
      }, scope.basePath);

      await applyManualUpdate(page);
      const repaired = await waitForPackage(page, scope, buildB);
      expectCompleteCache(repaired, scope);
      expect(await controllerReloadMarker(page, buildB.version)).toBe("1");

      await context.setOffline(true);
      await page.reload({ waitUntil: "domcontentloaded" });
      const offlineState = await waitForPackage(page, scope, buildB);
      expectCompleteCache(offlineState, scope);
      await context.setOffline(false);
    });

    test(`keeps ${scope.name} version A usable when version B cannot complete its cache`, async ({
      page,
      context,
    }) => {
      const buildA = await fixtureBuildInfo(scope, "a");
      await page.goto(urlFor(scope), { waitUntil: "domcontentloaded" });
      await waitForPackage(page, scope, buildA);

      deployment = "b";
      failedManifestScope = scope.basePath;
      await page.reload({ waitUntil: "domcontentloaded" });
      await expectActiveShell(page, scope, buildA);
      expect(failedManifestRequests).toBeGreaterThan(0);

      await context.setOffline(true);
      await page.reload({ waitUntil: "domcontentloaded" });
      const recovered = await waitForPackage(page, scope, buildA);
      expectCompleteCache(recovered, scope);
      await context.setOffline(false);
    });

    test(`keeps ${scope.name} version A usable when a B asset stalls`, async ({
      page,
      context,
    }) => {
      const buildA = await fixtureBuildInfo(scope, "a");
      await page.goto(urlFor(scope), { waitUntil: "domcontentloaded" });
      await waitForPackage(page, scope, buildA);

      deployment = "b";
      workerInstallTimeoutMs = 50;
      const buildBAssets = JSON.parse(
        await readFile(
          resolve(fixtureDirectory(scope, "b"), "asset-manifest.json"),
          "utf8",
        ),
      ) as string[];
      stalledShellPath =
        buildBAssets.find((asset) => asset.endsWith(".js")) ?? null;
      expect(stalledShellPath).not.toBeNull();
      await page.evaluate(async (basePath) => {
        const registration =
          await navigator.serviceWorker.getRegistration(basePath);
        if (!registration)
          throw new Error("missing service-worker registration");
        await registration.update();
      }, scope.basePath);
      await expect.poll(() => stalledShellRequests).toBeGreaterThan(0);
      await expectActiveShell(page, scope, buildA);
      let diagnosticStage: string | null = null;
      await expect
        .poll(() =>
          page
            .evaluate(() => document.documentElement.dataset.pwaStage ?? null)
            .then((stage) => {
              diagnosticStage = stage;
              return stage;
            }),
        )
        .toMatch(/install-failed|update-rejected/);
      const diagnosticDetail = await page.evaluate(
        () => document.documentElement.dataset.pwaDetail ?? "",
      );
      expect(diagnosticDetail).toMatch(
        diagnosticStage === "install-failed" ? /timed out|failed/ : /redundant/,
      );

      await context.setOffline(true);
      await page.reload({ waitUntil: "domcontentloaded" });
      const recovered = await waitForPackage(page, scope, buildA);
      expectCompleteCache(recovered, scope);
      await context.setOffline(false);
    });

    for (const operation of ["put", "match"] as const) {
      test(`recovers ${scope.name} after a delayed candidate cache ${operation}`, async ({
        page,
        context,
      }) => {
        const buildA = await fixtureBuildInfo(scope, "a");
        const buildB = await fixtureBuildInfo(scope, "b");
        await page.goto(urlFor(scope), { waitUntil: "domcontentloaded" });
        const savedBeforeUpdate = await establishNonDefaultPausedSave(page);
        await waitForPackage(page, scope, buildA);

        deployment = "b";
        workerInstallTimeoutMs = 50;
        cacheFault = operation;
        cacheFaultDelayMs = 200;
        await page.evaluate(async (basePath) => {
          const registration =
            await navigator.serviceWorker.getRegistration(basePath);
          if (!registration)
            throw new Error("missing service-worker registration");
          await registration.update();
        }, scope.basePath);
        await expectActiveShell(page, scope, buildA);
        await expect
          .poll(() =>
            page.evaluate(
              () => document.documentElement.dataset.pwaStage ?? null,
            ),
          )
          .toMatch(/install-failed|update-rejected/);

        // A healthy subsequent update must converge to B without deleting or
        // rewriting the active A shell while the failed candidate settles.
        cacheFault = null;
        workerInstallTimeoutMs = null;
        await page.evaluate(async (basePath) => {
          const registration =
            await navigator.serviceWorker.getRegistration(basePath);
          if (!registration)
            throw new Error("missing service-worker registration");
          await registration.update();
        }, scope.basePath);
        await applyManualUpdate(page);
        const stateB = await waitForPackage(page, scope, buildB);
        expectCompleteCache(stateB, scope);
        expect(await savedProjection(page)).toEqual(savedBeforeUpdate);

        await context.setOffline(true);
        await page.reload({ waitUntil: "domcontentloaded" });
        const offlineState = await waitForPackage(page, scope, buildB);
        expectCompleteCache(offlineState, scope);
        expect(await savedProjection(page)).toEqual(savedBeforeUpdate);
        await context.setOffline(false);
      });
    }

    for (const fault of [
      "omitted-null",
      "duplicate",
      "out-of-scope",
    ] as const) {
      test(`rejects ${fault} ${scope.name} manifest metadata without activating B`, async ({
        page,
        context,
      }) => {
        const buildA = await fixtureBuildInfo(scope, "a");
        await page.goto(urlFor(scope), { waitUntil: "domcontentloaded" });
        await waitForPackage(page, scope, buildA);

        deployment = "b";
        manifestFaultScope = scope.basePath;
        manifestFault = fault;
        await page.reload({ waitUntil: "domcontentloaded" });
        await expect.poll(() => manifestFaultRequests).toBeGreaterThan(0);
        await expectActiveShell(page, scope, buildA);

        await context.setOffline(true);
        await page.reload({ waitUntil: "domcontentloaded" });
        await waitForPackage(page, scope, buildA);
        await context.setOffline(false);
      });
    }

    test(`rejects a partial ${scope.name} shell response without activating B`, async ({
      page,
      context,
    }) => {
      const buildA = await fixtureBuildInfo(scope, "a");
      await page.goto(urlFor(scope), { waitUntil: "domcontentloaded" });
      await waitForPackage(page, scope, buildA);

      deployment = "b";
      // build-info is a required precache response requested only by the
      // candidate worker, so this proves response completeness, not merely
      // page-resource failure handling.
      failedShellPath = `${scope.basePath}build-info.json`;
      await page.reload({ waitUntil: "domcontentloaded" });
      await expect.poll(() => failedShellRequests).toBeGreaterThan(0);
      await expectActiveShell(page, scope, buildA);

      await context.setOffline(true);
      await page.reload({ waitUntil: "domcontentloaded" });
      await waitForPackage(page, scope, buildA);
      await context.setOffline(false);
    });
  }

  test("root B activation never evicts the independently installed Pages A shell", async ({
    page,
    context,
  }) => {
    const root = SCOPES[0];
    const pages = SCOPES[1];
    const rootA = await fixtureBuildInfo(root, "a");
    const rootB = await fixtureBuildInfo(root, "b");
    const pagesA = await fixtureBuildInfo(pages, "a");

    await page.goto(urlFor(root), { waitUntil: "domcontentloaded" });
    await waitForPackage(page, root, rootA);
    const pagesClient = await context.newPage();
    await pagesClient.goto(urlFor(pages), { waitUntil: "domcontentloaded" });
    await waitForPackage(pagesClient, pages, pagesA);

    deployment = "b";
    await page.reload({ waitUntil: "domcontentloaded" });
    await applyManualUpdate(page);
    await waitForPackage(page, root, rootB);
    await expectActiveShell(pagesClient, pages, pagesA);

    await context.setOffline(true);
    await pagesClient.reload({ waitUntil: "domcontentloaded" });
    await waitForPackage(pagesClient, pages, pagesA);
    await context.setOffline(false);
    await pagesClient.close();
  });

  test("activates a verified waiting candidate after install completion", async ({
    page,
  }) => {
    const root = SCOPES[0];
    const rootA = await fixtureBuildInfo(root, "a");
    const rootB = await fixtureBuildInfo(root, "b");

    await page.goto(urlFor(root), { waitUntil: "domcontentloaded" });
    await waitForPackage(page, root, rootA);

    // Hold the candidate in `waiting` after its complete install. The page's
    // verified activation message must still converge the registration.
    holdCandidateActivation = true;
    deployment = "b";
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect.poll(() => heldCandidateWorkerRequests).toBeGreaterThan(0);
    await applyManualUpdate(page);
    await waitForPackage(page, root, rootB);
  });

  test("root B remains controllable when only a Pages A cache remains", async ({
    page,
    context,
  }) => {
    const root = SCOPES[0];
    const pages = SCOPES[1];
    const rootA = await fixtureBuildInfo(root, "a");
    const rootB = await fixtureBuildInfo(root, "b");
    const pagesA = await fixtureBuildInfo(pages, "a");

    await page.goto(urlFor(root), { waitUntil: "domcontentloaded" });
    await waitForPackage(page, root, rootA);
    const pagesClient = await context.newPage();
    await pagesClient.goto(urlFor(pages), { waitUntil: "domcontentloaded" });
    await waitForPackage(pagesClient, pages, pagesA);
    await pagesClient.close();

    deployment = "b";
    await page.reload({ waitUntil: "domcontentloaded" });
    await applyManualUpdate(page);
    const rootState = await waitForPackage(page, root, rootB);
    expectCompleteCache(rootState, root);

    await context.setOffline(true);
    await page.reload({ waitUntil: "domcontentloaded" });
    await waitForPackage(page, root, rootB);
    await context.setOffline(false);
  });
});
