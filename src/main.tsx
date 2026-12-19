import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { APP_VERSION } from "virtual:goldilocks-build-info";
import { App } from "./ui/App";
import {
  isDurableStateReady,
  setOfflineShellReady,
  waitForDurableStateReady,
} from "./ui/offlineReadiness";
import {
  PWA_UPDATE_REQUEST_EVENT,
  PWA_UPDATE_STATE_EVENT,
  type PwaUpdateAvailableDetail,
} from "./pwa/updateEvents";
import "./ui/styles.css";

const PWA_DIAGNOSTIC_EVENT = "GOLDILOCKS_PWA_DIAGNOSTIC";
const INSTALL_SETTLE_TIMEOUT_MS = 15_000;
const ACTIVE_SLOT_HANDOFF_TURNS = 6;
const UPDATE_DIAGNOSTIC_STAGES = new Set([
  "update-available",
  "activating",
  "failed",
]);
const UPDATE_FAILURE_DIAGNOSTIC_STAGES = new Set([
  "install-failed",
  "update-rejected",
]);

let pwaUpdateStatus: PwaUpdateAvailableDetail["status"] | null = null;

interface WorkerVersion {
  readonly buildId: string;
  readonly cacheName: string;
}

function setPwaDiagnostic(stage: string, detail = ""): void {
  // Registration readiness is a late lifecycle signal. Once a concrete update
  // offer or activation result is visible, it must not erase that player-facing
  // state before React or a browser probe can observe it.
  if (
    pwaUpdateStatus &&
    !UPDATE_DIAGNOSTIC_STAGES.has(stage) &&
    !UPDATE_FAILURE_DIAGNOSTIC_STAGES.has(stage)
  )
    return;
  document.documentElement.dataset.pwaStage = stage;
  if (detail) {
    document.documentElement.dataset.pwaDetail = detail
      .replace(/\s+/g, " ")
      .slice(0, 160);
  } else delete document.documentElement.dataset.pwaDetail;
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
  setPwaDiagnostic(
    record.stage,
    typeof record.detail === "string" ? record.detail : "",
  );
  if (typeof record.buildId === "string")
    document.documentElement.dataset.pwaDiagnosticBuild = record.buildId;
}

function workerUrlForBuild(baseUrl: URL, buildId: string): URL {
  const workerUrl = new URL("sw.js", baseUrl);
  workerUrl.searchParams.set("build", buildId);
  return workerUrl;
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
  return new Promise((resolve) => {
    const channel = new MessageChannel();
    let settled = false;
    const timeout = window.setTimeout(() => finish(null), 2_000);
    const finish = (version: WorkerVersion | null): void => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      channel.port1.close();
      resolve(version);
    };
    channel.port1.onmessage = (event: MessageEvent<unknown>) => {
      const value = event.data;
      if (
        !value ||
        typeof value !== "object" ||
        !isBuildId((value as { buildId?: unknown }).buildId) ||
        typeof (value as { cacheName?: unknown }).cacheName !== "string"
      ) {
        finish(null);
        return;
      }
      finish({
        buildId: (value as { buildId: string }).buildId,
        cacheName: (value as { cacheName: string }).cacheName,
      });
    };
    try {
      worker.postMessage({ type: "GOLDILOCKS_PWA_VERSION" }, [channel.port2]);
    } catch {
      finish(null);
    }
  });
}

function publishUpdateState(
  status: PwaUpdateAvailableDetail["status"],
  buildId: string,
  reason?: PwaUpdateAvailableDetail["reason"],
): void {
  pwaUpdateStatus = status;
  document.documentElement.dataset.pwaUpdateStatus = status;
  document.documentElement.dataset.pwaUpdateBuild = buildId;
  if (reason) document.documentElement.dataset.pwaUpdateReason = reason;
  else delete document.documentElement.dataset.pwaUpdateReason;
  setPwaDiagnostic(
    status === "available" ? "update-available" : status,
    buildId,
  );
  window.dispatchEvent(
    new CustomEvent<PwaUpdateAvailableDetail>(PWA_UPDATE_STATE_EVENT, {
      detail: { status, buildId, ...(reason ? { reason } : {}) },
    }),
  );
}

function markExplicitReload(buildId: string): void {
  try {
    sessionStorage.setItem(`goldilocks-pwa-controller-version:${buildId}`, "1");
  } catch {
    // A denied session store must not prevent the player from applying an update.
  }
}

function waitForActivated(worker: ServiceWorker): Promise<boolean> {
  if (worker.state === "activated") return Promise.resolve(true);
  if (worker.state === "redundant") return Promise.resolve(false);
  return new Promise((resolve) => {
    let settled = false;
    const finish = (result: boolean): void => {
      if (settled) return;
      settled = true;
      worker.removeEventListener("statechange", onStateChange);
      window.clearTimeout(timeout);
      resolve(result);
    };
    const onStateChange = (): void => {
      if (worker.state === "activated") finish(true);
      else if (worker.state === "redundant") finish(false);
    };
    const timeout = window.setTimeout(
      () => finish(false),
      INSTALL_SETTLE_TIMEOUT_MS,
    );
    worker.addEventListener("statechange", onStateChange);
    onStateChange();
  });
}

interface ActivationCompletion {
  readonly claimed: boolean;
}

interface ActivationDiagnosticWait {
  readonly promise: Promise<ActivationCompletion | null>;
  readonly cancel: () => void;
}

function waitForActivationDiagnostic(
  expectedBuild: string,
): ActivationDiagnosticWait {
  let resolveResult: (result: ActivationCompletion | null) => void = () =>
    undefined;
  let settled = false;
  let timeout = 0;
  const onMessage = (event: MessageEvent<unknown>): void => {
    const message = event.data;
    if (
      !message ||
      typeof message !== "object" ||
      (message as { type?: unknown }).type !== PWA_DIAGNOSTIC_EVENT ||
      (message as { stage?: unknown }).stage !== "activated" ||
      (message as { buildId?: unknown }).buildId !== expectedBuild
    )
      return;
    finish({
      // Root activation claims the current client. A live nested Pages client
      // deliberately suppresses that claim so its more-specific owner remains
      // isolated; the root page still reloads from the validated registration.
      claimed:
        (message as { detail?: unknown }).detail !== "nested-scope-preserved",
    });
  };
  const finish = (result: ActivationCompletion | null): void => {
    if (settled) return;
    settled = true;
    navigator.serviceWorker.removeEventListener("message", onMessage);
    window.clearTimeout(timeout);
    resolveResult(result);
  };
  const promise = new Promise<ActivationCompletion | null>((resolve) => {
    resolveResult = resolve;
    navigator.serviceWorker.addEventListener("message", onMessage);
    timeout = window.setTimeout(() => finish(null), INSTALL_SETTLE_TIMEOUT_MS);
  });
  return { promise, cancel: () => finish(null) };
}

async function waitForActiveWorker(
  registration: ServiceWorkerRegistration,
  expectedBuild: string,
  baseUrl: URL,
): Promise<boolean> {
  // `statechange(activated)` can precede the registration.active slot update
  // by a task. Give that native handoff a small, bounded event-loop window and
  // verify the slot's embedded identity before navigating. This is not a
  // background retry or an update poll; it only completes the click already
  // requested by the player.
  const scopePath = new URL(registration.scope).pathname;
  for (let turn = 0; turn < ACTIVE_SLOT_HANDOFF_TURNS; turn += 1) {
    // Re-read the registration after each task. Chromium can expose the
    // pre-activation object through the original registration while its
    // native slot is being committed.
    const observedRegistration =
      (await navigator.serviceWorker.getRegistration(scopePath)) ??
      registration;
    const active = observedRegistration.active;
    if (
      await isValidatedActiveWorker(
        observedRegistration,
        active,
        expectedBuild,
        baseUrl,
      )
    )
      return true;
    await new Promise<void>((resolve) => window.setTimeout(resolve, 0));
  }
  return false;
}

async function isValidatedActiveWorker(
  registration: ServiceWorkerRegistration,
  worker: ServiceWorker | null,
  expectedBuild: string,
  baseUrl: URL,
): Promise<boolean> {
  if (!worker || worker.state !== "activated") return false;
  const expectedPath = new URL(workerUrlForBuild(baseUrl, expectedBuild))
    .pathname;
  if (new URL(worker.scriptURL).pathname !== expectedPath) return false;
  const version = await workerVersion(worker);
  if (
    !version ||
    version.buildId !== expectedBuild ||
    version.cacheName !== cacheNameForBuild(baseUrl, expectedBuild)
  )
    return false;
  const cacheNames = await caches.keys();
  const scopedCachePrefix = `goldilocks-shell:${baseUrl.pathname}:`;
  const scopedCacheNames = cacheNames.filter((name) =>
    name.startsWith(scopedCachePrefix),
  );
  return (
    scopedCacheNames.length === 1 &&
    scopedCacheNames[0] === version.cacheName &&
    registration.active === worker
  );
}

async function isValidatedController(
  expectedBuild: string,
  baseUrl: URL,
): Promise<boolean> {
  const controller = navigator.serviceWorker.controller;
  if (!controller) return false;
  const scopePath = baseUrl.pathname;
  const registration =
    (await navigator.serviceWorker.getRegistration(scopePath)) ?? null;
  return Boolean(
    registration &&
      controller === registration.active &&
      (await isValidatedActiveWorker(
        registration,
        controller,
        expectedBuild,
        baseUrl,
      )),
  );
}

function waitForValidatedController(
  expectedBuild: string,
  baseUrl: URL,
): Promise<boolean> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (valid: boolean): void => {
      if (settled) return;
      settled = true;
      navigator.serviceWorker.removeEventListener(
        "controllerchange",
        onControllerChange,
      );
      window.clearTimeout(timeout);
      resolve(valid);
    };
    const check = async (): Promise<void> => {
      if (await isValidatedController(expectedBuild, baseUrl)) finish(true);
    };
    const onControllerChange = (): void => {
      // Let the browser finish the registration-slot handoff before reading
      // the controller identity; one event is enough, with no polling loop.
      window.setTimeout(() => void check(), 0);
    };
    const timeout = window.setTimeout(
      () => finish(false),
      INSTALL_SETTLE_TIMEOUT_MS,
    );
    navigator.serviceWorker.addEventListener(
      "controllerchange",
      onControllerChange,
    );
    void check();
  });
}

async function registerPwa(): Promise<void> {
  const baseUrl = new URL(import.meta.env.BASE_URL, window.location.origin);
  const registration = await navigator.serviceWorker.register(
    workerUrlForBuild(baseUrl, APP_VERSION),
    { scope: baseUrl.pathname, updateViaCache: "none" },
  );
  let updateWorker: ServiceWorker | null = null;
  let updateBuild = "";
  let activationRequested = false;
  let reloadIssued = false;

  const updateOfflineReadiness = async (): Promise<void> => {
    const controller = navigator.serviceWorker.controller;
    const version = controller ? await workerVersion(controller) : null;
    const cacheNames = await caches.keys();
    setOfflineShellReady(
      Boolean(
        version &&
          version.cacheName === cacheNameForBuild(baseUrl, version.buildId) &&
          cacheNames.includes(version.cacheName),
      ),
    );
  };

  const inspectWorker = async (worker: ServiceWorker | null): Promise<void> => {
    if (!worker || worker.state !== "installed") return;
    const version = await workerVersion(worker);
    const controllerVersion = navigator.serviceWorker.controller
      ? await workerVersion(navigator.serviceWorker.controller)
      : null;
    if (
      !version ||
      version.cacheName !== cacheNameForBuild(baseUrl, version.buildId) ||
      (!controllerVersion && version.buildId === APP_VERSION) ||
      version.buildId === controllerVersion?.buildId
    )
      return;
    updateWorker = worker;
    updateBuild = version.buildId;
    publishUpdateState("available", updateBuild);
  };

  const observeWorker = (worker: ServiceWorker | null): void => {
    if (!worker) return;
    worker.addEventListener("statechange", () => {
      if (worker.state === "installed") void inspectWorker(worker);
      if (worker.state === "activated") void updateOfflineReadiness();
      if (worker.state === "redundant" && worker === updateWorker) {
        updateWorker = null;
        updateBuild = "";
      }
    });
    if (worker.state === "installed") void inspectWorker(worker);
  };

  const observeRegistration = (): void => {
    observeWorker(registration.installing);
    observeWorker(registration.waiting);
    void inspectWorker(registration.waiting);
  };

  registration.addEventListener("updatefound", observeRegistration);
  observeRegistration();
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    void updateOfflineReadiness();
  });
  navigator.serviceWorker.addEventListener(
    "message",
    (event: MessageEvent<unknown>) => {
      const message = event.data;
      if (
        message &&
        typeof message === "object" &&
        (message as { type?: unknown }).type === PWA_DIAGNOSTIC_EVENT &&
        (message as { stage?: unknown }).stage === "activated"
      )
        void updateOfflineReadiness();
    },
  );

  const reloadAfterValidatedUpdate = async (
    expectedBuild: string,
    requireController: boolean,
  ): Promise<boolean> => {
    if (reloadIssued) return true;
    const scopePath = new URL(registration.scope).pathname;
    const observedRegistration =
      (await navigator.serviceWorker.getRegistration(scopePath)) ??
      registration;
    if (
      !(await isValidatedActiveWorker(
        observedRegistration,
        observedRegistration.active,
        expectedBuild,
        baseUrl,
      )) ||
      (requireController &&
        !(await isValidatedController(expectedBuild, baseUrl))) ||
      !isDurableStateReady()
    )
      return false;
    reloadIssued = true;
    markExplicitReload(expectedBuild);
    window.location.reload();
    return true;
  };

  window.addEventListener(PWA_UPDATE_REQUEST_EVENT, () => {
    if (activationRequested || reloadIssued) return;
    activationRequested = true;
    void (async () => {
      const offeredBuild = document.documentElement.dataset.pwaUpdateBuild;
      const expectedBuild = isBuildId(offeredBuild)
        ? offeredBuild
        : updateBuild || APP_VERSION;
      const fail = (
        reason: PwaUpdateAvailableDetail["reason"] = "activation",
      ) => {
        activationRequested = false;
        publishUpdateState("failed", expectedBuild, reason);
      };

      // Capture the candidate at click time. A later update may be discovered
      // while this save settles; never silently switch the user's click to it.
      const selectedWorker =
        updateWorker && updateWorker.state !== "redundant"
          ? updateWorker
          : registration.waiting;
      publishUpdateState("activating", expectedBuild);

      // A normal in-flight save is allowed to finish before activation. A
      // failed storage path remains protected and becomes an explicit retry.
      if (
        !isDurableStateReady() &&
        !(await waitForDurableStateReady(INSTALL_SETTLE_TIMEOUT_MS))
      ) {
        fail("save-pending");
        return;
      }

      const worker = selectedWorker ?? updateWorker ?? registration.waiting;
      if (!worker) {
        // Another tab may already have activated this build. Re-read and
        // validate the registration before offering the one reload path.
        if (await reloadAfterValidatedUpdate(expectedBuild, false)) return;
        fail();
        return;
      }

      const activationDiagnostic =
        worker.state === "activated"
          ? null
          : waitForActivationDiagnostic(expectedBuild);
      try {
        worker.postMessage({ type: "GOLDILOCKS_PWA_ACTIVATE" });
      } catch {
        activationDiagnostic?.cancel();
        fail();
        return;
      }
      if (!(await waitForActivated(worker))) {
        activationDiagnostic?.cancel();
        fail();
        return;
      }
      const activationCompletion = activationDiagnostic
        ? await activationDiagnostic.promise
        : null;
      if (activationDiagnostic && !activationCompletion) {
        fail();
        return;
      }
      const requireController = activationCompletion?.claimed ?? false;
      if (!(await waitForActiveWorker(registration, expectedBuild, baseUrl))) {
        fail();
        return;
      }
      if (
        requireController &&
        !(await waitForValidatedController(expectedBuild, baseUrl))
      ) {
        fail();
        return;
      }
      // The final check re-reads both the registration and save watermark.
      // `controllerchange` only updates readiness; it never navigates.
      if (
        !(await reloadAfterValidatedUpdate(expectedBuild, requireController))
      ) {
        fail(isDurableStateReady() ? "activation" : "save-pending");
      }
    })();
  });

  await navigator.serviceWorker.ready;
  await new Promise<void>((resolve) => window.setTimeout(resolve, 0));
  await updateOfflineReadiness();
  setPwaDiagnostic("ready", APP_VERSION);
}

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  navigator.serviceWorker.addEventListener("message", observePwaDiagnostic);
  setOfflineShellReady(false);
  void registerPwa().catch((error: unknown) => {
    setPwaDiagnostic(
      "registration-failed",
      error instanceof Error ? error.message : String(error),
    );
    void (async () => {
      const baseUrl = new URL(import.meta.env.BASE_URL, window.location.origin);
      const controller = navigator.serviceWorker.controller;
      const version = controller ? await workerVersion(controller) : null;
      const cacheNames = await caches.keys();
      setOfflineShellReady(
        Boolean(
          version &&
            version.cacheName === cacheNameForBuild(baseUrl, version.buildId) &&
            cacheNames.includes(version.cacheName),
        ),
      );
    })();
  });
}

document.documentElement.dataset.appVersion = APP_VERSION;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
