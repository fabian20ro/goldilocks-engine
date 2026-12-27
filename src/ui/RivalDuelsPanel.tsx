import { useEffect, useMemo, useState } from "react";
import {
  findHardware,
  findLocalModelTier,
  findModule,
} from "../simulation/catalog";
import type { SimulationState } from "../simulation/types";
import { RelationshipPortrait } from "./relationshipIllustrations";
import {
  DUEL_DEFINITIONS,
  DUEL_RACE_SECONDS,
  duelDefinition,
  duelDisplayMetric,
  duelMargin,
  duelProgress,
  duelUnlocked,
  finishDuel,
  loadDuelMemory,
  persistDuelMemory,
  startDuel,
  duelBuildBenchmark,
  type DuelLevel,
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
    const seconds = Math.abs(margin) * 60;
    return Math.abs(seconds) < 0.3
      ? "Photo finish · under 0.3s"
      : `${margin > 0 ? "Ahead" : "Behind"} by ${seconds.toFixed(1)}s`;
  }
  return `${margin >= 0 ? "+" : "−"}$${Math.abs(margin).toFixed(2)} net margin`;
}

export function RivalDuelsPanel({ state }: { state: SimulationState }) {
  const [memory, setMemory] = useState<DuelMemory>(() => loadDuelMemory());
  const [selectedRival, setSelectedRival] = useState<DuelRivalId>(
    () => memory.active?.rival ?? "oren",
  );
  const [selectedLevel, setSelectedLevel] = useState<DuelLevel>(
    () => memory.active?.level ?? 1,
  );
  const [clock, setClock] = useState(() => Date.now());
  const [error, setError] = useState<string | null>(null);

  const selectedDefinition = duelDefinition(selectedRival);
  const selectedAttempt = memory.active;
  const selectedBenchmark = useMemo(
    () => duelBuildBenchmark(state, selectedRival, selectedLevel),
    [selectedLevel, selectedRival, state],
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
    if (memory.active) setMemory({ ...memory, active: null });
  };

  const start = (level = selectedLevel) => {
    setError(null);
    const result = startDuel(state, memory, selectedRival, level);
    if (result.error) {
      setError(result.error);
      return;
    }
    setSelectedLevel(level);
    setMemory(result.memory);
    setClock(Date.now());
  };

  const rematch = () => {
    setMemory({ ...memory, active: null });
    setError(null);
  };

  const nextLevel = () => {
    const next = Math.min(5, selectedLevel + 1) as DuelLevel;
    setMemory({ ...memory, active: null });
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
  const activeMaximum =
    selectedAttempt?.rival === "oren"
      ? activeDefinition.jobs
      : Math.max(activePlayerValue, activeRivalValue, 0.01);
  const progressPercent = Math.min(
    100,
    (activePlayerValue / activeMaximum) * 100,
  );
  const rivalPercent = Math.min(100, (activeRivalValue / activeMaximum) * 100);
  const canStart =
    !memory.active &&
    duelUnlocked(memory, selectedRival, selectedLevel) &&
    selectedBenchmark.eligible;
  const currentTrophy = memory.trophies[selectedRival];
  const currentBuild = selectedBenchmark.benchmark.build;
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
                ? "First to 20"
                : "Same 20-job net"}
            </strong>
          </div>
          <div className="rival-duel-lane">
            <span>You</span>
            <div className="rival-duel-meter">
              <i style={{ width: `${progressPercent}%` }} />
            </div>
            <strong>
              {duelDisplayMetric(selectedAttempt, activePlayerValue)}
            </strong>
          </div>
          <div className="rival-duel-lane rival">
            <span>{activeDefinition.name}</span>
            <div className="rival-duel-meter">
              <i style={{ width: `${rivalPercent}%` }} />
            </div>
            <strong>
              {duelDisplayMetric(selectedAttempt, activeRivalValue)}
            </strong>
          </div>
          <small>
            Same workload · same quote ·{" "}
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
              ? `${finishedAttempt.playerRate.toFixed(1)} vs ${finishedAttempt.rivalRate.toFixed(1)} jobs/min`
              : `${duelDisplayMetric(finishedAttempt, finishedAttempt.playerMetric)} vs ${duelDisplayMetric(finishedAttempt, finishedAttempt.rivalMetric)}`}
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
          <div className="rival-duel-objective">
            <RelationshipPortrait
              id={rivalRelationshipId[selectedRival]}
              size="compact"
            />
            <div>
              <strong>{selectedDefinition.objective}</strong>
              <small>
                Build Lab · {buildLabel} ·{" "}
                {selectedBenchmark.eligible
                  ? "ready"
                  : selectedBenchmark.reason}
              </small>
              <small className="rival-duel-reward">
                First clear · {selectedDefinition.reward}
              </small>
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
          <small className="rival-duel-note">
            Tune the current build in Build Lab before a rematch. Duels never
            queue work or spend cash.
          </small>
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
