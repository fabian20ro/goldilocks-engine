import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  applyCommand,
  createEstablishedScenarioState,
  researchProgressHoursForElapsedSeconds,
  sealSimulationState,
} from "../../src/simulation/engine";
import { createInitialLongProjectState } from "../../src/simulation/longProjects";
import {
  reconcileSimultaneousGoalPin,
  selectSimultaneousGoals,
} from "../../src/ui/simultaneousGoals";

describe("round 235 simultaneous-goal completion boundaries", () => {
  beforeEach(() => vi.stubGlobal("localStorage", new MapStorage()));
  afterEach(() => vi.unstubAllGlobals());

  it("clears every completed measurable pin while retaining the ready card", () => {
    const base = createEstablishedScenarioState(235_501);
    const personal = {
      ...base,
      resources: { ...base.resources, money: 8 },
    };
    const cases = [
      {
        name: "personal",
        state: personal,
        pin: "personal:module:adaptive-context" as const,
        args: ["module:adaptive-context" as const, 1] as const,
      },
      (() => {
        const queued = applyCommand(base, { type: "QUEUE_JOBS", count: 1 });
        const task = queued.jobs.waitingTasks[0]!;
        return {
          name: "job",
          state: {
            ...queued,
            jobs: {
              ...queued.jobs,
              activeTask: { ...task, progress: 1 },
              waitingTasks: [],
            },
          },
          pin: "job" as const,
          args: [null, 1] as const,
        };
      })(),
      (() => {
        let state = sealSimulationState({
          ...base,
          resources: { ...base.resources, money: 8, reputation: 0.2 },
          jobs: { ...base.jobs, paused: true },
        });
        for (const command of [
          {
            type: "SET_RESEARCH_GOAL",
            text: "Find the safest useful evidence",
          },
          {
            type: "INSPECT_RESEARCH_PROJECT",
            projectId: "context-reconstruction",
          },
          { type: "RECRUIT_RESEARCHER", researcherId: "mira-voss" },
          { type: "SET_RESEARCH_TEAM", researcherIds: ["mira-voss"] },
          { type: "START_RESEARCH", projectId: "context-reconstruction" },
        ] as const)
          state = applyCommand(state, command);
        const active = state.research.activeProject!;
        return {
          name: "research",
          state: {
            ...state,
            research: {
              ...state.research,
              activeProject: {
                ...active,
                elapsedHours: active.expectedDurationHours,
              },
            },
          },
          pin: "research" as const,
          args: [null, 1] as const,
        };
      })(),
      (() => {
        const initial = createInitialLongProjectState();
        return {
          name: "project",
          state: {
            ...base,
            longProjects: {
              ...initial,
              activeProjectId: "launch-day" as const,
              records: initial.records.map((record) =>
                record.id === "launch-day"
                  ? { ...record, status: "ready" as const, nightsCompleted: 3 }
                  : record,
              ),
            },
          },
          pin: "project" as const,
          args: [null, 1] as const,
        };
      })(),
      {
        name: "investment",
        state: {
          ...base,
          resources: { ...base.resources, money: 45 },
        },
        pin: "investment" as const,
        args: [null, 1] as const,
      },
    ] as const;

    for (const candidate of cases) {
      const [personalGoalId, speed] = candidate.args;
      const goals = selectSimultaneousGoals(
        candidate.state,
        personalGoalId,
        speed,
        candidate.pin,
        false,
        candidate.name === "investment" ? "expand-pipeline" : null,
      );
      const ready = goals.find((goal) => goal.id === candidate.name);
      expect(ready, candidate.name).toMatchObject({
        complete: true,
        pinned: false,
      });
      expect(
        reconcileSimultaneousGoalPin(
          candidate.state,
          personalGoalId,
          speed,
          candidate.pin,
          false,
          candidate.name === "investment" ? "expand-pipeline" : null,
        ),
        candidate.name,
      ).toBeNull();
    }
  });

  it("uses no countdown for paused research and keeps the normal active ETA numeric", () => {
    let active = sealSimulationState({
      ...createEstablishedScenarioState(235_502),
      resources: {
        ...createEstablishedScenarioState(235_502).resources,
        money: 8,
        reputation: 0.2,
      },
      jobs: {
        ...createEstablishedScenarioState(235_502).jobs,
        completed: 1,
        paused: true,
      },
    });
    for (const command of [
      { type: "SET_RESEARCH_GOAL", text: "Find the safest useful evidence" },
      { type: "INSPECT_RESEARCH_PROJECT", projectId: "context-reconstruction" },
      { type: "RECRUIT_RESEARCHER", researcherId: "mira-voss" },
      { type: "SET_RESEARCH_TEAM", researcherIds: ["mira-voss"] },
      { type: "START_RESEARCH", projectId: "context-reconstruction" },
    ] as const)
      active = applyCommand(active, command);
    const goal = selectSimultaneousGoals(active, null, 4, "research").find(
      (item) => item.id === "research",
    );
    expect(goal?.etaMinutes).toBeGreaterThan(0);
    expect(goal?.etaLabel).toContain("@4×");
    expect(researchProgressHoursForElapsedSeconds(active, 1)).toBeGreaterThan(
      0,
    );

    const paused = {
      ...active,
      jobs: { ...active.jobs, paused: true },
    };
    const pausedGoal = selectSimultaneousGoals(
      paused,
      null,
      4,
      "research",
    ).find((item) => item.id === "research");
    expect(pausedGoal?.etaMinutes).toBeGreaterThan(0);
    expect(pausedGoal?.etaLabel).not.toContain("PAUSED");
  });
});

class MapStorage implements Storage {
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
