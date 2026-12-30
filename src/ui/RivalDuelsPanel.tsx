import { useCallback, useEffect, useMemo, useState } from "react";
import {
  hardware,
  modules,
  findHardware,
  findLocalModelTier,
  findModule,
} from "../simulation/catalog";
import type { BuildSnapshot, SimulationState } from "../simulation/types";
import { RelationshipPortrait } from "./relationshipIllustrations";
import { DecorativeGlyph, glyphs } from "./glyphs";
import {
  DUEL_DEFINITIONS,
  DUEL_RACE_SECONDS,
  DUEL_REWARD_CAP,
  DUEL_REWARD_PER_CLEAR,
  DUEL_TOTAL_REWARDS,
  DUEL_JOB_COUNT,
  duelDefinition,
  duelDisplayMetric,
  duelMargin,
  duelProgress,
  duelBuildCandidates,
  duelUnlocked,
  finishDuel,
  loadDuelMemory,
  persistDuelMemory,
  startDuel,
  duelBuildBenchmark,
  maraBuildMetrics,
  duelAnalysis,
  duelAttemptFromResult,
  duelDecisivePoint,
  duelLeadChanges,
  duelReplayPoint,
  duelStats,
  duelWhatIf,
  ivoBudgetProjection,
  ivoBudgetRule,
  type DuelLevel,
  type DuelAnalysis,
  type DuelAttempt,
  type DuelBuildOption,
  type DuelContestLock,
  type DuelMemory,
  type DuelRivalId,
  type DuelReplayPoint,
  type DuelStats,
  type IvoBudgetConstraintKind,
  type IvoBudgetProjection,
} from "./rivalDuels";
import {
  MARA_POLICIES,
  maraConditions,
  maraDecisiveFailureIndex,
  maraFailureCost,
  maraOutcome,
  maraPolicyLabel,
  maraRule,
  simulateMaraLane,
  type MaraPolicy,
  type MaraWorkloadMetric,
  type MaraVerification,
} from "./maraDuels";
import { currentBuildSnapshot } from "../simulation/buildComparison";
import {
  CHAMPIONSHIP_MEDALS,
  CHAMPIONSHIP_ORDER,
  beginChampionshipStage,
  championshipCanChangeBuild,
  championshipConfigChangeLimit,
  championshipCurrentStage,
  championshipDebrief,
  championshipForecastPlan,
  championshipOdds,
  championshipPressureLabel,
  championshipModifierDefinition,
  championshipModifierIds,
  championshipSeasonCalendar,
  championshipSeasonEffects,
  championshipSeasonModifierDefinitions,
  championshipSeasonLabel,
  championshipScoreForStage,
  championshipStandings,
  championshipStageLevel,
  loadChampionshipPlannerMemory,
  loadChampionshipMemory,
  persistChampionshipPlannerMemory,
  persistChampionshipMemory,
  recordChampionshipStage,
  startNextChampionshipSeason,
  type ChampionshipMemory,
  type ChampionshipPlannerMemory,
  type ChampionshipPlannerSlot,
} from "./rivalChampionship";

const rivalRelationshipId: Record<
  DuelRivalId,
  "oren-rival" | "sana-creator" | "ivo-researcher" | "mara-client"
> = {
  oren: "oren-rival",
  sana: "sana-creator",
  ivo: "ivo-researcher",
  mara: "mara-client",
};

function levelLabel(level: DuelLevel): string {
  return `Level ${level}`;
}

function ivoConstraintShortLabel(
  kind: IvoBudgetConstraintKind,
  budget: number,
): string {
  switch (kind) {
    case "max-profit":
      return `MAX PROFIT · $${budget}`;
    case "reliability":
      return `95% REL · $${budget}`;
    case "power":
      return `<100W · $${budget}`;
    case "modules":
      return `≤3 MODULES · $${budget}`;
    case "mixed":
      return `MIXED · $${budget}`;
  }
}

function championshipConditionCopy(
  rival: DuelRivalId,
  level: DuelLevel,
  season = 1,
): string {
  if (rival === "ivo") {
    const rule = ivoBudgetRule(level);
    if (championshipModifierIds(season).includes("hardware-shortage")) {
      const reducedBudget = (rule.budget * 0.7).toFixed(2);
      return `${rule.label.replace(`$${rule.budget}`, `$${reducedBudget}`)} · shortage`;
    }
    return rule.label;
  }
  if (rival === "mara") {
    const rule = maraRule(level);
    return rule.name;
  }
  if (rival === "oren") return "20 jobs · fastest finish";
  return "20 jobs · net after cost";
}

function outcomeCopy(outcome: "won" | "lost" | "tied" | null): string {
  if (outcome === "won") return "You take the lead";
  if (outcome === "lost") return "Rival takes the round";
  if (outcome === "tied") return "Photo finish";
  return "Ready when you are";
}

function marginCopy(attempt: NonNullable<DuelMemory["active"]>): string {
  const margin = duelMargin(attempt);
  if (attempt.rival === "oren") {
    const seconds = Math.abs(margin);
    return Math.abs(seconds) < 0.3
      ? "Photo finish · under 0.3s"
      : `${margin > 0 ? "Ahead" : "Behind"} by ${seconds.toFixed(1)}s`;
  }
  if (attempt.rival === "mara") {
    return `${margin >= 0 ? "+" : "−"}${Math.abs(margin).toFixed(0)} score`;
  }
  return `${margin >= 0 ? "+" : "−"}$${Math.abs(margin).toFixed(2)} net margin`;
}

function maraFailureCopy(
  failure: NonNullable<DuelAttempt["maraPlayerFailures"]>[number],
  metrics: readonly MaraWorkloadMetric[] = [],
): string {
  const outcome = failure.recovered ? "recovered" : "unrecovered";
  return `${outcome} · ${failure.attempts} attempts · ${failure.retries} ${failure.retries === 1 ? "retry" : "retries"} · +${failure.retryDelaySeconds.toFixed(1)}s retry delay · $${maraFailureCost(metrics, failure).toFixed(2)} cost`;
}

function signedMarginCopy(attempt: DuelAttempt): string {
  const margin = duelMargin(attempt);
  const sign = margin >= 0 ? "+" : "−";
  if (attempt.rival === "mara")
    return `${sign}${Math.abs(margin).toFixed(0)} score`;
  return attempt.rival === "oren"
    ? `${sign}${Math.abs(margin).toFixed(1)}s`
    : `${sign}$${Math.abs(margin).toFixed(2)}`;
}

function recordDetailCopy(
  rival: DuelRivalId,
  stats: Pick<
    DuelStats,
    "wins" | "losses" | "ties" | "currentStreak" | "bestWinMargin"
  >,
): string {
  const streak =
    stats.currentStreak > 0
      ? `${stats.currentStreak} win streak`
      : "no active streak";
  const best =
    stats.bestWinMargin === null
      ? "no winning best yet"
      : rival === "oren"
        ? `best +${stats.bestWinMargin.toFixed(1)}s`
        : rival === "mara"
          ? `best +${stats.bestWinMargin.toFixed(0)} score`
          : `best +$${stats.bestWinMargin.toFixed(2)}`;
  return `${stats.wins} wins · ${stats.losses} losses · ${stats.ties} ties · ${streak} · ${best}`;
}

function bestMarginCopy(rival: DuelRivalId, margin: number | null): string {
  if (margin === null) return "";
  return rival === "oren"
    ? ` · best +${margin.toFixed(1)}s`
    : rival === "mara"
      ? ` · best +${margin.toFixed(0)} score`
      : ` · best +$${margin.toFixed(2)}`;
}

function analysisActionCopy(
  attempt: DuelAttempt,
  analysis: DuelAnalysis,
): string {
  if (analysis.playerFailures > 0) {
    return `Action · reduce ${analysis.playerFailures} failure${analysis.playerFailures === 1 ? "" : "s"}; target up to ${analysis.playerFailureTime.toFixed(1)}s retry time`;
  }
  if (analysis.finalMargin < 0) {
    if (attempt.rival === "mara") {
      return "Action · tune verification or retries before the deadline";
    }
    return attempt.rival === "oren"
      ? "Action · raise compute allocation to cut time"
      : `Action · cut $${Math.abs(analysis.finalMargin).toFixed(2)} operating cost to improve net`;
  }
  return attempt.rival === "oren"
    ? `Action · this build beats Oren by ${analysis.finalMargin.toFixed(1)}s`
    : attempt.rival === "mara"
      ? `Action · this policy beats Mara by ${analysis.finalMargin.toFixed(0)} score`
      : `Action · this build nets +$${analysis.finalMargin.toFixed(2)} vs ${duelDefinition(attempt.rival).name}`;
}

function marginDeltaCopy(rival: DuelRivalId, delta: number): string {
  const sign = delta >= 0 ? "+" : "−";
  return rival === "oren"
    ? `${sign}${Math.abs(delta).toFixed(1)}s`
    : rival === "mara"
      ? `${sign}${Math.abs(delta).toFixed(0)} score`
      : `${sign}$${Math.abs(delta).toFixed(2)}`;
}

function recommendationCopy(
  attempt: DuelAttempt,
  analysis: DuelAnalysis,
  projected: DuelAttempt | null = null,
): string {
  if (projected) {
    const projectedMargin = duelMargin(projected);
    const epsilon =
      projected.rival === "oren" || projected.rival === "mara" ? 0.1 : 0.005;
    if (projected.rival === "oren") {
      if (projectedMargin > epsilon) {
        return `Recommendation · this build beats Oren by ${projectedMargin.toFixed(1)}s`;
      }
      return Math.abs(projectedMargin) <= epsilon
        ? "Recommendation · raise compute allocation to break the tie"
        : "Recommendation · raise compute allocation to cut time";
    }
    if (projected.rival === "mara") {
      const projectedResult =
        projected.maraPlayerCompleted !== undefined &&
        projected.maraRivalCompleted !== undefined
          ? maraOutcome(
              {
                completed: projected.maraPlayerCompleted,
                disqualified: projected.maraPlayerDisqualified ?? false,
                score: projected.playerMetric,
              },
              {
                completed: projected.maraRivalCompleted,
                disqualified: projected.maraRivalDisqualified ?? false,
                score: projected.rivalMetric,
              },
            )
          : null;
      if (projectedResult === "won")
        return `Recommendation · this policy beats Mara by ${projectedMargin.toFixed(0)} score`;
      if (projectedResult === "tied")
        return "Recommendation · adjust retries or verification to break the tie";
      return projected.maraPlayerCompleted === false
        ? "Recommendation · objective still misses; trade safety for deadline time"
        : "Recommendation · tighten the risk/deadline tradeoff";
    }
    if (projectedMargin > epsilon) {
      return `Recommendation · this build nets +$${projectedMargin.toFixed(2)} vs ${duelDefinition(projected.rival).name}`;
    }
    return Math.abs(projectedMargin) <= epsilon
      ? "Recommendation · cut operating cost to break the tie"
      : "Recommendation · cut operating cost to improve net";
  }
  if (analysis.playerFailures > 0) {
    return `Recommendation · reduce ${analysis.playerFailures} failure${analysis.playerFailures === 1 ? "" : "s"}; target up to ${analysis.playerFailureTime.toFixed(1)}s retry time`;
  }
  const costDelta = analysis.playerCost - analysis.rivalCost;
  if ((attempt.rival === "sana" || attempt.rival === "ivo") && costDelta > 0) {
    return `Recommendation · cut $${costDelta.toFixed(2)} operating cost before throughput`;
  }
  if (analysis.finalMargin < 0) {
    if (attempt.rival === "mara") {
      return "Recommendation · raise verification or retries before the deadline";
    }
    return attempt.rival === "oren"
      ? "Recommendation · raise compute allocation to cut time"
      : `Recommendation · cut $${Math.abs(analysis.finalMargin).toFixed(2)} operating cost to improve net`;
  }
  return attempt.rival === "oren"
    ? `Recommendation · this build beats Oren by ${analysis.finalMargin.toFixed(1)}s`
    : attempt.rival === "mara"
      ? `Recommendation · this policy beats Mara by ${analysis.finalMargin.toFixed(0)} score`
      : `Recommendation · this build nets +$${analysis.finalMargin.toFixed(2)} vs ${duelDefinition(attempt.rival).name}`;
}

function replayBarPercent(
  attempt: DuelAttempt,
  replay: DuelReplayPoint,
  lane: "player" | "rival",
): number {
  const value =
    attempt.rival === "sana" ||
    attempt.rival === "ivo" ||
    attempt.rival === "mara"
      ? lane === "player"
        ? replay.playerAttempts
        : replay.rivalAttempts
      : lane === "player"
        ? replay.player
        : replay.rival;
  const target =
    attempt.rival === "sana" ||
    attempt.rival === "ivo" ||
    attempt.rival === "mara"
      ? DUEL_JOB_COUNT
      : lane === "player"
        ? attempt.playerMetric
        : attempt.rivalMetric;
  return Math.max(0, Math.min(100, (value / Math.max(1, target)) * 100));
}

const IVO_STARTER_SLOT_IDS = [
  "source",
  "prepare",
  "runtime",
  "verify",
  "sink",
] as const;
const IVO_EDITABLE_SLOT_IDS = [
  "prepare",
  "runtime",
  "verify",
  "sink",
  "process-4",
  "process-5",
  "process-6",
] as const;
const IVO_STARTER_MODULES: Record<string, string> = {
  source: "request-buffer",
  prepare: "basic-cleaner",
  runtime: "quantized-model",
  verify: "smoke-check",
  sink: "delivery-gate",
};

function createIvoDraft(state: SimulationState): BuildSnapshot {
  const current = currentBuildSnapshot(state);
  return {
    ...current,
    hardwareId: "bedroom-cpu",
    workloadId: "interactive-chat",
    slots: IVO_STARTER_SLOT_IDS.map((slotId) => ({
      slotId,
      moduleId: IVO_STARTER_MODULES[slotId] ?? null,
    })),
    branchEnabled: false,
    computeAllocation: 80,
    memoryReserve: 10,
    activeExpansionId: null,
    modelTierId: "lantern-3b",
    quantization: "q4",
    careerSpecialization: null,
  };
}

function MaraPolicyEditor({
  level,
  policy,
  metrics,
  compact = false,
  onChange,
}: {
  level: DuelLevel;
  policy: MaraPolicy;
  metrics: readonly MaraWorkloadMetric[];
  compact?: boolean;
  onChange: (policy: MaraPolicy) => void;
}) {
  const rule = maraRule(level);
  const streakRule = rule.id === "clean-run" || rule.id === "zero-tolerance";
  const preview = simulateMaraLane({
    rule,
    conditions: maraConditions(level),
    metrics,
    policy,
  });
  const riskLabel =
    preview.disqualified || !preview.goalMet
      ? "critical"
      : preview.risk < 0.25
        ? "low"
        : preview.risk < 0.55
          ? "watch"
          : "high";
  const status = preview.disqualified
    ? `At risk · ${preview.riskReason}`
    : preview.goalMet
      ? `Ready · ${preview.riskReason}`
      : `Goal missed · ${preview.riskReason}`;
  return (
    <div
      className={`mara-policy-editor${compact ? " compact" : ""}`}
      data-testid="mara-policy-editor"
    >
      <div className="mara-policy-heading">
        <div>
          <span className="eyebrow">Mara protocol</span>
          <strong>{rule.name}</strong>
        </div>
        <small>{rule.objective}</small>
      </div>
      <div className="mara-policy-controls">
        <label>
          <span>Retries{streakRule ? " · streak rule" : ""}</span>
          <select
            value={streakRule ? 0 : policy.retries}
            disabled={streakRule}
            onChange={(event) =>
              onChange({
                ...policy,
                retries: Number(event.target.value) as MaraPolicy["retries"],
              })
            }
            aria-label="Mara retry count"
            data-testid="mara-retries"
          >
            <option value="0">0 · fastest</option>
            <option value="1">1 · balanced</option>
            <option value="2">2 · safety first</option>
          </select>
          {streakRule ? (
            <small data-testid="mara-retry-explanation">
              Retries do not rescue an error in this trial.
            </small>
          ) : null}
        </label>
        <label>
          <span>Verification</span>
          <select
            value={policy.verification}
            onChange={(event) =>
              onChange({
                ...policy,
                verification: event.target.value as MaraVerification,
              })
            }
            aria-label="Mara verification intensity"
            data-testid="mara-verification"
          >
            <option value="off">Off · fastest</option>
            <option value="standard">Standard · balanced</option>
            <option value="strict">Strict · safest</option>
          </select>
        </label>
      </div>
      <div className="mara-risk-readout" data-testid="mara-risk-meter">
        <span>
          Risk index {Math.round(preview.risk * 100)}/100 · {riskLabel}
        </span>
        <i>
          <b style={{ width: `${Math.min(100, preview.risk * 100)}%` }} />
        </i>
        <small>
          ETA {preview.duration.toFixed(0)}s / {rule.deadlineSeconds}s deadline
          · {status} · {maraPolicyLabel(policy)}
        </small>
      </div>
      <small className="mara-policy-status" data-testid="mara-policy-status">
        {status}
      </small>
    </div>
  );
}

function IvoBudgetEditor({
  state,
  level,
  draft,
  projection,
  compact = false,
  onChange,
}: {
  state: SimulationState;
  level: DuelLevel;
  draft: BuildSnapshot;
  projection: IvoBudgetProjection;
  compact?: boolean;
  onChange: (build: BuildSnapshot) => void;
}) {
  const [slotIndex, setSlotIndex] = useState(0);
  const [slotPage, setSlotPage] = useState(0);
  const slotIds = draft.activeExpansionId
    ? IVO_EDITABLE_SLOT_IDS
    : IVO_EDITABLE_SLOT_IDS.filter((slotId) => !slotId.startsWith("process-"));
  const slotPageCount = Math.max(1, Math.ceil(slotIds.length / 4));
  const visibleSlotIds = compact
    ? slotIds
    : slotIds.slice(slotPage * 4, slotPage * 4 + 4);
  const selectedSlotId = slotIds[slotIndex] ?? slotIds[0]!;
  const selectedModuleId =
    draft.slots.find((slot) => slot.slotId === selectedSlotId)?.moduleId ?? "";
  const selectedSlotLabel =
    selectedSlotId === "sink"
      ? "Output"
      : selectedSlotId.startsWith("process-")
        ? `Process ${selectedSlotId.slice(-1)}`
        : selectedSlotId;
  const ruleLabel = ivoConstraintShortLabel(
    projection.rule.kind,
    projection.rule.budget,
  );
  const constraintDisplay = projection.eligible
    ? "Ready · parts are temporary"
    : projection.reason.startsWith("Memory/OOM")
      ? "OOM risk · safer rig"
      : projection.reason;
  const updateSlot = (slotId: string, moduleId: string) => {
    onChange({
      ...draft,
      slots: draft.slots.map((slot) =>
        slot.slotId === slotId ? { ...slot, moduleId: moduleId || null } : slot,
      ),
    });
  };
  const moduleOptions = (slotId: string) =>
    modules.filter((module) =>
      module.slotTypes.includes(slotId === "sink" ? "sink" : "process"),
    );
  const toggleExpansion = () => {
    if (draft.activeExpansionId) {
      onChange({
        ...draft,
        activeExpansionId: null,
        slots: IVO_STARTER_SLOT_IDS.map((slotId) => ({
          slotId,
          moduleId:
            draft.slots.find((slot) => slot.slotId === slotId)?.moduleId ??
            IVO_STARTER_MODULES[slotId] ??
            null,
        })),
      });
      setSlotIndex(0);
      setSlotPage(0);
      return;
    }
    const existing = new Map(draft.slots.map((slot) => [slot.slotId, slot]));
    onChange({
      ...draft,
      activeExpansionId: "workstation-expansion-i",
      slots: [
        "source",
        "prepare",
        "runtime",
        "verify",
        "process-4",
        "process-5",
        "process-6",
        "sink",
      ].map((slotId) => ({
        slotId,
        moduleId: existing.get(slotId)?.moduleId ?? null,
      })),
    });
    setSlotPage(0);
  };
  const resetDraft = () => {
    onChange(createIvoDraft(state));
    setSlotIndex(0);
    setSlotPage(0);
  };
  return (
    <div
      className={`ivo-budget-editor${compact ? " compact" : ""}`}
      data-testid="ivo-budget-editor"
    >
      <div className="ivo-budget-editor-head">
        <div>
          <span className="eyebrow">Loaner bench · L{level}</span>
          <strong data-testid="ivo-budget-rule" title={projection.rule.label}>
            {ruleLabel}
          </strong>
        </div>
        <span className="ivo-budget-total" data-testid="ivo-budget-total">
          ${projection.spend.toFixed(0)} / ${projection.rule.budget}
        </span>
        <details className="ivo-budget-info">
          <summary aria-label="Ivo budget info">i</summary>
          <p>
            Every selector is a temporary loaner. Campaign ownership, cash,
            bonuses, and unlocks stay unchanged. Ivo receives the same catalog,
            quote sequence, and locked conditions.
          </p>
        </details>
      </div>
      <div className="ivo-budget-readout" aria-live="polite">
        <span>${Math.max(0, projection.remaining).toFixed(0)} left</span>
        <span>
          {projection.benchmark.metrics
            ? `${(projection.benchmark.metrics.reliability * 100).toFixed(1)}% rel · ${projection.benchmark.powerWatts?.toFixed(0) ?? "—"} W`
            : "No stable estimate"}
        </span>
        <span>{projection.processingModules} processing</span>
      </div>
      <div
        className={`ivo-budget-net${projection.eligible ? "" : " blocked"}`}
        data-testid="ivo-budget-net"
      >
        <strong>
          {projection.eligible
            ? `${projection.estimatedNet >= 0 ? "+" : "−"}$${Math.abs(projection.estimatedNet).toFixed(2)} net / 20`
            : "BLOCKED · no score"}
        </strong>
        <small>
          {projection.eligible
            ? projection.workloadEstimates
                .map(
                  (estimate) =>
                    `${estimate.workloadId === "interactive-chat" ? "Chat" : estimate.workloadId === "batch-classification" ? "Batch" : "Docs"} ${estimate.net >= 0 ? "+" : "−"}$${Math.abs(estimate.net).toFixed(2)}`,
                )
                .join(" · ")
            : "Fix the constraint before racing"}
        </small>
      </div>
      <div className="ivo-budget-editor-pickers">
        <label>
          <span>Hardware</span>
          <select
            value={draft.hardwareId}
            onChange={(event) =>
              onChange({ ...draft, hardwareId: event.target.value })
            }
            aria-label="Ivo budget hardware"
            data-testid="ivo-budget-hardware"
          >
            {hardware.map((item) => (
              <option key={item.id} value={item.id}>
                {item.id === "workstation-gpu"
                  ? "Workstation"
                  : item.id === "used-gpu"
                    ? "12 GB GPU"
                    : "Bedroom CPU"}{" "}
                · ${item.purchaseCost}
              </option>
            ))}
          </select>
        </label>
        <label className="ivo-budget-module-picker">
          <span>{selectedSlotLabel}</span>
          <select
            value={selectedModuleId}
            onChange={(event) => updateSlot(selectedSlotId, event.target.value)}
            aria-label={`Ivo budget ${selectedSlotLabel} module`}
            data-testid="ivo-budget-module-select"
          >
            <option value="">Empty</option>
            {moduleOptions(selectedSlotId).map((module) => (
              <option key={module.id} value={module.id}>
                {module.shortName} · ${module.purchaseCost}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="ivo-budget-editor-slot-controls">
        {compact ? (
          <button
            type="button"
            className="ivo-budget-slot-cycle"
            onClick={() =>
              setSlotIndex((index) => (index + 1) % slotIds.length)
            }
            aria-label={`Next Ivo loaner slot; ${selectedSlotLabel}`}
            data-slot-id={selectedSlotId}
            data-testid="ivo-budget-slot-cycle"
          >
            {selectedSlotLabel.toUpperCase()}
          </button>
        ) : (
          <div
            className={`ivo-budget-slot-tabs${draft.activeExpansionId ? " paged" : ""}`}
            role="tablist"
            aria-label="Choose Ivo loaner slot"
          >
            {!compact && draft.activeExpansionId && slotPage > 0 ? (
              <button
                type="button"
                className="ivo-budget-slot-page"
                onClick={() => {
                  setSlotPage((page) => Math.max(0, page - 1));
                  setSlotIndex((index) => Math.max(0, index - 4));
                }}
                aria-label="Previous Ivo loaner slots"
                data-testid="ivo-budget-slot-prev"
              >
                ‹
              </button>
            ) : null}
            {visibleSlotIds.map((slotId) => {
              const index = slotIds.indexOf(slotId);
              return (
                <button
                  key={slotId}
                  type="button"
                  role="tab"
                  aria-selected={index === slotIndex}
                  className={index === slotIndex ? "selected" : undefined}
                  onClick={() => setSlotIndex(index)}
                  data-testid={`ivo-budget-${slotId}`}
                >
                  {slotId === "sink"
                    ? "OUT"
                    : slotId.startsWith("process-")
                      ? `P${slotId.slice(-1)}`
                      : slotId === "prepare"
                        ? "PREP"
                        : slotId === "runtime"
                          ? "RUN"
                          : "EVAL"}
                </button>
              );
            })}
            {!compact &&
            draft.activeExpansionId &&
            slotPage + 1 < slotPageCount ? (
              <button
                type="button"
                className="ivo-budget-slot-page"
                onClick={() => {
                  setSlotPage((page) => Math.min(slotPageCount - 1, page + 1));
                  setSlotIndex((index) =>
                    Math.min(slotIds.length - 1, index + 4),
                  );
                }}
                aria-label="Next Ivo loaner slots"
                data-testid="ivo-budget-slot-next"
              >
                ›
              </button>
            ) : null}
            {!compact && draft.activeExpansionId ? (
              <span className="ivo-budget-slot-page-count" aria-live="polite">
                {slotPage + 1}/{slotPageCount}
              </span>
            ) : null}
          </div>
        )}
        <div className="ivo-budget-editor-actions">
          <button
            type="button"
            className="secondary-action"
            onClick={toggleExpansion}
            aria-label={
              draft.activeExpansionId
                ? "Remove three temporary loaner slots"
                : "Add three temporary loaner slots for $45"
            }
            title={
              draft.activeExpansionId
                ? "Remove three temporary loaner slots"
                : "Add three temporary loaner slots · $45"
            }
            data-testid="ivo-budget-expansion"
          >
            {compact
              ? "EXP"
              : draft.activeExpansionId
                ? "−3 SLOTS"
                : "+3 · $45"}
          </button>
          <button
            type="button"
            className="secondary-action"
            onClick={resetDraft}
            data-testid="ivo-budget-reset"
          >
            {compact ? "CLR" : "RESET"}
          </button>
        </div>
      </div>
      <small
        className={
          projection.eligible ? "ivo-budget-valid" : "ivo-budget-invalid"
        }
        title={projection.reason}
        data-testid="ivo-budget-constraint"
      >
        {constraintDisplay}
      </small>
    </div>
  );
}

function RivalChampionshipBoard({
  state,
  duelMemory,
  memory,
  buildCandidates,
  selectedBuildId,
  selectedBuild,
  onBuildChange,
  onStartStage,
  onNextSeason,
  onUsePlan,
}: {
  state: SimulationState;
  duelMemory: DuelMemory;
  memory: ChampionshipMemory;
  buildCandidates: readonly DuelBuildOption[];
  selectedBuildId: string;
  selectedBuild: DuelBuildOption | null;
  onBuildChange: (id: string) => void;
  onStartStage: () => void;
  onNextSeason: () => void;
  onUsePlan: (buildId: string) => void;
}) {
  const stage = championshipCurrentStage(memory);
  const level = championshipStageLevel(memory.season);
  const modifiers = championshipSeasonModifierDefinitions(memory.season);
  const changeLimit = championshipConfigChangeLimit(memory.season);
  const changesLeft = Math.max(0, changeLimit - memory.configChangesUsed);
  const standings = championshipStandings(memory);
  const change = selectedBuild
    ? championshipCanChangeBuild(memory, JSON.stringify(selectedBuild.build))
    : { allowed: false, cost: 0, reason: "Choose a build first." };
  const stageResult = memory.stageResults.find(
    (result) => result.stage === stage,
  );
  return (
    <section
      className="rival-championship"
      data-testid="rival-championship"
      aria-label="Rival Championship"
    >
      <div className="rival-championship-heading">
        <div>
          <span className="eyebrow">Career circuit</span>
          <strong>Season {memory.season}</strong>
          <small>
            {championshipSeasonLabel(memory.season)} ·{" "}
            {championshipPressureLabel(memory.season)}
          </small>
          {modifiers.length > 0 ? (
            <small data-testid="championship-season-modifiers">
              {modifiers.map((modifier) => modifier.short).join(" · ")}
            </small>
          ) : null}
        </div>
        <span className={`rival-championship-status ${memory.status}`}>
          {memory.status === "complete"
            ? "MEDAL"
            : `${memory.stageResults.length}/4 stages`}
        </span>
      </div>
      <div
        className="rival-championship-stages"
        aria-label="Championship stages"
      >
        {CHAMPIONSHIP_ORDER.map((rival, index) => {
          const result = memory.stageResults.find(
            (item) => item.stage === index,
          );
          const active = memory.activeStage === index;
          const available = memory.status === "ready" && index === stage;
          return (
            <button
              key={rival}
              type="button"
              className={`rival-championship-stage${active ? " active" : ""}${result ? " settled" : ""}`}
              disabled={!available}
              onClick={onStartStage}
              data-testid={`championship-stage-${rival}`}
              aria-label={`${index + 1}. ${duelDefinition(rival).name}${result ? `, ${result.outcome}` : active ? ", active" : available ? ", ready" : ", locked"}`}
            >
              <span>{index + 1}</span>
              <strong>{duelDefinition(rival).name}</strong>
              <small>
                {result
                  ? `${result.points} pts`
                  : active
                    ? "LIVE"
                    : index === stage
                      ? "READY"
                      : "LOCK"}
              </small>
            </button>
          );
        })}
      </div>
      <div
        className="rival-championship-season-strip"
        data-testid="championship-season-calendar"
        aria-label="Season calendar"
      >
        <span>Calendar</span>
        {championshipSeasonCalendar(memory.season).map((entry) => (
          <span
            key={entry.season}
            title={entry.modifiers.map((item) => item.description).join(" ")}
          >
            S{entry.season} ·{" "}
            {entry.modifiers.length > 0
              ? entry.modifiers.map((item) => item.short).join(" + ")
              : "standard"}
          </span>
        ))}
      </div>
      <div
        className="rival-championship-mastery"
        data-testid="championship-mastery"
        aria-label="Season mastery"
      >
        <span>Mastery</span>
        {(memory.mastery ?? []).length > 0 ? (
          (memory.mastery ?? []).map((record) => (
            <span key={record.id} title={record.reward}>
              {championshipModifierDefinition(record.id).name} ×{record.clears}
            </span>
          ))
        ) : (
          <small>Clear a dynamic season to unlock badges</small>
        )}
      </div>
      <div className="rival-championship-scoreline">
        <strong>
          {memory.stageResults.reduce(
            (total, result) => total + result.points,
            0,
          )}{" "}
          pts
        </strong>
        <span>
          · level {level} · {changesLeft} rig changes left
        </span>
      </div>
      <div
        className="rival-championship-crests"
        data-testid="championship-crests"
        aria-label="Permanent championship crests"
      >
        <span>Crests</span>
        {CHAMPIONSHIP_MEDALS.map((medal) => {
          const earned = memory.collectedCrests.includes(medal);
          return (
            <span
              key={medal}
              className={earned ? "earned" : undefined}
              title={`${medal} crest · ${earned ? "collected" : "locked"}`}
              aria-label={`${medal} crest ${earned ? "collected" : "locked"}`}
            >
              {medal[0]!.toUpperCase()}
            </span>
          );
        })}
      </div>
      <span className="rival-championship-standings-label">
        Live table · parallel form
      </span>
      <div
        className="rival-championship-standings"
        data-testid="championship-standings"
      >
        {standings.map((standing) => (
          <div
            key={standing.id}
            className={standing.id === "player" ? "player" : undefined}
          >
            <span>{standing.rank}</span>
            <strong>{standing.name}</strong>
            <small>{standing.points} pts</small>
          </div>
        ))}
      </div>
      {memory.status !== "complete" ? (
        <div className="rival-championship-prep">
          <label>
            Rig
            <select
              value={selectedBuildId}
              onChange={(event) => onBuildChange(event.target.value)}
              aria-label="Choose championship rig"
              data-testid="championship-build-select"
              disabled={memory.activeStage !== null}
            >
              {buildCandidates.map((candidate) => {
                const candidateChange = championshipCanChangeBuild(
                  memory,
                  JSON.stringify(candidate.build),
                );
                return (
                  <option
                    key={candidate.id}
                    value={candidate.id}
                    disabled={!candidateChange.allowed}
                  >
                    {candidate.name} · {candidate.source}
                  </option>
                );
              })}
            </select>
          </label>
          <small data-testid="championship-build-budget">{change.reason}</small>
          {memory.status === "ready" ? (
            <button
              type="button"
              className="primary-action"
              disabled={!change.allowed || stageResult !== undefined}
              onClick={onStartStage}
              data-testid="championship-start"
            >
              Enter{" "}
              {stage < CHAMPIONSHIP_ORDER.length
                ? duelDefinition(CHAMPIONSHIP_ORDER[stage]!).name
                : "stage"}
            </button>
          ) : null}
        </div>
      ) : (
        <div
          className="rival-championship-complete"
          data-testid="championship-complete"
        >
          <strong>
            Season complete · {memory.seasons.at(-1)?.medal ?? "no medal"}
          </strong>
          <small>
            {memory.seasons.at(-1)?.reward ?? "Archive saved"} · best{" "}
            {memory.bestScore} pts
          </small>
          <button
            type="button"
            className="primary-action"
            onClick={onNextSeason}
            data-testid="championship-next-season"
          >
            Start Season {memory.season + 1}
          </button>
        </div>
      )}
      <details className="rival-championship-info">
        <summary aria-label="Rival Championship info">i</summary>
        <p>
          Four rivals, one score. Parallel form gives every rival a live table
          total; the featured rival gets the real result. This season allows{" "}
          {changeLimit} rig change{changeLimit === 1 ? "" : "s"}. Bronze 3 ·
          Silver 6 · Gold 9 · Platinum 12. Crests stay collected forever.
        </p>
      </details>
      <RivalChampionshipPlanner
        state={state}
        duelMemory={duelMemory}
        memory={memory}
        buildCandidates={buildCandidates}
        defaultBuildId={selectedBuildId}
        onUsePlan={onUsePlan}
      />
    </section>
  );
}

function plannerOutcomeMark(outcome: "won" | "lost" | "tied" | null): string {
  if (outcome === "won") return "W";
  if (outcome === "tied") return "T";
  if (outcome === "lost") return "L";
  return "—";
}

function plannerSequenceCopy(
  sequence: readonly ("won" | "lost" | "tied")[] | null,
): string {
  return sequence?.map(plannerOutcomeMark).join(" · ") ?? "No path yet";
}

function RivalChampionshipPlanner({
  state,
  duelMemory,
  memory,
  buildCandidates,
  defaultBuildId,
  onUsePlan,
}: {
  state: SimulationState;
  duelMemory: DuelMemory;
  memory: ChampionshipMemory;
  buildCandidates: readonly DuelBuildOption[];
  defaultBuildId: string;
  onUsePlan: (buildId: string) => void;
}) {
  const fallbackBuildId = buildCandidates.some(
    (candidate) => candidate.id === defaultBuildId,
  )
    ? defaultBuildId
    : (buildCandidates[0]?.id ?? "current");
  const [planner, setPlanner] = useState<ChampionshipPlannerMemory>(() =>
    loadChampionshipPlannerMemory(fallbackBuildId),
  );
  const [view, setView] = useState<"preview" | "compare" | "odds" | "debrief">(
    "preview",
  );
  const [plannerOpen, setPlannerOpen] = useState(false);
  const candidateMap = useMemo(
    () =>
      new Map(buildCandidates.map((candidate) => [candidate.id, candidate])),
    [buildCandidates],
  );
  const normalizePlan = useCallback(
    (plan: readonly string[]) =>
      Array.from({ length: CHAMPIONSHIP_ORDER.length }, (_, index) => {
        const id = plan[index] ?? fallbackBuildId;
        return candidateMap.has(id) ? id : fallbackBuildId;
      }),
    [candidateMap, fallbackBuildId],
  );
  const planA = normalizePlan(planner.planA);
  const planB = normalizePlan(planner.planB);
  const planBuilds = useCallback(
    (plan: readonly string[]) =>
      plan.map((id) => candidateMap.get(id)?.build ?? null),
    [candidateMap],
  );
  const forecastA = useMemo(
    () =>
      championshipForecastPlan(
        state,
        memory,
        planA,
        planBuilds(planA),
        duelMemory,
      ),
    [duelMemory, memory, planA, planBuilds, state],
  );
  const forecastB = useMemo(
    () =>
      championshipForecastPlan(
        state,
        memory,
        planB,
        planBuilds(planB),
        duelMemory,
      ),
    [duelMemory, memory, planB, planBuilds, state],
  );
  const odds = useMemo(() => championshipOdds(memory), [memory]);
  const debrief = useMemo(
    () => championshipDebrief(state, memory, buildCandidates, duelMemory),
    [buildCandidates, duelMemory, memory, state],
  );

  useEffect(() => {
    persistChampionshipPlannerMemory(planner);
  }, [planner]);

  useEffect(() => {
    if (!plannerOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPlannerOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [plannerOpen]);

  useEffect(() => {
    const nextA = normalizePlan(planner.planA);
    const nextB = normalizePlan(planner.planB);
    if (
      JSON.stringify(nextA) !== JSON.stringify(planner.planA) ||
      JSON.stringify(nextB) !== JSON.stringify(planner.planB)
    ) {
      setPlanner((current) => ({ ...current, planA: nextA, planB: nextB }));
    }
  }, [
    buildCandidates,
    fallbackBuildId,
    normalizePlan,
    planner.planA,
    planner.planB,
  ]);

  const updatePlan = (
    slot: ChampionshipPlannerSlot,
    stage: number,
    buildId: string,
  ) => {
    setPlanner((current) => {
      const next = [...(slot === "A" ? current.planA : current.planB)];
      next[stage] = buildId;
      return {
        ...current,
        activePlan: slot,
        ...(slot === "A" ? { planA: next } : { planB: next }),
      };
    });
  };
  const activePlan = planner.activePlan === "A" ? planA : planB;
  const activeForecast = planner.activePlan === "A" ? forecastA : forecastB;
  const nextStage = championshipCurrentStage(memory);
  const seasonModifiers = championshipSeasonModifierDefinitions(memory.season);
  const applyPlan = () => {
    onUsePlan(activePlan[Math.min(nextStage, CHAMPIONSHIP_ORDER.length - 1)]!);
  };

  return (
    <details
      className="rival-championship-planner"
      data-testid="championship-planner"
      open={plannerOpen}
      onToggle={(event) => setPlannerOpen(event.currentTarget.open)}
    >
      <summary data-testid="championship-planner-toggle">
        <span>Strategy planner</span>
        <small>
          {forecastA.score} / {forecastB.score} pts forecast
        </small>
      </summary>
      {plannerOpen ? (
        <div className="rival-planner-body">
          <div className="rival-planner-header">
            <span>Strategy planner</span>
            <button
              type="button"
              className="rival-planner-close"
              aria-label="Close strategy planner"
              data-testid="championship-planner-close"
              onClick={(event) => {
                event.preventDefault();
                setPlannerOpen(false);
              }}
            >
              Close
            </button>
          </div>
          <div
            className="rival-planner-tabs"
            role="tablist"
            aria-label="Planner views"
          >
            {(["preview", "compare", "odds", "debrief"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={view === tab}
                className={view === tab ? "selected" : undefined}
                onClick={() => setView(tab)}
                data-testid={`championship-planner-${tab}`}
              >
                {tab === "preview"
                  ? "Preview"
                  : tab === "compare"
                    ? "Compare"
                    : tab === "odds"
                      ? "Odds"
                      : "Debrief"}
              </button>
            ))}
          </div>
          <div
            className="rival-planner-plan-grid"
            data-testid="championship-plan-grid"
          >
            <div className="rival-planner-plan-heading">
              <span>Stage</span>
              <button
                type="button"
                className={planner.activePlan === "A" ? "selected" : undefined}
                onClick={() =>
                  setPlanner((current) => ({ ...current, activePlan: "A" }))
                }
                data-testid="championship-plan-a"
              >
                Plan A
              </button>
              <button
                type="button"
                className={planner.activePlan === "B" ? "selected" : undefined}
                onClick={() =>
                  setPlanner((current) => ({ ...current, activePlan: "B" }))
                }
                data-testid="championship-plan-b"
              >
                Plan B
              </button>
            </div>
            {CHAMPIONSHIP_ORDER.map((rival, stage) => (
              <div className="rival-planner-plan-row" key={rival}>
                <span>
                  {stage + 1} · {duelDefinition(rival).name}
                </span>
                {(["A", "B"] as const).map((slot) => {
                  const values = slot === "A" ? planA : planB;
                  return (
                    <select
                      key={slot}
                      value={values[stage]}
                      aria-label={`Plan ${slot} ${duelDefinition(rival).name} rig`}
                      data-testid={`championship-plan-${slot.toLowerCase()}-stage-${stage}`}
                      onChange={(event) =>
                        updatePlan(slot, stage, event.target.value)
                      }
                    >
                      {buildCandidates.map((candidate) => (
                        <option key={candidate.id} value={candidate.id}>
                          {candidate.name}
                        </option>
                      ))}
                    </select>
                  );
                })}
              </div>
            ))}
          </div>
          <div
            className="rival-planner-summary"
            data-testid="championship-planner-summary"
          >
            {view === "preview" ? (
              <div data-testid="championship-season-preview">
                <strong>Season preview</strong>
                <span>
                  {championshipSeasonLabel(memory.season)} ·{" "}
                  {championshipPressureLabel(memory.season)}
                </span>
                {seasonModifiers.length > 0 ? (
                  <small data-testid="championship-preview-modifiers">
                    {seasonModifiers
                      .map(
                        (modifier) =>
                          `${modifier.name}: ${modifier.description}`,
                      )
                      .join(" · ")}
                  </small>
                ) : null}
                <small>
                  {CHAMPIONSHIP_ORDER.map(
                    (rival) =>
                      `${duelDefinition(rival).name}: ${championshipConditionCopy(rival, championshipStageLevel(memory.season), memory.season)}`,
                  ).join(" · ")}
                </small>
              </div>
            ) : null}
            {view === "compare" ? (
              <div data-testid="championship-forecast-comparison">
                <strong>Live engine forecast</strong>
                <span>
                  A {forecastA.score} pts · rank {forecastA.rank} ·{" "}
                  {forecastA.changesUsed}/
                  {championshipConfigChangeLimit(memory.season)} changes
                </span>
                <span>
                  B {forecastB.score} pts · rank {forecastB.rank} ·{" "}
                  {forecastB.changesUsed}/
                  {championshipConfigChangeLimit(memory.season)} changes
                </span>
                <small>
                  A{" "}
                  {forecastA.stages
                    .map((stage) => plannerOutcomeMark(stage.outcome))
                    .join(" ")}{" "}
                  · B{" "}
                  {forecastB.stages
                    .map((stage) => plannerOutcomeMark(stage.outcome))
                    .join(" ")}
                </small>
                {!activeForecast.feasible ? (
                  <small>{activeForecast.error}</small>
                ) : null}
                <button
                  type="button"
                  className="secondary-action"
                  onClick={applyPlan}
                  data-testid="championship-plan-use"
                >
                  Use {planner.activePlan} for next stage
                </button>
              </div>
            ) : null}
            {view === "odds" ? (
              <div data-testid="championship-odds">
                <strong>Live odds · deterministic paths</strong>
                <span>
                  You {odds.currentScore} pts · rank {odds.currentRank} ·{" "}
                  {odds.remaining} stages left
                </span>
                <small>
                  Shared first · {plannerSequenceCopy(odds.sharedFirst)}
                  {odds.sharedPoints === null
                    ? ""
                    : ` · ${odds.sharedPoints} pts`}
                </small>
                <small>
                  Outright first · {plannerSequenceCopy(odds.outrightFirst)}
                  {odds.outrightPoints === null
                    ? ""
                    : ` · ${odds.outrightPoints} pts`}
                </small>
              </div>
            ) : null}
            {view === "debrief" ? (
              <div data-testid="championship-debrief">
                {memory.status === "complete" ? (
                  <>
                    <strong>
                      Debrief · {debrief.lostPoints} points left on the table
                    </strong>
                    <span>
                      {debrief.missedStages} stage
                      {debrief.missedStages === 1 ? "" : "s"} below a win
                    </span>
                    <small>
                      {debrief.alternative
                        ? `Try ${debrief.alternative.buildId} against ${duelDefinition(debrief.alternative.rival).name} · ${plannerOutcomeMark(debrief.alternative.outcome)} · +${debrief.alternative.gain} pts`
                        : debrief.fallback}
                    </small>
                  </>
                ) : (
                  <>
                    <strong>Debrief unlocks after the final</strong>
                    <small>
                      Finish all four stages to see exact lost points and a
                      feasible alternative.
                    </small>
                  </>
                )}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </details>
  );
}

export function RivalDuelsPanel({
  state,
  duelPresets = [],
  onOpenBuildLab,
}: {
  state: SimulationState;
  duelPresets?: readonly Pick<DuelBuildOption, "id" | "name" | "build">[];
  onOpenBuildLab?: () => void;
}) {
  const [memory, setMemory] = useState<DuelMemory>(() => loadDuelMemory());
  const [championship, setChampionship] = useState<ChampionshipMemory>(() =>
    loadChampionshipMemory(),
  );
  const [championshipOpen, setChampionshipOpen] = useState(false);
  const [selectedRival, setSelectedRival] = useState<DuelRivalId>(
    () => memory.active?.rival ?? "oren",
  );
  const [selectedLevel, setSelectedLevel] = useState<DuelLevel>(
    () => memory.active?.level ?? 1,
  );
  const [clock, setClock] = useState(() => Date.now());
  const [error, setError] = useState<string | null>(null);
  const [selectedBuildId, setSelectedBuildId] = useState("current");
  const [ivoDraft, setIvoDraft] = useState<BuildSnapshot>(() =>
    createIvoDraft(state),
  );
  const [maraPolicy, setMaraPolicy] = useState<MaraPolicy>(
    () => memory.active?.maraPolicy ?? MARA_POLICIES[1]!,
  );
  const [rematchContest, setRematchContest] = useState<DuelContestLock | null>(
    () =>
      memory.active?.outcome !== null && memory.active
        ? {
            quote: memory.active.quote,
            conditions: memory.active.conditions,
            playerPrepBonus: memory.active.playerPrepBonus,
            budget: memory.active.budget,
            constraintKind: memory.active.constraintKind,
            rivalBuild: memory.active.rivalBuild,
            rivalSpend: memory.active.rivalSpend,
            quotes: memory.active.quotes,
            maraPolicy: memory.active.maraPolicy,
            maraRuleId: memory.active.maraRuleId,
            championship:
              memory.active.championship === true ||
              memory.active.seasonEffects !== undefined,
            seasonEffects: memory.active.seasonEffects,
          }
        : null,
  );
  const [analysisTarget, setAnalysisTarget] = useState<DuelAttempt | null>(
    null,
  );
  const [whatIfIvoDraft, setWhatIfIvoDraft] = useState<BuildSnapshot | null>(
    null,
  );
  const [whatIfMaraPolicy, setWhatIfMaraPolicy] = useState<MaraPolicy>(
    () => memory.active?.maraPolicy ?? MARA_POLICIES[1]!,
  );
  const [whatIfMaraView, setWhatIfMaraView] = useState<"policy" | "build">(
    "policy",
  );
  const [analysisOpen, setAnalysisOpen] = useState(false);
  const [replayRatio, setReplayRatio] = useState(1);
  const [replayPlaying, setReplayPlaying] = useState(false);
  const [failureIndex, setFailureIndex] = useState(0);
  const [whatIfBuildId, setWhatIfBuildId] = useState("current");
  const [analysisTab, setAnalysisTab] = useState<
    "replay" | "breakdown" | "whatif"
  >("replay");
  const [setupOpen, setSetupOpen] = useState(false);

  const selectedDefinition = duelDefinition(selectedRival);
  const selectedAttempt = memory.active;
  const buildCandidates = useMemo(
    () => duelBuildCandidates(state, duelPresets, memory),
    [duelPresets, memory, state],
  );
  const selectedBuild = useMemo(
    () =>
      selectedRival === "ivo"
        ? {
            id: "ivo-budget-draft",
            name: "Budget draft",
            source: "tweak" as const,
            build: ivoDraft,
          }
        : (buildCandidates.find(
            (candidate) => candidate.id === selectedBuildId,
          ) ??
          buildCandidates[0] ??
          null),
    [buildCandidates, ivoDraft, selectedBuildId, selectedRival],
  );
  const championshipBuildCandidates = useMemo(
    () => [
      {
        id: "ivo-budget-draft",
        name: "Ivo budget draft",
        source: "tweak" as const,
        build: ivoDraft,
      },
      ...buildCandidates.filter(
        (candidate) => candidate.id !== "ivo-budget-draft",
      ),
    ],
    [buildCandidates, ivoDraft],
  );
  const championshipSelectedBuild = useMemo(
    () =>
      championshipBuildCandidates.find(
        (candidate) => candidate.id === selectedBuildId,
      ) ??
      championshipBuildCandidates[0] ??
      null,
    [championshipBuildCandidates, selectedBuildId],
  );
  useEffect(() => {
    if (selectedBuild && selectedBuild.id !== selectedBuildId)
      setSelectedBuildId(selectedBuild.id);
  }, [selectedBuild, selectedBuildId]);
  const selectedBenchmark = useMemo(
    () =>
      duelBuildBenchmark(
        state,
        selectedRival,
        selectedLevel,
        selectedBuild?.build,
      ),
    [selectedBuild, selectedLevel, selectedRival, state],
  );
  const ivoProjection =
    selectedRival === "ivo"
      ? ivoBudgetProjection(state, selectedLevel, ivoDraft)
      : null;
  const raceProgress = selectedAttempt
    ? duelProgress(selectedAttempt, clock)
    : null;
  const activeRace = selectedAttempt?.outcome === null;
  const finishedAttempt =
    selectedAttempt?.outcome !== null ? selectedAttempt : null;
  const stats = duelStats(memory, selectedRival);
  const ivoEditorMode =
    selectedRival === "ivo" &&
    !selectedAttempt &&
    !analysisOpen &&
    ivoProjection;
  const ivoResultMode =
    selectedRival === "ivo" && Boolean(finishedAttempt) && !analysisOpen;

  useEffect(() => {
    persistDuelMemory(memory);
  }, [memory]);

  useEffect(() => {
    persistChampionshipMemory(championship);
  }, [championship]);

  useEffect(() => {
    if (!activeRace) return;
    const timer = window.setInterval(() => setClock(Date.now()), 120);
    return () => window.clearInterval(timer);
  }, [activeRace]);

  useEffect(() => {
    if (!replayPlaying || !analysisTarget) return;
    const timer = window.setInterval(() => {
      setReplayRatio((ratio) => {
        const next = ratio + 0.025;
        if (next >= 1) {
          setReplayPlaying(false);
          return 1;
        }
        return next;
      });
    }, 120);
    return () => window.clearInterval(timer);
  }, [analysisTarget, replayPlaying]);

  useEffect(() => {
    if (!analysisOpen) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setAnalysisOpen(false);
        setReplayPlaying(false);
      }
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [analysisOpen]);

  useEffect(() => {
    if (!selectedAttempt || selectedAttempt.outcome !== null) return;
    if (!raceProgress?.done) return;
    const next = finishDuel(memory, clock);
    const settled = next.active;
    if (
      next !== memory &&
      settled &&
      settled.outcome !== null &&
      settled.finishedAt !== null
    ) {
      setMemory(next);
      if (championship.activeStage !== null && settled.outcome !== null) {
        const stage = championship.activeStage;
        setChampionship(
          recordChampionshipStage(championship, {
            stage,
            rival: settled.rival,
            level: settled.level,
            outcome: settled.outcome,
            points: championshipScoreForStage(
              championship.season,
              stage,
              settled.outcome,
            ),
            margin: duelMargin(settled),
            buildId: championship.activeBuildId ?? "current",
            buildSignature:
              championship.activeBuildSignature ??
              JSON.stringify(settled.build),
            changedBuild:
              championship.stageResults.at(-1)?.buildSignature !== undefined &&
              championship.stageResults.at(-1)?.buildSignature !==
                championship.activeBuildSignature,
            finishedAt: settled.finishedAt,
          }),
        );
      }
    }
    setClock(clock);
  }, [championship, clock, memory, raceProgress?.done, selectedAttempt]);

  useEffect(() => {
    if (
      championship.activeStage === null ||
      !memory.active ||
      memory.active.outcome === null ||
      memory.active.finishedAt === null
    )
      return;
    const stage = championship.activeStage;
    setChampionship(
      recordChampionshipStage(championship, {
        stage,
        rival: memory.active.rival,
        level: memory.active.level,
        outcome: memory.active.outcome,
        points: championshipScoreForStage(
          championship.season,
          stage,
          memory.active.outcome,
        ),
        margin: duelMargin(memory.active),
        buildId: championship.activeBuildId ?? "current",
        buildSignature:
          championship.activeBuildSignature ??
          JSON.stringify(memory.active.build),
        changedBuild:
          championship.stageResults.at(-1)?.buildSignature !== undefined &&
          championship.stageResults.at(-1)?.buildSignature !==
            championship.activeBuildSignature,
        finishedAt: memory.active.finishedAt,
      }),
    );
  }, [championship, memory.active]);

  const selectRival = (rival: DuelRivalId) => {
    if (activeRace) return;
    setSelectedRival(rival);
    setSelectedLevel(1);
    setSetupOpen(false);
    if (rival === "ivo") setIvoDraft(createIvoDraft(state));
    if (rival === "mara") setMaraPolicy(MARA_POLICIES[1]!);
    setError(null);
    setRematchContest(null);
    if (memory.active) setMemory({ ...memory, active: null });
  };

  const start = (level = selectedLevel) => {
    setError(null);
    if (!selectedBuild) {
      setError("Choose a build before entering the duel.");
      return;
    }
    const result = startDuel(
      state,
      memory,
      selectedRival,
      level,
      Date.now(),
      selectedBuild.build,
      selectedRival === "mara"
        ? {
            ...(rematchContest ?? {
              quote: maraRule(level).quote,
              conditions: maraConditions(level),
            }),
            maraPolicy,
          }
        : (rematchContest ?? undefined),
    );
    if (result.error) {
      setError(result.error);
      return;
    }
    setSelectedLevel(level);
    setMemory(result.memory);
    setSetupOpen(false);
    setRematchContest(null);
    setClock(Date.now());
  };

  const startChampionshipStage = () => {
    const stage = championshipCurrentStage(championship);
    if (championship.status !== "ready" || stage >= CHAMPIONSHIP_ORDER.length) {
      setError("Finish the current championship season first.");
      return;
    }
    const rival = CHAMPIONSHIP_ORDER[stage]!;
    const level = championshipStageLevel(championship.season);
    const candidate = championshipSelectedBuild;
    if (!candidate) {
      setError("Choose a build before entering the championship.");
      return;
    }
    const baseMemory =
      memory.active?.outcome !== null && memory.active
        ? { ...memory, active: null }
        : memory;
    const started = startDuel(
      state,
      baseMemory,
      rival,
      level,
      Date.now(),
      candidate.build,
      {
        championship: true,
        seasonEffects: championshipSeasonEffects(championship.season),
      },
    );
    if (started.error) {
      setError(started.error);
      return;
    }
    const prepared = beginChampionshipStage(
      championship,
      stage,
      candidate.id,
      JSON.stringify(candidate.build),
    );
    if (prepared.error) {
      setError(prepared.error);
      return;
    }
    setError(null);
    setChampionship(prepared.memory);
    setMemory(started.memory);
    setSelectedRival(rival);
    setSelectedLevel(level);
    setSelectedBuildId(candidate.id);
    setChampionshipOpen(true);
    setSetupOpen(false);
    setClock(Date.now());
  };

  const startNextSeason = () => {
    setChampionship(startNextChampionshipSeason(championship));
    setMemory((current) => ({ ...current, active: null }));
    setError(null);
    setSelectedLevel(1);
  };

  const rematch = () => {
    if (memory.active?.outcome !== null && memory.active)
      setRematchContest({
        quote: memory.active.quote,
        conditions: memory.active.conditions,
        playerPrepBonus: memory.active.playerPrepBonus,
        budget: memory.active.budget,
        constraintKind: memory.active.constraintKind,
        rivalBuild: memory.active.rivalBuild,
        rivalSpend: memory.active.rivalSpend,
        quotes: memory.active.quotes,
        maraPolicy: memory.active.maraPolicy,
        maraRuleId: memory.active.maraRuleId,
        championship:
          memory.active.championship === true ||
          memory.active.seasonEffects !== undefined,
        seasonEffects: memory.active.seasonEffects,
      });
    setMemory({ ...memory, active: null });
    setError(null);
  };

  const nextLevel = () => {
    const next = Math.min(5, selectedLevel + 1) as DuelLevel;
    setMemory({ ...memory, active: null });
    setRematchContest(null);
    setSelectedLevel(next);
    setError(null);
  };

  const activeDefinition = selectedAttempt
    ? duelDefinition(selectedAttempt.rival)
    : selectedDefinition;
  const activeRival = selectedAttempt?.rival ?? selectedRival;
  const activeLevel = selectedAttempt?.level ?? selectedLevel;
  const activePlayerValue =
    raceProgress?.player ?? selectedAttempt?.playerMetric ?? 0;
  const activeRivalValue =
    raceProgress?.rival ?? selectedAttempt?.rivalMetric ?? 0;
  // Sana's signed net is the score, not a progress bar domain: a negative
  // opening job must not make one lane look complete. Both rivals advance
  // against the same twenty-step test sequence, so use attempts for the
  // visual race meter and keep the signed net in the score readout.
  const progressTarget = selectedAttempt ? DUEL_JOB_COUNT : 1;
  const playerProgress =
    selectedAttempt?.rival === "sana" ||
    selectedAttempt?.rival === "ivo" ||
    selectedAttempt?.rival === "mara"
      ? (raceProgress?.playerAttempts ?? 0)
      : (raceProgress?.playerSuccesses ?? 0);
  const rivalProgress =
    selectedAttempt?.rival === "sana" ||
    selectedAttempt?.rival === "ivo" ||
    selectedAttempt?.rival === "mara"
      ? (raceProgress?.rivalAttempts ?? 0)
      : (raceProgress?.rivalSuccesses ?? 0);
  const progressRange = Math.max(1, progressTarget);
  const progressPercent = Math.max(
    0,
    Math.min(100, (playerProgress / progressRange) * 100),
  );
  const rivalPercent = Math.max(
    0,
    Math.min(100, (rivalProgress / progressRange) * 100),
  );
  const canStart =
    !memory.active &&
    duelUnlocked(memory, selectedRival, selectedLevel) &&
    selectedBenchmark.eligible;
  const startButtonCopy = !duelUnlocked(memory, selectedRival, selectedLevel)
    ? `Locked · ${levelLabel(selectedLevel)}`
    : !selectedBenchmark.eligible
      ? selectedBenchmark.reason.includes("locked")
        ? `Unlock workload · ${levelLabel(selectedLevel)}`
        : `Fix build · ${levelLabel(selectedLevel)}`
      : `Start ${selectedDefinition.name} · ${levelLabel(selectedLevel)}`;
  const currentTrophy = memory.trophies[selectedRival];
  const selectedIsCleared =
    memory.clearedLevels[selectedRival].includes(selectedLevel);
  const prepPercent =
    Math.min(DUEL_REWARD_CAP, memory.rivalryPoints * DUEL_REWARD_PER_CLEAR) *
    100;
  const rewardCopy = selectedIsCleared
    ? selectedRival === "ivo"
      ? "Already cleared · budget trophy preserved · no campaign spend"
      : selectedRival === "mara"
        ? "Already cleared · reliability trophy preserved · no campaign spend"
        : memory.rivalryPoints >= DUEL_TOTAL_REWARDS
          ? `Already cleared · all 10 trophies claimed · reliability prep capped at +${DUEL_REWARD_CAP * 100}%`
          : `Already cleared · reliability prep +${prepPercent.toFixed(1)}% · ${memory.rivalryPoints}/10 trophies`
    : selectedRival === "ivo"
      ? "First clear · budget trophy · independent loaner catalog"
      : selectedRival === "mara"
        ? "First clear · reliability trophy · failure replay mastery"
        : memory.rivalryPoints >= DUEL_TOTAL_REWARDS
          ? `All 10 trophies claimed · reliability prep capped at +${DUEL_REWARD_CAP * 100}%`
          : `First clear · +0.5% reliability prep · ${memory.rivalryPoints}/10 trophies`;
  const currentBuild =
    selectedBuild?.build ?? selectedBenchmark.benchmark.build;
  const runtimeModule = currentBuild?.slots.find(
    (slot) => slot.slotId === "runtime",
  )?.moduleId;
  const buildLabel = currentBuild
    ? `${findHardware(currentBuild.hardwareId)?.name ?? currentBuild.hardwareId} · ${findModule(runtimeModule ?? "")?.shortName ?? "runtime"} · ${findLocalModelTier(currentBuild.modelTierId)?.shortName ?? currentBuild.modelTierId}`
    : "Unavailable";
  const analysis = analysisTarget ? duelAnalysis(analysisTarget) : null;
  const maraFailures = analysisTarget?.maraPlayerFailures ?? [];
  const selectedMaraFailure = maraFailures[failureIndex] ?? null;
  const replay = analysisTarget
    ? duelReplayPoint(analysisTarget, replayRatio)
    : null;
  const decisivePoint = analysisTarget
    ? duelDecisivePoint(analysisTarget)
    : null;
  const leadChanges = analysisTarget ? duelLeadChanges(analysisTarget) : [];
  const whatIfCandidates =
    analysisTarget?.rival === "ivo"
      ? [
          {
            id: "ivo-budget-draft",
            name: "Current budget draft",
            source: "tweak" as const,
            build: whatIfIvoDraft ?? analysisTarget.build,
          },
          ...buildCandidates,
        ]
      : buildCandidates;
  const whatIfBuild =
    whatIfCandidates.find((candidate) => candidate.id === whatIfBuildId) ??
    whatIfCandidates[0] ??
    null;
  const whatIfMaraMetrics =
    analysisTarget?.rival === "mara" && whatIfBuild
      ? maraBuildMetrics(state, whatIfBuild.build, analysisTarget.level)
      : [];
  const whatIfIvoProjection =
    analysisTarget?.rival === "ivo" && whatIfIvoDraft
      ? ivoBudgetProjection(state, analysisTarget.level, whatIfIvoDraft)
      : null;
  const whatIf =
    analysisTarget && whatIfBuild
      ? duelWhatIf(
          state,
          memory,
          analysisTarget,
          whatIfBuild.build,
          whatIfMaraPolicy,
        )
      : { attempt: null, error: "Choose an eligible build." };
  const projectedOutcome = (attempt: DuelAttempt | null) => {
    if (!attempt) return null;
    if (
      attempt.rival === "mara" &&
      attempt.maraPlayerCompleted !== undefined &&
      attempt.maraRivalCompleted !== undefined
    ) {
      return maraOutcome(
        {
          completed: attempt.maraPlayerCompleted,
          disqualified: attempt.maraPlayerDisqualified ?? false,
          score: attempt.playerMetric,
        },
        {
          completed: attempt.maraRivalCompleted,
          disqualified: attempt.maraRivalDisqualified ?? false,
          score: attempt.rivalMetric,
        },
      );
    }
    const margin = duelMargin(attempt);
    const epsilon =
      attempt.rival === "oren" || attempt.rival === "mara" ? 0.1 : 0.005;
    return Math.abs(margin) < epsilon ? "tied" : margin > 0 ? "won" : "lost";
  };
  const jumpToDecisive = () => {
    if (!analysisTarget || !decisivePoint) return;
    setReplayPlaying(false);
    setReplayRatio(
      decisivePoint.elapsedSeconds /
        Math.max(
          analysisTarget.playerDuration,
          analysisTarget.rivalDuration,
          0.001,
        ),
    );
  };
  const jumpToFailure = () => {
    if (!analysisTarget || !selectedMaraFailure) return;
    const failure = selectedMaraFailure;
    if (!failure) return;
    setReplayPlaying(false);
    setReplayRatio(
      failure.elapsedSeconds /
        Math.max(
          analysisTarget.playerDuration,
          analysisTarget.rivalDuration,
          0.001,
        ),
    );
  };
  const openAnalysis = (attempt: DuelAttempt | null) => {
    if (!attempt) return;
    setAnalysisTarget(attempt);
    setAnalysisOpen(true);
    setReplayPlaying(false);
    setWhatIfBuildId(attempt.rival === "ivo" ? "ivo-budget-draft" : "current");
    setWhatIfIvoDraft(attempt.rival === "ivo" ? attempt.build : null);
    setWhatIfMaraPolicy(attempt.maraPolicy ?? MARA_POLICIES[1]!);
    setWhatIfMaraView("policy");
    const failures = attempt.maraPlayerFailures ?? [];
    const nextFailureIndex =
      attempt.rival === "mara"
        ? Math.max(0, maraDecisiveFailureIndex(failures))
        : 0;
    setFailureIndex(nextFailureIndex);
    const selectedFailure = failures[nextFailureIndex];
    const replayDuration = Math.max(
      attempt.playerDuration,
      attempt.rivalDuration,
      0.001,
    );
    setReplayRatio(
      selectedFailure
        ? Math.min(
            1,
            Math.max(0, selectedFailure.elapsedSeconds / replayDuration),
          )
        : 1,
    );
    setAnalysisTab("replay");
  };
  const startRevenge = () => {
    if (!analysisTarget || !whatIf.attempt || !whatIfBuild) return;
    const result = startDuel(
      state,
      { ...memory, active: null },
      analysisTarget.rival,
      analysisTarget.level,
      Date.now(),
      whatIfBuild.build,
      {
        quote: analysisTarget.quote,
        conditions: analysisTarget.conditions,
        playerPrepBonus: analysisTarget.playerPrepBonus,
        budget: analysisTarget.budget,
        constraintKind: analysisTarget.constraintKind,
        rivalBuild: analysisTarget.rivalBuild,
        rivalSpend: analysisTarget.rivalSpend,
        quotes: analysisTarget.quotes,
        maraPolicy: whatIfMaraPolicy,
        maraRuleId: analysisTarget.maraRuleId,
        championship:
          analysisTarget.championship === true ||
          analysisTarget.seasonEffects !== undefined,
        seasonEffects: analysisTarget.seasonEffects,
      },
    );
    if (result.error) {
      setError(result.error);
      return;
    }
    setSelectedRival(analysisTarget.rival);
    setSelectedLevel(analysisTarget.level);
    setSelectedBuildId(whatIfBuild.id);
    setMemory(result.memory);
    setAnalysisOpen(false);
    setReplayPlaying(false);
    setClock(Date.now());
  };
  const recentResults = memory.results.slice().reverse().slice(0, 3);

  return (
    <section
      className={`rival-duels-panel${selectedRival === "mara" ? " mara-mode" : ""}${ivoEditorMode ? " ivo-editor-mode" : ""}${ivoResultMode ? " ivo-result-mode" : ""}${analysisOpen ? " analysis-open" : ""}${setupOpen ? " setup-open" : ""}${championshipOpen ? " championship-open" : ""}`}
      data-testid="rival-duels-panel"
    >
      <div className="rival-duels-heading">
        <div>
          <span className="eyebrow">Match board</span>
          <h3>{selectedDefinition.name} duel</h3>
        </div>
        <button
          type="button"
          className="rival-championship-toggle secondary-action"
          aria-expanded={championshipOpen}
          onClick={() => setChampionshipOpen((open) => !open)}
          data-testid="rival-championship-toggle"
        >
          <span className="counter" data-testid="duel-trophy-count">
            {memory.rivalryPoints} insight · {currentTrophy}{" "}
            {currentTrophy === 1 ? "trophy" : "trophies"}
          </span>
          <small>
            {championshipOpen
              ? "Hide"
              : championship.status === "complete"
                ? `Season ${championship.season} medal`
                : `${championship.stageResults.length}/4 stages`}
          </small>
        </button>
        <small className="rival-duel-record" data-testid="duel-record">
          <span>
            {stats.wins}W · {stats.losses}L · {stats.ties}T
          </span>
          <span className="rival-duel-record-detail">
            {stats.currentStreak > 0 ? ` · ${stats.currentStreak} streak` : ""}
            {bestMarginCopy(selectedRival, stats.bestWinMargin)}
          </span>
        </small>
        <details className="rival-duel-info">
          <summary
            aria-label="Rival duels info"
            data-testid="duel-info-record-toggle"
          >
            i
          </summary>
          <div>
            <strong>Equal test, useful result</strong>
            <p>
              Both lanes replay one locked quote and the same twenty job
              conditions. The result is a pure build comparison: no live queue,
              cash, or reputation changes.
            </p>
            <p data-testid="duel-info-record">
              {selectedDefinition.name} record ·{" "}
              {recordDetailCopy(selectedRival, stats)}
            </p>
          </div>
        </details>
      </div>
      {championshipOpen ? (
        <RivalChampionshipBoard
          state={state}
          duelMemory={memory}
          memory={championship}
          buildCandidates={championshipBuildCandidates}
          selectedBuildId={selectedBuildId}
          selectedBuild={championshipSelectedBuild}
          onBuildChange={(id) => {
            setSelectedBuildId(id);
            setError(null);
          }}
          onStartStage={startChampionshipStage}
          onNextSeason={startNextSeason}
          onUsePlan={(id) => {
            setSelectedBuildId(id);
            setError(null);
          }}
        />
      ) : null}
      {!analysisOpen && !activeRace ? (
        <div
          className="rival-duel-rivals"
          role="tablist"
          aria-label="Choose a rival"
        >
          {DUEL_DEFINITIONS.map((definition) => {
            const selected = definition.id === selectedRival && !activeRace;
            return (
              <button
                key={definition.id}
                type="button"
                role="tab"
                aria-selected={selected}
                className={selected ? "selected" : undefined}
                onClick={() => selectRival(definition.id)}
                disabled={activeRace}
                data-testid={`duel-rival-${definition.id}`}
              >
                <RelationshipPortrait
                  id={rivalRelationshipId[definition.id]}
                  size="compact"
                />
                <span>
                  <strong>{definition.name}</strong>
                  <small>{definition.role}</small>
                </span>
              </button>
            );
          })}
        </div>
      ) : null}
      {!activeRace && !analysisOpen ? (
        <div
          className="rival-duel-levels"
          role="group"
          aria-label={`${selectedDefinition.name} duel level`}
        >
          {([1, 2, 3, 4, 5] as DuelLevel[]).map((level) => {
            const unlocked = duelUnlocked(memory, selectedRival, level);
            const cleared = memory.clearedLevels[selectedRival].includes(level);
            return (
              <button
                key={level}
                type="button"
                className={level === selectedLevel ? "selected" : undefined}
                disabled={!unlocked}
                aria-label={`${levelLabel(level)}${cleared ? ", cleared" : unlocked ? "" : ", locked"}`}
                onClick={() => {
                  setSelectedLevel(level);
                  setSetupOpen(false);
                  setError(null);
                  setRematchContest(null);
                }}
                data-testid={`duel-level-${selectedRival}-${level}`}
              >
                {level}
                <small>{cleared ? "WIN" : unlocked ? "OPEN" : "LOCK"}</small>
              </button>
            );
          })}
        </div>
      ) : null}
      {!activeRace && !analysisOpen && ivoEditorMode ? (
        <button
          type="button"
          className="rival-duel-editor-switch"
          onClick={() => setSetupOpen((open) => !open)}
          data-testid="duel-editor-switch"
        >
          <span>
            {selectedDefinition.name} · {levelLabel(selectedLevel)}
          </span>
          <small>{setupOpen ? "Close" : "Change"}</small>
        </button>
      ) : null}
      {!activeRace && !analysisOpen && ivoResultMode ? (
        <button
          type="button"
          className="rival-duel-editor-switch rival-duel-result-switch"
          onClick={() => setSetupOpen((open) => !open)}
          data-testid="duel-result-context-switch"
        >
          <span>
            {selectedDefinition.name} · {levelLabel(selectedLevel)}
          </span>
          <small>{setupOpen ? "Close" : "Change"}</small>
        </button>
      ) : null}
      {activeRace && selectedAttempt ? (
        <div
          className="rival-duel-race"
          data-testid="duel-race"
          role="status"
          aria-live="polite"
        >
          <div className="rival-duel-race-head">
            <span className="eyebrow">
              {activeDefinition.name} · {levelLabel(activeLevel)}
            </span>
            <strong>
              {selectedAttempt.rival === "oren"
                ? "First to 20 successful"
                : selectedAttempt.rival === "mara"
                  ? `${maraRule(selectedAttempt.level).name} · deadline race`
                  : "20 attempts · net after cost"}
            </strong>
          </div>
          <div className="rival-duel-lane">
            <span
              className="rival-duel-player-avatar"
              role="img"
              aria-label="Your equipped rig"
              data-testid="duel-player-avatar"
            >
              <DecorativeGlyph>{glyphs.equipment.rig}</DecorativeGlyph>
            </span>
            <div className="rival-duel-lane-body">
              <div className="rival-duel-lane-topline">
                <span>You</span>
                <strong>
                  {duelDisplayMetric(selectedAttempt, activePlayerValue)}
                </strong>
              </div>
              <div
                className="rival-duel-meter"
                aria-label={`Your progress ${Math.round(progressPercent)} percent`}
              >
                <i style={{ width: `${progressPercent}%` }} />
              </div>
              <small>
                {raceProgress?.playerSuccesses ?? 0} successful ·{" "}
                {raceProgress?.playerAttempts ?? 0} attempts
              </small>
            </div>
          </div>
          <div className="rival-duel-lane rival">
            <RelationshipPortrait
              id={rivalRelationshipId[activeRival]}
              size="compact"
              expression="focused"
            />
            <div className="rival-duel-lane-body">
              <div className="rival-duel-lane-topline">
                <span>{activeDefinition.name}</span>
                <strong>
                  {duelDisplayMetric(selectedAttempt, activeRivalValue)}
                </strong>
              </div>
              <div
                className="rival-duel-meter"
                aria-label={`${activeDefinition.name} progress ${Math.round(rivalPercent)} percent`}
              >
                <i style={{ width: `${rivalPercent}%` }} />
              </div>
              <small>
                {raceProgress?.rivalSuccesses ?? 0} successful ·{" "}
                {raceProgress?.rivalAttempts ?? 0} attempts
              </small>
            </div>
          </div>
          <small>
            {selectedAttempt.rival === "ivo" && selectedAttempt.level === 5
              ? "Mixed workload sequence"
              : selectedAttempt.rival === "mara"
                ? `${selectedAttempt.maraPolicy ? maraPolicyLabel(selectedAttempt.maraPolicy) : "Policy locked"} · risk ${Math.round((selectedAttempt.maraPlayerRisk ?? 0) * 100)}%`
                : "Same workload"}{" "}
            · locked quote ${selectedAttempt.quote.toFixed(2)} ·{" "}
            {selectedAttempt.rival === "mara"
              ? `deadline ${selectedAttempt.maraDeadlineSeconds ?? "—"}s · shared sequence · `
              : "shared 20-job sequence · "}
            {Math.ceil(DUEL_RACE_SECONDS - (raceProgress?.elapsed ?? 0))}s
          </small>
        </div>
      ) : null}
      {finishedAttempt && !analysisOpen ? (
        <div
          className={`rival-duel-result ${finishedAttempt.outcome}`}
          data-testid="duel-result"
          role="status"
        >
          <span className="eyebrow">Round complete</span>
          <strong>{outcomeCopy(finishedAttempt.outcome)}</strong>
          <p>
            {activeDefinition.name} · {levelLabel(activeLevel)} ·{" "}
            {finishedAttempt.rival === "mara"
              ? `${finishedAttempt.maraPlayerCompleted ? "Completed" : "Objective missed"} · ${finishedAttempt.playerSuccesses}/${maraRule(finishedAttempt.level).jobs} deliveries · ${finishedAttempt.maraPlayerFailures?.filter((failure) => !failure.recovered).length ?? 0} failed · ${finishedAttempt.maraPlayerRecoveredFailures ?? 0} recovered`
              : finishedAttempt.rival === "oren"
                ? `${finishedAttempt.playerSuccesses}/${finishedAttempt.playerAttempts} vs ${finishedAttempt.rivalSuccesses}/${finishedAttempt.rivalAttempts} successful`
                : `${duelDisplayMetric(finishedAttempt, finishedAttempt.playerMetric)} vs ${duelDisplayMetric(finishedAttempt, finishedAttempt.rivalMetric)} · ${finishedAttempt.playerAttempts} attempts each`}
          </p>
          <small>
            {marginCopy(finishedAttempt)} ·{" "}
            {finishedAttempt.rival === "mara"
              ? `${finishedAttempt.maraPlayerRiskReason ?? "risk unavailable"} · risk ${Math.round((finishedAttempt.maraPlayerRisk ?? 0) * 100)}%`
              : `bottleneck: ${finishedAttempt.bottleneck}`}
          </small>
          {finishedAttempt.rival === "ivo" && finishedAttempt.rivalBuild ? (
            <details
              className="ivo-opponent-build"
              data-testid="ivo-opponent-build"
            >
              <summary>Inspect Ivo's build</summary>
              <small>
                {findHardware(finishedAttempt.rivalBuild.hardwareId)?.name ??
                  finishedAttempt.rivalBuild.hardwareId}{" "}
                · ${finishedAttempt.rivalSpend?.toFixed(0) ?? "—"} / $
                {finishedAttempt.budget ??
                  ivoBudgetRule(finishedAttempt.level).budget}{" "}
                ·{" "}
                {ivoConstraintShortLabel(
                  finishedAttempt.constraintKind ?? "max-profit",
                  finishedAttempt.budget ??
                    ivoBudgetRule(finishedAttempt.level).budget,
                )}
              </small>
              <small>
                {" · "}
                {finishedAttempt.rivalBuild.slots
                  .filter((slot) => slot.moduleId)
                  .map(
                    (slot) =>
                      findModule(slot.moduleId!)?.shortName ?? slot.moduleId,
                  )
                  .join(" · ")}
              </small>
            </details>
          ) : null}
          <div className="rival-duel-result-actions">
            <button
              type="button"
              className="secondary-action"
              onClick={() => openAnalysis(finishedAttempt)}
              data-testid="duel-analyze"
            >
              {finishedAttempt.rival === "mara"
                ? "Failure Replay"
                : "Analyze round"}
            </button>
            <button
              type="button"
              className="secondary-action"
              onClick={rematch}
              data-testid="duel-rematch"
            >
              Rematch
            </button>
            {onOpenBuildLab && finishedAttempt.rival !== "ivo" ? (
              <button
                type="button"
                className="secondary-action"
                onClick={onOpenBuildLab}
                data-testid="duel-open-build-lab"
              >
                Tune build in Build Lab
              </button>
            ) : null}
            {finishedAttempt.outcome === "won" &&
            activeLevel < 5 &&
            duelUnlocked(
              memory,
              activeRival,
              (activeLevel + 1) as DuelLevel,
            ) ? (
              <button
                type="button"
                className="primary-action"
                onClick={nextLevel}
                data-testid="duel-next-level"
              >
                Next level
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
      {analysisOpen && analysisTarget && analysis && replay && decisivePoint ? (
        <section
          className="rival-duel-analysis"
          data-testid="duel-analysis"
          aria-label="Duel analysis"
        >
          <div className="rival-duel-analysis-heading">
            <div>
              <span className="eyebrow">Round analysis</span>
              <strong>
                {duelDefinition(analysisTarget.rival).name} ·{" "}
                {levelLabel(analysisTarget.level)}
              </strong>
            </div>
            <button
              type="button"
              className="secondary-action"
              onClick={() => {
                setAnalysisOpen(false);
                setReplayPlaying(false);
              }}
              data-testid="duel-analysis-close"
            >
              Close
            </button>
          </div>
          <div
            className="rival-duel-analysis-tabs"
            role="tablist"
            aria-label="Analysis views"
          >
            {(["replay", "breakdown", "whatif"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={analysisTab === tab}
                className={analysisTab === tab ? "selected" : undefined}
                onClick={() => setAnalysisTab(tab)}
                data-testid={`duel-analysis-tab-${tab}`}
              >
                {tab === "whatif"
                  ? "What If"
                  : tab === "replay"
                    ? "Replay"
                    : "Breakdown"}
              </button>
            ))}
          </div>
          {analysisTab === "replay" ? (
            <div className="rival-duel-replay" data-testid="duel-replay">
              <div className="rival-duel-replay-head">
                <strong>
                  Replay ·{" "}
                  {replay.leader === "player"
                    ? "You lead"
                    : replay.leader === "rival"
                      ? `${duelDefinition(analysisTarget.rival).name} leads`
                      : "Tie"}
                </strong>
                <small data-testid="duel-replay-clock">
                  {replay.elapsedSeconds.toFixed(1)}s
                </small>
              </div>
              <div
                className="rival-duel-replay-scores"
                data-testid="duel-replay-scores"
              >
                <span>
                  You {duelDisplayMetric(analysisTarget, replay.player)}
                </span>
                <span>
                  {duelDefinition(analysisTarget.rival).name}{" "}
                  {duelDisplayMetric(analysisTarget, replay.rival)}
                </span>
              </div>
              <div className="rival-duel-replay-bars">
                <span>
                  <b>You</b>
                  <i
                    style={{
                      width: `${replayBarPercent(analysisTarget, replay, "player")}%`,
                    }}
                  />
                </span>
                <span className="rival">
                  <b>{duelDefinition(analysisTarget.rival).name}</b>
                  <i
                    style={{
                      width: `${replayBarPercent(analysisTarget, replay, "rival")}%`,
                    }}
                  />
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={replayRatio}
                onChange={(event) => {
                  setReplayPlaying(false);
                  setReplayRatio(Number(event.target.value));
                }}
                aria-label="Scrub duel replay"
                data-testid="duel-replay-scrubber"
              />
              {analysisTarget.rival === "mara" ? (
                <div
                  className="rival-duel-replay-actions mara-replay-actions"
                  data-testid="duel-replay-actions"
                >
                  <button
                    type="button"
                    className="secondary-action"
                    onClick={jumpToDecisive}
                    title={`Jump replay to decisive event at ${analysis.decisiveAtSeconds.toFixed(1)}s`}
                    data-testid="duel-replay-decisive"
                  >
                    Decisive
                  </button>
                  {selectedMaraFailure ? (
                    <button
                      type="button"
                      className="secondary-action"
                      onClick={jumpToFailure}
                      title="Jump replay to selected Mara failure"
                      data-testid="mara-jump-failure"
                    >
                      Jump failure
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className="secondary-action"
                    onClick={() => {
                      if (replayRatio >= 1) setReplayRatio(0);
                      setReplayPlaying((playing) => !playing);
                    }}
                    title={
                      replayPlaying
                        ? "Pause replay"
                        : replayRatio >= 1
                          ? "Play replay"
                          : "Resume replay"
                    }
                    data-testid="duel-replay-toggle"
                  >
                    {replayPlaying
                      ? "Pause"
                      : replayRatio >= 1
                        ? "Play"
                        : "Resume"}
                  </button>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    className="secondary-action"
                    onClick={jumpToDecisive}
                    data-testid="duel-replay-decisive"
                  >
                    Decisive · {analysis.decisiveAtSeconds.toFixed(1)}s
                  </button>
                  <button
                    type="button"
                    className="secondary-action"
                    onClick={() => {
                      if (replayRatio >= 1) setReplayRatio(0);
                      setReplayPlaying((playing) => !playing);
                    }}
                    data-testid="duel-replay-toggle"
                  >
                    {replayPlaying
                      ? "Pause replay"
                      : replayRatio >= 1
                        ? "Play replay"
                        : "Resume replay"}
                  </button>
                </>
              )}
              {analysisTarget.rival === "mara" ? (
                <small
                  className="mara-replay-final"
                  data-testid="mara-replay-final"
                >
                  Final objective · You {analysisTarget.playerSuccesses}/
                  {maraRule(analysisTarget.level).jobs} deliveries · score{" "}
                  {analysisTarget.playerMetric.toFixed(0)} · Mara{" "}
                  {analysisTarget.rivalSuccesses}/
                  {maraRule(analysisTarget.level).jobs} deliveries · score{" "}
                  {analysisTarget.rivalMetric.toFixed(0)}
                </small>
              ) : null}
              {analysisTarget.rival === "mara" && selectedMaraFailure ? (
                <div
                  className="mara-failure-replay"
                  data-testid="mara-failure-replay"
                >
                  <div className="mara-failure-navigation">
                    <button
                      type="button"
                      className="secondary-action"
                      disabled={failureIndex <= 0}
                      onClick={() => {
                        const next = Math.max(0, failureIndex - 1);
                        setFailureIndex(next);
                        setReplayPlaying(false);
                        setReplayRatio(
                          maraFailures[next]!.elapsedSeconds /
                            Math.max(
                              analysisTarget.playerDuration,
                              analysisTarget.rivalDuration,
                              0.001,
                            ),
                        );
                      }}
                      aria-label="Previous Mara failure"
                      data-testid="mara-failure-prev"
                    >
                      ‹
                    </button>
                    <select
                      value={failureIndex}
                      onChange={(event) => {
                        const next = Number(event.target.value);
                        setFailureIndex(next);
                        setReplayPlaying(false);
                        setReplayRatio(
                          maraFailures[next]!.elapsedSeconds /
                            Math.max(
                              analysisTarget.playerDuration,
                              analysisTarget.rivalDuration,
                              0.001,
                            ),
                        );
                      }}
                      aria-label="Select Mara failure"
                      data-testid="mara-failure-select"
                    >
                      {maraFailures.map((failure, index) => (
                        <option
                          key={`${failure.jobIndex}-${index}`}
                          value={index}
                        >
                          Failure {index + 1} · job {failure.jobIndex + 1} ·{" "}
                          {failure.cause}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="secondary-action"
                      disabled={failureIndex >= maraFailures.length - 1}
                      onClick={() => {
                        const next = Math.min(
                          maraFailures.length - 1,
                          failureIndex + 1,
                        );
                        setFailureIndex(next);
                        setReplayPlaying(false);
                        setReplayRatio(
                          maraFailures[next]!.elapsedSeconds /
                            Math.max(
                              analysisTarget.playerDuration,
                              analysisTarget.rivalDuration,
                              0.001,
                            ),
                        );
                      }}
                      aria-label="Next Mara failure"
                      data-testid="mara-failure-next"
                    >
                      ›
                    </button>
                  </div>
                  <strong>
                    Failure {failureIndex + 1}/{maraFailures.length} · job{" "}
                    {selectedMaraFailure.jobIndex + 1} ·{" "}
                    {selectedMaraFailure.cause}
                  </strong>
                  <small>
                    {selectedMaraFailure.workloadId} ·{" "}
                    {maraFailureCopy(
                      selectedMaraFailure,
                      analysisTarget.maraPlayerMetrics ?? [],
                    )}{" "}
                    · {selectedMaraFailure.verificationSeconds.toFixed(1)}s
                    verification ·{" "}
                    <span data-testid="mara-failure-elapsed">
                      {selectedMaraFailure.elapsedSeconds.toFixed(1)}s
                    </span>{" "}
                    / {selectedMaraFailure.deadlineSeconds}s deadline
                  </small>
                </div>
              ) : null}
              <small>
                {leadChanges.length > 0
                  ? `${leadChanges.length} overtake${leadChanges.length === 1 ? "" : "s"} · ${analysis.decisiveLead}`
                  : `No overtakes · ${analysis.decisiveLead}`}
              </small>
            </div>
          ) : null}
          {analysisTab === "breakdown" ? (
            <div className="rival-duel-breakdown" data-testid="duel-breakdown">
              <span className="eyebrow">Performance breakdown</span>
              <div className="rival-duel-breakdown-grid">
                <strong>Metric</strong>
                <strong>You</strong>
                <strong>{duelDefinition(analysisTarget.rival).name}</strong>
                <span>Time</span>
                <span>{analysis.playerDuration.toFixed(1)}s</span>
                <span>{analysis.rivalDuration.toFixed(1)}s</span>
                <span>Failures</span>
                <span>
                  {analysis.playerFailures} ·{" "}
                  {analysis.playerFailureTime.toFixed(1)}s lost
                </span>
                <span>
                  {analysis.rivalFailures} ·{" "}
                  {analysis.rivalFailureTime.toFixed(1)}s lost
                </span>
                <span>Gross</span>
                <span>${analysis.playerGross.toFixed(2)}</span>
                <span>${analysis.rivalGross.toFixed(2)}</span>
                <span>Cost</span>
                <span>${analysis.playerCost.toFixed(2)}</span>
                <span>${analysis.rivalCost.toFixed(2)}</span>
                <span>Net</span>
                <span>${analysis.playerNet.toFixed(2)}</span>
                <span>${analysis.rivalNet.toFixed(2)}</span>
              </div>
              <small>
                {analysis.decisiveLead} · {analysis.leadChanges} lead changes ·
                bottleneck: {analysisTarget.bottleneck}
              </small>
              <small data-testid="duel-analysis-action">
                {analysisActionCopy(analysisTarget, analysis)}
              </small>
              {analysisTarget.rival === "mara" ? (
                <small data-testid="mara-breakdown">
                  {maraPolicyLabel(
                    analysisTarget.maraPolicy ?? MARA_POLICIES[1]!,
                  )}{" "}
                  ·{" "}
                  {analysisTarget.maraPlayerCompleted
                    ? "completed"
                    : "objective missed"}{" "}
                  · risk{" "}
                  {Math.round((analysisTarget.maraPlayerRisk ?? 0) * 100)}% ·{" "}
                  {analysisTarget.maraPlayerFailures?.filter(
                    (failure) => !failure.recovered,
                  ).length ?? 0}{" "}
                  failed · {analysisTarget.maraPlayerRecoveredFailures ?? 0}{" "}
                  recovered ·{" "}
                  {analysisTarget.maraPlayerRiskReason ?? "risk unavailable"}
                </small>
              ) : null}
              <small
                className="visually-hidden"
                data-testid="duel-analysis-recommendation"
              >
                {recommendationCopy(analysisTarget, analysis)}
              </small>
            </div>
          ) : null}
          {analysisTab === "whatif" ? (
            <div className="rival-duel-what-if" data-testid="duel-what-if">
              <div className="rival-duel-analysis-heading">
                <strong>What if?</strong>
                {analysisTarget.rival === "mara" ? (
                  <div
                    className="mara-what-if-view-switch"
                    role="tablist"
                    aria-label="What If editor"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={whatIfMaraView === "policy"}
                      className={
                        whatIfMaraView === "policy" ? "selected" : undefined
                      }
                      onClick={() => setWhatIfMaraView("policy")}
                      data-testid="mara-what-if-policy"
                    >
                      Policy
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={whatIfMaraView === "build"}
                      className={
                        whatIfMaraView === "build" ? "selected" : undefined
                      }
                      onClick={() => setWhatIfMaraView("build")}
                      data-testid="mara-what-if-build-view"
                    >
                      Build
                    </button>
                  </div>
                ) : (
                  <small>Estimate only · same locked sequence</small>
                )}
              </div>
              <small data-testid="duel-what-if-lock">
                Locked quote ${analysisTarget.quote.toFixed(2)} ·{" "}
                {analysisTarget.rival === "mara"
                  ? maraRule(analysisTarget.level).jobs + " deliveries"
                  : "20 conditions"}{" "}
                · prep +{(analysisTarget.playerPrepBonus * 100).toFixed(1)}%
                held constant
                {analysisTarget.rival === "ivo" && analysisTarget.level === 5
                  ? " · mixed workloads"
                  : ""}
              </small>
              {analysisTarget.rival === "mara" &&
              whatIfMaraView === "policy" ? (
                <MaraPolicyEditor
                  level={analysisTarget.level}
                  policy={whatIfMaraPolicy}
                  metrics={whatIfMaraMetrics}
                  compact
                  onChange={setWhatIfMaraPolicy}
                />
              ) : null}
              {analysisTarget.rival === "mara" && whatIfMaraView === "build" ? (
                <select
                  value={whatIfBuild?.id ?? ""}
                  onChange={(event) => setWhatIfBuildId(event.target.value)}
                  aria-label="Choose What If build"
                  data-testid="duel-what-if-build"
                >
                  {whatIfCandidates.map((candidate) => (
                    <option
                      key={candidate.id}
                      value={candidate.id}
                      disabled={
                        !duelBuildBenchmark(
                          state,
                          analysisTarget.rival,
                          analysisTarget.level,
                          candidate.build,
                        ).eligible
                      }
                    >
                      {candidate.name} · {candidate.source}
                    </option>
                  ))}
                </select>
              ) : null}
              {analysisTarget.rival !== "mara" &&
              analysisTarget.rival === "ivo" &&
              whatIfIvoDraft &&
              whatIfIvoProjection ? (
                <div data-testid="duel-what-if-build">
                  <IvoBudgetEditor
                    state={state}
                    level={analysisTarget.level}
                    draft={whatIfIvoDraft}
                    projection={whatIfIvoProjection}
                    compact
                    onChange={(build) => {
                      setWhatIfIvoDraft(build);
                      setWhatIfBuildId("ivo-budget-draft");
                    }}
                  />
                </div>
              ) : analysisTarget.rival !== "mara" ? (
                <select
                  value={whatIfBuild?.id ?? ""}
                  onChange={(event) => setWhatIfBuildId(event.target.value)}
                  aria-label="Choose What If build"
                  data-testid="duel-what-if-build"
                >
                  {whatIfCandidates.map((candidate) => (
                    <option
                      key={candidate.id}
                      value={candidate.id}
                      disabled={
                        !duelBuildBenchmark(
                          state,
                          analysisTarget.rival,
                          analysisTarget.level,
                          candidate.build,
                        ).eligible
                      }
                    >
                      {candidate.name} · {candidate.source}
                    </option>
                  ))}
                </select>
              ) : null}
              {whatIf.attempt ? (
                <div
                  className="rival-duel-what-if-comparison"
                  data-testid="duel-what-if-comparison"
                >
                  <div className="rival-duel-what-if-metric original">
                    <span>Original: {analysisTarget.outcome ?? "settled"}</span>
                    <strong>{signedMarginCopy(analysisTarget)}</strong>
                    <small>locked margin</small>
                  </div>
                  <div className="rival-duel-what-if-metric projected">
                    <span>Projected {projectedOutcome(whatIf.attempt)}</span>
                    <strong>{signedMarginCopy(whatIf.attempt)}</strong>
                    <small>same rival</small>
                  </div>
                  <div className="rival-duel-what-if-metric delta">
                    <span>Delta:</span>
                    <strong>
                      {marginDeltaCopy(
                        analysisTarget.rival,
                        duelMargin(whatIf.attempt) - duelMargin(analysisTarget),
                      )}
                    </strong>
                    <small>margin change</small>
                  </div>
                </div>
              ) : null}
              {whatIf.error ? <p>{whatIf.error}</p> : null}
              <small data-testid="duel-what-if-recommendation">
                {recommendationCopy(analysisTarget, analysis, whatIf.attempt)}
              </small>
              <button
                type="button"
                className="primary-action"
                disabled={!whatIf.attempt}
                onClick={startRevenge}
                data-testid="duel-revenge"
              >
                Revenge with this build
              </button>
            </div>
          ) : null}
        </section>
      ) : null}
      {!memory.active && !analysisOpen ? (
        <>
          {selectedRival === "ivo" && ivoProjection ? (
            <IvoBudgetEditor
              state={state}
              level={selectedLevel}
              draft={ivoDraft}
              projection={ivoProjection}
              onChange={(build) => {
                setIvoDraft(build);
                setError(null);
              }}
            />
          ) : (
            <label className="rival-duel-build-picker">
              <span>Enter with</span>
              <select
                value={selectedBuild?.id ?? ""}
                onChange={(event) => {
                  setSelectedBuildId(event.target.value);
                  setError(null);
                }}
                aria-label="Choose duel build"
                data-testid="duel-build-select"
              >
                {buildCandidates.map((candidate) => {
                  const eligibility = duelBuildBenchmark(
                    state,
                    selectedRival,
                    selectedLevel,
                    candidate.build,
                  );
                  return (
                    <option
                      key={candidate.id}
                      value={candidate.id}
                      disabled={!eligibility.eligible}
                    >
                      {candidate.name} · {candidate.source}
                      {!eligibility.eligible ? " · unavailable" : ""}
                    </option>
                  );
                })}
              </select>
            </label>
          )}
          {selectedRival === "mara" ? (
            <MaraPolicyEditor
              level={selectedLevel}
              policy={maraPolicy}
              metrics={
                selectedBuild
                  ? maraBuildMetrics(state, selectedBuild.build, selectedLevel)
                  : []
              }
              onChange={(next) => {
                setMaraPolicy(next);
                setError(null);
              }}
            />
          ) : null}
          {selectedRival !== "ivo" ? (
            <div className="rival-duel-objective">
              <RelationshipPortrait
                id={rivalRelationshipId[selectedRival]}
                size="compact"
              />
              <div>
                <strong>{selectedDefinition.objective}</strong>
                <small className="rival-duel-build-meta">
                  {selectedBuild?.source ?? "current"} · {buildLabel} ·{" "}
                  {selectedBenchmark.eligible
                    ? "ready"
                    : selectedBenchmark.reason}
                </small>
                <small className="rival-duel-reward">{rewardCopy}</small>
              </div>
            </div>
          ) : null}
          <button
            type="button"
            className="primary-action rival-duel-start"
            disabled={!canStart}
            onClick={() => start()}
            data-testid="duel-start"
          >
            {startButtonCopy}
          </button>
          {onOpenBuildLab && selectedRival !== "ivo" ? (
            <button
              type="button"
              className="secondary-action rival-duel-lab-link"
              onClick={onOpenBuildLab}
              data-testid="duel-open-build-lab"
            >
              Tune or save a build in Build Lab
            </button>
          ) : null}
        </>
      ) : null}
      {error ? (
        <p className="rival-duel-error" role="alert">
          {error}
        </p>
      ) : null}
      {recentResults.length > 0 && !memory.active ? (
        <div className="rival-duel-history" aria-label="Recent duel results">
          <span className="eyebrow">Recent rounds</span>
          <div className="rival-duel-history-list">
            {recentResults.map((result, index) => {
              const attempt = duelAttemptFromResult(result);
              return (
                <button
                  key={`${result.finishedAt}-${index}`}
                  type="button"
                  onClick={() => openAnalysis(attempt)}
                  disabled={!attempt}
                  data-testid={`duel-history-result${index === 0 ? "" : `-${index}`}`}
                >
                  {duelDefinition(result.rival).name} L{result.level} ·{" "}
                  {result.outcome}
                  <small>{attempt ? "Analyze" : "Legacy record"}</small>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </section>
  );
}
