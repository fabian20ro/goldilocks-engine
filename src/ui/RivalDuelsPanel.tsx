import { useEffect, useMemo, useState } from "react";
import {
  findHardware,
  findLocalModelTier,
  findModule,
} from "../simulation/catalog";
import type { SimulationState } from "../simulation/types";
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
  duelAnalysis,
  duelAttemptFromResult,
  duelDecisivePoint,
  duelLeadChanges,
  duelReplayPoint,
  duelStats,
  duelWhatIf,
  type DuelLevel,
  type DuelAnalysis,
  type DuelAttempt,
  type DuelBuildOption,
  type DuelContestLock,
  type DuelMemory,
  type DuelRivalId,
  type DuelReplayPoint,
  type DuelStats,
} from "./rivalDuels";

const rivalRelationshipId: Record<DuelRivalId, "oren-rival" | "sana-creator"> =
  {
    oren: "oren-rival",
    sana: "sana-creator",
  };

function levelLabel(level: DuelLevel): string {
  return `Level ${level}`;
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
  return `${margin >= 0 ? "+" : "−"}$${Math.abs(margin).toFixed(2)} net margin`;
}

function signedMarginCopy(attempt: DuelAttempt): string {
  const margin = duelMargin(attempt);
  const sign = margin >= 0 ? "+" : "−";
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
        : `best +$${stats.bestWinMargin.toFixed(2)}`;
  return `${stats.wins} wins · ${stats.losses} losses · ${stats.ties} ties · ${streak} · ${best}`;
}

function bestMarginCopy(rival: DuelRivalId, margin: number | null): string {
  if (margin === null) return "";
  return rival === "oren"
    ? ` · best +${margin.toFixed(1)}s`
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
    return attempt.rival === "oren"
      ? "Action · raise compute allocation to cut time"
      : `Action · cut $${Math.abs(analysis.finalMargin).toFixed(2)} operating cost to improve net`;
  }
  return attempt.rival === "oren"
    ? `Action · this build beats Oren by ${analysis.finalMargin.toFixed(1)}s`
    : `Action · this build nets +$${analysis.finalMargin.toFixed(2)} vs Sana`;
}

function marginDeltaCopy(rival: DuelRivalId, delta: number): string {
  const sign = delta >= 0 ? "+" : "−";
  return rival === "oren"
    ? `${sign}${Math.abs(delta).toFixed(1)}s`
    : `${sign}$${Math.abs(delta).toFixed(2)}`;
}

function recommendationCopy(
  attempt: DuelAttempt,
  analysis: DuelAnalysis,
  projected: DuelAttempt | null = null,
): string {
  if (projected) {
    const projectedMargin = duelMargin(projected);
    const epsilon = projected.rival === "oren" ? 0.1 : 0.005;
    if (projected.rival === "oren") {
      if (projectedMargin > epsilon) {
        return `Recommendation · this build beats Oren by ${projectedMargin.toFixed(1)}s`;
      }
      return Math.abs(projectedMargin) <= epsilon
        ? "Recommendation · raise compute allocation to break the tie"
        : "Recommendation · raise compute allocation to cut time";
    }
    if (projectedMargin > epsilon) {
      return `Recommendation · this build nets +$${projectedMargin.toFixed(2)} vs Sana`;
    }
    return Math.abs(projectedMargin) <= epsilon
      ? "Recommendation · cut operating cost to break the tie"
      : "Recommendation · cut operating cost to improve net";
  }
  if (analysis.playerFailures > 0) {
    return `Recommendation · reduce ${analysis.playerFailures} failure${analysis.playerFailures === 1 ? "" : "s"}; target up to ${analysis.playerFailureTime.toFixed(1)}s retry time`;
  }
  const costDelta = analysis.playerCost - analysis.rivalCost;
  if (attempt.rival === "sana" && costDelta > 0) {
    return `Recommendation · cut $${costDelta.toFixed(2)} operating cost before throughput`;
  }
  if (analysis.finalMargin < 0) {
    return attempt.rival === "oren"
      ? "Recommendation · raise compute allocation to cut time"
      : `Recommendation · cut $${Math.abs(analysis.finalMargin).toFixed(2)} operating cost to improve net`;
  }
  return attempt.rival === "oren"
    ? `Recommendation · this build beats Oren by ${analysis.finalMargin.toFixed(1)}s`
    : `Recommendation · this build nets +$${analysis.finalMargin.toFixed(2)} vs Sana`;
}

function replayBarPercent(
  attempt: DuelAttempt,
  replay: DuelReplayPoint,
  lane: "player" | "rival",
): number {
  const value =
    attempt.rival === "sana"
      ? lane === "player"
        ? replay.playerAttempts
        : replay.rivalAttempts
      : lane === "player"
        ? replay.player
        : replay.rival;
  const target =
    attempt.rival === "sana"
      ? DUEL_JOB_COUNT
      : lane === "player"
        ? attempt.playerMetric
        : attempt.rivalMetric;
  return Math.max(0, Math.min(100, (value / Math.max(1, target)) * 100));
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
  const [selectedRival, setSelectedRival] = useState<DuelRivalId>(
    () => memory.active?.rival ?? "oren",
  );
  const [selectedLevel, setSelectedLevel] = useState<DuelLevel>(
    () => memory.active?.level ?? 1,
  );
  const [clock, setClock] = useState(() => Date.now());
  const [error, setError] = useState<string | null>(null);
  const [selectedBuildId, setSelectedBuildId] = useState("current");
  const [rematchContest, setRematchContest] = useState<DuelContestLock | null>(
    () =>
      memory.active?.outcome !== null && memory.active
        ? {
            quote: memory.active.quote,
            conditions: memory.active.conditions,
            playerPrepBonus: memory.active.playerPrepBonus,
          }
        : null,
  );
  const [analysisTarget, setAnalysisTarget] = useState<DuelAttempt | null>(
    null,
  );
  const [analysisOpen, setAnalysisOpen] = useState(false);
  const [replayRatio, setReplayRatio] = useState(1);
  const [replayPlaying, setReplayPlaying] = useState(false);
  const [whatIfBuildId, setWhatIfBuildId] = useState("current");
  const [analysisTab, setAnalysisTab] = useState<
    "replay" | "breakdown" | "whatif"
  >("replay");

  const selectedDefinition = duelDefinition(selectedRival);
  const selectedAttempt = memory.active;
  const buildCandidates = useMemo(
    () => duelBuildCandidates(state, duelPresets, memory),
    [duelPresets, memory, state],
  );
  const selectedBuild =
    buildCandidates.find((candidate) => candidate.id === selectedBuildId) ??
    buildCandidates[0] ??
    null;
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
  const raceProgress = selectedAttempt
    ? duelProgress(selectedAttempt, clock)
    : null;
  const activeRace = selectedAttempt?.outcome === null;
  const finishedAttempt =
    selectedAttempt?.outcome !== null ? selectedAttempt : null;
  const stats = duelStats(memory, selectedRival);

  useEffect(() => {
    persistDuelMemory(memory);
  }, [memory]);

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
    setMemory(next);
    setClock(clock);
  }, [clock, memory, raceProgress?.done, selectedAttempt]);

  const selectRival = (rival: DuelRivalId) => {
    if (activeRace) return;
    setSelectedRival(rival);
    setSelectedLevel(1);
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
      rematchContest ?? undefined,
    );
    if (result.error) {
      setError(result.error);
      return;
    }
    setSelectedLevel(level);
    setMemory(result.memory);
    setRematchContest(null);
    setClock(Date.now());
  };

  const rematch = () => {
    if (memory.active?.outcome !== null && memory.active)
      setRematchContest({
        quote: memory.active.quote,
        conditions: memory.active.conditions,
        playerPrepBonus: memory.active.playerPrepBonus,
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
    selectedAttempt?.rival === "sana"
      ? (raceProgress?.playerAttempts ?? 0)
      : (raceProgress?.playerSuccesses ?? 0);
  const rivalProgress =
    selectedAttempt?.rival === "sana"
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
  const currentTrophy = memory.trophies[selectedRival];
  const selectedIsCleared =
    memory.clearedLevels[selectedRival].includes(selectedLevel);
  const prepPercent =
    Math.min(DUEL_REWARD_CAP, memory.rivalryPoints * DUEL_REWARD_PER_CLEAR) *
    100;
  const rewardCopy = selectedIsCleared
    ? memory.rivalryPoints >= DUEL_TOTAL_REWARDS
      ? `Already cleared · all 10 trophies claimed · reliability prep capped at +${DUEL_REWARD_CAP * 100}%`
      : `Already cleared · reliability prep +${prepPercent.toFixed(1)}% · ${memory.rivalryPoints}/10 trophies`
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
  const replay = analysisTarget
    ? duelReplayPoint(analysisTarget, replayRatio)
    : null;
  const decisivePoint = analysisTarget
    ? duelDecisivePoint(analysisTarget)
    : null;
  const leadChanges = analysisTarget ? duelLeadChanges(analysisTarget) : [];
  const whatIfBuild =
    buildCandidates.find((candidate) => candidate.id === whatIfBuildId) ??
    buildCandidates[0] ??
    null;
  const whatIf =
    analysisTarget && whatIfBuild
      ? duelWhatIf(state, memory, analysisTarget, whatIfBuild.build)
      : { attempt: null, error: "Choose an eligible build." };
  const projectedOutcome = (attempt: DuelAttempt | null) => {
    if (!attempt) return null;
    const margin = duelMargin(attempt);
    const epsilon = attempt.rival === "oren" ? 0.1 : 0.005;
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
  const openAnalysis = (attempt: DuelAttempt | null) => {
    if (!attempt) return;
    setAnalysisTarget(attempt);
    setAnalysisOpen(true);
    setReplayRatio(1);
    setReplayPlaying(false);
    setWhatIfBuildId("current");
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
    <section className="rival-duels-panel" data-testid="rival-duels-panel">
      <div className="rival-duels-heading">
        <div>
          <span className="eyebrow">Match board</span>
          <h3>{selectedDefinition.name} duel</h3>
        </div>
        <span className="counter" data-testid="duel-trophy-count">
          {memory.rivalryPoints} insight · {currentTrophy}{" "}
          {currentTrophy === 1 ? "trophy" : "trophies"}
        </span>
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
            Same workload · locked quote ${selectedAttempt.quote.toFixed(2)} ·{" "}
            shared 20-job sequence ·{" "}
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
            {finishedAttempt.rival === "oren"
              ? `${finishedAttempt.playerSuccesses}/${finishedAttempt.playerAttempts} vs ${finishedAttempt.rivalSuccesses}/${finishedAttempt.rivalAttempts} successful`
              : `${duelDisplayMetric(finishedAttempt, finishedAttempt.playerMetric)} vs ${duelDisplayMetric(finishedAttempt, finishedAttempt.rivalMetric)} · ${finishedAttempt.playerAttempts} attempts each`}
          </p>
          <small>
            {marginCopy(finishedAttempt)} · bottleneck:{" "}
            {finishedAttempt.bottleneck}
          </small>
          <div className="rival-duel-result-actions">
            <button
              type="button"
              className="secondary-action"
              onClick={() => openAnalysis(finishedAttempt)}
              data-testid="duel-analyze"
            >
              Analyze round
            </button>
            <button
              type="button"
              className="secondary-action"
              onClick={rematch}
              data-testid="duel-rematch"
            >
              Rematch
            </button>
            {onOpenBuildLab ? (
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
                <small>Estimate only · same locked sequence</small>
              </div>
              <small data-testid="duel-what-if-lock">
                Locked quote ${analysisTarget.quote.toFixed(2)} · 20 conditions
                · prep +{(analysisTarget.playerPrepBonus * 100).toFixed(1)}%
                held constant
              </small>
              <select
                value={whatIfBuild?.id ?? ""}
                onChange={(event) => setWhatIfBuildId(event.target.value)}
                aria-label="Choose What If build"
                data-testid="duel-what-if-build"
              >
                {buildCandidates.map((candidate) => (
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
          <button
            type="button"
            className="primary-action rival-duel-start"
            disabled={!canStart}
            onClick={() => start()}
            data-testid="duel-start"
          >
            Start {selectedDefinition.name} · {levelLabel(selectedLevel)}
          </button>
          {onOpenBuildLab ? (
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
