import { useState } from "react";
import type { SimulationState } from "../simulation/types";
import { RelationshipPortrait } from "./relationshipIllustrations";
import { selectCastRivalryBoard, type CastMemberSnapshot } from "./castRivalry";

function memberStageLabel(stage: number): string {
  return (
    ["new contact", "working trust", "trusted channel", "partner", "ally"][
      stage
    ] ?? "new contact"
  );
}

function compactProgress(value: number, maximum: number): string {
  return `${value.toFixed(1)} / ${maximum.toFixed(0)}`;
}

function CastMemberButton({
  member,
  selected,
  onSelect,
}: {
  member: CastMemberSnapshot;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      className={`cast-member-button ${selected ? "selected" : ""}`}
      aria-pressed={selected}
      onClick={onSelect}
      data-testid={`cast-member-${member.id}`}
    >
      <RelationshipPortrait id={member.id} expression={member.expression} />
      <span>
        <strong>{member.name}</strong>
        <small>{member.role}</small>
      </span>
    </button>
  );
}

export function CastRivalryPanel({ state }: { state: SimulationState }) {
  const board = selectCastRivalryBoard(state);
  const [selectedId, setSelectedId] = useState(
    board.cast[1]?.id ?? board.cast[0]?.id,
  );
  const selected =
    board.cast.find((member) => member.id === selectedId) ?? board.cast[0];

  return (
    <section className="cast-rivalry-panel" data-testid="cast-rivalry-panel">
      <div className="cast-rivalry-heading">
        <div>
          <span className="eyebrow">People in motion</span>
          <h3>Cast &amp; active rivals</h3>
        </div>
        <span className="cast-rivalry-count">
          {board.collaborators.length} nearby
        </span>
      </div>
      <div
        className="cast-member-grid"
        role="tablist"
        aria-label="People around the pipeline"
      >
        {board.cast.map((member) => (
          <CastMemberButton
            key={member.id}
            member={member}
            selected={selected?.id === member.id}
            onSelect={() => setSelectedId(member.id)}
          />
        ))}
      </div>
      {selected ? (
        <article
          className="cast-member-detail"
          data-testid="cast-member-detail"
        >
          <div className="cast-member-detail-topline">
            <div>
              <span className="eyebrow">
                {memberStageLabel(selected.stage)}
              </span>
              <strong>{selected.name}</strong>
            </div>
            <span className="cast-member-trust">
              {selected.affinity}/100 trust
            </span>
          </div>
          <p>{selected.reaction}</p>
          <details>
            <summary>Info · memory and reaction</summary>
            <p>
              This reaction follows the durable branch you chose. A later
              opportunity can change the relationship again, so the cast
              remembers decisions without becoming a hidden bonus meter.
            </p>
          </details>
        </article>
      ) : null}
      <div className="active-rival-grid" data-testid="active-rival-grid">
        {board.rivals.map((rival) => (
          <article
            className={`active-rival-card ${rival.available ? "available" : "locked"}`}
            key={rival.id}
            data-testid={`active-rival-${rival.id}`}
          >
            <div className="active-rival-card-head">
              <RelationshipPortrait
                id={rival.id}
                expression={rival.expression}
              />
              <div>
                <span className="eyebrow">{rival.laneLabel}</span>
                <strong>{rival.name}</strong>
              </div>
              <span className="active-rival-status">{rival.statusLabel}</span>
            </div>
            {rival.available ? (
              <>
                <div
                  className="active-rival-meter"
                  aria-label={`${rival.name} comparison`}
                >
                  <span
                    style={{
                      width: `${(rival.rivalValue / rival.maximum) * 100}%`,
                    }}
                  />
                  <i
                    style={{
                      left: `${(rival.playerValue / rival.maximum) * 100}%`,
                    }}
                  />
                </div>
                <div className="active-rival-values">
                  <span>
                    You {compactProgress(rival.playerValue, rival.maximum)}
                  </span>
                  <span>
                    {rival.name}{" "}
                    {compactProgress(rival.rivalValue, rival.maximum)}
                  </span>
                </div>
                <details>
                  <summary>Next move</summary>
                  <p>
                    {rival.nextMove} {rival.consequence}
                  </p>
                </details>
              </>
            ) : (
              <p className="active-rival-locked-copy">
                {rival.statusLabel}. Keep the lane available through Career.
              </p>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
