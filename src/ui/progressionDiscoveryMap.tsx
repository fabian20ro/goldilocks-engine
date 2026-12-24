import { useState } from "react";
import type { SimulationState } from "../simulation/types";
import { selectProgressionDisclosure } from "./progressionDisclosure";
import type {
  ProgressionFeature,
  ProgressionFeatureId,
} from "./progressionDisclosure";

export function ProgressionDiscoveryMap({
  state,
  global = false,
}: {
  state: SimulationState;
  global?: boolean;
}) {
  const progression = selectProgressionDisclosure(state);
  const [selectedId, setSelectedId] = useState<ProgressionFeatureId>(
    progression.current.id,
  );
  const selected =
    progression.features.find((item) => item.id === selectedId) ??
    progression.current;
  const statusLabel: Record<ProgressionFeature["status"], string> = {
    current: "NOW",
    available: "OPEN",
    complete: "DONE",
    locked: "LOCKED",
  };
  return (
    <details
      className={`progression-discovery${global ? " progression-discovery-global" : ""}`}
      data-testid="feature-unlock-map"
    >
      <summary
        data-testid="next-unlock"
        aria-label={`Open feature unlock map: ${progression.next ? `${progression.current.label}, ${progression.current.progressLabel}` : "all milestones earned"}`}
      >
        <span>{progression.next ? "NEXT" : "ONLINE"}</span>
        <strong>
          {progression.next ? progression.current.shortLabel : "ALL OPEN"}
        </strong>
        <small>
          {progression.next ? progression.current.progressLabel : "MAP"}
        </small>
      </summary>
      <div className="progression-discovery-popover">
        <div className="progression-discovery-heading">
          <span className="eyebrow">
            {progression.next ? "Next gate" : "Route status"}
          </span>
          <strong>
            {progression.next
              ? progression.current.label
              : "All milestones earned"}
          </strong>
          <small>
            {progression.next
              ? progression.current.progressLabel
              : "No hidden command remains"}
          </small>
        </div>
        <ol aria-label="Feature milestones">
          {progression.features.map((item) => (
            <li
              className={`progression-feature progression-feature-${item.status}`}
              key={item.id}
            >
              <button
                type="button"
                className="progression-feature-button"
                aria-label={`${item.label}, ${statusLabel[item.status]}`}
                aria-pressed={selected.id === item.id}
                onClick={() => setSelectedId(item.id)}
              >
                <span className="progression-feature-mark" aria-hidden="true" />
                <strong>{item.shortLabel}</strong>
                <small>{statusLabel[item.status]}</small>
              </button>
              <span className="visually-hidden">
                {item.label}. {item.status}. Requirement: {item.requirement}.{" "}
                Progress: {item.progressLabel}. {item.hint}
              </span>
            </li>
          ))}
        </ol>
        <section
          className="progression-feature-detail"
          aria-live="polite"
          aria-label={`${selected.label} milestone details`}
          data-testid="selected-unlock-detail"
        >
          <div>
            <strong>{selected.label}</strong>
            <small>{statusLabel[selected.status]}</small>
          </div>
          <p className="progression-feature-requirement">
            {selected.requirement}
          </p>
          <span>{selected.progressLabel}</span>
          <small>{selected.hint}</small>
        </section>
        <small className="progression-discovery-note">
          Locked controls reveal when their gate is earned.
        </small>
      </div>
    </details>
  );
}
