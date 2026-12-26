// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  applyCommand,
  createEstablishedScenarioState,
  tick,
} from "../simulation/engine";
import {
  loadPersonalGoal,
  PERSONAL_GOAL_KEY,
  personalGoalOption,
  personalGoalOptions,
  persistPersonalGoal,
} from "./personalGoals";

class MemoryStorage implements Storage {
  private readonly values = new Map<string, string>();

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
    this.values.set(key, String(value));
  }
}

beforeEach(() => {
  vi.stubGlobal("localStorage", new MemoryStorage());
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("personal savings goals", () => {
  it("normal: exposes catalog-backed module, hardware, and expansion previews", () => {
    const base = createEstablishedScenarioState(146_001);
    const state = {
      ...base,
      resources: { ...base.resources, money: 10 },
    };
    const options = personalGoalOptions(state);

    expect(
      options.some((option) => option.id === "module:adaptive-context"),
    ).toBe(true);
    expect(options.some((option) => option.id === "hardware:used-gpu")).toBe(
      true,
    );
    expect(
      options.some(
        (option) => option.id === "expansion:workstation-expansion-i",
      ),
    ).toBe(true);
    const gpu = personalGoalOption(state, "hardware:used-gpu");
    expect(gpu).toMatchObject({
      targetName: "Used 12 GB GPU",
      cost: 14,
      fundedPercent: expect.closeTo(71.4, 0.2),
      ready: false,
      owned: false,
    });
    expect(gpu?.benefit).toContain("24 CU");
    expect(gpu?.tradeoff).toContain("235 W");
    expect(gpu?.etaLabel).toContain("IDLE");
  });

  it("boundary: distinguishes idle, active, paused, and owned/equip states", () => {
    const initial = createEstablishedScenarioState(146_002);
    const active = applyCommand(initial, { type: "QUEUE_JOBS", count: 1 });
    const activeGoal = personalGoalOption(active, "module:adaptive-context");
    expect(activeGoal?.etaLabel).toContain("expected · current work");

    expect(active.jobs.waitingTasks[0]).toBeDefined();
    const progressed = {
      ...active,
      jobs: {
        ...active.jobs,
        waitingTasks: active.jobs.waitingTasks.map((task, index) =>
          index === 0 ? { ...task, progress: 0.75 } : task,
        ),
      },
    };
    const progressedGoal = personalGoalOption(
      progressed,
      "module:adaptive-context",
    );
    expect(progressedGoal?.etaMinutes).toBeLessThan(
      activeGoal?.etaMinutes ?? 0,
    );

    const richerLockedQuote = {
      ...active,
      jobs: {
        ...active.jobs,
        waitingTasks: active.jobs.waitingTasks.map((task, index) =>
          index === 0
            ? { ...task, lockedGrossQuote: task.lockedGrossQuote * 4 }
            : task,
        ),
      },
    };
    expect(
      personalGoalOption(richerLockedQuote, "module:adaptive-context")
        ?.etaMinutes,
    ).toBeLessThan(activeGoal?.etaMinutes ?? 0);

    const paused = {
      ...active,
      jobs: { ...active.jobs, paused: true },
    };
    expect(
      personalGoalOption(paused, "module:adaptive-context")?.etaLabel,
    ).toBe("PAUSED · resume to fund");

    const owned = {
      ...initial,
      ownedHardwareIds: ["bedroom-cpu", "used-gpu"],
      hardwareId: "bedroom-cpu",
      resources: { ...initial.resources, money: 0 },
    };
    expect(personalGoalOption(owned, "hardware:used-gpu")).toMatchObject({
      status: "OWNED · EQUIP",
      owned: true,
      active: false,
      ready: true,
    });
  });

  it("boundary: keeps engine minutes and wall ETA honest at the selected speed", () => {
    const initial = createEstablishedScenarioState(146_002);
    const queued = applyCommand(initial, { type: "QUEUE_JOBS", count: 2 });
    const running = tick(queued, 0.5);
    expect(running.jobs.activeTask).not.toBeNull();
    expect(running.jobs.waitingTasks).toHaveLength(1);

    const normal = personalGoalOption(
      running,
      "module:adaptive-context",
      undefined,
      1,
    );
    const accelerated = personalGoalOption(
      running,
      "module:adaptive-context",
      undefined,
      4,
    );
    expect(normal?.etaMinutes).not.toBeNull();
    expect(accelerated?.etaMinutes).toBe(normal?.etaMinutes);
    expect(accelerated?.etaWallMinutes).toBeCloseTo(
      (normal?.etaMinutes ?? 0) / 4,
      10,
    );
    expect(accelerated?.etaLabel).toContain("@4×");
    expect(accelerated?.etaLabel).toContain("sim expected");

    const repriced = {
      ...running,
      jobs: {
        ...running.jobs,
        activeTask: running.jobs.activeTask
          ? {
              ...running.jobs.activeTask,
              lockedGrossQuote: running.jobs.activeTask.lockedGrossQuote * 4,
            }
          : null,
        waitingTasks: running.jobs.waitingTasks.map((task) => ({
          ...task,
          lockedGrossQuote: task.lockedGrossQuote * 4,
        })),
      },
    };
    expect(
      personalGoalOption(repriced, "module:adaptive-context", undefined, 1)
        ?.etaMinutes,
    ).toBeLessThan(normal?.etaMinutes ?? 0);
  });

  it("boundary: formats subsecond funding forecasts as seconds instead of 0.1m", () => {
    const initial = createEstablishedScenarioState(146_003);
    const target = personalGoalOption(initial, "module:adaptive-context");
    const queued = applyCommand(initial, { type: "QUEUE_JOBS", count: 1 });
    const almostDone = {
      ...queued,
      resources: {
        ...queued.resources,
        money: (target?.cost ?? 1) - 0.0001,
      },
      jobs: {
        ...queued.jobs,
        activeTask: queued.jobs.waitingTasks[0]
          ? { ...queued.jobs.waitingTasks[0], progress: 0.99999 }
          : null,
        waitingTasks: [],
      },
    };
    const goal = personalGoalOption(
      almostDone,
      "module:adaptive-context",
      undefined,
      1,
    );
    expect(goal?.etaLabel).toMatch(/(?:<1s|\ds)/u);
    expect(goal?.etaLabel).not.toContain("0.1m");
  });

  it("lifecycle: malformed or storage-failed preferences never alter the save", () => {
    localStorage.setItem(PERSONAL_GOAL_KEY, "legacy-focus-id");
    expect(loadPersonalGoal()).toBeNull();

    persistPersonalGoal("expansion:workstation-expansion-i");
    expect(loadPersonalGoal()).toBe("expansion:workstation-expansion-i");
    persistPersonalGoal(null);
    expect(localStorage.getItem(PERSONAL_GOAL_KEY)).toBeNull();

    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("storage unavailable");
      },
      removeItem: () => {
        throw new Error("storage unavailable");
      },
      setItem: () => {
        throw new Error("storage unavailable");
      },
    });
    expect(loadPersonalGoal()).toBeNull();
    expect(() => persistPersonalGoal("hardware:used-gpu")).not.toThrow();
  });

  it("offline preview follows policy, quarter-hour, schedule, and window boundaries", () => {
    const initial = createEstablishedScenarioState(146_003);
    const disabled = personalGoalOption(initial, "module:adaptive-context");
    expect(disabled?.offlineLabel).toBe("OFFLINE OFF");

    const policyState = {
      ...initial,
      career: {
        ...initial.career,
        offlinePolicy: {
          ...initial.career.offlinePolicy,
          enabled: true,
          maxHours: 1,
          maxElectricityCost: 5,
          maxOperatingCost: 5,
          minReliability: 0.7,
        },
      },
    };
    expect(
      personalGoalOption(policyState, "module:adaptive-context", 0.1)
        ?.offlineLabel,
    ).toContain("insufficient for 0.25h");
    const preview =
      personalGoalOption(policyState, "module:adaptive-context", 0.75)
        ?.offlineLabel ?? "";
    expect(preview).toMatch(/needs|insufficient window|OFFLINE BLOCKED/);

    const scheduled = {
      ...policyState,
      career: {
        ...policyState.career,
        schedule: {
          ...policyState.career.schedule,
          allocations: {
            ...policyState.career.schedule.allocations,
            freelance: 0.25,
          },
        },
      },
    };
    expect(
      personalGoalOption(scheduled, "module:adaptive-context")?.offlineLabel,
    ).toContain("scheduled evening pending");
  });
});
