import { describe, expect, it } from "vitest";
import {
  applyCommand,
  createEstablishedScenarioState,
  createInitialState,
  isStateValid,
  restoreSimulationState,
  sealSimulationState,
  tick,
} from "./engine";
import {
  createOpportunityOffer,
  getEligibleOpportunityIds,
} from "./opportunities";
import type { SimulationState } from "./types";
import {
  applyRelationshipChoice,
  applyRetainerIncome,
  createInitialRelationshipState,
  EXCLUSIVE_RETAINER_CASH_PER_HOUR,
  isRelationshipStateShapeValid,
  relationshipEligible,
  relationshipLockedOpportunityIds,
  relationshipSpec,
  relationshipWeight,
} from "./relationships";

describe("relationship arcs", () => {
  it("starts with five distinct durable contacts", () => {
    const state = createInitialRelationshipState();
    expect(state.records).toHaveLength(5);
    expect(new Set(state.records.map((record) => record.id)).size).toBe(5);
    expect(state.records.every((record) => record.affinity === 0)).toBe(true);
    expect(
      new Set(state.records.map((record) => relationshipSpec(record.id).name))
        .size,
    ).toBe(5);
    expect(isRelationshipStateShapeValid(state, 0)).toBe(true);
  });

  it("remembers Mara's choices and unlocks the retainer path", () => {
    let state = createInitialRelationshipState();
    state = applyRelationshipChoice(state, "urgent-client", "primary", 10);
    expect(
      state.records.find((record) => record.id === "mara-client"),
    ).toMatchObject({ affinity: 16, stage: 1, encounters: 1 });
    expect(relationshipEligible(state, "client-contract")).toBe(true);

    state = applyRelationshipChoice(state, "client-contract", "primary", 20);
    state = applyRelationshipChoice(state, "client-retainer", "primary", 30);
    expect(state.contract).toMatchObject({
      id: "mara-retainer",
      cashPerHour: 0.9,
      totalEarned: 0,
      cashRemainder: 0,
      exclusive: false,
    });
    expect(relationshipEligible(state, "client-exclusive")).toBe(true);

    state = applyRelationshipChoice(state, "client-exclusive", "primary", 40);
    expect(state.contract?.exclusive).toBe(true);
    expect(state.contract?.cashPerHour).toBe(EXCLUSIVE_RETAINER_CASH_PER_HOUR);
    expect(state.contract?.lockedOpportunityIds).toEqual([
      "deskflow-popularity",
      "creator-review",
    ]);
    expect(
      state.records.find((record) => record.id === "mara-client")?.stage,
    ).toBe(4);
  });

  it("keeps the independent branch at the standard rate after the fork", () => {
    let state = createInitialRelationshipState();
    state = applyRelationshipChoice(state, "urgent-client", "primary", 0);
    state = applyRelationshipChoice(state, "client-contract", "primary", 1);
    state = applyRelationshipChoice(state, "client-retainer", "primary", 2);
    state = applyRelationshipChoice(
      state,
      "client-exclusive",
      "alternative",
      3,
    );
    expect(state.contract).toMatchObject({
      cashPerHour: 0.9,
      exclusive: false,
    });
    expect(isRelationshipStateShapeValid(state, 3)).toBe(true);
    expect(relationshipEligible(state, "client-exclusive")).toBe(false);
  });

  it("pays retainer income at simulated-hour rate without sub-tick overpayment", () => {
    let state = createInitialRelationshipState();
    state = applyRelationshipChoice(state, "urgent-client", "primary", 0);
    state = applyRelationshipChoice(state, "client-contract", "primary", 0);
    state = applyRelationshipChoice(state, "client-retainer", "primary", 0);
    // Historical fixture used abstract ticks unrelated to engine milliseconds.
    // Keep the one-simulated-hour assertion, but derive the tick from the
    // canonical elapsed argument used by the Worker.
    const oneHourSeconds = 3600 / 70;
    const oneHourTick = Math.round(oneHourSeconds * 1000);
    const oneHour = applyRetainerIncome(state, oneHourSeconds, oneHourTick);
    const oneHourRaw = ((oneHourTick / 1000) * (0.9 * 70)) / 3600;
    const oneHourEarned = Math.floor((oneHourRaw + 1e-6) * 1000) / 1000;
    expect(oneHour.contract?.totalEarned).toBe(oneHourEarned);
    expect(oneHour.contract?.cashRemainder).toBeCloseTo(
      oneHourRaw - oneHourEarned,
      9,
    );

    let subTick = state;
    let subTickClock = 0;
    const subTickSeconds = 3600 / (70 * 70);
    for (let index = 0; index < 70; index += 1) {
      subTickClock += Math.round(subTickSeconds * 1000);
      subTick = applyRetainerIncome(
        subTick,
        subTickSeconds,
        state.contract!.startedAtTick + subTickClock,
      );
    }
    const subTickRaw = ((subTickClock / 1000) * (0.9 * 70)) / 3600;
    const subTickEarned = Math.floor((subTickRaw + 1e-6) * 1000) / 1000;
    expect(subTick.contract?.totalEarned).toBe(subTickEarned);
    expect(subTick.contract?.cashRemainder).toBeCloseTo(
      subTickRaw - subTickEarned,
      9,
    );
  });

  it("keeps retainer provenance and rate-split ledger across duplicate ticks", () => {
    let state = createInitialRelationshipState();
    state = applyRelationshipChoice(state, "urgent-client", "primary", 10);
    state = applyRelationshipChoice(state, "client-contract", "primary", 20);
    state = applyRelationshipChoice(state, "client-retainer", "primary", 30);
    expect(state.contract).toMatchObject({
      startedAtTick: 30,
      lastCreditedTick: 30,
      creditedStandardSeconds: 0,
      creditedExclusiveSeconds: 0,
      exclusiveStartedAtTick: null,
    });

    const paidStandard = applyRetainerIncome(state, 1, 1_030);
    expect(paidStandard.contract).toMatchObject({
      startedAtTick: 30,
      lastCreditedTick: 1_030,
      creditedStandardSeconds: 1,
      creditedExclusiveSeconds: 0,
    });
    expect(paidStandard.contract?.totalEarned).toBe(0.017);
    expect(paidStandard.contract?.cashRemainder).toBeCloseTo(0.0005, 6);
    expect(applyRetainerIncome(paidStandard, 100, 1_030)).toEqual(paidStandard);

    const exclusive = applyRelationshipChoice(
      paidStandard,
      "client-exclusive",
      "primary",
      1_130,
    );
    expect(exclusive.contract).toMatchObject({
      startedAtTick: 30,
      lastCreditedTick: 1_130,
      creditedStandardSeconds: 1,
      creditedExclusiveSeconds: 0,
      exclusiveStartedAtTick: 1_130,
    });
    const paidExclusive = applyRetainerIncome(exclusive, 1, 2_130);
    expect(paidExclusive.contract).toMatchObject({
      startedAtTick: 30,
      creditedStandardSeconds: 1,
      creditedExclusiveSeconds: 1,
    });
    expect(paidExclusive.contract?.totalEarned).toBe(0.046);
    expect(paidExclusive.contract?.cashRemainder).toBeCloseTo(0.000667, 6);
    expect(isRelationshipStateShapeValid(paidExclusive, 2_130)).toBe(true);
  });

  it("rejects a ledger that cannot reproduce its earned balance", () => {
    let state = createInitialRelationshipState();
    state = applyRelationshipChoice(state, "urgent-client", "primary", 10);
    state = applyRelationshipChoice(state, "client-contract", "primary", 20);
    state = applyRelationshipChoice(state, "client-retainer", "primary", 30);
    const forged = {
      ...state,
      contract: { ...state.contract!, totalEarned: 999 },
    };
    expect(isRelationshipStateShapeValid(forged, 30)).toBe(false);
    expect(applyRetainerIncome(forged, 1, 40).contract).toBeNull();
  });

  it("rejects same-tick, excessive, and cross-switch clock forgery", () => {
    let state = createInitialRelationshipState();
    state = applyRelationshipChoice(state, "urgent-client", "primary", 10);
    state = applyRelationshipChoice(state, "client-contract", "primary", 20);
    state = applyRelationshipChoice(state, "client-retainer", "primary", 30);

    expect(applyRetainerIncome(state, 1, 30)).toEqual(state);
    expect(applyRetainerIncome(state, 2, 1_030)).toEqual(state);

    const credited = applyRetainerIncome(state, 1, 1_030);
    const exclusive = applyRelationshipChoice(
      credited,
      "client-exclusive",
      "primary",
      1_130,
    );
    const overStandardWindow = {
      ...exclusive,
      contract: {
        ...exclusive.contract!,
        creditedStandardSeconds: 2,
        creditedExclusiveSeconds: 0,
        totalEarned: 0.035,
        cashRemainder: 0,
      },
    };
    expect(isRelationshipStateShapeValid(overStandardWindow, 1_130)).toBe(
      false,
    );
    const overExclusiveWindow = {
      ...exclusive,
      contract: {
        ...exclusive.contract!,
        creditedStandardSeconds: 1,
        creditedExclusiveSeconds: 1,
        totalEarned: 0.046,
        cashRemainder: 0.000667,
      },
    };
    expect(isRelationshipStateShapeValid(overExclusiveWindow, 1_130)).toBe(
      false,
    );
    expect(
      applyRetainerIncome(overExclusiveWindow, 0, 1_130).contract,
    ).toBeNull();
  });

  it("credits the bounded offline window from its millisecond clock", () => {
    let state = createInitialRelationshipState();
    state = applyRelationshipChoice(state, "urgent-client", "primary", 0);
    state = applyRelationshipChoice(state, "client-contract", "primary", 0);
    state = applyRelationshipChoice(state, "client-retainer", "primary", 0);
    const appliedHours = 4;
    const elapsedSeconds = (appliedHours * 3600) / 70;
    const offlineTick = Math.round((appliedHours * 3_600_000) / 70);
    const credited = applyRetainerIncome(state, elapsedSeconds, offlineTick);
    expect(credited.contract?.totalEarned).toBeGreaterThan(0);
    expect(credited.contract?.lastCreditedTick).toBe(offlineTick);
    expect(credited.contract?.creditedStandardSeconds).toBeCloseTo(
      offlineTick / 1000,
      9,
    );
    expect(isRelationshipStateShapeValid(credited, offlineTick)).toBe(true);
  });

  it("keeps an offline retainer credit valid through sealed state restore", () => {
    const base = createEstablishedScenarioState(172_001);
    let relationships = createInitialRelationshipState();
    relationships = applyRelationshipChoice(
      relationships,
      "urgent-client",
      "primary",
      0,
    );
    relationships = applyRelationshipChoice(
      relationships,
      "client-contract",
      "primary",
      0,
    );
    relationships = applyRelationshipChoice(
      relationships,
      "client-retainer",
      "primary",
      0,
    );
    const prepared = sealSimulationState({
      ...base,
      resources: { ...base.resources, money: 100 },
      relationships,
      tick: 0,
    });
    const configured = applyCommand(prepared, {
      type: "SET_OFFLINE_POLICY",
      enabled: true,
      maxHours: 4,
      maxElectricityCost: 5,
      maxOperatingCost: 5,
      minReliability: 0.7,
    });
    const applied = applyCommand(configured, {
      type: "APPLY_OFFLINE_POLICY",
      requestedHours: 4,
    });
    expect(applied.tick).toBe(Math.round((4 * 3_600_000) / 70));
    expect(applied.relationships?.contract?.totalEarned).toBeGreaterThan(0);
    expect(isStateValid(applied)).toBe(true);
    const restored = restoreSimulationState(sealSimulationState(applied));
    expect(restored.relationships).toEqual(applied.relationships);
  });

  it("keeps independent arcs distinct and branchable", () => {
    let state = createInitialRelationshipState();
    state = applyRelationshipChoice(state, "rival-cup", "primary", 1);
    state = applyRelationshipChoice(state, "rival-ally", "primary", 2);
    state = applyRelationshipChoice(state, "research-lead", "primary", 4);
    state = applyRelationshipChoice(state, "research-collab", "alternative", 5);
    state = applyRelationshipChoice(state, "creator-review", "alternative", 6);
    state = applyRelationshipChoice(state, "creator-studio", "primary", 7);
    state = applyRelationshipChoice(state, "maintainer-request", "primary", 8);
    state = applyRelationshipChoice(
      state,
      "maintainer-covenant",
      "alternative",
      9,
    );
    expect(state.records.map((record) => record.encounters)).toEqual([
      0, 2, 2, 2, 2,
    ]);
    expect(state.records.filter((record) => record.stage > 0)).toHaveLength(4);
    expect(relationshipEligible(state, "rival-ally")).toBe(false);
    expect(relationshipEligible(state, "research-collab")).toBe(false);
    expect(relationshipEligible(state, "creator-studio")).toBe(false);
    expect(relationshipEligible(state, "maintainer-covenant")).toBe(false);
  });

  it("enumerates every legal Mara contract branch", () => {
    for (const urgentChoice of ["primary", "alternative"] as const) {
      const urgent = applyRelationshipChoice(
        createInitialRelationshipState(),
        "urgent-client",
        urgentChoice,
        1,
      );
      expect(isRelationshipStateShapeValid(urgent, 1)).toBe(true);
      expect(urgent.contract).toBeNull();
      if (urgentChoice === "alternative") {
        expect(relationshipEligible(urgent, "client-contract")).toBe(false);
        continue;
      }

      for (const contractChoice of ["primary", "alternative"] as const) {
        const contracted = applyRelationshipChoice(
          urgent,
          "client-contract",
          contractChoice,
          2,
        );
        expect(isRelationshipStateShapeValid(contracted, 2)).toBe(true);
        for (const retainerChoice of ["primary", "alternative"] as const) {
          const retainer = applyRelationshipChoice(
            contracted,
            "client-retainer",
            retainerChoice,
            3,
          );
          expect(isRelationshipStateShapeValid(retainer, 3)).toBe(true);
          if (retainerChoice === "alternative") {
            expect(retainer.contract).toBeNull();
            expect(relationshipEligible(retainer, "client-exclusive")).toBe(
              false,
            );
            continue;
          }

          expect(retainer.contract).toMatchObject({
            cashPerHour: 0.9,
            exclusive: false,
            lockedOpportunityIds: [],
          });
          for (const exclusiveChoice of ["primary", "alternative"] as const) {
            const forked = applyRelationshipChoice(
              retainer,
              "client-exclusive",
              exclusiveChoice,
              4,
            );
            expect(isRelationshipStateShapeValid(forked, 4)).toBe(true);
            expect(forked.contract).toMatchObject(
              exclusiveChoice === "primary"
                ? {
                    cashPerHour: EXCLUSIVE_RETAINER_CASH_PER_HOUR,
                    exclusive: true,
                    lockedOpportunityIds: [
                      "deskflow-popularity",
                      "creator-review",
                    ],
                  }
                : {
                    cashPerHour: 0.9,
                    exclusive: false,
                    lockedOpportunityIds: [],
                  },
            );
            expect(
              applyRelationshipChoice(
                forked,
                "client-exclusive",
                exclusiveChoice,
                5,
              ),
            ).toEqual(forked);
          }
        }
      }
    }
  });

  it("enumerates both legal choices for every contact and closes replay", () => {
    const arcs = [
      {
        recordId: "oren-rival" as const,
        base: "rival-cup" as const,
        followup: "rival-ally" as const,
        baseAffinity: { primary: 8, alternative: 13 },
        followupAffinity: {
          primary: { primary: 28, alternative: 14 },
          alternative: { primary: 33, alternative: 19 },
        },
      },
      {
        recordId: "ivo-researcher" as const,
        base: "research-lead" as const,
        followup: "research-collab" as const,
        baseAffinity: { primary: 12, alternative: 8 },
        followupAffinity: {
          primary: { primary: 34, alternative: 19 },
          alternative: { primary: 30, alternative: 15 },
        },
      },
      {
        recordId: "sana-creator" as const,
        base: "creator-review" as const,
        followup: "creator-studio" as const,
        baseAffinity: { primary: 13, alternative: 7 },
        followupAffinity: {
          primary: { primary: 35, alternative: 21 },
          alternative: { primary: 29, alternative: 15 },
        },
      },
      {
        recordId: "celia-maintainer" as const,
        base: "maintainer-request" as const,
        followup: "maintainer-covenant" as const,
        baseAffinity: { primary: 13, alternative: 7 },
        followupAffinity: {
          primary: { primary: 35, alternative: 21 },
          alternative: { primary: 29, alternative: 15 },
        },
      },
    ] as const;

    for (const arc of arcs) {
      for (const baseChoice of ["primary", "alternative"] as const) {
        let state = createInitialRelationshipState();
        state = applyRelationshipChoice(state, arc.base, baseChoice, 1);
        const baseRecord = state.records.find(
          (record) => record.id === arc.recordId,
        );
        expect(baseRecord).toMatchObject({
          affinity: arc.baseAffinity[baseChoice],
          encounters: 1,
          stage: 1,
          lastOpportunityId: arc.base,
          lastChoiceId: baseChoice,
          relationshipBranch: baseChoice,
        });
        expect(isRelationshipStateShapeValid(state, 1)).toBe(true);
        expect(relationshipEligible(state, arc.base)).toBe(false);

        for (const followupChoice of ["primary", "alternative"] as const) {
          const progressed = applyRelationshipChoice(
            state,
            arc.followup,
            followupChoice,
            2,
          );
          const followupRecord = progressed.records.find(
            (record) => record.id === arc.recordId,
          );
          expect(followupRecord).toMatchObject({
            affinity: arc.followupAffinity[baseChoice][followupChoice],
            encounters: 2,
            stage: 2,
            lastOpportunityId: arc.followup,
            lastChoiceId: followupChoice,
            relationshipBranch: baseChoice,
          });
          expect(isRelationshipStateShapeValid(progressed, 2)).toBe(true);
          expect(relationshipEligible(progressed, arc.followup)).toBe(false);
          expect(
            applyRelationshipChoice(
              progressed,
              arc.followup,
              followupChoice,
              3,
            ),
          ).toEqual(progressed);
        }

        expect(applyRelationshipChoice(state, arc.base, baseChoice, 3)).toEqual(
          state,
        );
      }
    }
  });

  it("keeps every base contact closed after recent-history eviction", () => {
    const base = createEstablishedScenarioState(168_171);
    const available = {
      ...base,
      jobs: { ...base.jobs, completed: 10 },
      career: {
        ...base.career,
        schedule: { ...base.career.schedule, completedEvenings: 2 },
        competition: { ...base.career.competition, progress: 0.2 },
        product: { ...base.career.product, released: true },
      },
      hypeFear: { ...base.hypeFear, unlocked: true, attention: 0 },
      research: { ...base.research, institutionalKnowledge: 0 },
      opportunities: {
        ...base.opportunities,
        recentOpportunityIds: ["used-gpu-deal" as const],
      },
    };

    const arcs = [
      ["urgent-client", "primary"],
      ["rival-cup", "alternative"],
      ["research-lead", "primary"],
      ["creator-review", "alternative"],
      ["maintainer-request", "primary"],
    ] as const;
    for (const [opportunityId, choiceId] of arcs) {
      const relationships = applyRelationshipChoice(
        createInitialRelationshipState(),
        opportunityId,
        choiceId,
        1,
      );
      const state = { ...available, relationships };
      expect(getEligibleOpportunityIds(state)).not.toContain(opportunityId);
    }
  });

  it("rejects a forged reachable-looking tuple before income or replay", () => {
    expect(
      isRelationshipStateShapeValid(
        {
          records: [null, null, null, null, null],
          contract: null,
          lastUpdate: null,
        } as unknown,
        0,
      ),
    ).toBe(false);

    const initial = createInitialRelationshipState();
    expect(
      applyRelationshipChoice(
        initial,
        "urgent-client",
        "bogus" as "primary",
        1,
      ),
    ).toBe(initial);

    let legal = initial;
    legal = applyRelationshipChoice(legal, "urgent-client", "primary", 10);
    legal = applyRelationshipChoice(legal, "client-contract", "primary", 20);
    legal = applyRelationshipChoice(legal, "client-retainer", "primary", 30);
    const forged = {
      ...legal,
      records: legal.records.map((record) =>
        record.id === "mara-client" ? { ...record, encounters: 1 } : record,
      ),
    };
    expect(isRelationshipStateShapeValid(forged, 30)).toBe(false);
    expect(
      applyRelationshipChoice(forged, "client-exclusive", "primary", 40),
    ).toBe(forged);
    expect(applyRetainerIncome(forged, 3600 / 70, 100).contract).toBeNull();

    const restored = restoreSimulationState(
      sealSimulationState({
        ...createEstablishedScenarioState(168_172),
        tick: 30,
        relationships: forged,
      }),
    );
    expect(restored.relationships).toEqual(createInitialRelationshipState());

    const arcs = [
      ["rival-cup", "rival-ally"],
      ["research-lead", "research-collab"],
      ["creator-review", "creator-studio"],
      ["maintainer-request", "maintainer-covenant"],
    ] as const;
    for (const [base, followup] of arcs) {
      const legal = applyRelationshipChoice(
        createInitialRelationshipState(),
        base,
        "primary",
        1,
      );
      const forgedArc = {
        ...legal,
        records: legal.records.map((record) =>
          record.lastOpportunityId === base
            ? { ...record, affinity: record.affinity + 1 }
            : record,
        ),
      };
      expect(isRelationshipStateShapeValid(forgedArc, 1)).toBe(false);
      expect(applyRelationshipChoice(forgedArc, followup, "primary", 2)).toBe(
        forgedArc,
      );
      expect(relationshipEligible(forgedArc, followup)).toBe(false);
    }
  });

  it("migrates a sealed pre-relationship save without touching its run", () => {
    const current = createInitialState(168_168);
    const legacy: SimulationState = { ...current };
    delete legacy.relationships;

    const restored = restoreSimulationState(sealSimulationState(legacy));

    expect(restored.tick).toBe(current.tick);
    expect(restored.resources).toEqual(current.resources);
    expect(restored.relationships?.records).toHaveLength(5);
    expect(restored.migration.steps).toContain(
      "schema-v7-relationship-rail-added",
    );
  });

  it("rejects a stale opportunity replay without resetting retainer earnings", () => {
    const initial = createEstablishedScenarioState(168_169);
    const relationships = applyRelationshipChoice(
      applyRelationshipChoice(
        initial.relationships,
        "urgent-client",
        "primary",
        10,
      ),
      "client-contract",
      "primary",
      20,
    );
    const prepared = sealSimulationState({
      ...initial,
      tick: 20,
      relationships,
      opportunities: {
        ...initial.opportunities,
        pending: createOpportunityOffer(
          { ...initial, tick: 20, relationships },
          "client-retainer",
        ),
      },
    });
    const command = {
      type: "RESOLVE_OPPORTUNITY" as const,
      offerId: prepared.opportunities.pending!.id,
      choiceId: "primary" as const,
    };

    const accepted = applyCommand(prepared, command);
    const replayed = applyCommand(accepted, command);

    expect(accepted.relationships?.contract?.totalEarned).toBe(0);
    expect(replayed.relationships?.contract?.totalEarned).toBe(0);
    expect(replayed.relationships?.contract?.startedAtTick).toBe(20);
    expect(replayed.lastUpgradeNotice?.kind).toBe("warning");
  });

  it("does not double-pay passive income across a save reload", () => {
    let state = createInitialRelationshipState();
    state = applyRelationshipChoice(state, "urgent-client", "primary", 0);
    state = applyRelationshipChoice(state, "client-contract", "primary", 1);
    state = applyRelationshipChoice(state, "client-retainer", "primary", 2);
    const paid = applyRetainerIncome(state, 30, 30_002);
    const restored = restoreSimulationState(
      sealSimulationState({
        ...createEstablishedScenarioState(168_170),
        relationships: paid,
        tick: 30_002,
      }),
    );

    expect(restored.relationships?.contract?.totalEarned).toBe(
      paid.contract?.totalEarned,
    );
    const continued = tick(restored, 30);
    expect(continued.relationships?.contract?.totalEarned).toBeGreaterThan(
      restored.relationships?.contract?.totalEarned ?? 0,
    );
  });

  it("fails closed when an exclusive contract loses its lane locks", () => {
    const state = createInitialRelationshipState();
    const malformed = {
      ...state,
      contract: {
        id: "mara-retainer" as const,
        title: "Mara · permanent retainer",
        cashPerHour: 0.9,
        totalEarned: 0,
        cashRemainder: 0,
        startedAtTick: 0,
        exclusive: true,
        lockedOpportunityIds: [],
      },
    };
    expect(isRelationshipStateShapeValid(malformed, 0)).toBe(false);
    expect(relationshipLockedOpportunityIds(malformed)).toEqual([
      "deskflow-popularity",
      "creator-review",
    ]);
  });

  it("keeps the first contact choice as a durable follow-up bias", () => {
    const primary = applyRelationshipChoice(
      createInitialRelationshipState(),
      "rival-cup",
      "primary",
      1,
    );
    const alternative = applyRelationshipChoice(
      createInitialRelationshipState(),
      "rival-cup",
      "alternative",
      1,
    );
    expect(primary.records[1]?.relationshipBranch).toBe("primary");
    expect(alternative.records[1]?.relationshipBranch).toBe("alternative");
    expect(relationshipWeight(primary, "rival-ally")).toBeGreaterThan(
      relationshipWeight(alternative, "rival-ally"),
    );
  });
});
