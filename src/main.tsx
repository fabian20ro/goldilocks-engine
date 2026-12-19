import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { APP_VERSION } from "virtual:goldilocks-build-info";
import { App } from "./ui/App";
import { setOfflineShellReady } from "./ui/offlineReadiness";
import "./ui/styles.css";

const CONTROLLER_RELOAD_PREFIX = "goldilocks-pwa-controller-version:";
const PWA_DIAGNOSTIC_EVENT = "GOLDILOCKS_PWA_DIAGNOSTIC";

interface WorkerVersion {
  readonly buildId: string;
  readonly cacheName: string;
}

function setPwaDiagnostic(stage: string, detail = ""): void {
  document.documentElement.dataset.pwaStage = stage;
  if (detail) {
    document.documentElement.dataset.pwaDetail = detail
      .replace(/\s+/g, " ")
      .slice(0, 160);
  } else {
    delete document.documentElement.dataset.pwaDetail;
  }
}

function observePwaDiagnostic(event: MessageEvent<unknown>): void {
  const message = event.data;
  if (!message || typeof message !== "object") return;
  const record = message as {
    type?: unknown;
    stage?: unknown;
    detail?: unknown;
    buildId?: unknown;
  };
  if (record.type !== PWA_DIAGNOSTIC_EVENT || typeof record.stage !== "string")
    return;
  const detail = typeof record.detail === "string" ? record.detail : "";
  setPwaDiagnostic(record.stage, detail);
  if (typeof record.buildId === "string")
    document.documentElement.dataset.pwaDiagnosticBuild = record.buildId;
}

function workerUrlForBuild(baseUrl: URL, buildId: string): URL {
  const workerUrl = new URL("sw.js", baseUrl);
  workerUrl.searchParams.set("build", buildId);
  return workerUrl;
}

// A static host can serve the newest bytes for an older `sw.js?build=A` URL.
// Registering the matching URL may then be skipped as byte-identical. The
// build-specific alias is emitted with one harmless source comment so it is a
// distinct script resource and provides a real URL repair.
function repairWorkerUrlForBuild(baseUrl: URL, buildId: string): URL {
  const workerUrl = new URL(`sw-${buildId}.js`, baseUrl);
  workerUrl.searchParams.set("build", buildId);
  return workerUrl;
}

function canonicalWorkerPath(baseUrl: URL): string {
  return new URL("sw.js", baseUrl).pathname;
}

function repairWorkerPath(baseUrl: URL, buildId: string): string {
  return new URL(`sw-${buildId}.js`, baseUrl).pathname;
}

function workerBuildId(
  worker: ServiceWorker | null,
  baseUrl: URL,
): string | null {
  if (!worker) return null;
  const url = new URL(worker.scriptURL);
  if (url.searchParams.getAll("build").length !== 1) return null;
  const buildId = url.searchParams.get("build");
  if (url.pathname === canonicalWorkerPath(baseUrl)) return buildId;
  if (
    buildId &&
    isBuildId(buildId) &&
    url.pathname === repairWorkerPath(baseUrl, buildId)
  )
    return buildId;
  return null;
}

function cacheNameForBuild(baseUrl: URL, buildId: string): string {
  return `goldilocks-shell:${baseUrl.pathname}:${buildId}`;
}

function isBuildId(value: unknown): value is string {
  return typeof value === "string" && /^[a-f0-9]{20}$/.test(value);
}

async function workerVersion(
  worker: ServiceWorker,
): Promise<WorkerVersion | null> {
  return new Promise((resolveVersion) => {
    const channel = new MessageChannel();
    let settled = false;
    let timeout: number | null = null;
    const settle = (version: WorkerVersion | null): void => {
      if (settled) return;
      settled = true;
      if (timeout !== null) window.clearTimeout(timeout);
      channel.port1.close();
      resolveVersion(version);
    };
    timeout = window.setTimeout(() => settle(null), 2_000);
    channel.port1.onmessage = (event: MessageEvent<unknown>) => {
      const message = event.data;
      if (
        !message ||
        typeof message !== "object" ||
        !isBuildId((message as { buildId?: unknown }).buildId) ||
        typeof (message as { cacheName?: unknown }).cacheName !== "string"
      ) {
        settle(null);
        return;
      }
      settle({
        buildId: (message as { buildId: string }).buildId,
        cacheName: (message as { cacheName: string }).cacheName,
      });
    };
    try {
      worker.postMessage({ type: "GOLDILOCKS_PWA_VERSION" }, [channel.port2]);
    } catch {
      settle(null);
    }
  });
}

async function hasCompleteShell(
  baseUrl: URL,
  buildId: string,
): Promise<boolean> {
  const cacheName = cacheNameForBuild(baseUrl, buildId);
  if (!(await caches.keys()).includes(cacheName)) return false;
  const cache = await caches.open(cacheName);
  const assetManifestUrl = new URL("asset-manifest.json", baseUrl).toString();
  const buildInfoUrl = new URL("build-info.json", baseUrl).toString();
  const [shell, metadata, assetManifest] = await Promise.all([
    cache.match(baseUrl.toString()),
    cache.match(buildInfoUrl),
    cache.match(assetManifestUrl),
  ]);
  if (!shell || !metadata || !assetManifest) return false;

  try {
    const [buildInfo, assets] = await Promise.all([
      metadata.clone().json() as Promise<{
        version?: unknown;
        scope?: unknown;
        cacheName?: unknown;
      }>,
      assetManifest.clone().json() as Promise<unknown>,
    ]);
    if (
      buildInfo.version !== buildId ||
      buildInfo.scope !== baseUrl.pathname ||
      buildInfo.cacheName !== cacheName ||
      !Array.isArray(assets)
    )
      return false;

    const urls = [
      baseUrl.toString(),
      new URL("manifest.webmanifest", baseUrl).toString(),
      new URL("icon.svg", baseUrl).toString(),
      assetManifestUrl,
      buildInfoUrl,
    ];
    for (const asset of assets) {
      if (typeof asset !== "string") return false;
      const url = new URL(asset, window.location.origin);
      if (
        url.origin !== window.location.origin ||
        !url.pathname.startsWith(baseUrl.pathname) ||
        url.search ||
        url.hash
      )
        return false;
      urls.push(url.toString());
    }
    if (new Set(urls).size !== urls.length) return false;
    return (await Promise.all(urls.map((url) => cache.match(url)))).every(
      Boolean,
    );
  } catch {
    return false;
  }
}

function reloadOnceForController(buildId: string): void {
  const key = `${CONTROLLER_RELOAD_PREFIX}${buildId}`;
  try {
    if (sessionStorage.getItem(key) === "1") return;
    sessionStorage.setItem(key, "1");
  } catch {
    // Storage denial must not turn a worker update into a reload loop.
    return;
  }
  window.location.reload();
}

async function registerPwa(): Promise<void> {
  setPwaDiagnostic("registering");
  const baseUrl = new URL(import.meta.env.BASE_URL, window.location.origin);
  const workerUrl = workerUrlForBuild(baseUrl, APP_VERSION);
  // register() performs the update check for this versioned worker URL. A
  // second explicit update while that worker is still installing can race a
  // sibling scope's initial shell and leave the candidate needlessly waiting.
  // A first install necessarily changes control from no worker to this worker.
  // Record that first verified controller without reloading its startup page;
  // every later verified build transition is a real redeploy.
  const controllerAtRegistrationStart = navigator.serviceWorker.controller;
  const controllerBuildAtRegistrationStart = workerBuildId(
    controllerAtRegistrationStart,
    baseUrl,
  );
  let observedControllerBuild = controllerBuildAtRegistrationStart;
  let reconciliationSequence = 0;
  let registrationReconciliationSequence = 0;
  let repairInFlight: {
    readonly buildId: string;
    readonly promise: Promise<boolean>;
  } | null = null;
  const observedInstallingWorkers = new WeakSet<ServiceWorker>();
  const requestedWaitingActivations = new WeakSet<ServiceWorker>();
  const activationAttempts = new WeakMap<ServiceWorker, number>();
  const activationHandoffs = new WeakSet<ServiceWorker>();
  const activationInFlight = new WeakSet<ServiceWorker>();
  const pendingActivationFollowups = new WeakSet<ServiceWorker>();

  const requestVerifiedWaitingActivation = async (
    registration: ServiceWorkerRegistration,
    expectedBuild = APP_VERSION,
    workerHint?: ServiceWorker,
    expectedPath?: string,
  ): Promise<boolean> => {
    const waiting = registration.waiting ?? workerHint ?? null;
    if (!waiting) return false;
    if (requestedWaitingActivations.has(waiting)) {
      if (activationInFlight.has(waiting))
        pendingActivationFollowups.add(waiting);
      return false;
    }
    if (activationInFlight.has(waiting)) {
      pendingActivationFollowups.add(waiting);
      return false;
    }
    if (waiting.state !== "installed") return false;
    const attempts = activationAttempts.get(waiting) ?? 0;
    if (attempts >= 3) return false;

    activationInFlight.add(waiting);

    try {
      // A stale-host repair can retain the old query while serving new worker
      // bytes. Leave that worker on the identity-repair path rather than
      // activating it under the wrong URL.
      if (
        workerBuildId(waiting, baseUrl) !== expectedBuild ||
        (expectedPath && new URL(waiting.scriptURL).pathname !== expectedPath)
      )
        return false;
      const version = await workerVersion(waiting);
      if (
        (registration.waiting !== waiting && waiting.state !== "installed") ||
        !version ||
        version.buildId !== expectedBuild ||
        version.cacheName !== cacheNameForBuild(baseUrl, version.buildId)
      )
        return false;

      activationAttempts.set(waiting, attempts + 1);
      requestedWaitingActivations.add(waiting);
      waiting.postMessage({ type: "GOLDILOCKS_PWA_ACTIVATE" });
      setPwaDiagnostic("activating", expectedBuild);
      // The installed state event can precede registration.waiting becoming
      // observable. One next-task handoff closes that ordering gap; lifecycle
      // events remain the only other retry source, and the total is bounded.
      if (!activationHandoffs.has(waiting)) {
        activationHandoffs.add(waiting);
        window.setTimeout(() => {
          if (waiting.state === "installed")
            retryVerifiedWaitingActivation(
              registration,
              expectedBuild,
              waiting,
              expectedPath,
            );
        }, 0);
      }
      return true;
    } catch {
      requestedWaitingActivations.delete(waiting);
      return false;
    } finally {
      activationInFlight.delete(waiting);
      if (
        pendingActivationFollowups.has(waiting) &&
        waiting.state === "installed" &&
        registration.waiting === waiting
      ) {
        pendingActivationFollowups.delete(waiting);
        retryVerifiedWaitingActivation(
          registration,
          expectedBuild,
          waiting,
          expectedPath,
        );
      } else {
        pendingActivationFollowups.delete(waiting);
      }
    }
  };

  const retryVerifiedWaitingActivation = (
    registration: ServiceWorkerRegistration,
    expectedBuild: string,
    waiting: ServiceWorker,
    expectedPath?: string,
  ): void => {
    if (
      waiting.state !== "installed" ||
      (activationAttempts.get(waiting) ?? 0) >= 3
    )
      return;
    requestedWaitingActivations.delete(waiting);
    void requestVerifiedWaitingActivation(
      registration,
      expectedBuild,
      waiting,
      expectedPath,
    );
  };

  const isMatchingActiveWorker = async (
    registration: ServiceWorkerRegistration,
    buildId: string,
    expectedPath?: string,
  ): Promise<boolean> => {
    const active = registration.active;
    if (
      !active ||
      active.state !== "activated" ||
      workerBuildId(active, baseUrl) !== buildId ||
      (expectedPath && new URL(active.scriptURL).pathname !== expectedPath)
    )
      return false;
    const version = await workerVersion(active);
    return (
      active === registration.active &&
      version?.buildId === buildId &&
      version.cacheName === cacheNameForBuild(baseUrl, buildId)
    );
  };

  const waitForMatchingActiveWorker = (
    registration: ServiceWorkerRegistration,
    buildId: string,
    expectedPath?: string,
  ): {
    promise: Promise<boolean>;
    cancel: () => void;
  } => {
    let settled = false;
    let timeout: number | null = null;
    const observedWorkers = new WeakSet<ServiceWorker>();
    let resolveResult: (matched: boolean) => void = () => undefined;

    const cleanup = (): void => {
      registration.removeEventListener("updatefound", observeRegistration);
      navigator.serviceWorker.removeEventListener(
        "controllerchange",
        checkRegistration,
      );
      if (timeout !== null) window.clearTimeout(timeout);
    };
    const settle = (matched: boolean): void => {
      if (settled) return;
      settled = true;
      cleanup();
      resolveResult(matched);
    };
    const retryWaitingAfterActive = (): void => {
      const active = registration.active;
      const waiting = registration.waiting;
      if (
        !active ||
        active.state !== "activated" ||
        !waiting ||
        waiting.state !== "installed"
      )
        return;
      retryVerifiedWaitingActivation(
        registration,
        buildId,
        waiting,
        expectedPath,
      );
    };
    const observeWorker = (worker: ServiceWorker | null): void => {
      if (!worker || observedWorkers.has(worker)) return;
      observedWorkers.add(worker);
      worker.addEventListener("statechange", () => {
        checkRegistration();
        if (worker.state === "installed")
          void requestVerifiedWaitingActivation(
            registration,
            buildId,
            worker,
            expectedPath,
          );
        if (worker.state === "activated") retryWaitingAfterActive();
      });
    };
    const checkRegistration = (): void => {
      if (settled) return;
      observeWorker(registration.installing);
      observeWorker(registration.waiting);
      void requestVerifiedWaitingActivation(
        registration,
        buildId,
        undefined,
        expectedPath,
      );
      observeWorker(registration.active);
      retryWaitingAfterActive();
      void isMatchingActiveWorker(registration, buildId, expectedPath).then(
        (matched) => {
          if (matched) settle(true);
        },
      );
    };
    const observeRegistration = (): void => {
      observeWorker(registration.installing);
      observeWorker(registration.waiting);
      checkRegistration();
    };
    const promise = new Promise<boolean>((resolve) => {
      resolveResult = resolve;
      registration.addEventListener("updatefound", observeRegistration);
      navigator.serviceWorker.addEventListener(
        "controllerchange",
        checkRegistration,
      );
      observeRegistration();
      timeout = window.setTimeout(() => settle(false), 15_000);
    });
    return { promise, cancel: () => settle(false) };
  };

  const repairRegistrationIdentity = (
    buildId: string,
    registrationHint?: ServiceWorkerRegistration,
  ): Promise<boolean> => {
    if (repairInFlight?.buildId === buildId) return repairInFlight.promise;
    const promise = (async (): Promise<boolean> => {
      setPwaDiagnostic("repairing", buildId);
      try {
        const existingRegistration =
          registrationHint ??
          (await navigator.serviceWorker.getRegistration(baseUrl.pathname));
        if (
          existingRegistration &&
          (await isMatchingActiveWorker(existingRegistration, buildId))
        )
          return true;

        const activateRepairWorker = async (
          targetUrl: URL,
          expectedPath: string,
        ): Promise<boolean> => {
          const registration = await navigator.serviceWorker.register(
            targetUrl,
            {
              scope: baseUrl.pathname,
              updateViaCache: "none",
            },
          );
          // Attach before the explicit update check so an incumbent stale-URL
          // worker cannot transition between update() and observation.
          const readiness = waitForMatchingActiveWorker(
            registration,
            buildId,
            expectedPath,
          );
          try {
            await registration.update();
          } catch {
            readiness.cancel();
            return false;
          }
          return await readiness.promise;
        };

        const repairUrl = repairWorkerUrlForBuild(baseUrl, buildId);
        // The byte-distinct alias is the reliable identity repair when a
        // nested-scope client is live: its activation claims the root client,
        // while the nested worker keeps the more-specific Pages scope. A
        // static host may omit aliases, so retain a canonical fallback for
        // ordinary root-only sessions.
        // Replace any incumbent registration first. An already-installed
        // canonical candidate can otherwise keep the registration's waiting
        // slot occupied while the alias update is requested, leaving the
        // alias unable to receive the bounded activation handoff.
        if (existingRegistration) {
          const incumbentWaiting = existingRegistration.waiting;
          if (
            incumbentWaiting &&
            incumbentWaiting.state === "installed" &&
            workerBuildId(incumbentWaiting, baseUrl) === buildId
          ) {
            const incumbentPath = new URL(incumbentWaiting.scriptURL).pathname;
            const readiness = waitForMatchingActiveWorker(
              existingRegistration,
              buildId,
              incumbentPath,
            );
            void requestVerifiedWaitingActivation(
              existingRegistration,
              buildId,
              incumbentWaiting,
              incumbentPath,
            );
            await readiness.promise;
          }
          await existingRegistration.unregister();
        }
        const repairActivated = await activateRepairWorker(
          repairUrl,
          repairUrl.pathname,
        );
        const canonicalUrl = workerUrlForBuild(baseUrl, buildId);
        if (!repairActivated) {
          if (
            !(await activateRepairWorker(
              canonicalUrl,
              canonicalWorkerPath(baseUrl),
            ))
          ) {
            setPwaDiagnostic("repair-failed", buildId);
            return false;
          }
          return true;
        }

        // The alias is a one-transition identity repair. Restore the
        // canonical registration URL before returning so the next deployment
        // does not depend on the old alias still being hosted.
        if (
          !(await activateRepairWorker(
            canonicalUrl,
            canonicalWorkerPath(baseUrl),
          ))
        ) {
          setPwaDiagnostic("repair-failed", buildId);
          return false;
        }
        return true;
      } catch {
        setPwaDiagnostic("repair-failed", buildId);
        // Do not reload into a potentially incomplete deployment when its
        // versioned controller URL cannot be restored.
        return false;
      }
    })();
    repairInFlight = { buildId, promise };
    void promise.finally(() => {
      if (repairInFlight?.promise !== promise) return;
      repairInFlight = null;
      // Alias activation can claim the root page before canonical restoration
      // finishes. Reconcile only after the repair promise clears so the page
      // cannot reload and expose a still-alias registration to the next
      // deployment.
      void navigator.serviceWorker
        .getRegistration(baseUrl.pathname)
        .then((currentRegistration) => {
          if (currentRegistration)
            void reconcileRegistration(currentRegistration);
        });
      void reconcileController();
    });
    return promise;
  };

  const reconcileWaitingIdentity = async (
    registration: ServiceWorkerRegistration,
    workerHint?: ServiceWorker,
  ): Promise<boolean> => {
    const waiting = registration.waiting ?? workerHint;
    if (!waiting || waiting.state !== "installed") return false;
    const urlBuild = workerBuildId(waiting, baseUrl);
    const version = await workerVersion(waiting);
    if (
      (registration.waiting && registration.waiting !== waiting) ||
      !version ||
      version.cacheName !== cacheNameForBuild(baseUrl, version.buildId)
    )
      return false;

    if (repairInFlight?.buildId === version.buildId) return false;

    if (urlBuild === version.buildId) {
      if (version.buildId === APP_VERSION) return false;
      // A valid candidate for a later deployment still needs the identity
      // repair path. Do not activate it under a page's retained URL; the
      // repair replaces the incumbent registration and uses the byte-distinct
      // alias before restoring the canonical URL.
      return await repairRegistrationIdentity(version.buildId, registration);
    }

    // A later deployment can replace the bytes at the canonical sw.js URL
    // after a prior repair activated sw-{build}.js. The waiting worker then
    // carries the next embedded build under the retained URL; repair that
    // identity before any activation request can accept the wrong URL.
    return await repairRegistrationIdentity(version.buildId, registration);
  };

  const reconcileRegistration = async (
    registration: ServiceWorkerRegistration,
  ): Promise<void> => {
    const sequence = ++registrationReconciliationSequence;
    const active = registration.active;
    if (!active) {
      await requestVerifiedWaitingActivation(registration);
      return;
    }
    const activeBuild = workerBuildId(active, baseUrl);
    const version = await workerVersion(active);
    if (
      sequence !== registrationReconciliationSequence ||
      active !== registration.active ||
      !activeBuild ||
      !version ||
      version.cacheName !== cacheNameForBuild(baseUrl, version.buildId)
    )
      return;

    if (activeBuild !== version.buildId) {
      if (await repairRegistrationIdentity(version.buildId, registration))
        await reconcileRegistration(registration);
      return;
    }
    if (repairInFlight) return;
    if (await requestVerifiedWaitingActivation(registration)) return;
    if (
      sequence !== registrationReconciliationSequence ||
      active !== registration.active
    )
      return;

    // Do not turn a first install into a second navigation. In particular,
    // activation can reach this listener just before `clients.claim()` has
    // dispatched controllerchange. That controller acquisition is recorded by
    // reconcileController below; only a later, already-observed deployment may
    // ask the page to converge through a reload.
    if (
      controllerBuildAtRegistrationStart === null &&
      observedControllerBuild === null
    )
      return;

    // A root worker intentionally avoids global `clients.claim()` while a
    // complete nested Pages shell exists. Its own already-open page still
    // needs to converge, so use the registration lifecycle (not polling) to
    // reload only when a different verified active build is ready.
    if (activeBuild === observedControllerBuild) return;
    const completeShell = await hasCompleteShell(baseUrl, activeBuild);
    if (
      sequence !== registrationReconciliationSequence ||
      active !== registration.active ||
      !completeShell
    )
      return;
    const controllerBuild = workerBuildId(
      navigator.serviceWorker.controller,
      baseUrl,
    );
    if (activeBuild !== controllerBuild || activeBuild !== APP_VERSION)
      reloadOnceForController(activeBuild);
  };

  const reconcileController = async (): Promise<void> => {
    const sequence = ++reconciliationSequence;
    const controller = navigator.serviceWorker.controller;
    if (!controller) {
      setOfflineShellReady(false);
      return;
    }
    const controllerBuild = workerBuildId(controller, baseUrl);
    const version = await workerVersion(controller);
    if (
      sequence !== reconciliationSequence ||
      controller !== navigator.serviceWorker.controller ||
      !controllerBuild ||
      !version ||
      version.cacheName !== cacheNameForBuild(baseUrl, version.buildId)
    ) {
      setOfflineShellReady(false);
      return;
    }

    // Static file hosts normally ignore a worker URL's query string. During an
    // A-to-B deployment Chromium can therefore execute B bytes at the retained
    // `sw.js?build=A` registration URL. The worker's embedded build/cache
    // response is the only reliable identity at this point. Re-registering B
    // under its matching URL creates one event-driven controller transition;
    // only that matching controller is allowed to reload the page.
    if (controllerBuild !== version.buildId) {
      setOfflineShellReady(false);
      if (await repairRegistrationIdentity(version.buildId)) {
        const registration = await navigator.serviceWorker.getRegistration(
          baseUrl.pathname,
        );
        if (registration) await reconcileRegistration(registration);
      }
      return;
    }
    if (repairInFlight) return;

    const controllerMatchesApp = controllerBuild === APP_VERSION;
    const completeCurrentShell =
      controllerMatchesApp && (await hasCompleteShell(baseUrl, APP_VERSION));
    if (
      sequence !== reconciliationSequence ||
      controller !== navigator.serviceWorker.controller
    )
      return;
    setOfflineShellReady(completeCurrentShell);
    // The first controller acquired by an uncontrolled page is its initial
    // install and must not reload the startup page. Every later verified
    // controller build is a deploy transition, including one that happens
    // after that initial install has completed.
    if (observedControllerBuild === null) {
      observedControllerBuild = controllerBuild;
      if (controllerBuild !== APP_VERSION)
        reloadOnceForController(controllerBuild);
      return;
    }
    if (controllerBuild !== observedControllerBuild) {
      observedControllerBuild = controllerBuild;
      reloadOnceForController(controllerBuild);
    }
  };
  // Attach before register(): an update can install and claim very quickly.
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    void reconcileController();
  });

  const registration = await navigator.serviceWorker.register(workerUrl, {
    scope: baseUrl.pathname,
    updateViaCache: "none",
  });
  const observeInstallingWorker = (worker: ServiceWorker): void => {
    if (observedInstallingWorkers.has(worker)) return;
    observedInstallingWorkers.add(worker);
    setPwaDiagnostic("installing", workerBuildId(worker, baseUrl) ?? "");
    worker.addEventListener("statechange", () => {
      if (worker.state === "installed") setPwaDiagnostic("installed");
      if (worker.state === "activated") setPwaDiagnostic("activated");
      if (worker.state === "redundant")
        setPwaDiagnostic(
          "update-rejected",
          "candidate worker became redundant",
        );
      if (worker.state === "installed")
        void reconcileWaitingIdentity(registration, worker).then((repaired) => {
          if (!repaired && workerBuildId(worker, baseUrl) === APP_VERSION)
            void requestVerifiedWaitingActivation(
              registration,
              APP_VERSION,
              worker,
            );
        });
      if (worker.state === "activated" || worker.state === "redundant")
        void reconcileRegistration(registration);
    });
  };
  const observeRegistration = (): void => {
    if (registration.installing)
      observeInstallingWorker(registration.installing);
    if (registration.waiting) {
      observeInstallingWorker(registration.waiting);
      void reconcileWaitingIdentity(registration).then((repaired) => {
        const waiting = registration.waiting;
        if (
          !repaired &&
          waiting &&
          workerBuildId(waiting, baseUrl) === APP_VERSION
        )
          void requestVerifiedWaitingActivation(registration);
      });
    }
  };
  registration.addEventListener("updatefound", observeRegistration);
  observeRegistration();

  await navigator.serviceWorker.ready;
  await reconcileRegistration(registration);
  await reconcileController();
  // Covers a controller transition that completed before the browser
  // dispatched its event to this document.
  await reconcileController();
  if (document.documentElement.dataset.offlineReady === "true")
    setPwaDiagnostic("ready", APP_VERSION);
}

document.documentElement.dataset.appVersion = APP_VERSION;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.addEventListener("message", observePwaDiagnostic);
    setOfflineShellReady(false);
    void registerPwa().catch((error: unknown) => {
      setPwaDiagnostic(
        "registration-failed",
        error instanceof Error ? error.message : String(error),
      );
      setOfflineShellReady(false);
    });
  });
}
