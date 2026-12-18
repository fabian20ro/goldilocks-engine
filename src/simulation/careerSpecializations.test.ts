import { describe, expect, it } from "vitest";
import {
  applyCommand,
  createInitialState,
  isRuntimeSimulationCommand,
  projectCareerPlanWithSpecialization,
  projectCareerRoute,
  restoreSimulationState,
  sealSimulationState,
} from "./engine";
import { type CareerRoute, type SimulationState } from "./types";

const comparisonEvenings: readonly Readonly<Record<CareerRoute, number>>[] =
  Array.from({ length: 3 }, () => ({
    freelance: 1.5,
    competition: 1.25,
    product: 1.25,
    maintenance: 0,
  }));

describe("Career specializations", () => {
  it("keeps the neutral generalist before and after a safe cancel", () => {
    const state = createInitialState(151_001);
    const rejected = applyCommand(state, {
      type: "SELECT_CAREER_SPECIALIZATION",
      specializationId: "freelance-specialist",
    });

    expect(rejected.career.specialization).toBeNull();
    expect(rejected.ledger.at(-1)?.kind).toBe("warning");
    expect(rejected.ledger.at(-1)?.message).toContain(
      "complete three evenings",
    );
  });

  it("requires three completed evenings and rejects a second path", () => {
    const state = createInitialState(151_002);
    const ready = {
      ...state,
      career: {
        ...state.career,
        schedule: { ...state.career.schedule, completedEvenings: 3 },
      },
    };
    const chosen = applyCommand(ready, {
      type: "SELECT_CAREER_SPECIALIZATION",
      specializationId: "competition-specialist",
    });
    const repeated = applyCommand(chosen, {
      type: "SELECT_CAREER_SPECIALIZATION",
      specializationId: "product-specialist",
    });

    expect(chosen.career.specialization).toBe("competition-specialist");
    expect(chosen.ledger.at(-1)?.message).toContain("locked for this run");
    expect(repeated.career.specialization).toBe("competition-specialist");
    expect(repeated.ledger.at(-1)?.kind).toBe("warning");
    expect(repeated.ledger.at(-1)?.message).toContain("already has");
  });

  it("keeps the Worker boundary strict and resets the choice on a new run", () => {
    expect(
      isRuntimeSimulationCommand({
        type: "SELECT_CAREER_SPECIALIZATION",
        specializationId: "product-specialist",
      }),
    ).toBe(true);
    expect(
      isRuntimeSimulationCommand({
        type: "SELECT_CAREER_SPECIALIZATION",
        specializationId: "omniscient-specialist",
      }),
    ).toBe(false);

    const state = createInitialState(151_006);
    const ready = {
      ...state,
      career: {
        ...state.career,
        schedule: { ...state.career.schedule, completedEvenings: 3 },
      },
    };
    const chosen = applyCommand(ready, {
      type: "SELECT_CAREER_SPECIALIZATION",
      specializationId: "freelance-specialist",
    });
    const reset = applyCommand(chosen, { type: "RESET", seed: 151_007 });
    const ended = {
      ...chosen,
      career: { ...chosen.career, runEnding: {} as never },
    };

    expect(reset.career.specialization).toBeNull();
    expect(
      applyCommand(ended, {
        type: "SELECT_CAREER_SPECIALIZATION",
        specializationId: "product-specialist",
      }),
    ).toBe(ended);
  });

  it("applies visible route tradeoffs to real projections and released service", () => {
    const state = createInitialState(151_003);
    const freelance = projectCareerRoute(
      {
        ...state,
        career: { ...state.career, specialization: "freelance-specialist" },
      },
      "freelance",
      2,
    );
    const generalist = projectCareerRoute(state, "freelance", 2);
    const cup = projectCareerRoute(
      {
        ...state,
        career: { ...state.career, specialization: "competition-specialist" },
      },
      "competition",
      2,
    );
    const baseCup = projectCareerRoute(state, "competition", 2);
    const productBuild = projectCareerRoute(
      {
        ...state,
        career: { ...state.career, specialization: "product-specialist" },
      },
      "product",
      2,
    );
    const baseBuild = projectCareerRoute(state, "product", 2);
    const released = {
      ...state,
      career: {
        ...state.career,
        product: {
          ...state.career.product,
          buildProgress: 8,
          released: true,
        },
        specialization: "competition-specialist" as const,
      },
    };
    const releasedProduct = projectCareerRoute(released, "product", 2);
    const baseReleasedProduct = projectCareerRoute(
      { ...released, career: { ...released.career, specialization: null } },
      "product",
      2,
    );

    expect(freelance.gross).toBeGreaterThan(generalist.gross);
    expect(cup.competitionProgress).toBeGreaterThan(
      baseCup.competitionProgress,
    );
    expect(productBuild.productBuildProgress).toBeGreaterThan(
      baseBuild.productBuildProgress,
    );
    expect(releasedProduct.productRevenue).toBeLessThan(
      baseReleasedProduct.productRevenue,
    );
  });

  it("uses the same specialized route accounting for offline safety and goals", () => {
    const state = createInitialState(151_004);
    const policyState = {
      ...state,
      resources: { ...state.resources, money: 2 },
      career: {
        ...state.career,
        specialization: "freelance-specialist" as const,
        schedule: { ...state.career.schedule, completedEvenings: 3 },
        offlinePolicy: {
          ...state.career.offlinePolicy,
          enabled: true,
          maxHours: 1,
          maxElectricityCost: 5,
          maxOperatingCost: 5,
          minReliability: 0.7,
        },
      },
    };
    const applied = applyCommand(policyState, {
      type: "APPLY_OFFLINE_POLICY",
      requestedHours: 1,
    });
    const projected = projectCareerRoute(policyState, "freelance", 1);
    const neutralPlan = projectCareerPlanWithSpecialization(
      policyState,
      null,
      comparisonEvenings,
    );
    const specializedPlan = projectCareerPlanWithSpecialization(
      policyState,
      "freelance-specialist",
      comparisonEvenings,
    );

    expect(applied.career.offlinePolicy.lastReport?.gross).toBe(
      projected.gross,
    );
    expect(applied.career.offlinePolicy.lastReport?.stoppedReason).toBe(
      "completed within player bounds",
    );
    expect(specializedPlan.cashChange).toBeGreaterThan(neutralPlan.cashChange);
  });

  it("keeps every path asymmetric instead of making one universal upgrade", () => {
    const state = createInitialState(151_009);
    const neutral = projectCareerPlanWithSpecialization(
      state,
      null,
      comparisonEvenings,
    );
    const client = projectCareerPlanWithSpecialization(
      state,
      "freelance-specialist",
      comparisonEvenings,
    );
    const cup = projectCareerPlanWithSpecialization(
      state,
      "competition-specialist",
      comparisonEvenings,
    );
    const studio = projectCareerPlanWithSpecialization(
      state,
      "product-specialist",
      comparisonEvenings,
    );

    expect(client.cashChange).toBeGreaterThan(neutral.cashChange);
    expect(client.competitionProgress).toBeLessThan(
      neutral.competitionProgress,
    );
    expect(cup.competitionProgress).toBeGreaterThan(
      neutral.competitionProgress,
    );
    expect(cup.productBuildProgress).toBeLessThan(neutral.productBuildProgress);
    expect(studio.productBuildProgress).toBeGreaterThan(
      neutral.productBuildProgress,
    );
    expect(studio.cashChange).toBeLessThan(neutral.cashChange);
  });

  it("restores a sealed schema-7 save without the field as neutral", () => {
    const current = createInitialState(151_005);
    const legacy = JSON.parse(JSON.stringify(current)) as {
      career: Record<string, unknown>;
    };
    delete legacy.career.specialization;
    const sealedLegacy = sealSimulationState(
      legacy as unknown as SimulationState,
    );
    const restored = restoreSimulationState(sealedLegacy, 151_005);

    expect(restored.career.specialization).toBeNull();
    expect(restored.seed).toBe(current.seed);
    expect(restored.integrity.digest).not.toBe(sealedLegacy.integrity.digest);
  });

  it("fails closed for a sealed but impossible premature path", () => {
    const current = createInitialState(151_008);
    const impossible = sealSimulationState({
      ...current,
      career: {
        ...current.career,
        specialization: "product-specialist",
      },
    });

    const restored = restoreSimulationState(impossible, 151_008);

    expect(restored.career.specialization).toBeNull();
    expect(restored.career.schedule.completedEvenings).toBe(0);
    expect(restored.integrity.digest).not.toBe(impossible.integrity.digest);
  });
});
