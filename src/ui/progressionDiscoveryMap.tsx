import type { SimulationState } from "../simulation/types";
import { selectProgressionDisclosure } from "./progressionDisclosure";

export function ProgressionDiscoveryMap({
  state,
  global = false,
}: {
  state: SimulationState;
  global?: boolean;
}) {
  const progression = selectProgressionDisclosure(state);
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
        <ol>
          {progression.features.map((item) => (
            <li
              className={`progression-feature progression-feature-${item.status}`}
              key={item.id}
            >
              <span className="progression-feature-mark" aria-hidden="true" />
              <span>
                <strong>{item.shortLabel}</strong>
                <small>{item.progressLabel}</small>
                <small
                  className="progression-feature-requirement"
                  title={item.requirement}
                >
                  {item.requirement}
                </small>
              </span>
              <span className="visually-hidden">
                {item.label}. {item.status}. Requirement: {item.requirement}.{" "}
                {item.hint}
              </span>
            </li>
          ))}
        </ol>
        <small className="progression-discovery-note">
          Locked controls reveal when their gate is earned.
        </small>
      </div>
    </details>
  );
}
