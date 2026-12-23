import { describe, expect, it } from "vitest";
import {
  applyCommand,
  isRuntimeSimulationCommand,
  isStateValid,
  restoreSimulationState,
  sealSimulationState,
  tick,
} from "./engine";
import {
  createLaboratoryBalanceState,
  runLaboratoryBalance,
} from "./laboratoryBalance";
import { runEndingScenario } from "./evaluationBalance";
import {
  laboratoryEntryReadiness,
  laboratoryInfrastructureCapacityPreview,
  laboratoryInfrastructureMetrics,
  laboratoryInfrastructureUpgradeCost,
  laboratoryPipelineReadiness,
  laboratoryPipelineSpecializationFactors,
  laboratoryRunDuration,
  normalizeLaboratoryMachineSpecializations,
} from "./laboratory";
import type { SimulationCommand, SimulationState } from "./types";

function preparedRun(seed = 20260715) {
  let state = createLaboratoryBalanceState(seed);
  state = applyCommand(state, {
    type: "BUY_LAB_MACHINE",
    machineId: "parallel-rack",
  });
  state = applyCommand(state, {
    type: "ADD_LAB_PIPELINE",
    pipelineId: "research",
  });
  state = applyCommand(state, {
    type: "ASSIGN_LAB_MACHINE",
    pipelineId: "research",
    machineId: "parallel-rack",
  });
  state = applyCommand(state, {
    type: "INVITE_LAB_COLLABORATOR",
    researcherId: "orin-kade",
  });
  state = applyCommand(state, {
    type: "SET_LAB_CULTURE",
    cultureId: "evidence-first",
  });
  for (const field of [
    "versionedConfigs",
    "lockedSeeds",
    "independentEvaluation",
  ] as const)
    state = applyCommand(state, {
      type: "SET_LAB_REPRODUCIBILITY",
      field,
      enabled: true,
    });
  state = applyCommand(state, { type: "DOCUMENT_LAB_RUN" });
  return applyCommand(state, { type: "QUEUE_LAB_RUN", pipelineId: "research" });
}

describe("Local Laboratory endgame", () => {
  it("applies a reversible purpose role only after an explicit preview path", () => {
    const state = createLaboratoryBalanceState(20260726);
    const baseline = laboratoryRunDuration(state.laboratory, "reproducibility");
    const specialized = applyCommand(state, {
      type: "SET_LAB_MACHINE_SPECIALIZATION",
      machineId: "bench-node",
      specialization: "reproducibility",
    });
    expect(specialized.laboratory.machines[0]?.specialization).toBe(
      "reproducibility",
    );
    const tuned = laboratoryRunDuration(
      specialized.laboratory,
      "reproducibility",
    );
    expect(tuned.hours).toBeLessThan(baseline.hours);
    expect(tuned.cost).toBeGreaterThan(baseline.cost);
    expect(
      laboratoryPipelineSpecializationFactors(
        specialized.laboratory,
        "reproducibility",
      ).reproducibilityDelta,
    ).toBe(0.08);
    expect(
      laboratoryInfrastructureMetrics(specialized.laboratory).thermalLoad,
    ).toBeGreaterThan(
      laboratoryInfrastructureMetrics(state.laboratory).thermalLoad,
    );
    expect(specialized.ledger.at(-1)?.message).toContain(
      "specialization changed",
    );
    const restored = restoreSimulationState(
      JSON.parse(JSON.stringify(specialized)),
    );
    expect(restored.laboratory.machines[0]?.specialization).toBe(
      "reproducibility",
    );
    expect(isStateValid(restored)).toBe(true);
  });

  it("normalizes missing and forged roles to a generalist without losing the lab", () => {
    const state = createLaboratoryBalanceState(20260727);
    const legacy = {
      ...state,
      laboratory: {
        ...state.laboratory,
        machines: state.laboratory.machines.map((machine) => ({
          id: machine.id,
          acquiredAtTick: machine.acquiredAtTick,
        })),
      },
    } as unknown as SimulationState;
    const restoredLegacy = restoreSimulationState(
      JSON.parse(JSON.stringify(sealSimulationState(legacy))),
    );
    expect(restoredLegacy.laboratory.machines[0]?.specialization).toBe(
      "generalist",
    );

    const forged = normalizeLaboratoryMachineSpecializations({
      ...state.laboratory,
      machines: [
        { id: "bench-node", acquiredAtTick: 0, specialization: "forged" },
      ],
    }) as { machines: Array<{ specialization?: string }> };
    expect(forged.machines[0]?.specialization).toBe("generalist");
    expect(isStateValid(restoredLegacy)).toBe(true);
  });

  it("locks reconfiguration around queued and active work, then permits it after recovery", () => {
    const queued = preparedRun(20260728);
    const queuedRun = queued.laboratory.pipelines.find(
      (pipeline) => pipeline.id === "research",
    );
    expect(queuedRun?.waitingRuns).toBeGreaterThan(0);
    const rejectedQueued = applyCommand(queued, {
      type: "SET_LAB_MACHINE_SPECIALIZATION",
      machineId: "parallel-rack",
      specialization: "research",
    });
    expect(
      rejectedQueued.laboratory.machines.find(
        (machine) => machine.id === "parallel-rack",
      )?.specialization,
    ).toBe("generalist");
    expect(rejectedQueued.resources.money).toBe(queued.resources.money);
    expect(rejectedQueued.laboratory.pipelines).toEqual(
      queued.laboratory.pipelines,
    );

    const active = tick(queued, 1);
    expect(
      active.laboratory.pipelines.some((pipeline) => pipeline.activeRun),
    ).toBe(true);
    const rejectedActive = applyCommand(active, {
      type: "SET_LAB_MACHINE_SPECIALIZATION",
      machineId: "parallel-rack",
      specialization: "research",
    });
    expect(rejectedActive.laboratory.pipelines).toEqual(
      active.laboratory.pipelines,
    );
    const settled = tick(active, 60);
    const reconfigured = applyCommand(settled, {
      type: "SET_LAB_MACHINE_SPECIALIZATION",
      machineId: "parallel-rack",
      specialization: "research",
    });
    expect(
      reconfigured.laboratory.machines.find(
        (machine) => machine.id === "parallel-rack",
      )?.specialization,
    ).toBe("research");
    expect(isStateValid(reconfigured)).toBe(true);
  });

  it("keeps paid queue pricing and active outcomes stable when idle machines are assigned later", () => {
    let state = createLaboratoryBalanceState(20260729);
    state = applyCommand(state, {
      type: "BUY_LAB_MACHINE",
      machineId: "parallel-rack",
    });
    state = applyCommand(state, {
      type: "SET_LAB_MACHINE_SPECIALIZATION",
      machineId: "parallel-rack",
      specialization: "research",
    });
    const paidDuration = laboratoryRunDuration(
      state.laboratory,
      "reproducibility",
    );
    state = applyCommand(state, {
      type: "QUEUE_LAB_RUN",
      pipelineId: "reproducibility",
    });
    const paid = state.laboratory.pipelines.find(
      (pipeline) => pipeline.id === "reproducibility",
    );
    expect(paid?.waitingRunReservations?.[0]).toEqual(
      expect.objectContaining({
        expectedDurationHours: paidDuration.hours,
        committedCost: paidDuration.cost,
      }),
    );
    const moneyAfterQueue = state.resources.money;
    state = applyCommand(state, {
      type: "ASSIGN_LAB_MACHINE",
      pipelineId: "reproducibility",
      machineId: "parallel-rack",
    });
    const assigned = state.laboratory.pipelines.find(
      (pipeline) => pipeline.id === "reproducibility",
    );
    expect(state.resources.money).toBe(moneyAfterQueue);
    expect(assigned?.waitingRunReservations?.[0]).toEqual(
      expect.objectContaining({
        expectedDurationHours: paidDuration.hours,
        committedCost: paidDuration.cost,
      }),
    );
    state = tick(state, 1);
    const active = state.laboratory.pipelines.find(
      (pipeline) => pipeline.id === "reproducibility",
    )?.activeRun;
    expect(active?.expectedDurationHours).toBe(paidDuration.hours);
    expect(active?.committedCost).toBe(paidDuration.cost);
    expect(active?.outcome).toBeDefined();

    state = applyCommand(state, {
      type: "UPGRADE_LAB_INFRASTRUCTURE",
      upgrade: "space",
    });
    state = applyCommand(state, {
      type: "BUY_LAB_MACHINE",
      machineId: "evidence-rig",
    });
    const capturedOutcome = active?.outcome;
    state = applyCommand(state, {
      type: "ASSIGN_LAB_MACHINE",
      pipelineId: "reproducibility",
      machineId: "evidence-rig",
    });
    expect(state.ledger.at(-1)?.message).toContain("already running");
    const settled = tick(state, 60);
    expect(settled.laboratory.lastRun?.completed).toBe(
      capturedOutcome?.completed,
    );
    expect(isStateValid(settled)).toBe(true);
  });

  it("shows power, cooling, and space tradeoffs and upgrades them once", () => {
    let state = preparedRun(20260716);
    const moneyBefore = state.resources.money;
    const before = laboratoryInfrastructureMetrics(state.laboratory);
    expect(before.spaceUsed).toBeGreaterThan(1);
    expect(laboratoryInfrastructureUpgradeCost(state.laboratory, "space")).toBe(
      7,
    );
    state = applyCommand(state, {
      type: "UPGRADE_LAB_INFRASTRUCTURE",
      upgrade: "space",
    });
    const after = laboratoryInfrastructureMetrics(state.laboratory);
    expect(after.spaceCapacity).toBeGreaterThan(before.spaceCapacity);
    expect(state.resources.money).toBeLessThan(moneyBefore);
    expect(state.laboratory.infrastructure?.spaceTier).toBe(1);
    expect(state.laboratory.infrastructure?.totalInvestment).toBe(7);
  });

  it("uses staggered load as a no-spend recovery when balanced capacity is tight", () => {
    let state = preparedRun(20260717);
    state = applyCommand(state, {
      type: "QUEUE_LAB_RUN",
      pipelineId: "reproducibility",
    });
    const moneyBefore = state.resources.money;
    state = applyCommand(state, {
      type: "SET_LAB_INFRASTRUCTURE_MODE",
      mode: "staggered",
    });
    expect(state.resources.money).toBe(moneyBefore);
    expect(state.laboratory.infrastructure?.mode).toBe("staggered");
    const before = state.laboratory.pipelines.map(
      (pipeline) => pipeline.activeRun,
    );
    state = tick(state, 30);
    expect(
      state.laboratory.pipelines.filter((pipeline) => pipeline.activeRun)
        .length,
    ).toBeGreaterThanOrEqual(before.filter(Boolean).length);
  });

  it("rejects machine and pipeline additions on a full rack without spending", () => {
    const state = preparedRun(20260718);
    const moneyBefore = state.resources.money;
    const machineAttempt = applyCommand(state, {
      type: "BUY_LAB_MACHINE",
      machineId: "evidence-rig",
    });
    expect(machineAttempt.resources.money).toBe(moneyBefore);
    expect(machineAttempt.laboratory.machines).toEqual(
      state.laboratory.machines,
    );
    expect(machineAttempt.ledger.at(-1)?.message).toContain("space");
    const pipelineAttempt = applyCommand(state, {
      type: "ADD_LAB_PIPELINE",
      pipelineId: "delivery",
    });
    expect(pipelineAttempt.resources.money).toBe(moneyBefore);
    expect(pipelineAttempt.laboratory.pipelines).toEqual(
      state.laboratory.pipelines,
    );
    expect(pipelineAttempt.ledger.at(-1)?.message).toContain("space");
  });

  it("rejects malformed commands and preserves exact infrastructure accounting through reload", () => {
    const state = preparedRun(20260718);
    const moneyBefore = state.resources.money;
    const malformed = {
      type: "UPGRADE_LAB_INFRASTRUCTURE",
      upgrade: "forged-capacity",
    } as unknown as SimulationCommand;
    expect(isRuntimeSimulationCommand(malformed)).toBe(false);
    const rejected = applyCommand(state, malformed);
    expect(rejected).toBe(state);
    expect(rejected.resources.money).toBe(moneyBefore);
    expect(rejected.laboratory.infrastructure?.spaceTier).toBe(0);

    const first = applyCommand(state, {
      type: "UPGRADE_LAB_INFRASTRUCTURE",
      upgrade: "space",
    });
    const second = applyCommand(first, {
      type: "UPGRADE_LAB_INFRASTRUCTURE",
      upgrade: "space",
    });
    expect(second.laboratory.infrastructure?.spaceTier).toBe(2);
    expect(second.laboratory.infrastructure?.totalInvestment).toBe(21);
    expect(second.resources.money).toBe(moneyBefore - 21);
    const reloaded = restoreSimulationState(JSON.parse(JSON.stringify(second)));
    expect(reloaded.laboratory.infrastructure).toEqual(
      second.laboratory.infrastructure,
    );
    expect(isStateValid(reloaded)).toBe(true);
  });

  it("drops only malformed optional infrastructure and never grants its forged tiers", () => {
    const state = preparedRun(20260719);
    const legacyLaboratory = { ...state.laboratory };
    delete legacyLaboratory.infrastructure;
    const legacy = sealSimulationState({
      ...state,
      laboratory: legacyLaboratory,
    });
    const restoredLegacy = restoreSimulationState(
      JSON.parse(JSON.stringify(legacy)),
    );
    expect(restoredLegacy.laboratory.infrastructure).toBeUndefined();
    expect(
      laboratoryInfrastructureMetrics(restoredLegacy.laboratory).spaceCapacity,
    ).toBe(3);

    const activeLegacy = tick(preparedRun(20260721), 1);
    const activeLegacyLaboratory = { ...activeLegacy.laboratory };
    delete activeLegacyLaboratory.infrastructure;
    const activeRestored = restoreSimulationState(
      JSON.parse(
        JSON.stringify(
          sealSimulationState({
            ...activeLegacy,
            laboratory: activeLegacyLaboratory,
          }),
        ),
      ),
    );
    expect(activeRestored.laboratory.pipelines).toEqual(
      activeLegacy.laboratory.pipelines,
    );
    expect(isStateValid(activeRestored)).toBe(true);

    const forged = sealSimulationState({
      ...state,
      laboratory: {
        ...state.laboratory,
        infrastructure: {
          ...state.laboratory.infrastructure!,
          spaceTier: 3,
          totalInvestment: 0,
          lastActionTick: state.tick + 1,
        },
      },
    });
    const recovered = restoreSimulationState(
      JSON.parse(JSON.stringify(forged)),
    );
    expect(recovered.laboratory.infrastructure).toBeUndefined();
    expect(
      laboratoryInfrastructureMetrics(recovered.laboratory).spaceCapacity,
    ).toBe(3);
  });

  it("blocks a late full-rack run under power and cooling overload, then recovers without spend", () => {
    let state = preparedRun(20260720);
    state = applyCommand(state, {
      type: "QUEUE_LAB_RUN",
      pipelineId: "reproducibility",
    });
    state = tick(state, 1);
    state = applyCommand(state, {
      type: "UPGRADE_LAB_INFRASTRUCTURE",
      upgrade: "space",
    });
    state = applyCommand(state, {
      type: "BUY_LAB_MACHINE",
      machineId: "evidence-rig",
    });
    state = applyCommand(state, {
      type: "UPGRADE_LAB_INFRASTRUCTURE",
      upgrade: "space",
    });
    state = applyCommand(state, {
      type: "BUY_LAB_MACHINE",
      machineId: "archive-node",
    });
    state = applyCommand(state, {
      type: "QUEUE_LAB_RUN",
      pipelineId: "research",
    });
    state = tick(state, 1);
    const overloaded = laboratoryInfrastructureMetrics(state.laboratory);
    expect(overloaded.powerOverload).toBe(true);
    expect(overloaded.thermalOverload).toBe(true);
    expect(overloaded.spaceOverload).toBe(false);
    expect(state.ledger.at(-1)?.message).toContain(
      "overloaded on power, cooling",
    );
    const moneyBeforeMode = state.resources.money;
    state = applyCommand(state, {
      type: "SET_LAB_INFRASTRUCTURE_MODE",
      mode: "staggered",
    });
    const recovered = laboratoryInfrastructureMetrics(state.laboratory);
    expect(recovered.overloaded).toBe(false);
    expect(state.resources.money).toBe(moneyBeforeMode);
  });

  it("starts eligible lanes in order, preserves blocked queues, and recovers after capacity improves", () => {
    let state = preparedRun(20260722);
    state = tick(state, 1);
    state = applyCommand(state, {
      type: "UPGRADE_LAB_INFRASTRUCTURE",
      upgrade: "space",
    });
    state = applyCommand(state, {
      type: "BUY_LAB_MACHINE",
      machineId: "evidence-rig",
    });
    state = applyCommand(state, {
      type: "UPGRADE_LAB_INFRASTRUCTURE",
      upgrade: "space",
    });
    state = applyCommand(state, {
      type: "BUY_LAB_MACHINE",
      machineId: "archive-node",
    });
    state = tick(state, 1);
    state = applyCommand(state, {
      type: "QUEUE_LAB_RUN",
      pipelineId: "reproducibility",
    });
    const before = state.laboratory.pipelines.find(
      (pipeline) => pipeline.id === "reproducibility",
    );
    state = tick(state, 1);
    const blocked = state.laboratory.pipelines.find(
      (pipeline) => pipeline.id === "reproducibility",
    );
    expect(blocked?.activeRun).toBeNull();
    expect(blocked?.waitingRuns).toBe(before?.waitingRuns);
    expect(
      state.laboratory.pipelines.filter((pipeline) => pipeline.activeRun),
    ).toHaveLength(1);
    expect(
      laboratoryInfrastructureMetrics(state.laboratory).powerOverload,
    ).toBe(false);

    state = applyCommand(state, {
      type: "UPGRADE_LAB_INFRASTRUCTURE",
      upgrade: "cooling",
    });
    state = applyCommand(state, {
      type: "UPGRADE_LAB_INFRASTRUCTURE",
      upgrade: "power",
    });
    state = tick(state, 1);
    const recovered = state.laboratory.pipelines.find(
      (pipeline) => pipeline.id === "reproducibility",
    );
    expect(recovered?.activeRun).not.toBeNull();
    expect(recovered?.waitingRuns).toBe(0);
    expect(
      state.laboratory.pipelines.filter((pipeline) => pipeline.activeRun),
    ).toHaveLength(2);
  });

  it("bounds a repeated overload warning and names floor space without suggesting staggered load", () => {
    let state = createLaboratoryBalanceState(20260723);
    state = sealSimulationState({
      ...state,
      laboratory: {
        ...state.laboratory,
        machines: [
          { id: "bench-node", acquiredAtTick: 0 },
          { id: "parallel-rack", acquiredAtTick: 1 },
          { id: "evidence-rig", acquiredAtTick: 2 },
        ],
        pipelines: [
          {
            ...state.laboratory.pipelines[0]!,
            waitingRuns: 1,
            machineIds: ["bench-node"],
          },
        ],
      },
    });
    state = tick(state, 1);
    const warning = state.ledger.at(-1)?.message ?? "";
    expect(warning).toContain("overloaded on space");
    expect(warning).not.toContain("staggered");
    const warningCount = (message: string) =>
      state.ledger.filter((event) => event.message === message).length;
    expect(warningCount(warning)).toBe(1);
    state = tick(state, 1);
    expect(warningCount(warning)).toBe(1);
    expect(state.laboratory.pipelines[0]?.waitingRuns).toBe(1);
  });

  it("keeps staggered scheduling deterministic and visibly useful at maximum tier", () => {
    const base = applyCommand(
      applyCommand(preparedRun(20260724), {
        type: "QUEUE_LAB_RUN",
        pipelineId: "reproducibility",
      }),
      { type: "SET_LAB_INFRASTRUCTURE_MODE", mode: "staggered" },
    );
    const first = tick(base, 1);
    const second = tick(base, 1);
    expect(first.laboratory).toEqual(second.laboratory);
    const active = first.laboratory.pipelines.filter(
      (pipeline) => pipeline.activeRun,
    );
    expect(active).toHaveLength(2);
    expect(active[0]?.activeRun?.elapsedHours).toBeGreaterThan(0);
    expect(active[1]?.activeRun?.elapsedHours).toBe(0);

    const maxedBase = preparedRun(20260725);
    const maxed = sealSimulationState({
      ...maxedBase,
      laboratory: {
        ...maxedBase.laboratory,
        infrastructure: {
          powerTier: 3,
          coolingTier: 3,
          spaceTier: 3,
          mode: "balanced",
          totalInvestment: 118,
          lastActionTick: null,
        },
      },
    });
    expect(
      laboratoryInfrastructureCapacityPreview(maxed.laboratory, "power"),
    ).toEqual({
      current: 0.38,
      next: null,
      unit: "kW",
    });
    expect(laboratoryInfrastructureUpgradeCost(maxed.laboratory, "power")).toBe(
      null,
    );
  });
  it("supports a coherent multi-machine, parallel, reproducible route", () => {
    const state = runLaboratoryBalance(20260715);
    expect(isStateValid(state)).toBe(true);
    expect(state.laboratory.machines.length).toBeGreaterThanOrEqual(2);
    expect(state.laboratory.pipelines.length).toBeGreaterThanOrEqual(2);
    expect(state.laboratory.collaboratorIds).toContain("orin-kade");
    expect(state.laboratory.reproducibility.score).toBeGreaterThanOrEqual(0.55);
    expect(state.laboratory.lastRun).not.toBeNull();
    expect(state.laboratory.foundingDecision).toBe("independent-laboratory");
    expect(state.career.runEnding?.id).toBe("honest-foundation");
  });

  it("runs two queued pipelines in the same deterministic tick and retains both traces", () => {
    let state = preparedRun(29);
    state = applyCommand(state, {
      type: "QUEUE_LAB_RUN",
      pipelineId: "reproducibility",
    });
    state = tick(state, 60);
    const research = state.laboratory.pipelines.find(
      (pipeline) => pipeline.id === "research",
    );
    const reproducibility = state.laboratory.pipelines.find(
      (pipeline) => pipeline.id === "reproducibility",
    );
    expect((research?.completedRuns ?? 0) + (research?.failedRuns ?? 0)).toBe(
      1,
    );
    expect(
      (reproducibility?.completedRuns ?? 0) +
        (reproducibility?.failedRuns ?? 0),
    ).toBe(1);
    expect(
      state.ledger.filter((event) => event.message.includes("laboratory run"))
        .length,
    ).toBe(2);
  });

  it("rejects founding until active work settles, including after reload and offline policy", () => {
    const waiting = preparedRun(29);
    const blockedWaiting = applyCommand(waiting, {
      type: "FOUND_LAB",
      decision: "independent-laboratory",
    });
    expect(blockedWaiting.career.runEnding).toBeNull();
    expect(blockedWaiting.laboratory.foundingDecision).toBeNull();
    expect(blockedWaiting.ledger.at(-1)?.kind).toBe("warning");

    const active = tick(waiting, 1);
    expect(
      active.laboratory.pipelines.some(
        (pipeline) => pipeline.activeRun !== null,
      ),
    ).toBe(true);
    const blockedActive = applyCommand(active, {
      type: "FOUND_LAB",
      decision: "independent-laboratory",
    });
    expect(blockedActive.career.runEnding).toBeNull();
    expect(blockedActive.laboratory.foundingDecision).toBeNull();

    const restored = restoreSimulationState(JSON.parse(JSON.stringify(active)));
    const offline = applyCommand(restored, {
      type: "APPLY_OFFLINE_POLICY",
      requestedHours: 1,
    });
    expect(offline.laboratory).toEqual(restored.laboratory);
    const settled = tick(offline, 60);
    expect(
      settled.laboratory.pipelines.some(
        (pipeline) => pipeline.activeRun !== null || pipeline.waitingRuns > 0,
      ),
    ).toBe(false);
    expect(
      applyCommand(settled, {
        type: "FOUND_LAB",
        decision: "independent-laboratory",
      }).career.runEnding,
    ).not.toBeNull();
  });

  it("requires explicit non-conflicting machine allocation for parallel capacity", () => {
    let state = createLaboratoryBalanceState(29);
    state = applyCommand(state, {
      type: "ADD_LAB_PIPELINE",
      pipelineId: "research",
    });
    expect(isStateValid(state)).toBe(true);
    const afterPipeline = state.resources.money;
    const unassigned = applyCommand(state, {
      type: "QUEUE_LAB_RUN",
      pipelineId: "research",
    });
    expect(unassigned.resources.money).toBe(afterPipeline);
    expect(
      unassigned.laboratory.pipelines.find(
        (pipeline) => pipeline.id === "research",
      )?.waitingRuns,
    ).toBe(0);

    const conflicting = applyCommand(state, {
      type: "ASSIGN_LAB_MACHINE",
      pipelineId: "research",
      machineId: "bench-node",
    });
    expect(
      conflicting.laboratory.pipelines.find(
        (pipeline) => pipeline.id === "research",
      )?.machineIds,
    ).toEqual([]);

    const beforePurchase = state.resources.money;
    state = applyCommand(state, {
      type: "BUY_LAB_MACHINE",
      machineId: "parallel-rack",
    });
    expect(state.resources.money).toBeLessThan(beforePurchase);
    const afterPurchase = state.resources.money;
    state = applyCommand(state, {
      type: "BUY_LAB_MACHINE",
      machineId: "parallel-rack",
    });
    expect(state.resources.money).toBe(afterPurchase);
    state = applyCommand(state, {
      type: "ASSIGN_LAB_MACHINE",
      pipelineId: "research",
      machineId: "parallel-rack",
    });
    state = applyCommand(state, {
      type: "QUEUE_LAB_RUN",
      pipelineId: "reproducibility",
    });
    state = applyCommand(state, {
      type: "QUEUE_LAB_RUN",
      pipelineId: "research",
    });
    const running = tick(state, 1);
    expect(
      running.laboratory.pipelines.filter(
        (pipeline) => pipeline.activeRun !== null,
      ),
    ).toHaveLength(2);
    expect(isStateValid(running)).toBe(true);
  });

  it("keeps a divergent run as a recovery input instead of losing the queue", () => {
    let state = preparedRun(20260718);
    state = tick(state, 60);
    const first = state.laboratory.lastRun;
    expect(first?.completed).toBe(false);
    expect(first?.note).toContain("failed trace is retained");
    state = applyCommand(state, {
      type: "QUEUE_LAB_RUN",
      pipelineId: "research",
    });
    state = tick(state, 60);
    const pipeline = state.laboratory.pipelines.find(
      (item) => item.id === "research",
    );
    expect((pipeline?.completedRuns ?? 0) + (pipeline?.failedRuns ?? 0)).toBe(
      2,
    );
    expect(state.laboratory.lastRun?.startedAtTick).toBeGreaterThan(
      first?.startedAtTick ?? -1,
    );
  });

  it("rejects malformed input without spending cash or mutating lab inventory", () => {
    const state = createLaboratoryBalanceState(11);
    const cash = state.resources.money;
    expect(
      isRuntimeSimulationCommand({
        type: "SET_LAB_REPRODUCIBILITY",
        field: "forged-field",
        enabled: true,
      }),
    ).toBe(false);
    const rejected = applyCommand(state, {
      type: "BUY_LAB_MACHINE",
      machineId: "forged-machine",
    } as never);
    expect(rejected.resources.money).toBe(cash);
    expect(rejected.laboratory.machines).toEqual(state.laboratory.machines);
    expect(rejected.ledger.at(-1)?.kind).toBe("warning");
  });

  it("preserves an active run through restore and completes it deterministically", () => {
    const active = tick(preparedRun(17), 1);
    expect(
      active.laboratory.pipelines.find((pipeline) => pipeline.id === "research")
        ?.activeRun,
    ).not.toBeNull();
    const restored = restoreSimulationState(JSON.parse(JSON.stringify(active)));
    expect(isStateValid(restored)).toBe(true);
    const completed = tick(restored, 60);
    expect(completed.laboratory.lastRun).not.toBeNull();
    expect(
      completed.laboratory.pipelines.find(
        (pipeline) => pipeline.id === "research",
      )?.activeRun,
    ).toBeNull();
    expect(completed.laboratory.lastRun?.finishedAtTick).toBeGreaterThan(
      active.tick,
    );
  });

  it("recovers a stale laboratory object to safe defaults while retaining valid surrounding state", () => {
    const state = createLaboratoryBalanceState(23);
    const stale = JSON.parse(JSON.stringify(state)) as Record<string, unknown>;
    stale.laboratory = {
      ...(stale.laboratory as Record<string, unknown>),
      machines: [{ id: "forged-machine", acquiredAtTick: 0 }],
    };
    const restored = restoreSimulationState(stale);
    expect(isStateValid(restored)).toBe(true);
    expect(restored.laboratory.unlocked).toBe(false);
    expect(restored.laboratory.machines).toEqual([
      { id: "bench-node", acquiredAtTick: 0, specialization: "generalist" },
    ]);
    expect(restored.research.recruitedResearcherIds).toEqual([]);
  });

  it("keeps unlock and founding prerequisites explicit", () => {
    const initial = createLaboratoryBalanceState(31);
    const locked = {
      ...initial,
      laboratory: {
        ...initial.laboratory,
        unlocked: false,
        scenarioUnlockIds: [],
      },
    };
    expect(laboratoryEntryReadiness(locked).ready).toBe(false);
    const incomplete = {
      ...initial.laboratory,
      collaboratorIds: [],
      cultureId: null,
      lastRun: null,
    };
    expect(laboratoryPipelineReadiness(incomplete).ready).toBe(false);
  });

  it("keeps each lab ending reachable with a distinct deterministic route", () => {
    for (const endingId of [
      "viral-support-catastrophe",
      "maintainer-exhaustion",
      "panic-business",
      "invisible-laboratory",
      "honest-foundation",
    ] as const) {
      const state = runEndingScenario(77, endingId);
      expect(isStateValid(state)).toBe(true);
      expect(state.career.runEnding?.id).toBe(endingId);
      expect(
        state.ledger.find(
          (event) => event.id === state.career.runEnding?.eventId,
        )?.causal,
      ).toBeDefined();
    }
  });
});
