import { describe, expect, it } from "vitest";
import {
  createSaveRecoveryBackup,
  isSaveRecoveryStatus,
  MAX_SAVE_RECOVERY_DETAIL_ITEMS,
  MAX_SAVE_RECOVERY_DETAIL_LENGTH,
  MAX_SAVE_RECOVERY_NEXT_ACTION_LENGTH,
  MAX_SAVE_RECOVERY_REASON_LENGTH,
  MAX_SAVE_RECOVERY_RAW_LENGTH,
  normalizeSaveRecoveryStatus,
  persistSaveRecovery,
  readSaveRecoveryStatus,
  SAVE_RECOVERY_BACKUP_KEY,
  SAVE_RECOVERY_STATUS_KEY,
} from "./saveRecovery";
import type { SaveRecoveryStatus } from "./types";

class MemoryStorage implements Storage {
  private values = new Map<string, string>();
  [name: string]: unknown;
  get length() {
    return this.values.size;
  }
  clear() {
    this.values.clear();
  }
  getItem(key: string) {
    return this.values.get(key) ?? null;
  }
  key(index: number) {
    return [...this.values.keys()][index] ?? null;
  }
  removeItem(key: string) {
    this.values.delete(key);
  }
  setItem(key: string, value: string) {
    this.values.set(key, value);
  }
}

describe("D-047 bounded recovery backup", () => {
  it("normalizes untrusted recovery copy without changing its disposition", () => {
    const longText = "first\nsecond\tthird ".repeat(80);
    const status: SaveRecoveryStatus = {
      formatVersion: 1,
      disposition: "reset",
      reason: longText,
      preserved: [longText, longText, longText, longText],
      reset: [longText, longText, longText, longText],
      nextAction: longText,
      backupCreated: true,
    };

    const normalized = normalizeSaveRecoveryStatus(status);

    expect(normalized.disposition).toBe("reset");
    expect(normalized.backupCreated).toBe(true);
    expect(normalized.reason).toHaveLength(MAX_SAVE_RECOVERY_REASON_LENGTH);
    expect(normalized.reason).not.toMatch(/[\r\n\t]/u);
    expect(normalized.preserved).toHaveLength(
      MAX_SAVE_RECOVERY_DETAIL_ITEMS + 1,
    );
    expect(normalized.preserved.at(-1)).toBe("… and 1 more");
    expect(normalized.preserved[0]).toHaveLength(
      MAX_SAVE_RECOVERY_DETAIL_LENGTH,
    );
    expect(normalized.nextAction).toHaveLength(
      MAX_SAVE_RECOVERY_NEXT_ACTION_LENGTH,
    );
    expect(normalized.nextAction).not.toMatch(/[\r\n\t]/u);
  });

  it("bounds persisted recovery status before a later reload", () => {
    const storage = new MemoryStorage();
    const status: SaveRecoveryStatus = {
      formatVersion: 1,
      disposition: "recovered",
      reason: "\n" + "r".repeat(MAX_SAVE_RECOVERY_REASON_LENGTH + 20),
      preserved: ["p".repeat(MAX_SAVE_RECOVERY_DETAIL_LENGTH + 20)],
      reset: [],
      nextAction: "\t" + "n".repeat(MAX_SAVE_RECOVERY_NEXT_ACTION_LENGTH + 20),
      backupCreated: false,
    };

    expect(persistSaveRecovery(status, null, null, storage, 789)).toBe(true);
    expect(readSaveRecoveryStatus(storage)).toEqual(
      normalizeSaveRecoveryStatus(status),
    );
    expect(
      JSON.parse(storage.getItem(SAVE_RECOVERY_STATUS_KEY) ?? "null").reason,
    ).toHaveLength(MAX_SAVE_RECOVERY_REASON_LENGTH);
  });

  it("keeps one versioned bounded raw backup with provenance and checksum", () => {
    const raw = "x".repeat(MAX_SAVE_RECOVERY_RAW_LENGTH + 20);
    const backup = createSaveRecoveryBackup(
      raw,
      { schemaVersion: 8, contentVersion: "future" },
      123,
      "legacy-key",
    );
    expect(backup.formatVersion).toBe(1);
    expect(backup.sourceKey).toBe("legacy-key");
    expect(backup.sourceSchemaVersion).toBe(8);
    expect(backup.sourceContentVersion).toBe("future");
    expect(backup.raw).toHaveLength(MAX_SAVE_RECOVERY_RAW_LENGTH);
    expect(backup.truncated).toBe(true);
    expect(backup.rawChecksum).toMatch(/^[0-9a-f]{8}$/);
  });

  it("writes status and backup transactionally enough for reload inspection", () => {
    const storage = new MemoryStorage();
    const status: SaveRecoveryStatus = {
      formatVersion: 1,
      disposition: "reset",
      reason: "future-schema",
      preserved: [],
      reset: ["unsupported future save fields"],
      nextAction: "Retry after a compatible update.",
      backupCreated: true,
    };
    expect(
      persistSaveRecovery(
        status,
        '{"schemaVersion":8}',
        { schemaVersion: 8, contentVersion: "future" },
        storage,
        456,
        "goldilocks-simulation-save-v4",
      ),
    ).toBe(true);
    expect(isSaveRecoveryStatus(readSaveRecoveryStatus(storage))).toBe(true);
    expect(readSaveRecoveryStatus(storage)).toEqual(status);
    expect(storage.getItem(SAVE_RECOVERY_STATUS_KEY)).not.toBeNull();
    expect(storage.getItem(SAVE_RECOVERY_BACKUP_KEY)).toContain(
      '"capturedAt":456',
    );
  });
});
