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
  type DuelLevel,
  type DuelBuildOption,
  type DuelContestLock,
  type DuelMemory,
  type DuelRivalId,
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
        ? { quote: memory.active.quote, conditions: memory.active.conditions }
        : null,
  );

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
  const latestResult = memory.results.at(-1);

  useEffect(() => {
    persistDuelMemory(memory);
  }, [memory]);

  useEffect(() => {
    if (!activeRace) return;
    const timer = window.setInterval(() => setClock(Date.now()), 120);
    return () => window.clearInterval(timer);
  }, [activeRace]);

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
        <details className="rival-duel-info">
          <summary aria-label="Rival duels info">i</summary>
          <div>
            <strong>Equal test, useful result</strong>
            <p>
              Both lanes replay one locked quote and the same twenty job
              conditions. The result is a pure build comparison: no live queue,
              cash, or reputation changes.
            </p>
          </div>
        </details>
      </div>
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
      {!activeRace ? (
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
      {finishedAttempt ? (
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
      {!memory.active ? (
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
      {latestResult && !memory.active ? (
        <small className="rival-duel-history">
          Last result · {latestResult.outcome} ·{" "}
          {duelDefinition(latestResult.rival).name}{" "}
          {levelLabel(latestResult.level)}
        </small>
      ) : null}
    </section>
  );
}
