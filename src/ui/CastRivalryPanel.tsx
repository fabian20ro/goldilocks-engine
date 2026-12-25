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
  return (
    ["new contact", "working trust", "trusted channel", "partner", "ally"][
      stage
    ] ?? "new contact"
  );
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

function RivalCard({ rival }: { rival: RivalSnapshot }) {
  return (
    <article
      className={`active-rival-card ${rival.available ? "available" : "locked"}`}
      data-testid={`active-rival-${rival.id}`}
    >
      <div className="active-rival-card-head">
        <RelationshipPortrait id={rival.id} expression={rival.expression} />
        <div>
          <span className="eyebrow">{rival.laneLabel}</span>
          <strong>{rival.name}</strong>
        </div>
        <span className="active-rival-status">{rival.statusLabel}</span>
      </div>
      {rival.available ? (
        <>
          <p className="active-rival-event-summary">
            <strong>{rival.eventLabel}</strong> · {rival.eventSummary}
          </p>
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
          <small className="active-rival-history">{rival.historyLabel}</small>
          <details>
            <summary>Next move</summary>
            <p>
              {rival.nextMove} {rival.consequence}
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
          {board.collaborators.length} recruited nearby
        </span>
      </div>
      {board.collaborators.length > 0 ? (
        <p className="cast-collaborator-line">
          Lab floor · {board.collaborators.map((item) => item.name).join(" · ")}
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
          <RivalCard key={rival.id} rival={rival} />
        ))}
      </div>
    </section>
  );
}

function cueLine(rival: ActiveRivalEvent): string {
  const name = rival.rivalName;
  const playerValue = rival.playerScore;
  if (!rival.available) return `${name}: lane locked`;
  if (playerValue === null)
    return `${rival.eventLabel} · ${rival.eventSummary} · result needed`;
  return `${rival.eventLabel} · ${rival.eventSummary} · ${rival.statusLabel}`;
}

export function RivalEventCue({ state }: { state: SimulationState }) {
  const events = selectActiveRivalEvents(state);
  const availableEvents = events.filter((event) => event.available);

  return (
    <section
      className="rival-event-cue"
      aria-label="Active rival event"
      data-testid="rival-event-cue"
    >
      <div className="rival-event-cue-heading">
        <div>
          <span className="eyebrow">Live bracket</span>
          <strong>
            {availableEvents.length > 0 ? "Rivals moved" : "Rival lanes"}
          </strong>
        </div>
        <span className="rival-event-cue-clock">
          {availableEvents.length > 0
            ? `${availableEvents.length} active`
            : "locked"}
        </span>
      </div>
      <div className="rival-event-cue-lines">
        {events.map((event) => (
          <p key={event.id} data-testid={`rival-event-${event.id}`}>
            {cueLine(event)}
          </p>
        ))}
      </div>
      <details>
        <summary>Info · why this changed</summary>
        <p>
          Rounds advance from the simulation clock. Oren's score is compared
          with your durable Cup best; Sana's launch result uses released product
          revenue, releases, debt, and current reliability.
        </p>
      </details>
    </section>
  );
}
