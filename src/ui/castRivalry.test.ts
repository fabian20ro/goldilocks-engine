import { describe, expect, it } from "vitest";
import { createInitialState } from "../simulation/engine";
import { createInitialRelationshipState } from "../simulation/relationships";
import { selectCastRivalryBoard } from "./castRivalry";

describe("cast and active rivalry presenter", () => {
  it("keeps the complete cast visible without inventing early rivals", () => {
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
    expect(board.collaborators).toEqual([]);
  });

  it("derives an honest Cup lead from durable competition progress", () => {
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
        contract: relationships.contract,
        lastUpdate: relationships.lastUpdate,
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
    expect(rival.playerValue).toBe(5.2);
    expect(rival.status).toBe("ahead");
    expect(rival.nextMove).toContain("stronger entry");
  });

  it("changes the cast reaction and collaborator presence after a branch", () => {
    const initial = createInitialState();
    const relationships =
      initial.relationships ?? createInitialRelationshipState();
    const state = {
      ...initial,
      relationships: {
        ...relationships,
        contract: relationships.contract,
        lastUpdate: relationships.lastUpdate,
        records: relationships.records.map((record) =>
          record.id === "ivo-researcher"
            ? {
                ...record,
                encounters: 2,
                stage: 2 as const,
                affinity: 34,
                relationshipBranch: "primary" as const,
                lastOpportunityId: "research-collab" as const,
                lastChoiceId: "primary" as const,
              }
            : record,
        ),
      },
    };
    const board = selectCastRivalryBoard(state);
    const ivo = board.cast.find((member) => member.id === "ivo-researcher");

    expect(ivo?.presence).toBe("nearby");
    expect(ivo?.expression).toBe("warm");
    expect(ivo?.reaction).toContain("nearby");
    expect(board.collaborators).toContain("ivo-researcher");
  });
});
