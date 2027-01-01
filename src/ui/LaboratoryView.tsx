import {
  findLaboratoryMachine,
  findLaboratoryPipeline,
  findLaboratoryScenario,
  laboratoryCultures,
  laboratoryMachines,
  laboratoryPipelines,
  laboratoryScenarios,
} from "../simulation/laboratoryCatalog";
import {
  LAB_MACHINE_SPECIALIZATION_IDS,
  LAB_MACHINE_SPECIALIZATIONS,
  laboratoryInfrastructureMetrics,
  laboratoryInfrastructureCapacityPreview,
  laboratoryInfrastructureModeLabel,
  laboratoryInfrastructureState,
  laboratoryInfrastructureUpgradeCost,
  laboratoryMachineSpecialization,
  laboratoryMachineSpecializationSpec,
  laboratoryPipelineSpecializationFactors,
  laboratoryPipelineCapacity,
  laboratoryPipelineReadiness,
} from "../simulation/laboratory";
import {
  LAB_MEGAPROJECTS,
  createInitialLaboratoryMegaprojectState,
  findLaboratoryMegaproject,
  laboratoryMegaprojectProgress,
  laboratoryMegaprojectReadiness,
  laboratoryMegaprojectTeamFit,
} from "../simulation/labMegaprojects";
import { findResearcher } from "../simulation/researchCatalog";
import type {
  LaboratoryMegaprojectChoiceId,
  LaboratoryMegaprojectId,
  SimulationCommand,
  SimulationState,
} from "../simulation/types";
import { DecisionSummary, SurfacePager } from "./commandDeck";
import { presentLaboratoryDecision } from "./editorial";
import { useEffect, useMemo, useState } from "react";
import workshopLaboratoryArt from "../assets/workshop-stage-laboratory.webp?inline";
import workshopArt from "../assets/night-workshop-anime.webp?inline";

interface LaboratoryViewProps {
  state: SimulationState;
  command: (command: SimulationCommand) => unknown;
  label?: string;
}

const money = (amount: number) => `$${amount.toFixed(3)}`;

const factorPercent = (value: number) => `${Math.round(value * 100)}%`;
const signedPercentPoints = (value: number) => {
  const points = Math.round(value * 100);
  return `${points > 0 ? "+" : ""}${points}pp`;
};

const hubStationPositions: Readonly<Record<string, string>> = {
  "bench-node": "hub-station-bench",
  "parallel-rack": "hub-station-rack",
  "evidence-rig": "hub-station-evidence",
  "archive-node": "hub-station-archive",
  "enterprise-node": "hub-station-enterprise",
};

function LaboratoryHardware({
  machineId,
  owned,
  running,
  progress,
}: {
  machineId: string;
  owned: boolean;
  running: boolean;
  progress: number;
}) {
  const tone = owned ? "#9ad4dd" : "#a2bac5";
  const accent = running ? "#e8a65a" : owned ? "#8bc9d9" : "#91aebc";
  const progressWidth = Math.round(progress * 25 * 10) / 10;
  const progressRackWidth = Math.round(progress * 44 * 10) / 10;
  const progressArchiveWidth = Math.round(progress * 32 * 10) / 10;
  const progressEnterpriseWidth = Math.round(progress * 30 * 10) / 10;
  const fanCircumference = 2 * Math.PI * 10;
  const shared = {
    fill: owned ? "#1c3446" : "#223847",
    stroke: tone,
    strokeWidth: 1.4,
    vectorEffect: "non-scaling-stroke" as const,
  };
  if (machineId === "parallel-rack")
    return (
      <svg viewBox="0 0 80 64" aria-hidden="true" focusable="false">
        <rect x="22" y="7" width="36" height="50" rx="3" {...shared} />
        {[16, 27, 38, 49].map((y) => (
          <g key={y}>
            <rect
              x="27"
              y={y}
              width="26"
              height="7"
              rx="1"
              fill={owned ? "#263f52" : "none"}
              stroke={tone}
              strokeWidth="1"
            />
            <circle cx="31" cy={y + 3.5} r="1.3" fill={accent} />
            <path d={`M36 ${y + 3.5}h13`} stroke={accent} strokeWidth="1" />
          </g>
        ))}
        <rect x="18" y="55" width="44" height="2" rx="1" fill="#172936" />
        <rect
          x="18"
          y="55"
          width={progressRackWidth}
          height="2"
          rx="1"
          fill={accent}
        />
      </svg>
    );
  if (machineId === "evidence-rig")
    return (
      <svg viewBox="0 0 80 64" aria-hidden="true" focusable="false">
        <path d="M12 52h56l-4-7H16z" {...shared} />
        <rect x="20" y="14" width="40" height="31" rx="3" {...shared} />
        <circle
          className={running ? "hub-fan-spin" : ""}
          cx="40"
          cy="29.5"
          r="10"
          fill="none"
          stroke={running ? "#536d78" : accent}
          strokeWidth="2"
        />
        <circle
          className="hub-progress-arc"
          cx="40"
          cy="29.5"
          r="10"
          fill="none"
          stroke={accent}
          strokeWidth="2.5"
          strokeDasharray={`${fanCircumference * progress} ${fanCircumference}`}
          transform="rotate(-90 40 29.5)"
        />
        <path
          className={running ? "hub-fan-spin" : ""}
          d="M40 20v19M30.5 29.5h19M33.3 22.8l13.4 13.4M46.7 22.8 33.3 36.2"
          stroke={accent}
          strokeWidth="1"
        />
        <circle cx="40" cy="29.5" r="2" fill={accent} />
      </svg>
    );
  if (machineId === "archive-node")
    return (
      <svg viewBox="0 0 80 64" aria-hidden="true" focusable="false">
        <path d="M15 52h50" stroke={accent} strokeWidth="2" />
        {[12, 24, 36].map((y) => (
          <g key={y}>
            <rect x="21" y={y} width="38" height="9" rx="2" {...shared} />
            <circle cx="27" cy={y + 4.5} r="1.5" fill={accent} />
            <path d={`M32 ${y + 4.5}h20`} stroke={tone} strokeWidth="1" />
          </g>
        ))}
        <rect x="24" y="49" width="32" height="2" rx="1" fill="#172936" />
        <rect
          x="24"
          y="49"
          width={progressEnterpriseWidth}
          height="2"
          rx="1"
          fill={accent}
        />
      </svg>
    );
  if (machineId === "enterprise-node")
    return (
      <svg viewBox="0 0 80 64" aria-hidden="true" focusable="false">
        <path d="M11 53h58l-8-7H19z" {...shared} />
        <rect x="17" y="15" width="46" height="31" rx="5" {...shared} />
        <path d="M25 25h30M25 31h20M25 37h26" stroke={accent} strokeWidth="2" />
        <rect x="25" y="41" width="30" height="2" rx="1" fill="#172936" />
        <rect
          x="25"
          y="41"
          width={progressArchiveWidth}
          height="2"
          rx="1"
          fill={accent}
        />
        <circle cx="56" cy="22" r="2" fill={accent} />
      </svg>
    );
  return (
    <svg viewBox="0 0 80 64" aria-hidden="true" focusable="false">
      <path d="M10 52h60l-6-7H16z" {...shared} />
      <rect x="18" y="14" width="44" height="31" rx="3" {...shared} />
      <rect
        x="23"
        y="19"
        width="34"
        height="20"
        rx="1"
        fill={owned ? "#142a3b" : "none"}
        stroke={accent}
        strokeWidth="1.5"
      />
      <rect x="27" y="36" width="25" height="2.5" rx="1" fill="#172936" />
      <rect
        x="27"
        y="36"
        width={progressWidth}
        height="2.5"
        rx="1"
        fill={accent}
      />
      <path
        d="M27 34h25M30 30h5M39 30h5M48 30h4"
        stroke={accent}
        strokeWidth="1.5"
      />
      <path d="M28 52h24" stroke={accent} strokeWidth="2" />
    </svg>
  );
}

function LaboratoryHub({
  state,
  command,
  label = "Lab room",
}: LaboratoryViewProps) {
  const lab = state.laboratory;
  const owned = useMemo(
    () => new Set(lab.machines.map((machine) => machine.id)),
    [lab.machines],
  );
  const [selectedMachineId, setSelectedMachineId] = useState(
    lab.machines[0]?.id ?? "bench-node",
  );
  const selected =
    findLaboratoryMachine(selectedMachineId) ?? laboratoryMachines[0]!;
  const selectedOwned = owned.has(selected.id);
  const selectedMachineState = lab.machines.find(
    (machine) => machine.id === selected.id,
  );
  const selectedSpecialization = laboratoryMachineSpecialization(
    selectedMachineState ?? { specialization: "generalist" },
  );
  const [pendingSpecialization, setPendingSpecialization] = useState<
    typeof selectedSpecialization | null
  >(null);
  const infrastructure = laboratoryInfrastructureMetrics(lab);
  const selectedSpaceBlocked =
    !selectedOwned &&
    !selected.projectRewardOnly &&
    infrastructure.spaceUsed + 1 > infrastructure.spaceCapacity + 0.001;
  const assignedPipelines = lab.pipelines.filter((pipeline) =>
    pipeline.machineIds.includes(selected.id),
  );
  const free = lab.pipelines.filter(
    (pipeline) =>
      pipeline.activeRun === null &&
      !pipeline.machineIds.includes(selected.id) &&
      !lab.pipelines.some(
        (other) =>
          other.id !== pipeline.id && other.machineIds.includes(selected.id),
      ),
  );
  const activity = assignedPipelines.find((pipeline) => pipeline.activeRun);
  const selectedActivity = assignedPipelines.find(
    (pipeline) => pipeline.activeRun,
  );
  const selectedProgress = selectedActivity?.activeRun
    ? Math.min(
        1,
        Math.max(
          0,
          selectedActivity.activeRun.elapsedHours /
            selectedActivity.activeRun.expectedDurationHours,
        ),
      )
    : 0;
  const selectedSpecializationLocked = assignedPipelines.some(
    (pipeline) => pipeline.activeRun !== null || pipeline.waitingRuns > 0,
  );
  const selectedSpecializationLockMessage = assignedPipelines.some(
    (pipeline) => pipeline.activeRun !== null,
  )
    ? "Finish active work to reconfigure"
    : "Finish queued work to reconfigure";
  useEffect(() => {
    setPendingSpecialization(null);
  }, [selected.id, selectedSpecialization, selectedSpecializationLocked]);
  const specializationPipeline = assignedPipelines[0];
  const currentSpecializationSpec = laboratoryMachineSpecializationSpec(
    selectedMachineState ?? { specialization: "generalist" },
  );
  const proposedSpecialization =
    pendingSpecialization ?? selectedSpecialization;
  const proposedSpecializationSpec =
    LAB_MACHINE_SPECIALIZATIONS[proposedSpecialization];
  const currentSpecializationFactors = specializationPipeline
    ? laboratoryPipelineSpecializationFactors(lab, specializationPipeline.id)
    : currentSpecializationSpec;
  const proposedSpecializationFactors = specializationPipeline
    ? laboratoryPipelineSpecializationFactors(lab, specializationPipeline.id, {
        machineId: selected.id,
        specialization: proposedSpecialization,
      })
    : proposedSpecializationSpec;
  const specializationChanged =
    proposedSpecialization !== selectedSpecialization;
  const hasAssignmentActions =
    selectedOwned && assignedPipelines.length === 0 && free.length > 0;
  const sceneArt = lab.unlocked ? workshopLaboratoryArt : workshopArt;

  return (
    <section
      className="laboratory-hub"
      aria-label={label}
      data-progressive-state={lab.unlocked ? "open" : "locked"}
    >
      <div className="laboratory-hub-scene">
        <img src={sceneArt} alt="" aria-hidden="true" />
        <div className="laboratory-hub-light" aria-hidden="true" />
        <div className="laboratory-hub-title">
          <span className="eyebrow">Live room</span>
          <h2 id="laboratory-hub-title">
            {lab.unlocked ? "The lab is awake" : "The lab is waiting"}
          </h2>
          {!lab.unlocked && (
            <small>Unlock the room to place the first machine.</small>
          )}
        </div>
        <div
          className="laboratory-hub-stations"
          role="group"
          aria-label="Laboratory equipment"
        >
          {laboratoryMachines.map((machine) => {
            const isOwned = owned.has(machine.id);
            const pipeline = lab.pipelines.find((item) =>
              item.machineIds.includes(machine.id),
            );
            const progress = pipeline?.activeRun
              ? Math.min(
                  1,
                  Math.max(
                    0,
                    pipeline.activeRun.elapsedHours /
                      pipeline.activeRun.expectedDurationHours,
                  ),
                )
              : 0;
            const stateLabel = !lab.unlocked
              ? machine.projectRewardOnly
                ? "reward locked"
                : "locked"
              : isOwned
                ? pipeline?.activeRun
                  ? `${pipeline.id} ${Math.round(progress * 100)}%`
                  : (pipeline?.id ?? "idle")
                : machine.projectRewardOnly
                  ? "available after Enterprise Deal · reward locked"
                  : "available";
            const isSelected = selected.id === machine.id;
            return (
              <button
                type="button"
                key={machine.id}
                className={`laboratory-hub-station ${hubStationPositions[machine.id]} ${isOwned ? "is-owned" : "is-available"} ${isSelected ? "is-selected" : ""} ${pipeline?.activeRun ? "is-running" : ""}`}
                aria-pressed={isSelected}
                aria-label={`${machine.name}, ${stateLabel}`}
                onClick={() => setSelectedMachineId(machine.id)}
              >
                <LaboratoryHardware
                  machineId={machine.id}
                  owned={isOwned}
                  running={Boolean(pipeline?.activeRun)}
                  progress={progress}
                />
                {isOwned ? (
                  <span className="laboratory-hub-station-role">
                    {
                      LAB_MACHINE_SPECIALIZATIONS[
                        laboratoryMachineSpecialization(
                          lab.machines.find((item) => item.id === machine.id) ??
                            {},
                        )
                      ].shortName
                    }
                  </span>
                ) : null}
                <span
                  className="laboratory-hub-station-light"
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
        <div className="laboratory-hub-people" aria-label="Collaborators">
          {lab.collaboratorIds.slice(0, 3).map((id, index) => (
            <span
              className={`laboratory-hub-person person-${index + 1}`}
              key={id}
              title={findResearcher(id)?.name ?? id}
            />
          ))}
        </div>
        <div className="laboratory-hub-status" role="status">
          <span
            className={`laboratory-hub-status-dot ${activity ? "is-active" : ""}`}
            aria-hidden="true"
          />
          {activity
            ? `${findLaboratoryPipeline(activity.id)?.name ?? activity.id} running`
            : `${lab.machines.length} stations online`}
        </div>
      </div>
      <aside
        className={`laboratory-hub-inspector ${specializationChanged ? "has-specialization-preview" : ""} ${hasAssignmentActions ? "has-assignment-actions" : ""}`}
        aria-label="Selected equipment"
      >
        <div>
          <span className="eyebrow">Station inspector</span>
          <h3>{selected.name}</h3>
          <p
            className={
              selectedOwned
                ? "laboratory-hub-machine-description"
                : "laboratory-hub-capacity-description"
            }
          >
            {selectedOwned
              ? selected.description
              : selected.projectRewardOnly
                ? "Earn this station through the Enterprise Deal."
                : selectedSpaceBlocked
                  ? `Rack full: ${infrastructure.spaceUsed.toFixed(1)} / ${infrastructure.spaceCapacity.toFixed(1)} slots. Upgrade Floor space before acquiring it.`
                  : `Acquire this station for ${money(selected.purchaseCost)}.`}
          </p>
        </div>
        <div className="laboratory-hub-facts">
          <span>{selectedOwned ? "ONLINE" : "OFFLINE"}</span>
          <span>{selected.compute.toFixed(1)} compute</span>
          <span>{Math.round(selected.reliability * 100)}% reliability</span>
        </div>
        {selectedOwned ? (
          <>
            <div className="laboratory-hub-assignments">
              <small>
                {assignedPipelines.length
                  ? `Assigned · ${assignedPipelines.map((item) => findLaboratoryPipeline(item.id)?.name ?? item.id).join(" · ")}`
                  : "No pipeline assigned"}
              </small>
              {free.slice(0, 2).map((pipeline) => (
                <button
                  type="button"
                  className="text-action"
                  key={pipeline.id}
                  onClick={() =>
                    command({
                      type: "ASSIGN_LAB_MACHINE",
                      pipelineId: pipeline.id,
                      machineId: selected.id,
                    })
                  }
                >
                  Assign to{" "}
                  {findLaboratoryPipeline(pipeline.id)?.name ?? pipeline.id}
                </button>
              ))}
            </div>
            <div
              className="laboratory-specialization"
              aria-label="Machine specialization"
            >
              <div className="laboratory-specialization-heading">
                <strong>
                  Role ·{" "}
                  {LAB_MACHINE_SPECIALIZATIONS[selectedSpecialization].name}
                </strong>
                <small>
                  {selectedSpecializationLocked
                    ? selectedSpecializationLockMessage
                    : "Idle · choose a role"}
                </small>
              </div>
              <div className="laboratory-specialization-options">
                {LAB_MACHINE_SPECIALIZATION_IDS.map((specialization) => {
                  const spec = LAB_MACHINE_SPECIALIZATIONS[specialization];
                  const active =
                    (pendingSpecialization ?? selectedSpecialization) ===
                    specialization;
                  return (
                    <button
                      type="button"
                      key={specialization}
                      className={active ? "primary-action" : "quiet-action"}
                      aria-pressed={active}
                      aria-label={`${spec.name} role · ${spec.effect}`}
                      disabled={selectedSpecializationLocked}
                      onClick={() =>
                        setPendingSpecialization(
                          specialization === selectedSpecialization
                            ? null
                            : specialization,
                        )
                      }
                    >
                      {spec.shortName}
                    </button>
                  );
                })}
              </div>
              {specializationChanged ? (
                <div className="laboratory-specialization-preview">
                  <small>
                    Preview ·{" "}
                    {
                      LAB_MACHINE_SPECIALIZATIONS[selectedSpecialization]
                        .shortName
                    }{" "}
                    → {proposedSpecializationSpec.shortName}
                    {specializationPipeline
                      ? ` · ${findLaboratoryPipeline(specializationPipeline.id)?.name ?? specializationPipeline.id}`
                      : " · next run"}
                  </small>
                  <span>
                    Duration{" "}
                    {factorPercent(
                      currentSpecializationFactors.durationMultiplier,
                    )}{" "}
                    →{" "}
                    {factorPercent(
                      proposedSpecializationFactors.durationMultiplier,
                    )}{" "}
                    · cost{" "}
                    {factorPercent(currentSpecializationFactors.costMultiplier)}{" "}
                    →{" "}
                    {factorPercent(
                      proposedSpecializationFactors.costMultiplier,
                    )}{" "}
                    · load{" "}
                    {factorPercent(
                      currentSpecializationFactors.powerMultiplier,
                    )}{" "}
                    →{" "}
                    {factorPercent(
                      proposedSpecializationFactors.powerMultiplier,
                    )}{" "}
                    /{" "}
                    {factorPercent(
                      currentSpecializationFactors.thermalMultiplier,
                    )}{" "}
                    →{" "}
                    {factorPercent(
                      proposedSpecializationFactors.thermalMultiplier,
                    )}
                  </span>
                  <span>
                    Reliability{" "}
                    {signedPercentPoints(
                      currentSpecializationFactors.reliabilityDelta,
                    )}{" "}
                    →{" "}
                    {signedPercentPoints(
                      proposedSpecializationFactors.reliabilityDelta,
                    )}
                  </span>
                  <button
                    type="button"
                    className="primary-action laboratory-specialization-commit"
                    disabled={selectedSpecializationLocked}
                    onClick={() => {
                      command({
                        type: "SET_LAB_MACHINE_SPECIALIZATION",
                        machineId: selected.id,
                        specialization: proposedSpecialization,
                      });
                      setPendingSpecialization(null);
                    }}
                  >
                    Apply {proposedSpecializationSpec.shortName}
                  </button>
                </div>
              ) : null}
            </div>
            <small className="laboratory-hub-note">
              {selectedSpecializationLocked
                ? "Role changes wait until this machine is idle."
                : "Role changes apply before the next queued run."}
            </small>
          </>
        ) : (
          <button
            type="button"
            className="primary-action"
            disabled={
              !lab.unlocked ||
              selected.projectRewardOnly === true ||
              selectedSpaceBlocked ||
              state.resources.money < selected.purchaseCost
            }
            onClick={() =>
              command({ type: "BUY_LAB_MACHINE", machineId: selected.id })
            }
          >
            {selected.projectRewardOnly
              ? "Earn from Enterprise Deal"
              : selectedSpaceBlocked
                ? `Need floor space · ${infrastructure.spaceCapacity.toFixed(1)} slots`
                : `Acquire station · ${money(selected.purchaseCost)}`}
          </button>
        )}
        {selectedActivity?.activeRun ? (
          <div className="laboratory-hub-progress">
            <div className="laboratory-hub-progress-label">
              <span>
                {findLaboratoryPipeline(selectedActivity.id)?.name ??
                  selectedActivity.id}
              </span>
              <strong>{Math.round(selectedProgress * 100)}%</strong>
            </div>
            <progress
              max={1}
              value={selectedProgress}
              aria-label={`${findLaboratoryPipeline(selectedActivity.id)?.name ?? selectedActivity.id} progress`}
            />
          </div>
        ) : null}
        <details className="laboratory-hub-info">
          <summary>Info</summary>
          <p>
            Stations show the lab as it is now. Buying a station changes the
            room immediately. Assignment stays explicit and never spends money.
            Role preview percentages describe duration, not speed; cost, power,
            and heat are separate load tradeoffs. Paid queued or active work
            keeps its captured profile.
          </p>
        </details>
      </aside>
    </section>
  );
}

function Meter({
  label,
  value,
  detail,
}: {
  label: string;
  value: number;
  detail: string;
}) {
  return (
    <div className="laboratory-meter">
      <div className="laboratory-meter-label">
        <strong>{label}</strong>
        <span>{detail}</span>
      </div>
      <progress
        max={1}
        value={Math.min(1, Math.max(0, value))}
        aria-label={label}
      />
    </div>
  );
}

function LaboratoryInfrastructurePanel({
  state,
  command,
}: LaboratoryViewProps) {
  const infrastructure = laboratoryInfrastructureState(state.laboratory);
  const metrics = laboratoryInfrastructureMetrics(state.laboratory);
  const upgradeLabels = {
    power: "Power grid",
    cooling: "Cooling loop",
    space: "Floor space",
  } as const;
  const metric = (
    label: string,
    value: number,
    capacity: number,
    unit: string,
  ) => (
    <div
      className={`lab-infrastructure-metric ${value > capacity ? "is-overloaded" : ""}`}
    >
      <div className="lab-infrastructure-metric-heading">
        <strong>{label}</strong>
        <span>
          {value.toFixed(unit === "slots" ? 1 : 3)} /{" "}
          {capacity.toFixed(unit === "slots" ? 1 : 3)} {unit}
        </span>
      </div>
      <progress
        max={Math.max(capacity, value, 0.001)}
        value={value}
        aria-label={`${label} load`}
      />
    </div>
  );
  return (
    <section
      className="lab-infrastructure"
      aria-labelledby="lab-infrastructure-title"
    >
      <div className="section-heading compact">
        <div>
          <span className="eyebrow">Power · cooling · room</span>
          <h3 id="lab-infrastructure-title">Infrastructure</h3>
        </div>
        <span
          className={`choice-stat ${metrics.overloaded ? "is-warning" : ""}`}
        >
          {metrics.overloaded ? "OVERLOAD" : "STABLE"}
        </span>
      </div>
      <div className="lab-infrastructure-metrics">
        {metric("Power", metrics.powerDemand, metrics.powerCapacity, "kW")}
        {metric(
          "Cooling",
          metrics.thermalLoad,
          metrics.coolingCapacity,
          "heat",
        )}
        {metric("Space", metrics.spaceUsed, metrics.spaceCapacity, "slots")}
      </div>
      <small className="lab-infrastructure-investment">
        Infrastructure invested: {money(infrastructure.totalInvestment)}
      </small>
      <div
        className="lab-infrastructure-actions"
        role="group"
        aria-label="Infrastructure load mode"
      >
        <button
          type="button"
          className={
            infrastructure.mode === "balanced"
              ? "primary-action"
              : "quiet-action"
          }
          aria-pressed={infrastructure.mode === "balanced"}
          onClick={() =>
            command({ type: "SET_LAB_INFRASTRUCTURE_MODE", mode: "balanced" })
          }
        >
          Balanced
        </button>
        <button
          type="button"
          className={
            infrastructure.mode === "staggered"
              ? "primary-action"
              : "quiet-action"
          }
          aria-pressed={infrastructure.mode === "staggered"}
          onClick={() =>
            command({ type: "SET_LAB_INFRASTRUCTURE_MODE", mode: "staggered" })
          }
        >
          Staggered · no spend
        </button>
      </div>
      <div className="lab-infrastructure-upgrades">
        {(Object.keys(upgradeLabels) as Array<keyof typeof upgradeLabels>).map(
          (upgrade) => {
            const cost = laboratoryInfrastructureUpgradeCost(
              state.laboratory,
              upgrade,
            );
            const tier = infrastructure[`${upgrade}Tier`];
            const capacity = laboratoryInfrastructureCapacityPreview(
              state.laboratory,
              upgrade,
            );
            const formatCapacity = (value: number) => {
              const fixed = value.toFixed(
                capacity.unit === "slots" ? 1 : capacity.unit === "kW" ? 3 : 2,
              );
              return capacity.unit === "slots"
                ? fixed
                : fixed.replace(/0+$/, "").replace(/\.$/, "");
            };
            const capacityLabel =
              capacity.next === null
                ? `MAX · ${formatCapacity(capacity.current)} ${capacity.unit}`
                : `${formatCapacity(capacity.current)}→${formatCapacity(capacity.next)} ${capacity.unit}`;
            const actionLabel =
              cost === null
                ? `${upgradeLabels[upgrade]} tier ${tier}; maximum capacity ${formatCapacity(capacity.current)} ${capacity.unit}`
                : `${upgradeLabels[upgrade]} tier ${tier}; capacity ${formatCapacity(capacity.current)} to ${formatCapacity(capacity.next ?? capacity.current)} ${capacity.unit}; upgrade for $${cost.toFixed(2)}`;
            return (
              <button
                type="button"
                className="text-action lab-infrastructure-upgrade"
                key={upgrade}
                aria-label={actionLabel}
                disabled={cost === null || state.resources.money < (cost ?? 0)}
                onClick={() =>
                  command({ type: "UPGRADE_LAB_INFRASTRUCTURE", upgrade })
                }
              >
                <span className="lab-infrastructure-upgrade-label">
                  {upgradeLabels[upgrade]} · T{tier}
                </span>
                <small className="lab-infrastructure-upgrade-preview">
                  {capacityLabel}
                </small>
                <small className="lab-infrastructure-upgrade-price">
                  {cost === null ? "MAX" : `Upgrade · $${cost.toFixed(2)}`}
                </small>
              </button>
            );
          },
        )}
      </div>
      <details className="lab-infrastructure-info">
        <summary>Info</summary>
        <p>
          {infrastructure.mode === "staggered"
            ? `${laboratoryInfrastructureModeLabel(infrastructure.mode)} lowers power and heat by 20% and advances one active lane at a time. Balanced load restores parallel throughput. `
            : `${laboratoryInfrastructureModeLabel(infrastructure.mode)} keeps eligible lanes parallel at full power and heat. Staggered load lowers power and heat by 20% and advances one active lane at a time. `}
          Capacity upgrades show the current → next headroom and cost before
          purchase.
        </p>
      </details>
    </section>
  );
}

const megaprojectRewardLabel = (rewardId: string | null): string => {
  switch (rewardId) {
    case "atlas-open-protocol":
      return "Open protocol · method + trust";
    case "atlas-private-validation":
      return "Private validation · replay memory";
    case "grid-capacity-map":
      return "Capacity map · power headroom";
    case "grid-efficiency-map":
      return "Efficiency map · retained knowledge";
    case "foundation-open-standard":
      return "Open standard · reputation";
    case "foundation-local-charter":
      return "Local charter · institutional memory";
    default:
      return "Reward pending";
  }
};

function LaboratoryMegaprojectPanel({
  state,
  command,
  label = "Research teams",
}: LaboratoryViewProps & { label?: string }) {
  const lab = state.laboratory;
  const rail = lab.megaprojects ?? createInitialLaboratoryMegaprojectState();
  const active = laboratoryMegaprojectProgress(lab).active;
  const [selectedProjectId, setSelectedProjectId] =
    useState<LaboratoryMegaprojectId>(
      active?.id ??
        rail.records.find((record) => record.status === "available")?.id ??
        "evidence-atlas",
    );
  const [leadResearcherId, setLeadResearcherId] = useState("");
  const [supportResearcherIds, setSupportResearcherIds] = useState<string[]>(
    [],
  );
  const collaborators = useMemo(
    () =>
      lab.collaboratorIds.flatMap((id) => {
        const researcher = findResearcher(id);
        return researcher ? [researcher] : [];
      }),
    [lab.collaboratorIds],
  );
  const selectedProject =
    findLaboratoryMegaproject(selectedProjectId) ?? LAB_MEGAPROJECTS[0]!;
  const selectedRecord =
    rail.records.find((record) => record.id === selectedProject.id) ??
    rail.records[0]!;
  const selectedStage = selectedRecord
    ? (selectedProject.stages[selectedRecord.stageIndex] ?? null)
    : null;
  const teamFit = laboratoryMegaprojectTeamFit(
    lab,
    selectedProject.id,
    leadResearcherId,
    supportResearcherIds,
  );
  const readiness = laboratoryMegaprojectReadiness(
    lab,
    selectedProject.id,
    leadResearcherId,
    supportResearcherIds,
  );
  const progress = selectedRecord
    ? Math.min(
        1,
        (selectedRecord.stageIndex +
          (selectedStage
            ? selectedRecord.stageProgress / selectedStage.targetRuns
            : 0)) /
          selectedProject.stages.length,
      )
    : 0;
  const canEditTeam =
    selectedRecord.status === "available" || selectedRecord.status === "paused";

  useEffect(() => {
    if (active?.id) setSelectedProjectId(active.id);
  }, [active?.id]);

  useEffect(() => {
    if (selectedRecord.status === "paused") {
      setLeadResearcherId(selectedRecord.leadResearcherId ?? "");
      setSupportResearcherIds([...selectedRecord.supportResearcherIds]);
    } else if (selectedRecord.status === "available") {
      setLeadResearcherId(collaborators[0]?.id ?? "");
      setSupportResearcherIds([]);
    }
  }, [
    collaborators,
    selectedProjectId,
    selectedRecord.leadResearcherId,
    selectedRecord.status,
    selectedRecord.supportResearcherIds,
  ]);

  useEffect(() => {
    if (!collaborators.some((researcher) => researcher.id === leadResearcherId))
      setLeadResearcherId(collaborators[0]?.id ?? "");
    setSupportResearcherIds((current) =>
      current.filter(
        (id) =>
          id !== leadResearcherId &&
          collaborators.some((item) => item.id === id),
      ),
    );
  }, [collaborators, leadResearcherId]);

  const selectLead = (id: string) => {
    if (!canEditTeam) return;
    setLeadResearcherId(id);
    setSupportResearcherIds((current) =>
      current.filter((supportId) => supportId !== id),
    );
  };
  const toggleSupport = (id: string) => {
    if (!canEditTeam || id === leadResearcherId) return;
    setSupportResearcherIds((current) =>
      current.includes(id)
        ? current.filter((supportId) => supportId !== id)
        : current.length < 2
          ? [...current, id]
          : current,
    );
  };

  return (
    <section className="panel laboratory-megaprojects" aria-label={label}>
      <div className="laboratory-megaproject-heading">
        <div>
          <span className="eyebrow">Research Teams</span>
          <h2 id="laboratory-megaproject-title">Megaprojects</h2>
        </div>
        <span className="choice-stat">
          {
            rail.records.filter((record) => record.status === "completed")
              .length
          }
          /{rail.records.length} complete
        </span>
        <details className="laboratory-megaproject-info">
          <summary aria-label="Megaproject info">Info</summary>
          <p>
            {selectedProject.description} Fit + Lab capacity gate the start.
            Runs advance; failed traces stay visible. Choices are one-shot.
          </p>
        </details>
      </div>
      <div
        className="laboratory-megaproject-tabs"
        role="list"
        aria-label="Megaprojects"
      >
        {LAB_MEGAPROJECTS.map((project) => {
          const record = rail.records.find((item) => item.id === project.id);
          const selected = project.id === selectedProject.id;
          return (
            <button
              type="button"
              key={project.id}
              className={`laboratory-megaproject-tab ${selected ? "selected" : ""}`}
              aria-pressed={selected}
              onClick={() => setSelectedProjectId(project.id)}
            >
              <strong>{project.shortName}</strong>
              <span>
                {record?.status === "completed"
                  ? "Complete"
                  : record?.status === "choice"
                    ? "Choose"
                    : record?.status === "active"
                      ? "Active"
                      : record?.status === "paused"
                        ? "Paused"
                        : "Ready"}
              </span>
            </button>
          );
        })}
      </div>
      <div
        className="laboratory-megaproject-progress"
        aria-label={`${selectedProject.name} progress`}
      >
        <div className="laboratory-megaproject-progress-heading">
          <strong>{selectedProject.name}</strong>
          <span>
            Phase{" "}
            {Math.min(
              selectedRecord.stageIndex + 1,
              selectedProject.stages.length,
            )}
            /{selectedProject.stages.length} · {Math.round(progress * 100)}%
          </span>
        </div>
        <progress value={progress} max={1} />
        <div className="laboratory-megaproject-phases" aria-hidden="true">
          {selectedProject.stages.map((stage, index) => (
            <span
              className={
                index < selectedRecord.stageIndex
                  ? "complete"
                  : index === selectedRecord.stageIndex &&
                      selectedRecord.status !== "completed"
                    ? "current"
                    : ""
              }
              key={stage.id}
            >
              {stage.name}
            </span>
          ))}
        </div>
      </div>
      <article
        className="laboratory-megaproject-card"
        aria-label={selectedProject.name}
      >
        <div className="laboratory-megaproject-state" aria-live="polite">
          <span className="eyebrow">
            {selectedRecord.status === "completed"
              ? "Final reward"
              : selectedRecord.status === "choice"
                ? "Decision point"
                : selectedRecord.status === "active"
                  ? "Active phase"
                  : selectedRecord.status === "paused"
                    ? "Paused"
                    : "Team selection"}
          </span>
          <strong>
            {selectedRecord.status === "completed"
              ? megaprojectRewardLabel(selectedRecord.rewardId)
              : (selectedStage?.name ?? "Select a team to start")}
          </strong>
        </div>
        {selectedRecord.status !== "available" &&
        selectedRecord.status !== "paused" ? (
          <div
            className="megaproject-run-summary"
            aria-label="Project run summary"
          >
            <strong>
              Team fit {Math.round(selectedRecord.teamScore * 100)}%
            </strong>
            <span>
              {selectedRecord.successfulRuns} passed ·{" "}
              {selectedRecord.failedRuns} failed
            </span>
          </div>
        ) : null}
        {selectedRecord.status === "available" ||
        selectedRecord.status === "paused" ? (
          <>
            <div
              className="laboratory-megaproject-team"
              aria-label="Choose project team"
            >
              <div className="laboratory-megaproject-role-row">
                <span className="eyebrow">Lead</span>
                <div className="laboratory-team-picker">
                  {collaborators.map((researcher) => (
                    <button
                      type="button"
                      className={`laboratory-team-chip ${leadResearcherId === researcher.id ? "selected" : ""}`}
                      aria-pressed={leadResearcherId === researcher.id}
                      disabled={!canEditTeam}
                      key={`lead-${researcher.id}`}
                      onClick={() => selectLead(researcher.id)}
                    >
                      {researcher.name}
                    </button>
                  ))}
                </div>
              </div>
              <div className="laboratory-megaproject-role-row">
                <span className="eyebrow">
                  Support · {supportResearcherIds.length}/
                  {selectedProject.minSupportResearchers}
                </span>
                <div className="laboratory-team-picker">
                  {collaborators.map((researcher) => (
                    <button
                      type="button"
                      className={`laboratory-team-chip ${supportResearcherIds.includes(researcher.id) ? "selected" : ""}`}
                      aria-pressed={supportResearcherIds.includes(
                        researcher.id,
                      )}
                      disabled={
                        !canEditTeam || researcher.id === leadResearcherId
                      }
                      key={`support-${researcher.id}`}
                      onClick={() => toggleSupport(researcher.id)}
                    >
                      {researcher.name}
                    </button>
                  ))}
                </div>
              </div>
              <div
                className={`megaproject-fit ${teamFit.valid ? "" : "is-blocked"}`}
              >
                <strong>
                  {teamFit.valid
                    ? `Team fit ${Math.round(teamFit.score * 100)}%`
                    : "Team not ready"}
                </strong>
                <span>
                  {teamFit.valid
                    ? "Complementary skills selected"
                    : readiness.ready
                      ? (teamFit.reasons[0] ?? "Choose a complementary team.")
                      : "Select complementary roles."}
                </span>
              </div>
              {!readiness.ready ? (
                <div className="megaproject-blocker" role="status">
                  <span className="eyebrow">Next blocker</span>
                  <strong>{readiness.nextAction}</strong>
                </div>
              ) : null}
            </div>
            <button
              type="button"
              className="primary-action megaproject-start"
              disabled={!readiness.ready}
              onClick={() =>
                command({
                  type: "START_LAB_MEGAPROJECT",
                  projectId: selectedProject.id,
                  leadResearcherId,
                  supportResearcherIds,
                })
              }
            >
              {readiness.ready
                ? selectedRecord.status === "paused"
                  ? "Resume project"
                  : "Start project"
                : selectedRecord.status === "paused"
                  ? "Cannot resume"
                  : "Cannot start"}
            </button>
          </>
        ) : null}
        {selectedRecord.status === "active" && selectedStage ? (
          <div className="laboratory-megaproject-target">
            <span className="eyebrow">Next target</span>
            <strong>
              {selectedStage.name} · {selectedStage.pipelineId} ·{" "}
              {selectedRecord.stageProgress}/{selectedStage.targetRuns}
            </strong>
            <small>
              Queue a successful run; failed traces do not advance this phase.
            </small>
          </div>
        ) : null}
        {selectedRecord.status === "choice" && selectedStage ? (
          <div
            className="laboratory-megaproject-choice"
            aria-label="Choose project direction"
          >
            <span className="eyebrow">Choose one direction</span>
            <div className="laboratory-megaproject-choices">
              {selectedStage.choices.map((option) => (
                <button
                  type="button"
                  className="text-action"
                  key={option.id}
                  onClick={() =>
                    command({
                      type: "CHOOSE_LAB_MEGAPROJECT",
                      projectId: selectedProject.id,
                      choiceId: option.id as LaboratoryMegaprojectChoiceId,
                    })
                  }
                >
                  <strong>{option.label}</strong>
                  <span>{option.description}</span>
                </button>
              ))}
            </div>
          </div>
        ) : null}
        {selectedRecord.status === "active" ||
        selectedRecord.status === "choice" ? (
          <button
            type="button"
            className="quiet-action megaproject-pause"
            onClick={() =>
              command({
                type: "PAUSE_LAB_MEGAPROJECT",
                projectId: selectedProject.id,
              })
            }
          >
            Pause project
          </button>
        ) : null}
      </article>
    </section>
  );
}

function LaboratoryUnlockBoard({ state }: { state: SimulationState }) {
  const steps = [
    {
      label: "Bedroom exit",
      detail: "Leave the solo workstation",
      complete: state.career.exitAchieved,
      progress: state.career.exitAchieved ? "ready" : "pending",
    },
    {
      label: "Research evidence",
      detail: "Complete one bounded question",
      complete: state.research.frontier.completedProjectIds.length > 0,
      progress: `${Math.min(1, state.research.frontier.completedProjectIds.length)}/1`,
    },
    {
      label: "First recognition",
      detail: "Open the public pressure layer",
      complete: state.hypeFear.unlocked,
      progress: state.hypeFear.unlocked ? "ready" : "pending",
    },
    {
      label: "Resolved deadline",
      detail: "Answer one Hype/Fear response",
      complete: Boolean(state.hypeFear.lastResponse),
      progress: state.hypeFear.lastResponse ? "ready" : "pending",
    },
  ] as const;
  const complete = steps.filter((step) => step.complete).length;
  const next = steps.find((step) => !step.complete);

  return (
    <div
      className="lab-unlock-board"
      data-testid="laboratory-unlock-checklist"
      aria-label={`Laboratory unlock checklist, ${complete} of ${steps.length} ready`}
    >
      <div className="lab-unlock-heading">
        <span className="eyebrow">Unlock path</span>
        <strong>
          {complete}/{steps.length} ready
        </strong>
      </div>
      <ol className="lab-unlock-list">
        {steps.map((step) => (
          <li className={step.complete ? "is-complete" : ""} key={step.label}>
            <span className="lab-unlock-mark" aria-hidden="true">
              {step.complete ? "✓" : "·"}
            </span>
            <span>
              <strong>{step.label}</strong>
              <small>{step.detail}</small>
            </span>
            <em>{step.progress}</em>
          </li>
        ))}
      </ol>
      <div className="lab-unlock-next">
        <span>Next</span>
        <strong>
          {next
            ? `${next.label} · ${next.detail}`
            : "Founding evidence is ready"}
        </strong>
      </div>
    </div>
  );
}

function LaboratoryLiveBoard({
  state,
  scenarioName,
}: {
  state: SimulationState;
  scenarioName: string;
}) {
  const lab = state.laboratory;
  const infrastructure = laboratoryInfrastructureMetrics(lab);
  const active = lab.pipelines.find((pipeline) => pipeline.activeRun);
  const risk = infrastructure.overloaded
    ? `${Math.round((1 - infrastructure.health) * 100)}% overload`
    : `${Math.round(infrastructure.health * 100)}% headroom`;
  return (
    <div className="lab-live-board" data-testid="laboratory-live-board">
      <div className="lab-live-scenario">
        <span className="eyebrow">Scenario</span>
        <strong>{scenarioName}</strong>
        <small>
          {active ? `Running ${active.id}` : "No active run · choose a lane"}
        </small>
      </div>
      <div>
        <span className="eyebrow">Repro</span>
        <strong>{Math.round(lab.reproducibility.score * 100)}%</strong>
        <small>{lab.reproducibility.documentedRuns} runs documented</small>
      </div>
      <div>
        <span className="eyebrow">Capacity</span>
        <strong>
          {lab.machines.length}/{infrastructure.spaceCapacity.toFixed(0)} slots
        </strong>
        <small>
          {lab.pipelines.length}/{laboratoryPipelineCapacity(lab)} lanes
        </small>
      </div>
      <div className="lab-live-budget">
        <span className="eyebrow">Reserve</span>
        <strong>{money(lab.totalOperatingCost)}</strong>
        <small>operating cost booked</small>
      </div>
      <div className="lab-live-risk">
        <span className="eyebrow">Load risk</span>
        <strong>{risk}</strong>
        <small>
          {infrastructure.powerDemand.toFixed(2)} /{" "}
          {infrastructure.powerCapacity.toFixed(2)} kW
        </small>
      </div>
    </div>
  );
}

export function LaboratoryView({ state, command }: LaboratoryViewProps) {
  const lab = state.laboratory;
  const labInfrastructure = laboratoryInfrastructureMetrics(lab);
  const readiness = laboratoryPipelineReadiness(lab);
  const activeScenario = findLaboratoryScenario(lab.scenarioId);
  const recruited = state.research.recruitedResearcherIds
    .map((id) => findResearcher(id))
    .filter(
      (researcher): researcher is NonNullable<typeof researcher> =>
        researcher !== undefined,
    );

  return (
    <SurfacePager
      label="Laboratory"
      pageAriaLabels={{ 1: "Lab room", 9: "Research teams" }}
    >
      <section
        className="panel laboratory-hero"
        aria-labelledby="laboratory-title"
      >
        <span className="eyebrow">Milestone 6 · local evidence at scale</span>
        <h2 id="laboratory-title">Local Laboratory</h2>
        <p>
          Turn retained Research and Hype/Fear evidence into a small, legible
          laboratory. Parallel capacity is purchased deliberately; failures,
          seeds, configurations, and collaborators stay inspectable.
        </p>
        {!lab.unlocked ? (
          <div className="laboratory-locked" role="status">
            <LaboratoryUnlockBoard state={state} />
          </div>
        ) : (
          <LaboratoryLiveBoard
            state={state}
            scenarioName={activeScenario?.name ?? "Local scenario"}
          />
        )}
        <DecisionSummary
          className="lab-decision-summary"
          compact
          decision={presentLaboratoryDecision(state)}
        />
      </section>

      <LaboratoryHub state={state} command={command} label="Lab room" />

      {lab.unlocked ? (
        <>
          <section className="panel" aria-labelledby="laboratory-rail-title">
            <div className="section-heading">
              <div>
                <span className="eyebrow">Visible capacity</span>
                <h2 id="laboratory-rail-title">The lab rail</h2>
              </div>
              <span className="choice-stat">
                {lab.machines.length} machines · {lab.pipelines.length}/
                {laboratoryPipelineCapacity(lab)} pipelines
              </span>
            </div>
            <div className="laboratory-meter-grid">
              <Meter
                label="Reproducibility"
                value={lab.reproducibility.score}
                detail={`${Math.round(lab.reproducibility.score * 100)}%`}
              />
              <Meter
                label="Scenario progress"
                value={lab.scenarioProgress[lab.scenarioId] ?? 0}
                detail={`${Math.round((lab.scenarioProgress[lab.scenarioId] ?? 0) * 100)}%`}
              />
              <Meter
                label="Collaborator continuity"
                value={Math.min(1, lab.collaboratorIds.length / 2)}
                detail={`${lab.collaboratorIds.length} retained`}
              />
            </div>
            <p className="laboratory-accounting">
              Reserve: <strong>{money(lab.totalOperatingCost)}</strong> · cash:{" "}
              <strong>{money(state.resources.money)}</strong> · charges once.
            </p>
            <LaboratoryInfrastructurePanel state={state} command={command} />
          </section>

          <section className="panel" aria-labelledby="laboratory-machine-title">
            <div className="section-heading">
              <div>
                <span className="eyebrow">Capital, heat, and evidence</span>
                <h2 id="laboratory-machine-title">Machines</h2>
              </div>
              <span className="choice-stat">
                {lab.machines.length}/{laboratoryMachines.length} owned
              </span>
            </div>
            <div className="laboratory-card-grid">
              {laboratoryMachines.map((machine) => {
                const ownedState = lab.machines.find(
                  (item) => item.id === machine.id,
                );
                const owned = Boolean(ownedState);
                return (
                  <article
                    className={`laboratory-card ${owned ? "is-owned" : ""}`}
                    key={machine.id}
                  >
                    <span className="eyebrow">
                      {owned
                        ? "Owned"
                        : machine.projectRewardOnly
                          ? "Career reward"
                          : "Available"}
                    </span>
                    <h3>{machine.name}</h3>
                    <p>{machine.description}</p>
                    <small>
                      Compute {machine.compute.toFixed(1)} · memory{" "}
                      {machine.memory} GB · reliability{" "}
                      {Math.round(machine.reliability * 100)}% · electricity{" "}
                      {machine.electricityCost.toFixed(3)}/h
                    </small>
                    {ownedState ? (
                      <small className="laboratory-machine-role">
                        Role ·{" "}
                        {
                          LAB_MACHINE_SPECIALIZATIONS[
                            laboratoryMachineSpecialization(ownedState)
                          ].name
                        }
                      </small>
                    ) : null}
                    {!owned &&
                    !machine.projectRewardOnly &&
                    labInfrastructure.spaceUsed + 1 >
                      labInfrastructure.spaceCapacity + 0.001 ? (
                      <small className="laboratory-capacity-reason">
                        Rack full: upgrade Floor space ({" "}
                        {labInfrastructure.spaceUsed.toFixed(1)} /{" "}
                        {labInfrastructure.spaceCapacity.toFixed(1)} slots).
                      </small>
                    ) : null}
                    <button
                      type="button"
                      className={owned ? "quiet-action" : "primary-action"}
                      disabled={
                        owned ||
                        machine.projectRewardOnly === true ||
                        (!owned &&
                          !machine.projectRewardOnly &&
                          labInfrastructure.spaceUsed + 1 >
                            labInfrastructure.spaceCapacity + 0.001) ||
                        state.resources.money < machine.purchaseCost
                      }
                      onClick={() =>
                        command({
                          type: "BUY_LAB_MACHINE",
                          machineId: machine.id,
                        })
                      }
                    >
                      {owned
                        ? "In inventory"
                        : machine.projectRewardOnly
                          ? "Earn from Enterprise Deal"
                          : labInfrastructure.spaceUsed + 1 >
                              labInfrastructure.spaceCapacity + 0.001
                            ? `Need floor space · ${labInfrastructure.spaceCapacity.toFixed(1)} slots`
                            : `Acquire ${machine.name} · ${money(machine.purchaseCost)}`}
                    </button>
                  </article>
                );
              })}
            </div>
          </section>

          <section
            className="panel"
            aria-labelledby="laboratory-pipeline-title"
          >
            <div className="section-heading">
              <div>
                <span className="eyebrow">
                  One reference rail, then parallel choices
                </span>
                <h2 id="laboratory-pipeline-title">Pipelines</h2>
              </div>
              <span className="choice-stat">
                {lab.pipelines.reduce(
                  (sum, pipeline) => sum + pipeline.completedRuns,
                  0,
                )}{" "}
                complete
              </span>
            </div>
            <div className="laboratory-card-grid">
              {lab.pipelines.map((pipeline) => {
                const spec = findLaboratoryPipeline(pipeline.id);
                const duration = spec?.baseDurationHours ?? 0;
                return (
                  <article className="laboratory-card" key={pipeline.id}>
                    <span className="eyebrow">
                      {spec?.purpose ?? "bounded run"}
                    </span>
                    <h3>{spec?.name ?? pipeline.id}</h3>
                    <p>{spec?.description}</p>
                    <small>
                      Machines:{" "}
                      {pipeline.machineIds
                        .map((id) => findLaboratoryMachine(id)?.name ?? id)
                        .join(" · ") || "none assigned"}{" "}
                      · queue {pipeline.waitingRuns} · {pipeline.completedRuns}{" "}
                      passed / {pipeline.failedRuns} failed
                    </small>
                    {pipeline.activeRun ? (
                      <progress
                        max={pipeline.activeRun.expectedDurationHours}
                        value={pipeline.activeRun.elapsedHours}
                        aria-label={`${spec?.name ?? pipeline.id} progress`}
                      />
                    ) : null}
                    <div className="laboratory-card-actions">
                      <button
                        type="button"
                        className="primary-action"
                        disabled={
                          pipeline.machineIds.length === 0 ||
                          state.resources.money < (spec?.baseCost ?? 1)
                        }
                        onClick={() =>
                          command({
                            type: "QUEUE_LAB_RUN",
                            pipelineId: pipeline.id,
                          })
                        }
                      >
                        Queue bounded run · ~{duration.toFixed(2)}h
                      </button>
                      {lab.machines
                        .filter(
                          (machine) =>
                            !pipeline.machineIds.includes(machine.id) &&
                            !lab.pipelines.some(
                              (other) =>
                                other.id !== pipeline.id &&
                                other.machineIds.includes(machine.id),
                            ),
                        )
                        .map((machine) => (
                          <button
                            type="button"
                            className="text-action"
                            key={machine.id}
                            onClick={() =>
                              command({
                                type: "ASSIGN_LAB_MACHINE",
                                pipelineId: pipeline.id,
                                machineId: machine.id,
                              })
                            }
                          >
                            Assign {machine.id}
                          </button>
                        ))}
                      {pipeline.machineIds.length === 0 &&
                      !lab.machines.some(
                        (machine) =>
                          !lab.pipelines.some(
                            (other) =>
                              other.id !== pipeline.id &&
                              other.machineIds.includes(machine.id),
                          ),
                      ) ? (
                        <small>
                          No free machine. Acquire another machine before
                          queueing this pipeline.
                        </small>
                      ) : null}
                    </div>
                  </article>
                );
              })}
              {laboratoryPipelines
                .filter(
                  (spec) =>
                    !lab.pipelines.some((pipeline) => pipeline.id === spec.id),
                )
                .map((spec) => (
                  <article
                    className="laboratory-card laboratory-card-add"
                    key={spec.id}
                  >
                    <span className="eyebrow">Next route</span>
                    <h3>{spec.name}</h3>
                    <p>{spec.description}</p>
                    {labInfrastructure.spaceUsed + 0.5 >
                    labInfrastructure.spaceCapacity + 0.001 ? (
                      <small className="laboratory-capacity-reason">
                        Rack full: upgrade Floor space ({" "}
                        {labInfrastructure.spaceUsed.toFixed(1)} /{" "}
                        {labInfrastructure.spaceCapacity.toFixed(1)} slots).
                      </small>
                    ) : null}
                    <button
                      type="button"
                      className="text-action"
                      disabled={
                        state.resources.money < spec.baseCost * 10 ||
                        labInfrastructure.spaceUsed + 0.5 >
                          labInfrastructure.spaceCapacity + 0.001 ||
                        lab.pipelines.length >=
                          laboratoryPipelineCapacity(lab) ||
                        (spec.id === "continuity" &&
                          (laboratoryPipelineCapacity(lab) < 4 ||
                            lab.pipelines.length < 3))
                      }
                      onClick={() =>
                        command({
                          type: "ADD_LAB_PIPELINE",
                          pipelineId: spec.id,
                        })
                      }
                    >
                      {labInfrastructure.spaceUsed + 0.5 >
                      labInfrastructure.spaceCapacity + 0.001
                        ? `Need floor space · ${labInfrastructure.spaceCapacity.toFixed(1)} slots`
                        : `Add pipeline · ${money(spec.baseCost * 10)}`}
                    </button>
                  </article>
                ))}
            </div>
          </section>

          <section className="panel" aria-labelledby="laboratory-people-title">
            <div className="section-heading">
              <div>
                <span className="eyebrow">
                  Research becomes a team practice
                </span>
                <h2 id="laboratory-people-title">Collaborators</h2>
              </div>
              <span className="choice-stat">
                {lab.collaboratorIds.length} retained
              </span>
            </div>
            <p>
              Only recruited Research people can join. Retained knowledge is a
              prerequisite, not an automatic staffing bonus. Research retained
              knowledge: {state.research.retainedKnowledge.toFixed(2)}.
            </p>
            <div className="laboratory-card-grid">
              {recruited.map((researcher) => {
                const joined = lab.collaboratorIds.includes(researcher.id);
                return (
                  <article
                    className={`laboratory-card ${joined ? "is-owned" : ""}`}
                    key={researcher.id}
                  >
                    <span className="eyebrow">
                      {joined ? "Collaborator" : "Research roster"}
                    </span>
                    <h3>{researcher.name}</h3>
                    <p>
                      {researcher.archetype} · {researcher.description}
                    </p>
                    <button
                      type="button"
                      className={joined ? "quiet-action" : "text-action"}
                      disabled={joined}
                      onClick={() =>
                        command({
                          type: "INVITE_LAB_COLLABORATOR",
                          researcherId: researcher.id,
                        })
                      }
                    >
                      {joined ? "Retained in lab" : `Invite ${researcher.name}`}
                    </button>
                  </article>
                );
              })}
            </div>
            {recruited.length === 0 ? (
              <p className="empty-state">
                Recruit and retain one Researcher before asking for
                collaboration.
              </p>
            ) : null}
          </section>

          <section
            className="panel"
            aria-labelledby="laboratory-evidence-title"
          >
            <div className="section-heading">
              <div>
                <span className="eyebrow">
                  Reproducibility is a sequence of choices
                </span>
                <h2 id="laboratory-evidence-title">Method and culture</h2>
              </div>
              <span className="choice-stat">
                {lab.reproducibility.documentedRuns} documented
              </span>
            </div>
            <div className="laboratory-toggle-list">
              {(
                [
                  "versionedConfigs",
                  "lockedSeeds",
                  "independentEvaluation",
                ] as const
              ).map((field) => (
                <label className="laboratory-toggle" key={field}>
                  <input
                    type="checkbox"
                    checked={lab.reproducibility[field]}
                    onChange={(event) =>
                      command({
                        type: "SET_LAB_REPRODUCIBILITY",
                        field,
                        enabled: event.target.checked,
                      })
                    }
                  />
                  <span>
                    <strong>
                      {field === "versionedConfigs"
                        ? "Versioned configurations"
                        : field === "lockedSeeds"
                          ? "Locked seeds"
                          : "Independent evaluation"}
                    </strong>
                    <small>
                      {lab.reproducibility[field]
                        ? "Recorded in the method trail."
                        : "Not yet part of the claim."}
                    </small>
                  </span>
                </label>
              ))}
            </div>
            <button
              type="button"
              className="text-action"
              onClick={() => command({ type: "DOCUMENT_LAB_RUN" })}
            >
              Document the current method
            </button>
            <div
              className="laboratory-culture-list"
              role="list"
              aria-label="Laboratory cultures"
            >
              {laboratoryCultures.map((culture) => (
                <button
                  type="button"
                  className={`laboratory-culture ${lab.cultureId === culture.id ? "selected" : ""}`}
                  key={culture.id}
                  aria-pressed={lab.cultureId === culture.id}
                  onClick={() =>
                    command({ type: "SET_LAB_CULTURE", cultureId: culture.id })
                  }
                >
                  <strong>{culture.name}</strong>
                  <span>{culture.description}</span>
                </button>
              ))}
            </div>
          </section>

          <section
            className="panel"
            aria-labelledby="laboratory-scenario-title"
          >
            <div className="section-heading">
              <div>
                <span className="eyebrow">
                  Replay variation, retained evidence
                </span>
                <h2 id="laboratory-scenario-title">Scenario ledger</h2>
              </div>
              <span className="choice-stat">
                {lab.scenarioUnlockIds.length} unlocked
              </span>
            </div>
            <div className="laboratory-scenario-list">
              {laboratoryScenarios.map((scenario) => {
                const unlocked = lab.scenarioUnlockIds.includes(scenario.id);
                return (
                  <button
                    type="button"
                    className={`laboratory-scenario ${lab.scenarioId === scenario.id ? "selected" : ""}`}
                    key={scenario.id}
                    disabled={!unlocked}
                    aria-pressed={lab.scenarioId === scenario.id}
                    onClick={() =>
                      command({
                        type: "SELECT_LAB_SCENARIO",
                        scenarioId: scenario.id,
                      })
                    }
                  >
                    <strong>
                      {unlocked ? scenario.name : "Locked scenario"}
                    </strong>
                    <span>
                      {unlocked ? scenario.description : scenario.unlock}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section
            className="panel laboratory-founding"
            aria-labelledby="laboratory-founding-title"
          >
            <div className="section-heading">
              <div>
                <span className="eyebrow">Endgame transition</span>
                <h2 id="laboratory-founding-title">
                  Choose what the lab becomes
                </h2>
              </div>
              <span className={`choice-stat ${readiness.ready ? "ready" : ""}`}>
                {!readiness.ready
                  ? "BUILD EVIDENCE"
                  : readiness.credible
                    ? "READY"
                    : "READY WITH RISKS"}
              </span>
            </div>
            <ul
              className="laboratory-readiness"
              aria-label="Laboratory founding requirements"
            >
              {readiness.reasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
              {readiness.ready && readiness.credible ? (
                <li>
                  All founding requirements are met; the selected route will
                  close this run with an evidence-backed postmortem.
                </li>
              ) : null}
              {readiness.ready && !readiness.credible ? (
                <li>
                  The core transition is available, but the missing evidence
                  will shape the selected ending.
                </li>
              ) : null}
            </ul>
            <div className="laboratory-founding-actions">
              {(
                [
                  [
                    "independent-laboratory",
                    "Independent laboratory",
                    "Keep the method small, direct, and locally accountable.",
                  ],
                  [
                    "open-research-collective",
                    "Open research collective",
                    "Teach the method outward; collaboration can multiply both care and coordination.",
                  ],
                  [
                    "larger-organization-collaboration",
                    "Larger organization collaboration",
                    "Trade reach for negotiation pressure; fear and tool panic remain visible.",
                  ],
                ] as const
              ).map(([decision, title, description]) => (
                <button
                  type="button"
                  className="laboratory-decision"
                  key={decision}
                  disabled={!readiness.ready}
                  onClick={() => command({ type: "FOUND_LAB", decision })}
                >
                  <strong>{title}</strong>
                  <span>{description}</span>
                </button>
              ))}
            </div>
          </section>

          <LaboratoryMegaprojectPanel
            state={state}
            command={command}
            label="Research teams"
          />
        </>
      ) : null}
    </SurfacePager>
  );
}
