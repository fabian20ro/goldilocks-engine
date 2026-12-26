import { describe, expect, it } from "vitest";
import {
  benchmarkBuild,
  buildDifferences,
  buildEligibility,
  compareBuilds,
  currentBuildSnapshot,
  projectBuildState,
} from "./buildComparison";
import {
  applyCommand,
  createEstablishedScenarioState,
  createInitialAutoRoutingState,
  tick,
} from "./engine";
import type { BuildSnapshot } from "./types";

describe("build comparison", () => {
  it("benchmarks two configurations against one quote without mutating state", () => {
    const state = createEstablishedScenarioState(243_001);
    const current = currentBuildSnapshot(state);
    const alternative = {
      ...current,
      computeAllocation: 60,
      memoryReserve: 20,
    };
    const before = JSON.stringify(state);
    const result = compareBuilds(state, current, alternative, {
      workloadId: state.workloadId,
      horizonMinutes: 10,
    });
    expect(result.left.quote).toBe(result.right.quote);
    expect(result.left.horizonMinutes).toBe(10);
    expect(result.left.metrics).toBeDefined();
    expect(JSON.stringify(state)).toBe(before);
  });

  it("rejects inaccessible record builds after a fresh run", () => {
    const state = createEstablishedScenarioState(243_002);
    const current = currentBuildSnapshot(state);
    const locked = { ...current, hardwareId: "gpu-bench" };
    expect(buildEligibility(state, locked).eligible).toBe(false);
    expect(buildEligibility(state, locked).reason).toMatch(
      /not owned|unavailable/i,
    );
  });

  it("restores atomically with no queued work and rejects partial restores", () => {
    const state = createEstablishedScenarioState(243_003);
    const current = currentBuildSnapshot(state);
    const changed = { ...current, computeAllocation: 55 };
    const restored = applyCommand(state, {
      type: "RESTORE_BUILD",
      build: changed,
    });
    expect(restored.computeAllocation).toBe(55);
    const queued = applyCommand(state, { type: "QUEUE_JOBS", count: 1 });
    const rejected = applyCommand(queued, {
      type: "RESTORE_BUILD",
      build: changed,
    });
    expect(rejected.computeAllocation).toBe(state.computeAllocation);
    expect(rejected.ledger.at(-1)?.message).toMatch(/queued work/i);
    const preset = {
      id: "preset-a",
      name: "Preset A",
      slots: state.slots,
      hardwareId: state.hardwareId,
      workloadId: state.workloadId,
      branchEnabled: state.branchEnabled,
      computeAllocation: state.computeAllocation,
      memoryReserve: state.memoryReserve,
      activeExpansionId: state.activeExpansionId,
    };
    const routed = {
      ...state,
      autoRouting: {
        ...createInitialAutoRoutingState(),
        enabled: true,
        activePresetId: "preset-a",
        presets: [preset],
      },
    };
    const routedQueue = applyCommand(routed, { type: "QUEUE_JOBS", count: 1 });
    const rejectedRouted = applyCommand(routedQueue, {
      type: "RESTORE_BUILD",
      build: changed,
    });
    expect(rejectedRouted.autoRouting?.activePresetId).toBe("preset-a");
    const restoredRouted = applyCommand(routed, {
      type: "RESTORE_BUILD",
      build: changed,
    });
    expect(restoredRouted.autoRouting?.activePresetId).toBeNull();
    const lockedWorkload = applyCommand(state, {
      type: "RESTORE_BUILD",
      build: { ...changed, workloadId: "code-generation" },
    });
    expect(lockedWorkload.computeAllocation).toBe(state.computeAllocation);
    expect(lockedWorkload.ledger.at(-1)?.message).toMatch(
      /workload is locked/i,
    );
    const lockedModel = applyCommand(state, {
      type: "RESTORE_BUILD",
      build: { ...changed, modelTierId: "kiln-13b" },
    });
    expect(lockedModel.computeAllocation).toBe(state.computeAllocation);
    expect(lockedModel.ledger.at(-1)?.message).toMatch(/model tier is locked/i);
    const unavailable = {
      ...changed,
      slots: changed.slots.map((slot, index) =>
        index === 1 ? { ...slot, moduleId: "missing-module" } : slot,
      ),
    };
    const rejectedUnavailable = applyCommand(state, {
      type: "RESTORE_BUILD",
      build: unavailable,
    });
    expect(rejectedUnavailable.computeAllocation).toBe(state.computeAllocation);
    expect(rejectedUnavailable.ledger.at(-1)?.message).toMatch(/not owned/i);
    const duplicated = {
      ...changed,
      slots: changed.slots.map((slot, index) =>
        index === 2 ? { ...slot, moduleId: "smoke-check" } : slot,
      ),
    };
    expect(buildEligibility(state, duplicated).reason).toMatch(/twice/i);
    const rejectedDuplicated = applyCommand(state, {
      type: "RESTORE_BUILD",
      build: duplicated,
    });
    expect(rejectedDuplicated.computeAllocation).toBe(state.computeAllocation);
    expect(rejectedDuplicated.ledger.at(-1)?.message).toMatch(/twice/i);
  });

  it("does not alter live state when projecting a restored build", () => {
    const state = createEstablishedScenarioState(243_004);
    const projected = projectBuildState(state, {
      ...currentBuildSnapshot(state),
      computeAllocation: 50,
    });
    expect(projected.computeAllocation).toBe(50);
    expect(state.computeAllocation).not.toBe(projected.computeAllocation);
    expect(tick(state, 0)).toEqual(state);
  });

  it("reports concrete rig, pipeline, model, setting, workload, and expansion differences", () => {
    const state = createEstablishedScenarioState(243_006);
    const current = currentBuildSnapshot(state);
    const altered: BuildSnapshot = {
      ...current,
      hardwareId: "used-gpu",
      workloadId: "batch-classification",
      branchEnabled: !current.branchEnabled,
      computeAllocation: 55,
      memoryReserve: 20,
      activeExpansionId: "workstation-expansion-i",
      quantization: current.quantization === "q4" ? "q8" : "q4",
      slots: current.slots.map((slot, index) =>
        index === 1 ? { ...slot, moduleId: "context-packer" } : slot,
      ),
    };

    const differences = buildDifferences(current, altered);
    expect(differences.map((difference) => difference.label)).toEqual(
      expect.arrayContaining([
        "Rig",
        "Pipeline",
        "Workload",
        "Model",
        "Settings",
        "Expansion",
      ]),
    );
    expect(
      differences.find((difference) => difference.label === "Rig"),
    ).toEqual(
      expect.objectContaining({
        left: "Bedroom CPU",
        right: "Used 12 GB GPU",
      }),
    );
    expect(
      differences.find((difference) => difference.label === "Pipeline")?.right,
    ).toContain("Context Packer");
    expect(buildDifferences(current, current)).toEqual([]);
  });

  it("fails closed for malformed benchmark input", () => {
    const state = createEstablishedScenarioState(243_005);
    const result = benchmarkBuild(state, { hardwareId: "missing" } as never);
    expect(result.eligibility.eligible).toBe(false);
    expect(result.projectionAvailable).toBe(false);
    expect(result.metrics).toBeNull();
    expect(result.build).toBeNull();
    const unknownContent = {
      ...currentBuildSnapshot(state),
      hardwareId: "future-rig",
    };
    const unknownResult = benchmarkBuild(state, unknownContent);
    expect(unknownResult.eligibility.eligible).toBe(false);
    expect(unknownResult.projectionAvailable).toBe(false);
    expect(unknownResult.metrics).toBeNull();
    expect(unknownResult.build).toMatchObject(unknownContent);
    const unknownWorkloadResult = benchmarkBuild(
      state,
      { ...currentBuildSnapshot(state), workloadId: "future-workload" },
      { workloadId: state.workloadId },
    );
    expect(unknownWorkloadResult.projectionAvailable).toBe(false);
    expect(unknownWorkloadResult.metrics).toBeNull();
  });
});
