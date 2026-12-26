import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  applyCommand,
  calculateMetrics,
  createEstablishedScenarioState,
  researchProgressHoursForElapsedSeconds,
  sealSimulationState,
  tick,
} from "../simulation/engine";
import { createInitialLongProjectState } from "../simulation/longProjects";
import {
  loadSimultaneousGoalPin,
  persistSimultaneousGoalPin,
  reconcileSimultaneousGoalPin,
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
  function activeResearchState(seed = 234_006) {
    let state = sealSimulationState({
      ...createEstablishedScenarioState(seed),
      resources: {
        ...createEstablishedScenarioState(seed).resources,
        money: 8,
        reputation: 0.2,
      },
      jobs: {
        ...createEstablishedScenarioState(seed).jobs,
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
      state = applyCommand(state, command);
    return state;
  }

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
    expect(goals.find((goal) => goal.id === "personal")?.detail).toContain(
      "future work is not reserved",
    );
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
      null,
      true,
    );
    expect(goals).toEqual([]);
  });

  it("boundary: gives a measurable active research ETA and scales wall time", () => {
    const active = activeResearchState(234_003);
    const state = {
      ...active,
      research: {
        ...active.research,
        activeProject: {
          ...active.research.activeProject!,
          elapsedHours: 0.2,
        },
      },
    };
    const normal = selectSimultaneousGoals(state, null, 1);
    const accelerated = selectSimultaneousGoals(state, null, 4);
    const normalResearch = normal.find((goal) => goal.id === "research");
    const acceleratedResearch = accelerated.find(
      (goal) => goal.id === "research",
    );
    expect(normalResearch?.progressLabel).toContain("30%");
    const expectedMinutes =
      ((state.research.activeProject?.expectedDurationHours ?? 0) - 0.2) /
      researchProgressHoursForElapsedSeconds(state, 1) /
      60;
    expect(normalResearch?.etaMinutes).toBeCloseTo(expectedMinutes, 6);
    expect(acceleratedResearch?.etaMinutes).toBeCloseTo(expectedMinutes / 4, 6);
    expect(acceleratedResearch?.etaLabel).toContain("@4×");
  });

  it("normal: Research ETA uses the engine rate and keeps advancing while Jobs are paused", () => {
    const active = activeResearchState();
    const expectedHours = researchProgressHoursForElapsedSeconds(active, 1);
    const advanced = tick(active, 1);
    const paused = tick(
      {
        ...active,
        jobs: { ...active.jobs, paused: true },
      },
      1,
    );
    expect(advanced.research.activeProject).not.toBeNull();
    expect(paused.research.activeProject).not.toBeNull();
    expect(advanced.research.activeProject!.elapsedHours).toBeCloseTo(
      active.research.activeProject!.elapsedHours + expectedHours,
      3,
    );
    expect(paused.research.activeProject!.elapsedHours).toBeCloseTo(
      active.research.activeProject!.elapsedHours + expectedHours,
      3,
    );
    const goal = selectSimultaneousGoals(paused, null, 1).find(
      (item) => item.id === "research",
    );
    expect(goal?.etaLabel).not.toContain("PAUSED");
    expect(goal?.etaMinutes).toBeGreaterThan(0);
  });

  it("normal: Job ETA uses the locked quote and parallel lane rate", () => {
    const initial = createEstablishedScenarioState(234_009);
    const running = tick(
      applyCommand(initial, { type: "QUEUE_JOBS", count: 1 }),
      0.5,
    );
    const runningGoal = selectSimultaneousGoals(running, null, 1).find(
      (goal) => goal.id === "job",
    );
    expect(runningGoal?.detail).toContain(
      `${running.jobs.activeTask!.lockedGrossQuote.toFixed(2)} gross`,
    );

    const queuedParallel = applyCommand(initial, {
      type: "QUEUE_JOBS",
      count: 2,
    });
    const progressedParallel = tick(queuedParallel, 0.5);
    const parallel = {
      ...progressedParallel,
      jobs: {
        ...progressedParallel.jobs,
        parallelTask: progressedParallel.jobs.waitingTasks[0] ?? null,
        waitingTasks: progressedParallel.jobs.waitingTasks.slice(1),
      },
    };
    expect(parallel.jobs.activeTask).not.toBeNull();
    expect(parallel.jobs.parallelTask).not.toBeNull();
    const activeGoal = selectSimultaneousGoals(parallel, null, 1).find(
      (goal) => goal.id === "job",
    );
    const activeMetrics = calculateMetrics({
      ...parallel,
      workloadId: parallel.jobs.activeTask!.workloadId,
    });
    const expectedActiveMinutes =
      (1 - parallel.jobs.activeTask!.progress) /
      (activeMetrics.throughputPerMinute * 0.78);
    expect(activeGoal?.etaMinutes).toBeCloseTo(expectedActiveMinutes, 6);
    expect(activeGoal?.detail).toContain("0.78×");

    const parallelOnly = {
      ...parallel,
      jobs: { ...parallel.jobs, activeTask: null },
    };
    const parallelOnlyGoal = selectSimultaneousGoals(
      parallelOnly,
      null,
      1,
    ).find((goal) => goal.id === "job");
    const parallelMetrics = calculateMetrics({
      ...parallelOnly,
      workloadId: parallelOnly.jobs.parallelTask!.workloadId,
    });
    const expectedParallelMinutes =
      (1 - parallelOnly.jobs.parallelTask!.progress) /
      (parallelMetrics.throughputPerMinute * 0.78);
    expect(parallelOnlyGoal?.title).toContain("lane 2");
    expect(parallelOnlyGoal?.etaMinutes).toBeCloseTo(
      expectedParallelMinutes,
      6,
    );
  });

  it("boundary: route setup and subsecond work never claim a false minute ETA", () => {
    const initial = createEstablishedScenarioState(234_010);
    const queued = applyCommand(initial, { type: "QUEUE_JOBS", count: 1 });
    const setup = selectSimultaneousGoals(
      {
        ...queued,
        autoRouting: {
          ...queued.autoRouting!,
          setupRemainingSeconds: 2,
        },
        jobs: { ...queued.jobs, activeTask: null, parallelTask: null },
      },
      null,
      1,
    ).find((goal) => goal.id === "job");
    expect(setup?.etaLabel).toBe("ROUTE SETUP · 2.0s");
    expect(setup?.etaMinutes).toBeNull();

    const almostDone = {
      ...queued,
      jobs: {
        ...queued.jobs,
        activeTask: queued.jobs.waitingTasks[0]
          ? { ...queued.jobs.waitingTasks[0], progress: 0.99999 }
          : null,
        waitingTasks: [],
      },
    };
    const almostDoneGoal = selectSimultaneousGoals(almostDone, null, 1).find(
      (goal) => goal.id === "job",
    );
    expect(almostDoneGoal?.etaLabel).toContain("<1s");
    expect(almostDoneGoal?.etaLabel).not.toContain("0.1m");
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
    localStorage.setItem(SIMULTANEOUS_GOAL_PIN_KEY, "personal");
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

  it("lifecycle: dynamic personal pins clear when their target is owned or replaced", () => {
    const initial = createEstablishedScenarioState(234_007);
    const pinned = "personal:module:adaptive-context" as const;
    expect(
      selectSimultaneousGoals(initial, "module:adaptive-context", 1, pinned)[0]
        ?.pinned,
    ).toBe(true);
    const owned = {
      ...initial,
      ownedModuleIds: [...initial.ownedModuleIds, "adaptive-context"],
    };
    expect(
      reconcileSimultaneousGoalPin(owned, "module:adaptive-context", 1, pinned),
    ).toBeNull();
    expect(
      reconcileSimultaneousGoalPin(initial, "hardware:used-gpu", 1, pinned),
    ).toBeNull();
  });

  it("lifecycle: completed pins clear across every measurable goal kind but stay visible", () => {
    const base = createEstablishedScenarioState(234_011);
    const personal = {
      ...base,
      resources: { ...base.resources, money: 8 },
    };
    const completedPersonal = selectSimultaneousGoals(
      personal,
      "module:adaptive-context",
      1,
      "personal:module:adaptive-context",
    ).find((goal) => goal.id === "personal");
    expect(completedPersonal).toMatchObject({ complete: true, pinned: false });
    expect(
      reconcileSimultaneousGoalPin(
        personal,
        "module:adaptive-context",
        1,
        "personal:module:adaptive-context",
      ),
    ).toBeNull();

    const queued = applyCommand(base, { type: "QUEUE_JOBS", count: 1 });
    const completedJobTask = queued.jobs.waitingTasks[0];
    expect(completedJobTask).toBeDefined();
    const completedJob = {
      ...queued,
      jobs: {
        ...queued.jobs,
        activeTask: completedJobTask
          ? { ...completedJobTask, progress: 1 }
          : null,
        waitingTasks: [],
      },
    };
    const job = selectSimultaneousGoals(completedJob, null, 1, "job").find(
      (goal) => goal.id === "job",
    );
    expect(job).toMatchObject({ complete: true, pinned: false });
    expect(
      reconcileSimultaneousGoalPin(completedJob, null, 1, "job"),
    ).toBeNull();

    const research = activeResearchState(234_012);
    const completedResearch = {
      ...research,
      research: {
        ...research.research,
        activeProject: {
          ...research.research.activeProject!,
          elapsedHours: research.research.activeProject!.expectedDurationHours,
        },
      },
    };
    const researchGoal = selectSimultaneousGoals(
      completedResearch,
      null,
      1,
      "research",
    ).find((goal) => goal.id === "research");
    expect(researchGoal).toMatchObject({ complete: true, pinned: false });
    expect(
      reconcileSimultaneousGoalPin(completedResearch, null, 1, "research"),
    ).toBeNull();

    const projectState = {
      ...base,
      longProjects: {
        ...createInitialLongProjectState(),
        activeProjectId: "launch-day" as const,
        records: createInitialLongProjectState().records.map((record) =>
          record.id === "launch-day"
            ? {
                ...record,
                status: "ready" as const,
                nightsCompleted: 3,
              }
            : record,
        ),
      },
    };
    const project = selectSimultaneousGoals(
      projectState,
      null,
      1,
      "project",
    ).find((goal) => goal.id === "project");
    expect(project).toMatchObject({ complete: true, pinned: false });
    expect(
      reconcileSimultaneousGoalPin(projectState, null, 1, "project"),
    ).toBeNull();

    const investmentState = {
      ...base,
      resources: { ...base.resources, money: 45 },
    };
    const investment = selectSimultaneousGoals(
      investmentState,
      null,
      1,
      "investment",
      false,
      "expand-pipeline",
    ).find((goal) => goal.id === "investment");
    expect(investment).toMatchObject({ complete: true, pinned: false });
    expect(
      reconcileSimultaneousGoalPin(
        investmentState,
        null,
        1,
        "investment",
        false,
        "expand-pipeline",
      ),
    ).toBeNull();
  });

  it("boundary: falls back to the chosen investment when no personal target exists", () => {
    const state = createEstablishedScenarioState(234_008);
    const goals = selectSimultaneousGoals(
      state,
      null,
      1,
      "investment",
      false,
      "raise-capacity",
    );
    expect(goals[0]?.id).toBe("investment");
    expect(goals[0]?.pinned).toBe(true);
  });
});
