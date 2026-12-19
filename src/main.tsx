import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { APP_VERSION } from "virtual:goldilocks-build-info";
import { App } from "./ui/App";
import { setOfflineShellReady } from "./ui/offlineReadiness";
import {
  PWA_UPDATE_REQUEST_EVENT,
  PWA_UPDATE_STATE_EVENT,
  type PwaUpdateAvailableDetail,
} from "./pwa/updateEvents";
import "./ui/styles.css";

const PWA_DIAGNOSTIC_EVENT = "GOLDILOCKS_PWA_DIAGNOSTIC";
const INSTALL_SETTLE_TIMEOUT_MS = 15_000;
const ACTIVE_SLOT_HANDOFF_TURNS = 6;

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
): void {
  document.documentElement.dataset.pwaUpdateStatus = status;
  document.documentElement.dataset.pwaUpdateBuild = buildId;
  setPwaDiagnostic(
    status === "available" ? "update-available" : status,
    buildId,
  );
  window.dispatchEvent(
    new CustomEvent<PwaUpdateAvailableDetail>(PWA_UPDATE_STATE_EVENT, {
      detail: { status, buildId },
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

async function waitForActiveWorker(
  registration: ServiceWorkerRegistration,
  target: ServiceWorker,
  expectedBuild: string,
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
    if (active?.state === "activated") {
      if (active === target) return true;
      const version = await workerVersion(active);
      if (version?.buildId === expectedBuild) return true;
    }
    await new Promise<void>((resolve) => window.setTimeout(resolve, 0));
  }
  return false;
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
    if (activationRequested && !reloadIssued) {
      reloadIssued = true;
      markExplicitReload(updateBuild || APP_VERSION);
      window.location.reload();
    }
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

  window.addEventListener(PWA_UPDATE_REQUEST_EVENT, () => {
    if (activationRequested) return;
    activationRequested = true;
    const worker = updateWorker ?? registration.waiting;
    if (!worker) {
      // A stale notice must never become an unverified reload. The worker may
      // have been replaced by another tab; keep the current shell usable and
      // let the player retry after registration observation catches up.
      activationRequested = false;
      publishUpdateState("failed", updateBuild || APP_VERSION);
      return;
    }
    publishUpdateState("activating", updateBuild || APP_VERSION);
    try {
      worker.postMessage({ type: "GOLDILOCKS_PWA_ACTIVATE" });
    } catch {
      activationRequested = false;
      publishUpdateState("failed", updateBuild || APP_VERSION);
      return;
    }
    void waitForActivated(worker).then(async (activated) => {
      if (!activated) {
        activationRequested = false;
        publishUpdateState("failed", updateBuild || APP_VERSION);
        return;
      }
      const expectedBuild = updateBuild || APP_VERSION;
      if (!(await waitForActiveWorker(registration, worker, expectedBuild))) {
        activationRequested = false;
        publishUpdateState("failed", expectedBuild);
        return;
      }
      // Let the activation event finish its claim transaction before the
      // navigation requested by the player. This is one lifecycle handoff,
      // not a background retry or an automatic reload.
      await new Promise<void>((resolve) => window.setTimeout(resolve, 0));
      if (!reloadIssued) {
        reloadIssued = true;
        markExplicitReload(expectedBuild);
        window.location.reload();
      }
    });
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
