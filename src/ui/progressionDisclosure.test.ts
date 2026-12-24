import { describe, expect, it } from "vitest";
import {
  applyCommand,
  createInitialAutoJobsState,
  createInitialAutoUpgradesState,
  createInitialState,
} from "../simulation/engine";
import { selectProgressionDisclosure } from "./progressionDisclosure";

describe("progression disclosure", () => {
  it("keeps a fresh run focused on the first settlement and hides later gates behind requirements", () => {
    const map = selectProgressionDisclosure(createInitialState(214_001));

    expect(map.current.id).toBe("starter-work");
    expect(map.current.status).toBe("current");
    expect(
      map.features.find((item) => item.id === "meaningful-module")?.status,
    ).toBe("locked");
    expect(
      map.features.find((item) => item.id === "laboratory")?.progressLabel,
    ).toBe("0/4 gates");
    expect(map.physicalRank).toBe(0);
  });

  it("moves the actionable gate from earned cash to installed hardware and retains a concrete lock preview", () => {
    let state = createInitialState(214_002);
    state = applyCommand(state, { type: "QUEUE_JOBS", count: 1 });
    for (let index = 0; index < 1_000 && state.jobs.completed < 1; index += 1)
      state = applyCommand(state, { type: "TOGGLE_PAUSE" });

    const afterSettlement = selectProgressionDisclosure({
      ...state,
      jobs: { ...state.jobs, completed: 1, paused: true },
      resources: { ...state.resources, money: 2.5 },
    });
    expect(afterSettlement.current.id).toBe("meaningful-module");
    expect(afterSettlement.current.progressLabel).toContain("2.50/4.00");
    expect(
      afterSettlement.features.find((item) => item.id === "research")?.status,
    ).toBe("available");
    expect(
      afterSettlement.features.find((item) => item.id === "laboratory")?.status,
    ).toBe("locked");
  });

  it("does not mistake ownership for installation", () => {
    const initial = createInitialState(214_005);
    const map = selectProgressionDisclosure({
      ...initial,
      jobs: { ...initial.jobs, completed: 1, paused: true },
      ownedModuleIds: [...initial.ownedModuleIds, "precision-cleaner"],
      resources: { ...initial.resources, money: 0 },
    });

    expect(map.meaningfulModuleInstalled).toBe(false);
    expect(map.current.id).toBe("meaningful-module");
    expect(map.current.progressLabel).toContain("owned · place in Build");
    expect(map.current.status).toBe("current");
  });

  it("recognizes later durable milestones without requiring a navigation or mutation command", () => {
    const initial = createInitialState(214_003);
    const state = {
      ...initial,
      activeExpansionId: "workstation-expansion-i",
      ownedExpansionIds: ["workstation-expansion-i"],
      hardwareId: "used-gpu",
      ownedHardwareIds: ["bedroom-cpu", "used-gpu"],
      resources: { ...initial.resources, reputation: 0.2, money: 60 },
      jobs: { ...initial.jobs, completed: 5, paused: true },
      firstSession: { ...initial.firstSession, step: "complete" as const },
      laboratory: { ...initial.laboratory, unlocked: true, unlockedAtTick: 10 },
    };
    const map = selectProgressionDisclosure(state);

    expect(map.physicalRank).toBe(3);
    expect(map.physicalLabel).toBe("Local lab");
    expect(
      map.features.find((item) => item.id === "workstation-expansion")?.status,
    ).toBe("complete");
    expect(map.features.find((item) => item.id === "laboratory")?.status).toBe(
      "complete",
    );
    expect(map.next?.id).toBe("research");
    expect(map.next?.status).toBe("available");
  });

  it("replaces NEXT with an online state once every durable milestone is complete", () => {
    const initial = createInitialState(214_004);
    const state = {
      ...initial,
      jobs: { ...initial.jobs, completed: 12, paused: true },
      resources: { ...initial.resources, reputation: 1.5, money: 100 },
      ownedExpansionIds: ["workstation-expansion-i"],
      activeExpansionId: "workstation-expansion-i",
      ownedModuleIds: [...initial.ownedModuleIds, "precision-cleaner"],
      slots: initial.slots.map((slot) =>
        slot.slotId === "prepare"
          ? { ...slot, moduleId: "precision-cleaner" }
          : slot,
      ),
      career: {
        ...initial.career,
        exitAchieved: true,
        unpaidCosts: 0,
        evaluation: {
          ...initial.career.evaluation,
          coverage: 0.72,
          privateAssessment: "credible" as const,
        },
      },
      research: {
        ...initial.research,
        frontier: {
          ...initial.research.frontier,
          completedProjectIds: ["context-reconstruction"],
        },
      },
      hypeFear: {
        ...initial.hypeFear,
        unlocked: true,
        lastResponse: {
          narrativeId: "narrative-0",
          response: "go-quiet" as const,
          resolvedAtTick: 10,
          expectationDebtAfter: 0,
          stakeholderNote: "The response was recorded.",
        },
      },
      laboratory: { ...initial.laboratory, unlocked: true, unlockedAtTick: 20 },
      autoJobs: {
        ...(initial.autoJobs ?? createInitialAutoJobsState()),
        unlocked: true,
        manualCompleted: 12,
        unlockEarnedAtManualCompleted: 3,
      },
      autoUpgrades: {
        ...(initial.autoUpgrades ?? createInitialAutoUpgradesState()),
        unlocked: true,
        unlockEarnedAtManualCompleted: 6,
      },
      meta: {
        ...initial.meta,
        prestige: {
          count: 1,
          earnedLessonIds: ["recovery-playbook" as const],
          activeLessonId: null,
        },
      },
    };
    const map = selectProgressionDisclosure(state);

    expect(map.next).toBeNull();
    expect(map.current.id).toBe("prestige");
  });

  it("keeps the last unfinished milestone actionable instead of reporting ONLINE", () => {
    const initial = createInitialState(214_006);
    const state = {
      ...initial,
      firstSession: { ...initial.firstSession, step: "complete" as const },
      jobs: { ...initial.jobs, completed: 12, paused: true },
      resources: { ...initial.resources, money: 100, reputation: 1 },
      ownedModuleIds: [...initial.ownedModuleIds, "precision-cleaner"],
      slots: initial.slots.map((slot) =>
        slot.slotId === "prepare"
          ? { ...slot, moduleId: "precision-cleaner" }
          : slot,
      ),
      ownedExpansionIds: ["workstation-expansion-i"],
      activeExpansionId: "workstation-expansion-i",
      career: {
        ...initial.career,
        exitAchieved: true,
        evaluation: {
          ...initial.career.evaluation,
          coverage: 0.72,
          privateAssessment: "credible" as const,
        },
      },
      research: {
        ...initial.research,
        frontier: {
          ...initial.research.frontier,
          completedProjectIds: ["context-reconstruction"],
        },
      },
      hypeFear: {
        ...initial.hypeFear,
        unlocked: true,
        lastResponse: {
          narrativeId: "narrative-0",
          response: "go-quiet" as const,
          resolvedAtTick: 10,
          expectationDebtAfter: 0,
          stakeholderNote: "Recorded.",
        },
      },
      laboratory: { ...initial.laboratory, unlocked: true, unlockedAtTick: 10 },
      autoJobs: {
        ...initial.autoJobs,
        ...createInitialAutoJobsState(),
        unlocked: true,
        manualCompleted: 12,
        unlockEarnedAtManualCompleted: 3,
      },
      autoUpgrades: {
        ...initial.autoUpgrades,
        ...createInitialAutoUpgradesState(),
        unlocked: true,
        manualCompleted: 12,
        unlockEarnedAtManualCompleted: 6,
      },
      meta: {
        ...initial.meta,
        prestige: {
          count: 42,
          earnedLessonIds: [],
          activeLessonId: null,
        },
      },
    };
    const map = selectProgressionDisclosure(state);

    expect(map.current.id).toBe("prestige");
    expect(map.next?.id).toBe("prestige");
    expect(map.next?.status).toBe("current");
    expect(map.next?.progressLabel).toContain("1/4 lessons");
  });

  it("names the remaining automation rail and counts lessons, not restarts", () => {
    const initial = createInitialState(214_007);
    const automationState = {
      ...initial,
      jobs: { ...initial.jobs, completed: 6, paused: true },
      resources: { ...initial.resources, reputation: 0.1 },
      autoJobs: {
        ...initial.autoJobs,
        ...createInitialAutoJobsState(),
        unlocked: true,
        manualCompleted: 6,
        unlockEarnedAtManualCompleted: 3,
      },
    };
    const automationMap = selectProgressionDisclosure(automationState);
    const automation = automationMap.features.find(
      (item) => item.id === "automation",
    )!;
    expect(automation.label).toBe("Auto Upgrades");
    expect(automation.requirement).toContain("6 manual jobs");

    const lessonState = {
      ...automationState,
      career: {
        ...automationState.career,
        exitAchieved: true,
        unpaidCosts: 0,
        costsPaid: 3,
        evaluation: {
          ...automationState.career.evaluation,
          coverage: 0.72,
          privateAssessment: "credible" as const,
        },
      },
      meta: {
        ...automationState.meta,
        prestige: {
          count: 42,
          earnedLessonIds: ["recovery-playbook" as const],
          activeLessonId: null,
        },
      },
    };
    const prestige = selectProgressionDisclosure(lessonState).features.find(
      (item) => item.id === "prestige",
    )!;
    expect(prestige.progressLabel).toMatch(/\d+\/4 lessons/);
    expect(prestige.progressLabel).not.toContain("42");
  });
});
