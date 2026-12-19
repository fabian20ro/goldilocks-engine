import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { createServer, type Server } from "node:http";
import { extname, relative, resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";

const ROOT = resolve(process.cwd());
const FIXTURE_ROOT = resolve(ROOT, ".cache/pwa-update");
const HOST = "127.0.0.1";
const PORT = 4183;

type Deployment = "a" | "b";

interface ScopeDefinition {
  readonly name: "root" | "pages";
  readonly basePath: string;
}

interface BuildInfo {
  readonly version: string;
  readonly cacheName: string;
}

interface Identity {
  readonly appVersion: string | null;
  readonly controllerBuild: string | null;
  readonly workerBuild: string | null;
  readonly controllerPath: string | null;
  readonly activePath: string | null;
  readonly controllerUrlBuild: string | null;
  readonly activeUrlBuild: string | null;
  readonly registrationScope: string | null;
  readonly controllerMatchesActive: boolean;
  readonly cacheNames: readonly string[];
  readonly reloadMarker: string | null;
}

const SCOPES: readonly ScopeDefinition[] = [
  { name: "root", basePath: "/" },
  { name: "pages", basePath: "/goldilocks-engine/" },
];

const CONTENT_TYPES: Record<string, string> = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json; charset=utf-8",
};

let deployments: Record<ScopeDefinition["name"], Deployment> = {
  root: "a",
  pages: "a",
};
let server: Server;

function scopeForPath(pathname: string): ScopeDefinition | null {
  return (
    [...SCOPES]
      .sort((left, right) => right.basePath.length - left.basePath.length)
      .find((scope) => pathname.startsWith(scope.basePath)) ?? null
  );
}

function fixtureDirectory(
  scope: ScopeDefinition,
  deployment = deployments[scope.name],
): string {
  return resolve(FIXTURE_ROOT, scope.name + "-" + deployment);
}

function urlFor(scope: ScopeDefinition): string {
  return "http://" + HOST + ":" + PORT + scope.basePath;
}

async function buildInfo(
  scope: ScopeDefinition,
  deployment: Deployment,
): Promise<BuildInfo> {
  return JSON.parse(
    await readFile(
      resolve(fixtureDirectory(scope, deployment), "build-info.json"),
      "utf8",
    ),
  ) as BuildInfo;
}

async function startFixtureServer(): Promise<void> {
  server = createServer(async (request, response) => {
    const url = new URL(request.url ?? "/", "http://" + HOST + ":" + PORT);
    const scope = scopeForPath(url.pathname);
    if (!scope) {
      response.writeHead(404, { "Cache-Control": "no-store" });
      response.end("not found");
      return;
    }

    const fixture = fixtureDirectory(scope);
    const requested = url.pathname.slice(scope.basePath.length) || "index.html";
    const file = resolve(fixture, requested);
    if (relative(fixture, file).startsWith("..") || file === fixture) {
      response.writeHead(404, { "Cache-Control": "no-store" });
      response.end("not found");
      return;
    }

    try {
      const body = await readFile(file);
      const headers: Record<string, string> = {
        "Cache-Control": "no-store",
        "Content-Type":
          CONTENT_TYPES[extname(file)] ?? "application/octet-stream",
      };
      if (url.pathname.endsWith("/sw.js"))
        headers["Service-Worker-Allowed"] = scope.basePath;
      response.writeHead(200, headers);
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
  await new Promise<void>((resolveServer, reject) => {
    server.close((error) => (error ? reject(error) : resolveServer()));
  });
}

async function identity(page: Page, scope: ScopeDefinition): Promise<Identity> {
  return page.evaluate(async (basePath) => {
    const controller = navigator.serviceWorker.controller;
    const registration =
      await navigator.serviceWorker.getRegistration(basePath);
    const active = registration?.active ?? null;
    const readVersion = (worker: ServiceWorker | null) =>
      worker
        ? new Promise<{ buildId?: unknown } | null>((resolveMessage) => {
            const channel = new MessageChannel();
            const timeout = window.setTimeout(
              () => resolveMessage(null),
              2_000,
            );
            channel.port1.onmessage = (event) => {
              window.clearTimeout(timeout);
              resolveMessage(event.data);
            };
            worker.postMessage({ type: "GOLDILOCKS_PWA_VERSION" }, [
              channel.port2,
            ]);
          })
        : Promise.resolve(null);
    const controllerMessage = await readVersion(controller);
    const activeMessage = await readVersion(active);
    const cacheNames = await caches.keys();
    const controllerBuild =
      controllerMessage && typeof controllerMessage.buildId === "string"
        ? controllerMessage.buildId
        : null;
    const workerBuild =
      activeMessage && typeof activeMessage.buildId === "string"
        ? activeMessage.buildId
        : null;
    const controllerUrl = controller ? new URL(controller.scriptURL) : null;
    const activeUrl = active ? new URL(active.scriptURL) : null;
    const prefix = "goldilocks-shell:" + basePath + ":";
    const marker = controllerBuild
      ? sessionStorage.getItem(
          "goldilocks-pwa-controller-version:" + controllerBuild,
        )
      : null;
    return {
      appVersion: document.documentElement.dataset.appVersion ?? null,
      controllerBuild,
      workerBuild,
      controllerPath: controllerUrl?.pathname ?? null,
      activePath: activeUrl?.pathname ?? null,
      controllerUrlBuild: controllerUrl?.searchParams.get("build") ?? null,
      activeUrlBuild: activeUrl?.searchParams.get("build") ?? null,
      registrationScope: registration?.scope ?? null,
      controllerMatchesActive: Boolean(
        controller && active && controller === active,
      ),
      cacheNames: cacheNames.filter((name) => name.startsWith(prefix)).sort(),
      reloadMarker: marker,
    };
  }, scope.basePath);
}

function expectedIdentity(
  scope: ScopeDefinition,
  build: BuildInfo,
  marker: string | null,
  scriptUrlBuild = build.version,
): Identity {
  const workerPath = `${scope.basePath}sw.js`;
  return {
    appVersion: build.version,
    controllerBuild: build.version,
    workerBuild: build.version,
    controllerPath: workerPath,
    activePath: workerPath,
    controllerUrlBuild: scriptUrlBuild,
    activeUrlBuild: scriptUrlBuild,
    registrationScope: `http://${HOST}:${PORT}${scope.basePath}`,
    controllerMatchesActive: true,
    cacheNames: [build.cacheName],
    reloadMarker: marker,
  };
}

async function waitForIdentity(
  page: Page,
  scope: ScopeDefinition,
  expected: Identity,
): Promise<void> {
  await expect
    .poll(
      async () => {
        try {
          return await identity(page, scope);
        } catch (error) {
          const message =
            error instanceof Error ? error.message : String(error);
          if (
            message.includes("Execution context was destroyed") ||
            message.includes("Failed to fetch")
          )
            return null;
          throw error;
        }
      },
      { timeout: 20_000 },
    )
    .toEqual(expected);
}

async function settleControlledWorker(
  page: Page,
  scope: ScopeDefinition,
  expected: BuildInfo,
): Promise<void> {
  await page.evaluate(
    async ({ basePath, expectedBuild }) => {
      const registration =
        await navigator.serviceWorker.getRegistration(basePath);
      const active = registration?.active;
      if (
        !active ||
        active.state !== "activated" ||
        navigator.serviceWorker.controller !== active
      )
        throw new Error("controlled worker is not fully active");

      await new Promise<void>((resolve, reject) => {
        const channel = new MessageChannel();
        const timeout = window.setTimeout(() => {
          channel.port1.close();
          reject(new Error("controlled worker did not answer"));
        }, 2_000);
        channel.port1.onmessage = (event) => {
          window.clearTimeout(timeout);
          channel.port1.close();
          const data = event.data as { buildId?: unknown } | null;
          if (data?.buildId !== expectedBuild) {
            reject(new Error("controlled worker identity is not settled"));
            return;
          }
          resolve();
        };
        active.postMessage({ type: "GOLDILOCKS_PWA_VERSION" }, [channel.port2]);
      });
    },
    { basePath: scope.basePath, expectedBuild: expected.version },
  );
  await page.waitForLoadState("networkidle");
}

async function applyManualUpdate(page: Page): Promise<void> {
  const notice = page.getByTestId("pwa-update-notice");
  await expect(notice).toBeVisible({ timeout: 20_000 });
  await notice.getByRole("button", { name: /update|retry/i }).click();
}

test.describe("verifier round 028: stale worker URL identity", () => {
  test.setTimeout(60_000);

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

  test.beforeEach(() => {
    deployments = { root: "a", pages: "a" };
  });

  for (const scope of SCOPES) {
    test(
      "converges an already-open " + scope.name + " client after A to B",
      async ({ page, context }) => {
        const buildA = await buildInfo(scope, "a");
        const buildB = await buildInfo(scope, "b");

        await page.goto(urlFor(scope), { waitUntil: "domcontentloaded" });
        await waitForIdentity(
          page,
          scope,
          expectedIdentity(scope, buildA, null),
        );
        await settleControlledWorker(page, scope, buildA);

        deployments[scope.name] = "b";
        await page.evaluate(async (basePath) => {
          const registration =
            await navigator.serviceWorker.getRegistration(basePath);
          if (!registration)
            throw new Error("missing service-worker registration");
          await registration.update();
        }, scope.basePath);

        await applyManualUpdate(page);
        await waitForIdentity(
          page,
          scope,
          expectedIdentity(scope, buildB, "1", buildA.version),
        );

        await context.setOffline(true);
        await page.reload({ waitUntil: "domcontentloaded" });
        await waitForIdentity(
          page,
          scope,
          expectedIdentity(scope, buildB, "1", buildA.version),
        );
        await context.setOffline(false);
      },
    );
  }
});
