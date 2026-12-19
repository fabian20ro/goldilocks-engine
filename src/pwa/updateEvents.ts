export const PWA_UPDATE_REQUEST_EVENT = "goldilocks-pwa-update-request";
export const PWA_UPDATE_STATE_EVENT = "goldilocks-pwa-update-state";

export interface PwaUpdateAvailableDetail {
  readonly buildId: string;
  readonly status: "available" | "activating" | "failed";
  readonly reason?: "activation" | "save-pending";
}
