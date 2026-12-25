import { describe, expect, it } from "vitest";
import {
  getSimulationAgeHours,
  createInitialState,
} from "../simulation/engine";
import { createInitialRelationshipState } from "../simulation/relationships";
import { selectActiveRivalEvents } from "./activeRivalEvents";
import { selectCastRivalryBoard } from "./castRivalry";

describe("cast and active rivalry presenter", () => {
  it("keeps the complete cast and honest locked lanes in an early save", () => {
    const board = selectCastRivalryBoard(createInitialState());

    expect(board.cast.map((member) => member.id)).toEqual([
      "mara-client",
      "oren-rival",
      "ivo-researcher",
      "sana-creator",
      "celia-maintainer",
    ]);
    expect(board.rivals).toHaveLength(2);
    expect(board.rivals.every((rival) => !rival.available)).toBe(true);
    expect(board.rivals.every((rival) => rival.playerValue === null)).toBe(
      true,
    );
    expect(board.collaborators).toEqual([]);
  });

  it("compares the durable Cup personal best with Oren's current submission", () => {
    const initial = createInitialState();
    const relationships =
      initial.relationships ?? createInitialRelationshipState();
    const state = {
      ...initial,
      tick: 140_000,
      career: {
        ...initial.career,
        competition: {
          ...initial.career.competition,
          progress: 5.2,
          submissions: 1,
          bestScore: 74,
        },
      },
      relationships: {
        ...relationships,
        records: relationships.records.map((record) =>
          record.id === "oren-rival"
            ? {
                ...record,
                encounters: 1,
                stage: 1 as const,
                affinity: 8,
                relationshipBranch: "primary" as const,
                lastOpportunityId: "rival-cup" as const,
                lastChoiceId: "primary" as const,
              }
            : record,
        ),
      },
    };
    const rival = selectCastRivalryBoard(state).rivals[0]!;

    expect(rival.available).toBe(true);
    expect(rival.playerValue).toBe(74);
    expect(rival.unit).toBe("Cup score");
    expect(rival.eventLabel).toBe("Cup round 1");
    expect(rival.eventSummary).toContain("Oren submitted");
    expect(rival.status).toBe("ahead");
    expect(rival.nextMove).toContain("evaluated entry");
  });

  it("lets a weak personal best fall behind without rubber-banding it", () => {
    const initial = createInitialState();
    const state = {
      ...initial,
      tick: 140_000,
      career: {
        ...initial.career,
        competition: {
          ...initial.career.competition,
          submissions: 2,
          bestScore: 12,
        },
      },
    };
    const rival = selectCastRivalryBoard(state).rivals[0]!;

    expect(rival.available).toBe(true);
    expect(rival.playerValue).toBe(12);
    expect(rival.status).toBe("behind");
    expect(rival.nextMove).toContain("better Cup entry");
  });

  it("keeps a real zero-score submission visible and stable within its Cup round", () => {
    const initial = createInitialState();
    const state = {
      ...initial,
      tick: 140_000,
      career: {
        ...initial.career,
        competition: {
          ...initial.career.competition,
          submissions: 1,
          bestScore: 0,
        },
      },
    };
    const changedSeed = { ...state, seed: state.seed + 999_999 };
    const rival = selectCastRivalryBoard(state).rivals[0]!;
    const sameRoundRival = selectCastRivalryBoard(changedSeed).rivals[0]!;
    const launch = selectActiveRivalEvents(state)[1]!;
    const sameRoundLaunch = selectActiveRivalEvents(changedSeed)[1]!;

    expect(rival.playerValue).toBe(0);
    expect(rival.status).toBe("behind");
    expect(sameRoundRival.rivalValue).toBe(rival.rivalValue);
    expect(sameRoundRival.eventLabel).toBe(rival.eventLabel);
    expect(sameRoundLaunch.rivalScore).toBe(launch.rivalScore);
  });

  it("keeps the remembered public/private branch in both reaction and outcome copy", () => {
    const initial = createInitialState();
    const relationships =
      initial.relationships ?? createInitialRelationshipState();
    const makeState = (branch: "primary" | "alternative") => ({
      ...initial,
      career: {
        ...initial.career,
        competition: {
          ...initial.career.competition,
          submissions: 1,
          bestScore: 74,
        },
      },
      relationships: {
        ...relationships,
        records: relationships.records.map((record) =>
          record.id === "oren-rival"
            ? {
                ...record,
                encounters: 1,
                stage: 1 as const,
                relationshipBranch: branch,
                lastOpportunityId: "rival-cup" as const,
                lastChoiceId: branch,
              }
            : record,
        ),
      },
    });
    const primary = selectCastRivalryBoard(makeState("primary"));
    const alternative = selectCastRivalryBoard(makeState("alternative"));

    expect(primary.cast[1]!.reaction).not.toBe(alternative.cast[1]!.reaction);
    expect(primary.rivals[0]!.consequence).toContain("open branch");
    expect(alternative.rivals[0]!.consequence).toContain("private branch");
  });

  it("advances autonomous Cup and launch rounds from simulation time", () => {
    const initial = createInitialState();
    const first = {
      ...initial,
      tick: Math.round((2 * 3_600_000) / 70),
      career: {
        ...initial.career,
        competition: {
          ...initial.career.competition,
          submissions: 1,
          bestScore: 72,
        },
        product: {
          ...initial.career.product,
          buildProgress: 8,
          released: true,
          releases: 1,
          lifetimeRevenue: 2.4,
          serviceDebt: 0.1,
        },
      },
    };
    const late = {
      ...first,
      tick: Math.round((48 * 3_600_000) / 70),
    };
    const firstEvents = selectActiveRivalEvents(first);
    const lateEvents = selectActiveRivalEvents(late);

    expect(getSimulationAgeHours(late)).toBeCloseTo(48, 4);
    expect(lateEvents[0]!.round).toBeGreaterThan(firstEvents[0]!.round);
    expect(lateEvents[1]!.round).toBeGreaterThan(firstEvents[1]!.round);
    expect(lateEvents[0]!.rivalScore).not.toBe(firstEvents[0]!.rivalScore);
    expect(lateEvents[1]!.rivalScore).not.toBe(firstEvents[1]!.rivalScore);
    expect(lateEvents[0]!.playerScore).toBe(72);
    expect(lateEvents[1]!.playerScore).not.toBeNull();
  });

  it("uses recruited researcher IDs and true catalog names for collaborators", () => {
    const initial = createInitialState();
    const state = {
      ...initial,
      research: {
        ...initial.research,
        recruitedResearcherIds: [
          "unknown-researcher",
          "mira-voss",
          "noor-adebayo",
        ],
      },
    };
    const board = selectCastRivalryBoard(state);
    const ivo = board.cast.find((member) => member.id === "ivo-researcher");

    expect(ivo?.presence).toBe("nearby");
    expect(board.collaborators.map((item) => item.name)).toEqual([
      "Mira Voss",
      "Noor Adebayo",
    ]);
    expect(board.collaborators.map((item) => item.researcherId)).toEqual([
      "mira-voss",
      "noor-adebayo",
    ]);
  });

  it("is reload-safe: cloning a sealed state does not create another event", () => {
    const initial = createInitialState();
    const state = {
      ...initial,
      tick: 500_000,
      career: {
        ...initial.career,
        competition: {
          ...initial.career.competition,
          submissions: 1,
          bestScore: 68,
        },
      },
    };
    const restored = structuredClone(state);

    expect(selectActiveRivalEvents(restored)).toEqual(
      selectActiveRivalEvents(state),
    );
    expect(state.career.competition.submissions).toBe(1);
  });
});
