import { useState } from "react";
import type { SimulationState } from "../simulation/types";
import {
  selectActiveRivalEvents,
  type ActiveRivalEvent,
} from "./activeRivalEvents";
import {
  selectCastRivalryBoard,
  type CastMemberSnapshot,
  type RivalSnapshot,
} from "./castRivalry";
import { RelationshipPortrait } from "./relationshipIllustrations";

function memberStageLabel(stage: number): string {
  return ["new", "working", "trusted", "partner", "ally"][stage] ?? "new";
}

function compactScore(value: number | null): string {
  return value === null ? "—" : value.toFixed(1);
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
  const firstName = member.name.split(" ", 1)[0] ?? member.name;
  return (
    <button
      type="button"
      className={`cast-member-button ${selected ? "selected" : ""}`}
      aria-pressed={selected}
      aria-label={`${member.name}, ${member.role}${selected ? ", selected" : ""}`}
      title={member.name}
      onClick={onSelect}
      data-testid={`cast-member-${member.id}`}
    >
      <RelationshipPortrait id={member.id} expression={member.expression} />
      <strong>{firstName}</strong>
    </button>
  );
}

function RivalCard({ rival }: { rival: RivalSnapshot }) {
  return (
    <article
      className={`active-rival-card ${rival.available ? "available" : "locked"}`}
      aria-label={`${rival.name} ${rival.laneLabel}`}
      data-testid={`active-rival-${rival.id}`}
    >
      <div className="active-rival-card-head">
        <div>
          <span className="eyebrow">{rival.laneLabel}</span>
          <strong>{rival.eventLabel}</strong>
        </div>
        <span className="active-rival-status">{rival.statusLabel}</span>
      </div>
      {rival.available ? (
        <>
          <p className="active-rival-event-summary">{rival.eventSummary}</p>
          {rival.playerValue !== null ? (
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
          ) : null}
          <div className="active-rival-values">
            <span>You {compactScore(rival.playerValue)}</span>
            <span>
              {rival.name} {rival.rivalValue.toFixed(1)}
            </span>
          </div>
          <details>
            <summary>Info · next move</summary>
            <p>
              {rival.nextMove} {rival.consequence} {rival.historyLabel}
            </p>
          </details>
        </>
      ) : (
        <p className="active-rival-locked-copy">
          {rival.statusLabel}. {rival.requirement}
        </p>
      )}
    </article>
  );
}

function selectedRival(
  selected: CastMemberSnapshot | undefined,
  rivals: readonly RivalSnapshot[],
): RivalSnapshot | undefined {
  if (selected?.id === "sana-creator")
    return rivals.find((rival) => rival.id === "sana-creator");
  if (selected?.id === "oren-rival")
    return rivals.find((rival) => rival.id === "oren-rival");
  return rivals.find((rival) => rival.available) ?? rivals[0];
}

export function CastRivalryPanel({ state }: { state: SimulationState }) {
  const board = selectCastRivalryBoard(state);
  const [selectedId, setSelectedId] = useState(
    board.cast[1]?.id ?? board.cast[0]?.id,
  );
  const selected =
    board.cast.find((member) => member.id === selectedId) ?? board.cast[0];
  const rival = selectedRival(selected, board.rivals);

  return (
    <section className="cast-rivalry-panel" data-testid="cast-rivalry-panel">
      {board.collaborators.length > 0 ? (
        <p className="cast-collaborator-line">
          {board.collaborators.map((item) => item.name).join(" · ")} nearby
        </p>
      ) : null}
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
            <RelationshipPortrait
              id={selected.id}
              size="large"
              expression={selected.expression}
            />
            <div>
              <span className="eyebrow">
                {memberStageLabel(selected.stage)}
              </span>
              <strong>{selected.name}</strong>
              <span className="cast-member-trust">
                {selected.affinity}/100 trust
              </span>
            </div>
          </div>
          <details className="cast-member-reaction" aria-label="Reaction info">
            <summary>Info</summary>
            <p>{selected.reaction}</p>
          </details>
        </article>
      ) : null}
      <div className="active-rival-grid" data-testid="active-rival-grid">
        {rival ? <RivalCard rival={rival} /> : null}
      </div>
    </section>
  );
}

function cueLine(rival: ActiveRivalEvent): string {
  const firstName = rival.rivalName.split(" ", 1)[0] ?? rival.rivalName;
  const rivalScore = rival.rivalScore.toFixed(0);
  const playerScore = rival.playerScore?.toFixed(0) ?? "—";
  return `${firstName} ${rivalScore} · You ${playerScore}`;
}

export function RivalEventCue({ state }: { state: SimulationState }) {
  const event = selectActiveRivalEvents(state).find((item) => item.available);
  if (!event) return null;
  const line = cueLine(event);

  return (
    <section
      className="rival-event-cue"
      aria-label={`Rival event: ${event.eventLabel}; ${line}; ${event.statusLabel}`}
      data-testid="rival-event-cue"
    >
      <p data-testid={`rival-event-${event.id}`}>{line}</p>
    </section>
  );
}
