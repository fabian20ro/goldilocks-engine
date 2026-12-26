import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  applyCommand,
  createEstablishedScenarioState,
  tick,
} from "../simulation/engine";
import {
  loadSimultaneousGoalPin,
  persistSimultaneousGoalPin,
  selectSimultaneousGoals,
  SIMULTANEOUS_GOAL_PIN_KEY,
} from "./simultaneousGoals";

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

beforeEach(() => vi.stubGlobal("localStorage", new MemoryStorage()));
afterEach(() => vi.unstubAllGlobals());

describe("simultaneous near-term goals", () => {
  it("normal: keeps up to three distinct live goals and prioritizes a pin", () => {
    const initial = createEstablishedScenarioState(234_001);
    const running = tick(
      applyCommand(initial, { type: "QUEUE_JOBS", count: 2 }),
      0.5,
    );
    const goals = selectSimultaneousGoals(
      { ...running, resources: { ...running.resources, money: 2 } },
      "module:adaptive-context",
      1,
      "job",
    );

    expect(goals.length).toBeLessThanOrEqual(3);
    expect(new Set(goals.map((goal) => goal.id)).size).toBe(goals.length);
    expect(goals[0]?.id).toBe("job");
    expect(goals.some((goal) => goal.id === "personal")).toBe(true);
    expect(goals.find((goal) => goal.id === "job")?.progress).toBeGreaterThan(
      0,
    );
  });

  it("boundary: hides all extra goals during the first-session action", () => {
    const initial = createEstablishedScenarioState(234_002);
    const goals = selectSimultaneousGoals(
      initial,
      "module:adaptive-context",
      1,
      "personal",
      true,
    );
    expect(goals).toEqual([]);
  });

  it("boundary: gives a measurable active research ETA and scales wall time", () => {
    const initial = createEstablishedScenarioState(234_003);
    const state = {
      ...initial,
      research: {
        ...initial.research,
        activeProject: {
          projectId: "context-reconstruction",
          startedAtTick: initial.tick,
          elapsedHours: 0.2,
          expectedDurationHours: 1,
          committedCost: 0.3,
        },
      },
    };
    const normal = selectSimultaneousGoals(state, null, 1);
    const accelerated = selectSimultaneousGoals(state, null, 4);
    const normalResearch = normal.find((goal) => goal.id === "research");
    const acceleratedResearch = accelerated.find(
      (goal) => goal.id === "research",
    );
    expect(normalResearch?.progressLabel).toContain("20%");
    expect(normalResearch?.etaMinutes).toBe(48);
    expect(acceleratedResearch?.etaMinutes).toBe(12);
    expect(acceleratedResearch?.etaLabel).toContain("@4×");
  });

  it("lifecycle: idle and completed targets never advertise a false countdown", () => {
    const initial = createEstablishedScenarioState(234_005);
    const idle = selectSimultaneousGoals(
      initial,
      "module:adaptive-context",
      1,
    ).find((goal) => goal.id === "personal");
    expect(idle?.etaLabel).toContain("IDLE");
    expect(idle?.etaMinutes).toBeNull();

    const owned = selectSimultaneousGoals(
      {
        ...initial,
        ownedModuleIds: [...initial.ownedModuleIds, "adaptive-context"],
      },
      "module:adaptive-context",
      1,
    );
    expect(owned.some((goal) => goal.id === "personal")).toBe(false);

    const prestige = selectSimultaneousGoals(
      { ...initial, jobs: { ...initial.jobs, completed: 8 } },
      null,
      1,
    ).find((goal) => goal.id === "prestige");
    expect(prestige?.etaLabel).toContain("NO ETA");
  });

  it("lifecycle: malformed pins are ignored and valid pins round-trip without save data", () => {
    localStorage.setItem(SIMULTANEOUS_GOAL_PIN_KEY, "future-secret-page");
    expect(loadSimultaneousGoalPin()).toBeNull();
    persistSimultaneousGoalPin("prestige");
    expect(loadSimultaneousGoalPin()).toBe("prestige");
    persistSimultaneousGoalPin(null);
    expect(localStorage.getItem(SIMULTANEOUS_GOAL_PIN_KEY)).toBeNull();

    const initial = createEstablishedScenarioState(234_004);
    const active = applyCommand(initial, { type: "QUEUE_JOBS", count: 1 });
    const paused = selectSimultaneousGoals(
      { ...active, jobs: { ...active.jobs, paused: true } },
      "module:adaptive-context",
      1,
      "job",
    );
    expect(paused.find((goal) => goal.id === "job")?.etaLabel).toContain(
      "PAUSED",
    );
  });
});
