const pendingDurableCommands = new Set<number>();
const DURABLE_READINESS_EVENT = "goldilocks-durable-readiness";

let shellReady = false;
let latestStateDurable = true;

/** True only when the latest simulation publication has no unacknowledged or failed save. */
export function isDurableStateReady(): boolean {
  return latestStateDurable && pendingDurableCommands.size === 0;
}

/** True when both the offline shell and the latest simulation state are safe. */
export function isOfflineReady(): boolean {
  return shellReady && isDurableStateReady();
}

function publishReadiness(): void {
  const durable = isDurableStateReady();
  document.documentElement.dataset.offlineReady = String(shellReady && durable);
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent<{ durable: boolean }>(DURABLE_READINESS_EVENT, {
        detail: { durable },
      }),
    );
  }
}

export function setOfflineShellReady(ready: boolean): void {
  shellReady = ready;
  publishReadiness();
}

export function markDurableCommandPending(requestId: number): void {
  pendingDurableCommands.add(requestId);
  publishReadiness();
}

export function acknowledgeDurableState(
  requestId: number | undefined,
  durable: boolean,
): void {
  latestStateDurable = durable;
  if (requestId !== undefined) pendingDurableCommands.delete(requestId);
  publishReadiness();
}

/**
 * Wait for a current in-flight save to publish durably. A transient pending
 * command is normal; a bounded timeout keeps a failed storage path protected
 * instead of converting it into an unsafe update.
 */
export function waitForDurableStateReady(timeoutMs = 15_000): Promise<boolean> {
  if (isDurableStateReady()) return Promise.resolve(true);
  if (typeof window === "undefined") return Promise.resolve(false);
  return new Promise((resolve) => {
    let settled = false;
    const finish = (ready: boolean): void => {
      if (settled) return;
      settled = true;
      window.removeEventListener(DURABLE_READINESS_EVENT, onReadiness);
      window.clearTimeout(timeout);
      resolve(ready);
    };
    const onReadiness = (event: Event): void => {
      const detail = (event as CustomEvent<{ durable?: unknown }>).detail;
      if (detail?.durable === true || isDurableStateReady()) finish(true);
    };
    const timeout = window.setTimeout(() => finish(false), timeoutMs);
    window.addEventListener(DURABLE_READINESS_EVENT, onReadiness);
    // Close the check/listener race if the acknowledgement landed between the
    // initial fast path and listener registration.
    if (isDurableStateReady()) finish(true);
  });
}

export function resetOfflineReadinessForTest(): void {
  pendingDurableCommands.clear();
  shellReady = false;
  latestStateDurable = true;
  publishReadiness();
}
