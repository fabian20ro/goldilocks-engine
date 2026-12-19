const pendingDurableCommands = new Set<number>();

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
  document.documentElement.dataset.offlineReady = String(isOfflineReady());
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

export function resetOfflineReadinessForTest(): void {
  pendingDurableCommands.clear();
  shellReady = false;
  latestStateDurable = true;
  publishReadiness();
}
