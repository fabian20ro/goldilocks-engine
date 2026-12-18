import { describe, expect, it } from "vitest";
import {
  applyCommand,
  createInitialState,
  restoreSimulationState,
  sealSimulationState,
} from "./engine";
import { runEndingScenario } from "./evaluationBalance";
import type { SimulationState } from "./types";

function afterThreeEvenings(seed: number): SimulationState {
  const state = createInitialState(seed);
  return {
    ...state,
    career: {
      ...state.career,
      schedule: {
        ...state.career.schedule,
        day: 4,
        completedEvenings: 3,
      },
    },
  };
}

describe("Round 151 independent specialization boundaries", () => {
  it("keeps preview/invalid/repeat choices outside the durable identity", () => {
    const ready = afterThreeEvenings(151_501);
    const initialLedgerLength = ready.ledger.length;
    const invalid = applyCommand(ready, {
      type: "SELECT_CAREER_SPECIALIZATION",
      specializationId: "not-a-real-path",
    } as never);
    expect(invalid).toBe(ready);
    expect(invalid.career.specialization).toBeNull();

    const chosen = applyCommand(ready, {
      type: "SELECT_CAREER_SPECIALIZATION",
      specializationId: "product-specialist",
    });
    expect(chosen.career.specialization).toBe("product-specialist");
    expect(chosen.ledger.length).toBe(initialLedgerLength + 1);

    const repeated = applyCommand(chosen, {
      type: "SELECT_CAREER_SPECIALIZATION",
      specializationId: "freelance-specialist",
    });
    expect(repeated.career.specialization).toBe("product-specialist");
    expect(repeated.ledger.length).toBe(chosen.ledger.length + 1);
  });

  it("blocks ended runs while allowing RESET to clear the identity", () => {
    const ended = runEndingScenario(151_502, "tutorial-loop");
    expect(ended.career.runEnding?.id).toBe("tutorial-loop");
    const attempted = applyCommand(ended, {
      type: "SELECT_CAREER_SPECIALIZATION",
      specializationId: "competition-specialist",
    });
    expect(attempted).toBe(ended);
    expect(attempted.career.specialization).toBeNull();

    const reset = applyCommand(ended, { type: "RESET", seed: 151_503 });
    expect(reset.career.runEnding).toBeNull();
    expect(reset.career.specialization).toBeNull();
  });

  it("rejects a sealed premature specialization and restores legacy saves as neutral", () => {
    const current = createInitialState(151_504);
    const impossible = sealSimulationState({
      ...current,
      career: {
        ...current.career,
        specialization: "freelance-specialist",
      },
    });
    const recovered = restoreSimulationState(impossible, 151_504);
    expect(recovered.career.specialization).toBeNull();
    expect(recovered.career.schedule.completedEvenings).toBe(0);

    const missingField = JSON.parse(JSON.stringify(current)) as {
      career: Record<string, unknown>;
    };
    delete missingField.career.specialization;
    const legacy = sealSimulationState(
      missingField as unknown as SimulationState,
    );
    const restored = restoreSimulationState(legacy, 151_504);
    expect(restored.career.specialization).toBeNull();
    expect(restored.integrity.digest).not.toBe(legacy.integrity.digest);
  });

  it("applies the selected effect to an actual evening, not only projections", () => {
    const base = afterThreeEvenings(151_505);
    const schedule = {
      ...base.career.schedule,
      allocations: {
        ...base.career.schedule.allocations,
        freelance: 2,
      },
      hoursRemaining: 2,
    };
    const neutral = applyCommand(
      { ...base, career: { ...base.career, schedule } },
      { type: "RUN_EVENING" },
    );
    const specialized = applyCommand(
      {
        ...base,
        career: {
          ...base.career,
          specialization: "freelance-specialist",
          schedule,
        },
      },
      { type: "RUN_EVENING" },
    );
    expect(specialized.career.freelanceGross).toBeGreaterThan(
      neutral.career.freelanceGross,
    );
    expect(specialized.career.schedule.completedEvenings).toBe(4);
    expect(neutral.career.schedule.completedEvenings).toBe(4);
  });
});
