import { describe, expect, it } from "vitest";
import { createInitialState } from "../simulation/engine";
import type { SimulationState } from "../simulation/types";
import { selectWorkshopStage } from "./workshopStage";

function initialState(): SimulationState {
  return createInitialState(138_001);
}

describe("workshop stage selection", () => {
  it("keeps a fresh run in the bedroom scene", () => {
    expect(selectWorkshopStage(initialState())).toMatchObject({
      id: "bedroom",
      rank: 0,
    });
  });

  it("moves to the expansion scene when hardware or the expansion is earned", () => {
    const state = initialState();
    expect(
      selectWorkshopStage({
        ...state,
        ownedHardwareIds: ["bedroom-cpu", "used-gpu"],
      }).id,
    ).toBe("expansion");
    expect(
      selectWorkshopStage({
        ...state,
        activeExpansionId: "workstation-expansion-i",
      }).id,
    ).toBe("expansion");
  });

  it("shows research as soon as durable research work begins", () => {
    const state = initialState();
    const research = {
      ...state.research,
      activeProject: {
        projectId: "context-reconstruction",
        startedAtTick: state.tick,
        elapsedHours: 0,
        expectedDurationHours: 1,
        committedCost: 1,
      },
    };
    expect(selectWorkshopStage({ ...state, research }).id).toBe("research");
  });

  it("keeps the laboratory scene after a save round-trip and gives it precedence", () => {
    const state = initialState();
    const lab = { ...state.laboratory, unlocked: true, unlockedAtTick: 12 };
    const research = {
      ...state.research,
      frontier: {
        ...state.research.frontier,
        completedProjectIds: ["context-reconstruction"],
      },
    };
    const restored = JSON.parse(
      JSON.stringify({ ...state, laboratory: lab, research }),
    ) as SimulationState;
    expect(selectWorkshopStage(restored)).toMatchObject({
      id: "laboratory",
      rank: 3,
    });
  });

  it("does not skip to a later scene when a stage flag is only partially present", () => {
    const state = initialState();
    expect(
      selectWorkshopStage({
        ...state,
        laboratory: { ...state.laboratory, unlocked: false },
        research: {
          ...state.research,
          frontier: {
            ...state.research.frontier,
            completedProjectIds: [],
          },
        },
        activeExpansionId: null,
        ownedExpansionIds: [],
        hardwareId: "bedroom-cpu",
        ownedHardwareIds: ["bedroom-cpu"],
      }).id,
    ).toBe("bedroom");
  });
});
