import { describe, expect, it } from "vitest";
import {
  createInitialState,
  createEstablishedScenarioState,
} from "../simulation/engine";
import { selectBreakpointPreviews } from "./breakpointPreview";

describe("discrete upgrade breakpoints", () => {
  it("shows the near miss for Long Document before the early GPU purchase", () => {
    const state = createInitialState(23801);
    const previews = selectBreakpointPreviews(state, "hardware", "used-gpu");
    const memory = previews.find((preview) => preview.kind === "memory-fit");

    expect(memory?.status).toBe("near");
    expect(memory?.workloadName).toBe("Long Document");
    expect(memory?.currentGap).toBeGreaterThan(
      memory?.projectedGap ?? Infinity,
    );
    expect(memory?.requirements.join(" ")).toContain("Guaranteed failure");
    expect(state.ownedHardwareIds).toEqual(["bedroom-cpu"]);
  });

  it("marks the exact memory gate crossed when reserve policy leaves the 12 GB rig enough headroom", () => {
    const source = createInitialState(23802);
    const state = { ...source, memoryReserve: 0 };
    const previews = selectBreakpointPreviews(state, "hardware", "used-gpu");
    const memory = previews.find((preview) => preview.kind === "memory-fit");

    expect(memory?.status).toBe("crosses");
    expect(memory?.projectedGap).toBeLessThanOrEqual(0);
    expect(memory?.requirements[0]).toContain("queueable");
    expect(state.memoryReserve).toBe(0);
  });

  it("uses the workload unlock gate and distinguishes ownership from activation", () => {
    const source = createEstablishedScenarioState(23803);
    const state = {
      ...source,
      jobs: { ...source.jobs, completed: 32 },
      resources: { ...source.resources, reputation: 1.5 },
      ownedExpansionIds: [],
    };
    const previews = selectBreakpointPreviews(
      state,
      "expansion",
      "workstation-expansion-i",
    );
    const unlock = previews.find(
      (preview) => preview.kind === "workload-unlock",
    );

    expect(unlock?.status).toBe("crosses");
    expect(unlock?.workloadName).toBe("Small Fine-tune");
    expect(unlock?.ownershipOnly).toBe(true);
    expect(unlock?.requirements.join(" ")).toContain(
      "activation stays separate",
    );
    expect(unlock?.requirements.join(" ")).toMatch(
      /32\/32 successful jobs|1\.5\/1\.5 reputation|Need Workstation Expansion I/,
    );
    expect(state.ownedExpansionIds).toEqual([]);
  });

  it("keeps a distant unlock honest when numeric gates are still missing", () => {
    const state = createInitialState(23804);
    const previews = selectBreakpointPreviews(
      state,
      "expansion",
      "workstation-expansion-i",
    );
    const unlock = previews.find(
      (preview) =>
        preview.kind === "workload-unlock" &&
        preview.workloadId === "small-finetune",
    );

    expect(unlock?.status).toBe("near");
    expect(unlock?.requirements.join(" ")).toMatch(
      /successful jobs|reputation/,
    );
  });

  it("does not label a missing model stage as a memory breakpoint", () => {
    const source = createInitialState(23805);
    const state = {
      ...source,
      slots: source.slots.map((slot) =>
        slot.slotId === "runtime" ? { ...slot, moduleId: null } : slot,
      ),
    };
    expect(
      selectBreakpointPreviews(state, "hardware", "used-gpu").some(
        (preview) => preview.kind === "memory-fit",
      ),
    ).toBe(false);
  });
});
