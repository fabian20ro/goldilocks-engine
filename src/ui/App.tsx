import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import {
  bedroomCareerRoutes,
  getHardware,
  getModule,
  getPipelineExpansion,
  getSlot,
  getWorkload,
  hardware,
  localModelTiers,
  modules,
  pipelineExpansions,
  slots as slotSpecs,
  workloads,
} from "../simulation/catalog";
import {
  calculateMetrics,
  autoJobsOfferPreview,
  autoJobsUnlockProgress,
  autoUpgradesPreview,
  autoUpgradesUnlockProgress,
  createInitialAutoUpgradesState,
  autoRoutingPreview,
  BEDROOM_EXIT_SAVINGS_REQUIRED,
  createInitialAutoJobsState,
  endingNextRunResponse,
  estimateWorkloadOffer,
  getPostmortemEvent,
  getSimulationAgeHours,
  getWorkloadQuote,
  independentRunReadiness,
  localModelTierUnlockProgress,
  PRIVATE_EVALUATION_COST,
  projectCareerEvening,
  projectCareerPlanWithSpecialization,
  projectCareerRoute,
  type CareerEveningProjection,
  type CareerRouteProjection,
  workloadUnlockProgress,
} from "../simulation/engine";
import {
  formatCompactCurrency,
  formatExactCurrency,
} from "../simulation/currency";
import type {
  CareerRoute,
  CausalEvidence,
  DiagnosticUnlockId,
  PipelineMetrics,
  PipelineSlotState,
  PerformanceHistory,
  RunEndingId,
  SimulationCommand,
  SimulationState,
  SaveRecoveryStatus,
  OpportunityStake,
  OpportunityId,
  LongProjectId,
  AutoRoutingPreset,
  BuildSnapshot,
  AutoRoutingStrategy,
  AutoUpgradeStrategy,
  PrestigeLessonId,
  OptimizationChallengeId,
} from "../simulation/types";
import {
  TIME_SPEEDS,
  randomOpportunityVariant,
  useSimulation,
  type TimeSpeed,
} from "./useSimulation";
import {
  ComparisonDelta,
  DecisionSummary,
  DetailsSurface,
  ItemDetailsDisclosure,
  OverlayBoundary,
  StatusGauge,
  SurfacePager,
} from "./commandDeck";
import { useDialogFocusScope } from "./dialogFocus";
import {
  presentBuildDecision,
  presentCareerDecision,
  presentInspectDecision,
  presentUpgradesDecision,
} from "./editorial";
import {
  moduleInventoryDefaultEntries,
  selectModuleInventory,
  type ModuleInventoryEntry,
} from "./moduleInventory";
import {
  selectFirstSessionPresentation,
  type FirstSessionPresentation,
} from "./firstSessionPresentation";
import { selectOpeningRunCue } from "./openingRun";
import {
  compactOpeningFundingTarget,
  openingQueuePlanWorkloadName,
  selectOpeningQueuePlan,
  type OpeningFundingTarget,
} from "./openingQueuePlan";
import {
  findSettlementFailureRecord,
  selectSettlementPresentation,
  settlementFailureCauseText,
} from "./settlementPresentation";
import {
  nextRewardChain,
  selectProgressTransitions,
  type ProgressTransition,
  type UpgradeTransition,
} from "./progressFeedback";
import {
  projectHardwareImpact,
  projectModuleImpact,
  type PipelineImpactProjection,
} from "./pipelineExperience";
import {
  selectBreakpointPreviews,
  type BreakpointPreview,
} from "./breakpointPreview";
import {
  projectUpgradeRoi,
  summarizeEconomy,
  type EconomyMetricId,
  type EconomySummary,
  type UpgradeRoiProjection,
} from "./economyDashboard";
import {
  createInitialPerformanceHistory,
  currentPerformanceWindow,
  PERFORMANCE_RATE_WINDOW,
  type PerformanceWindowMetrics,
} from "../simulation/performanceHistory";
import {
  compareBuilds,
  currentBuildSnapshot,
  buildDifferences,
  restoreBuildEligibility,
  type BuildBenchmark,
  type BuildComparison,
} from "../simulation/buildComparison";
import {
  challengeIsUnlocked,
  challengeBenchmarkPreview,
  challengeDefinition,
  createInitialOptimizationChallenges,
  optimizationRewardMultiplier,
  OPTIMIZATION_CHALLENGE_DEFINITIONS,
} from "../simulation/optimizationChallenges";
import {
  challengeProgressView,
  challengeUpgradeImpact,
  isOptimizationChallengeId,
  loadChallengeTracking,
  persistChallengeTracking,
  recommendChallenge,
  recommendNextChallenge,
  speedObservation,
  type ChallengeTrackingPreference,
} from "./challengeTracking";
import {
  investmentFocusOptions,
  loadInvestmentFocus,
  persistInvestmentFocus,
  type InvestmentFocusId,
  type InvestmentFocusOption,
} from "./investmentFocus";
import {
  isPersonalGoalId,
  loadPersonalGoal,
  persistPersonalGoal,
  personalGoalOption,
  personalGoalOptions,
  type PersonalGoalId,
} from "./personalGoals";
import { dispatchPlanOptions, type DispatchPlanOption } from "./dispatchPlans";
import {
  latestCareerScheduleWorkerRejection,
  type CareerScheduleDraft,
  useCareerScheduleDraft,
} from "./careerScheduleDraft";
import {
  CAREER_STRATEGIES,
  careerStrategyEvenings,
  careerStrategyPreset,
  loadCareerStrategy,
  persistCareerStrategy,
  projectCareerStrategy,
  type CareerStrategyId,
} from "./careerStrategies";
import {
  AUTOMATION_PROFILES,
  automationProfileCommands,
  automationProfileMatchesState,
  automationProfilePlan,
  forecastOfflineStrategy,
  forecastOfflineStrategies,
  loadAutomationProfile,
  persistAutomationProfile,
  type AutomationProfileId,
  type AutomationProfileOverrides,
  type AutomationProfileSelection,
} from "./automationProfiles";
import {
  CAREER_SPECIALIZATION_UNLOCK_EVENINGS,
  CAREER_SPECIALIZATIONS,
  careerSpecializationAvailable,
  careerSpecializationSpec,
  type CareerSpecializationId,
} from "../simulation/careerSpecializations";
import {
  PRESTIGE_LESSONS,
  prestigeLessonSignal,
  prestigeReadiness,
} from "../simulation/prestige";
import {
  findLongProject,
  longProjectAvailability,
  longProjectRecord,
  longProjectRewardLabel,
  longProjectSpecs,
  longProjectStatusLabel,
} from "../simulation/longProjects";
import {
  claimCareerFeedbackTransaction,
  clearCareerFeedbackTransactions,
  completeCareerFeedbackTransaction,
  createCareerFeedbackTransactionRegistry,
  drainDurablyAcknowledgedCareerFeedback,
  invalidateCareerFeedbackTransaction,
  registerCareerFeedbackTransaction,
  type CareerCompletionFeedback,
} from "./careerFeedbackTransactions";
import { selectMarketChoices, type MarketChoice } from "./marketChoices";
import {
  careerGlyph,
  DecorativeGlyph,
  glyphs,
  navigationItems,
  pipelineGlyph,
  type Glyph,
  workloadGlyph,
} from "./glyphs";
import { ResearchView } from "./ResearchView";
import { LaboratoryView } from "./LaboratoryView";
import { WorldView } from "./WorldView";
import { selectWorkshopStage, type WorkshopStageId } from "./workshopStage";
import { selectProgressionDisclosure } from "./progressionDisclosure";
import { ProgressionDiscoveryMap } from "./progressionDiscoveryMap";
import {
  SimultaneousGoalsStrip,
  loadSimultaneousGoalPin,
  persistSimultaneousGoalPin,
  reconcileSimultaneousGoalPin,
  selectSimultaneousGoals,
  type SimultaneousGoalPin,
} from "./simultaneousGoals";
// Inline the small local hero so the offline shell never depends on a late
// network fetch for decorative art.
import workshopArt from "../assets/night-workshop-anime.webp?inline";
import workshopExpansionArt from "../assets/workshop-stage-expansion.webp?inline";
import workshopResearchArt from "../assets/workshop-stage-research.webp?inline";
import workshopLaboratoryArt from "../assets/workshop-stage-laboratory.webp?inline";
import { OpportunityIllustration } from "./opportunityIllustrations";
import { RelationshipPortrait } from "./relationshipIllustrations";
import { CastRivalryPanel, RivalEventCue } from "./CastRivalryPanel";
import { RivalDuelsPanel } from "./RivalDuelsPanel";
import type { DuelBuildOption } from "./rivalDuels";
import { selectCastRivalryBoard } from "./castRivalry";
import {
  relationshipForOpportunity,
  relationshipRecord,
  relationshipSpec,
} from "../simulation/relationships";
import {
  PWA_UPDATE_REQUEST_EVENT,
  PWA_UPDATE_STATE_EVENT,
  type PwaUpdateAvailableDetail,
} from "../pwa/updateEvents";

type TabId =
  | "build"
  | "jobs"
  | "career"
  | "upgrades"
  | "inspect"
  | "research"
  | "laboratory"
  | "world";

const OPENING_TAB_LABELS = {
  build: "Build",
  jobs: "Jobs",
  upgrades: "Upgrades",
} as const;

/** Model-tier requirement copy is a compact card disclosure, not accounting. */
function formatModelTierRequirement(requirement: string): string {
  return requirement.replace(/\$(\d+(?:\.\d+)?)/g, (_, amount: string) =>
    formatCompactCurrency(Number(amount)),
  );
}

interface DragState {
  moduleId: string;
  fromSlotId?: string;
  /** A library card must keep its native horizontal drawer pan until a drag is unambiguous. */
  allowHorizontalPan: boolean;
  x: number;
  y: number;
  originX: number;
  originY: number;
  dropSlotId?: string;
  active: boolean;
}

interface PendingPlacement {
  moduleId: string;
  fromSlotId?: string;
}

interface ModuleDetail {
  moduleId: string;
  fromSlotId?: string;
}

function readInitialPwaUpdate(): PwaUpdateAvailableDetail | null {
  const root = document.documentElement;
  const status = root.dataset.pwaUpdateStatus;
  const buildId = root.dataset.pwaUpdateBuild;
  const reason = root.dataset.pwaUpdateReason;
  if (
    !buildId ||
    !/^[a-f0-9]{20}$/.test(buildId) ||
    !["available", "activating", "failed"].includes(status ?? "")
  )
    return null;
  return {
    buildId,
    status: status as PwaUpdateAvailableDetail["status"],
    ...(reason === "activation" || reason === "save-pending" ? { reason } : {}),
  };
}

/**
 * A small physical anchor for the laboratory.  The simulation remains the
 * source of truth, while this CSS-built workstation gives the player a
 * readable object to return to between decisions.
 */
function WorkstationHero({
  state,
  onInspect,
  onOpenArtwork,
  variant = "stage",
  headerAction,
  feedbackKey = null,
  feedbackKind = null,
  feedbackPhase = null,
}: {
  state: SimulationState;
  onInspect: () => void;
  onOpenArtwork: () => void;
  variant?: "header" | "stage";
  headerAction?: ReactNode;
  feedbackKey?: string | null;
  feedbackKind?: "settlement" | "upgrade" | null;
  feedbackPhase?: UpgradeTransition["phase"] | null;
}) {
  const workshopStage = selectWorkshopStage(state);
  const progression = selectProgressionDisclosure(state);
  const castBoard = selectCastRivalryBoard(state);
  const nearbyCollaborators = castBoard.collaborators.slice(0, 2);
  const stageArt = workshopStageArtwork(workshopStage.id);
  const processSlots = state.slots.filter(
    (slot) => getSlot(slot.slotId).type === "process",
  );
  const filled = processSlots.filter((slot) => slot.moduleId).length;
  const expanded = Boolean(state.activeExpansionId);
  const activeTask = state.jobs.activeTask;
  const parallelTask = state.jobs.parallelTask;
  const queued = state.jobs.queued;
  const running = activeTask !== null || parallelTask != null || queued > 0;
  const paused = state.jobs.paused;
  const processing = (activeTask !== null || parallelTask != null) && !paused;
  const workshopLifeState = workshopLifeStateFor(
    state,
    feedbackKey,
    processing,
    queued,
    feedbackKind,
    feedbackPhase,
  );
  const stressed = state.metrics.dominantBottleneck !== "None";
  const phase = activeTask
    ? paused
      ? "PAUSED"
      : "RUNNING"
    : parallelTask
      ? paused
        ? "PAUSED"
        : "PARALLEL"
      : queued > 0
        ? "QUEUED"
        : expanded
          ? "EXPANDED"
          : stressed
            ? "TUNING"
            : "BASELINE";
  const meterLabel = activeTask
    ? "RUN"
    : parallelTask
      ? "PARALLEL"
      : queued > 0
        ? "QUEUE"
        : "PATH";
  const meterValue = activeTask
    ? Math.max(0, Math.min(100, activeTask.progress * 100))
    : parallelTask
      ? Math.max(0, Math.min(100, parallelTask.progress * 100))
      : queued > 0
        ? 14
        : Math.max(
            14,
            Math.min(100, (filled / Math.max(1, processSlots.length)) * 100),
          );
  return (
    <section
      className={`workstation-hero workstation-${variant} workstation-stage-${workshopStage.id} ${expanded ? "is-expanded" : ""} ${running ? "is-running" : ""} ${processing ? "is-processing" : "is-still"} ${stressed ? "is-stressed" : ""}`}
      aria-label={`Interactive workstation, ${workshopStage.label}`}
      data-testid="workstation-hero"
      data-workstation-variant={variant}
      data-workstation-state={workshopStage.id}
      data-workshop-stage={workshopStage.id}
      data-workshop-stage-rank={workshopStage.rank}
      data-workstation-phase={phase.toLowerCase()}
      data-workstation-paused={paused ? "true" : "false"}
      data-workstation-processing={processing ? "true" : "false"}
      data-workshop-life-state={workshopLifeState}
      data-workshop-feedback={feedbackKey ?? "idle"}
      data-workstation-upgrade={
        progression.meaningfulModuleInstalled ? "true" : "false"
      }
    >
      <div className="bedroom-scene" aria-hidden="true">
        <span className="workshop-art-bay">
          <img
            key={workshopStage.id}
            className="workshop-art"
            src={stageArt}
            alt=""
            width="2172"
            height="724"
            decoding="async"
          />
          <span className="workshop-art-shade" />
        </span>
        <WorkshopLifeLayer
          stage={workshopStage.id}
          lifeState={workshopLifeState}
        />
        <span className="workshop-upgrade-glow" aria-hidden="true" />
        <span className="workshop-rig-layers" aria-hidden="true">
          <span className="rig-layer-card" />
          <span className="rig-layer-rack" />
          <span className="rig-layer-cable" />
          <span className="rig-layer-lab" />
        </span>
        {nearbyCollaborators.length > 0 && workshopStage.rank >= 2 ? (
          <div
            className="workshop-collaborator-strip"
            aria-label="Collaborators nearby"
            data-testid="workshop-collaborators"
          >
            {nearbyCollaborators.map((collaborator) => (
              <span
                className="workshop-collaborator"
                key={collaborator.researcherId}
              >
                <RelationshipPortrait
                  id={collaborator.portraitId}
                  expression="warm"
                />
                <small>{collaborator.name.split(" ")[0]}</small>
              </span>
            ))}
          </div>
        ) : null}
        <span className="bedroom-window">
          <span className="window-stars" />
          <span className="window-skyline" />
        </span>
        <span className="bedroom-shelf">
          <span className="shelf-book shelf-book-one" />
          <span className="shelf-book shelf-book-two" />
          <span className="shelf-plant" />
        </span>
        <span className="bedroom-lamp">
          <span className="lamp-glow" />
          <span className="lamp-shade" />
          <span className="lamp-stem" />
        </span>
        <span className="bedroom-plant">
          <span className="plant-leaf plant-leaf-one" />
          <span className="plant-leaf plant-leaf-two" />
          <span className="plant-leaf plant-leaf-three" />
          <span className="plant-pot" />
        </span>
        <span className="bedroom-desk" />
      </div>
      <WorkshopEquipmentSignature
        state={state}
        processing={processing}
        feedbackKey={feedbackKey}
        feedbackPhase={feedbackPhase}
      />
      {headerAction ? (
        <div className="workstation-header-action">{headerAction}</div>
      ) : null}
      <div className="workstation-copy" aria-hidden="true">
        <span className="workstation-kicker">{workshopStage.label}</span>
        <strong>
          {filled}/{processSlots.length} ONLINE
        </strong>
      </div>
      <button
        type="button"
        className="workstation-visual-button"
        onClick={() => {
          onInspect();
          onOpenArtwork();
        }}
        aria-label="Inspect workstation state"
        title="Open full scene"
      >
        <span className="workshop-art-status" aria-hidden="true">
          <i>{phase}</i>
          <b>
            {activeTask
              ? `${Math.round(activeTask.progress * 100)}%`
              : queued > 0
                ? `Q ${queued}`
                : `${filled}/${processSlots.length}`}
          </b>
          <span
            className="workshop-art-track"
            data-meter-label={meterLabel}
            aria-hidden="true"
          >
            <span
              className="workshop-art-meter"
              style={{
                width: `${meterValue}%`,
              }}
            />
          </span>
        </span>
        <span className="workstation-visual" aria-hidden="true">
          <span className="workstation-screen">
            <span className="screen-window-bar">
              <span />
              <span />
              <span />
            </span>
            <span className="screen-line screen-line-long" />
            <span className="screen-line" />
            <span className="screen-pulse" />
            <span className="screen-cursor" />
          </span>
          <span className="workstation-stand" />
          <span className="workstation-bezel" />
          <span className="workstation-case">
            <span className="case-drive" />
            <span className="case-led" />
            <span className="case-fan" />
            <span className="case-vent case-vent-one" />
            <span className="case-vent case-vent-two" />
            <span className="case-vent case-vent-three" />
          </span>
          <span className="workstation-keyboard">
            <span />
            <span />
            <span />
            <span />
          </span>
          <span className="workstation-cable cable-one" />
          <span className="workstation-cable cable-two" />
          <span className="workstation-base" />
        </span>
      </button>
      <div
        className="workstation-stage-steps"
        aria-label={`Room progression: ${progression.physicalLabel}`}
        data-testid="workstation-stage-steps"
      >
        {[
          ["Desk", 0],
          ["Bench", 1],
          ["Studio", 2],
          ["Lab", 3],
        ].map(([label, rank]) => (
          <span
            className={
              Number(rank) < progression.physicalRank
                ? "is-earned"
                : Number(rank) === progression.physicalRank
                  ? "is-current"
                  : "is-locked"
            }
            key={label}
            title={
              Number(rank) <= progression.physicalRank
                ? `${label} milestone earned`
                : `${label} milestone locked`
            }
          >
            <i aria-hidden="true" />
            <b>{label}</b>
          </span>
        ))}
      </div>
      <ProgressionDiscoveryMap state={state} />
      <div className="workstation-readout" aria-label="Workstation telemetry">
        <span>
          <b>{Math.round(state.metrics.thermalLoad)}W</b>
          <small>draw</small>
        </span>
        <span>
          <b>{Math.round(state.metrics.memoryUsed * 10) / 10}GB</b>
          <small>ram</small>
        </span>
        <span>
          <b>
            {filled}/{processSlots.length}
          </b>{" "}
          <small>path</small>
        </span>
      </div>
    </section>
  );
}

type WorkshopLifeStage = WorkshopStageId;
type WorkshopLifeState =
  | "idle"
  | "queued"
  | "processing"
  | "paused"
  | "reward"
  | "upgrade";

type WorkshopLifeArt = {
  monitors: readonly {
    x: number;
    y: number;
    width: number;
    height: number;
  }[];
  blinkPath: string;
  handPaths: readonly string[];
};

// Every coordinate is in the source artwork's 2172×724 viewBox. The SVG
// registration layer uses the same xMidYMid slice fit as the artwork <img>,
// so the cues remain attached at every hero/viewer size.
const WORKSHOP_LIFE_ART: Record<WorkshopLifeStage, WorkshopLifeArt> = {
  bedroom: {
    monitors: [{ x: 752, y: 177, width: 340, height: 205 }],
    blinkPath: "M 519 157 Q 531 151 543 157",
    handPaths: [
      "M 743 521 Q 773 510 804 525",
      "M 761 531 Q 789 521 815 532",
      "M 723 511 Q 750 521 778 532",
    ],
  },
  expansion: {
    monitors: [
      { x: 472, y: 220, width: 190, height: 163 },
      { x: 680, y: 211, width: 202, height: 171 },
    ],
    blinkPath: "M 350 192 Q 362 186 374 192",
    handPaths: [
      "M 545 526 Q 574 514 604 527",
      "M 563 535 Q 590 524 616 535",
      "M 523 517 Q 550 525 578 536",
    ],
  },
  research: {
    monitors: [
      { x: 418, y: 252, width: 188, height: 157 },
      { x: 624, y: 250, width: 185, height: 158 },
      { x: 820, y: 250, width: 188, height: 158 },
    ],
    blinkPath: "M 302 260 Q 314 254 326 260",
    handPaths: [
      "M 406 480 Q 436 468 466 481",
      "M 425 490 Q 452 479 478 491",
      "M 389 470 Q 416 480 443 491",
    ],
  },
  laboratory: {
    monitors: [
      { x: 674, y: 376, width: 153, height: 126 },
      { x: 842, y: 369, width: 205, height: 141 },
      { x: 1063, y: 367, width: 174, height: 140 },
    ],
    blinkPath: "M 329 300 Q 341 294 353 300",
    handPaths: [
      "M 470 576 Q 500 560 531 576",
      "M 490 586 Q 518 572 544 587",
      "M 452 565 Q 479 575 505 587",
    ],
  },
};

function workshopLifeStateFor(
  state: SimulationState,
  feedbackKey: string | null,
  processing = (state.jobs.activeTask !== null ||
    state.jobs.parallelTask !== null) &&
    !state.jobs.paused,
  queued = state.jobs.queued,
  feedbackKind: "settlement" | "upgrade" | null = null,
  feedbackPhase: UpgradeTransition["phase"] | null = null,
): WorkshopLifeState {
  if (
    feedbackKey &&
    feedbackKind === "upgrade" &&
    feedbackPhase !== null &&
    feedbackPhase !== "purchase"
  )
    return "upgrade";
  if (feedbackKey) return "reward";
  if (state.jobs.paused) return "paused";
  if (processing) return "processing";
  if (queued > 0) return "queued";
  return "idle";
}

/**
 * Small, state-bound motion cues layered over the local anime scene.  The
 * artwork stays still while monitors, fan lights, and the operator's hands
 * communicate the current simulation state at a glance.
 */
function WorkshopLifeLayer({
  stage,
  lifeState,
  immersive = false,
}: {
  stage: WorkshopLifeStage;
  lifeState: WorkshopLifeState;
  immersive?: boolean;
}) {
  const art = WORKSHOP_LIFE_ART[stage];
  const rewardMonitor = art.monitors[0];
  return (
    <span
      className={`workshop-life-layer workshop-life-stage-${stage} workshop-life-${lifeState}${immersive ? " workshop-life-immersive" : ""}`}
      data-testid="workshop-life"
      data-workshop-life-state={lifeState}
      aria-hidden="true"
    >
      <svg
        className="workshop-life-registration"
        viewBox="0 0 2172 724"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        {art.monitors.map((monitor, index) => {
          const inset = Math.max(10, Math.round(monitor.width * 0.08));
          const innerX = monitor.x + inset;
          const innerY =
            monitor.y + Math.max(12, Math.round(monitor.height * 0.1));
          const innerWidth = monitor.width - inset * 2;
          const innerHeight =
            monitor.height - Math.max(20, Math.round(monitor.height * 0.2));
          return (
            <g
              className={`workshop-life-monitor ${index === 0 ? "workshop-life-monitor-main" : "workshop-life-monitor-side"}`}
              key={`${monitor.x}-${monitor.y}`}
            >
              <rect
                className="workshop-life-monitor-surface"
                x={monitor.x}
                y={monitor.y}
                width={monitor.width}
                height={monitor.height}
                rx="8"
              />
              <path
                className="workshop-life-monitor-line workshop-life-monitor-line-primary"
                d={`M ${innerX} ${innerY + innerHeight * 0.72} L ${innerX + innerWidth * 0.28} ${innerY + innerHeight * 0.5} L ${innerX + innerWidth * 0.46} ${innerY + innerHeight * 0.61} L ${innerX + innerWidth * 0.74} ${innerY + innerHeight * 0.24} L ${innerX + innerWidth} ${innerY + innerHeight * 0.34}`}
              />
              <path
                className="workshop-life-monitor-line"
                d={`M ${innerX} ${innerY + innerHeight * 0.86} H ${innerX + innerWidth * 0.62}`}
              />
              <path
                className="workshop-life-monitor-line workshop-life-monitor-line-short"
                d={`M ${innerX} ${innerY + innerHeight * 0.12} H ${innerX + innerWidth * 0.42}`}
              />
              <circle
                className="workshop-life-monitor-status"
                cx={innerX + innerWidth * 0.88}
                cy={innerY + innerHeight * 0.12}
                r="4"
              />
            </g>
          );
        })}
        <g className="workshop-life-operator" aria-hidden="true">
          <path className="workshop-life-blink" d={art.blinkPath} />
          <g className="workshop-life-hands">
            {art.handPaths.map((path) => (
              <path className="workshop-life-hand-stroke" d={path} key={path} />
            ))}
          </g>
        </g>
        {rewardMonitor ? (
          <path
            className="workshop-life-reward-spark"
            d={`M ${rewardMonitor.x + rewardMonitor.width * 0.86} ${rewardMonitor.y + rewardMonitor.height * 0.18} l 8 8 l -8 8 l -8 -8 Z`}
          />
        ) : null}
      </svg>
    </span>
  );
}

type WorkshopHardwareTier = "bedroom" | "gpu" | "workstation";

type HardwareModuleVisual = {
  id: string;
  role: string;
};

function workshopHardwareTier(state: SimulationState): WorkshopHardwareTier {
  const compute = getHardware(state.hardwareId).compute;
  return compute >= 40 ? "workstation" : compute >= 20 ? "gpu" : "bedroom";
}

function HardwareFan({
  cx,
  cy,
  radius,
}: {
  cx: number;
  cy: number;
  radius: number;
}) {
  return (
    <g className="hardware-fan" aria-hidden="true">
      <circle className="hardware-fan-ring" cx={cx} cy={cy} r={radius} />
      <g className="hardware-fan-blades">
        {[0, 90, 180, 270].map((rotation) => (
          <path
            className="hardware-fan-blade"
            d={`M ${cx} ${cy - radius + 3} Q ${cx + 5} ${cy - radius / 2} ${cx + 2} ${cy - 2} L ${cx - 2} ${cy - 2} Z`}
            key={rotation}
            transform={`rotate(${rotation} ${cx} ${cy})`}
          />
        ))}
      </g>
      <circle className="hardware-fan-hub" cx={cx} cy={cy} r={2.8} />
    </g>
  );
}

function HardwareModuleLights({
  modules: installedModules,
  processing,
  tier,
}: {
  modules: readonly HardwareModuleVisual[];
  processing: boolean;
  tier: WorkshopHardwareTier;
}) {
  const positions =
    tier === "bedroom"
      ? [
          [52, 89],
          [65, 90],
          [78, 91],
          [91, 92],
          [104, 93],
        ]
      : tier === "gpu"
        ? [
            [38, 91],
            [66, 91],
            [94, 91],
            [122, 91],
            [150, 91],
          ]
        : [
            [48, 101],
            [68, 101],
            [88, 101],
            [108, 101],
            [128, 101],
            [148, 101],
          ];
  return (
    <g className="hardware-module-lights" aria-hidden="true">
      {installedModules.slice(0, positions.length).map((module, index) => {
        const [x, y] = positions[index] ?? positions.at(-1)!;
        return (
          <g
            className={`workstation-equipment-node role-${module.role} ${processing ? "is-processing" : ""}`}
            data-module-id={module.id}
            data-equipment-index={index}
            key={module.id}
          >
            <rect
              className="hardware-module-light"
              x={x}
              y={y}
              width={tier === "workstation" ? 14 : 10}
              height="2.8"
              rx="1.2"
            />
          </g>
        );
      })}
    </g>
  );
}

function HardwareEvolutionIllustration({
  state,
  processing,
  context,
  purchaseFeedbackKey = null,
  impactFeedbackKey = null,
  impactPhase = null,
}: {
  state: SimulationState;
  processing: boolean;
  context: "scene" | "bench";
  purchaseFeedbackKey?: string | null;
  impactFeedbackKey?: string | null;
  impactPhase?: UpgradeTransition["phase"] | null;
}) {
  const rig = getHardware(state.hardwareId);
  const tier = workshopHardwareTier(state);
  const installedModules = state.slots.flatMap((slot) => {
    if (!slot.moduleId) return [];
    const module = getModule(slot.moduleId);
    return [{ id: module.id, role: module.role }];
  });
  const rigLabel =
    tier === "workstation"
      ? "WORKSTATION"
      : tier === "gpu"
        ? "GPU BENCH"
        : "BEDROOM CPU";
  const hardwareShape =
    tier === "workstation"
      ? "multi-rack tower"
      : tier === "gpu"
        ? "dual GPU enclosure"
        : "mini PC";
  const label = `${rig.name} ${hardwareShape}. ${installedModules.length} installed modules.`;
  const feedbackClass = purchaseFeedbackKey
    ? "is-purchase-feedback"
    : impactFeedbackKey
      ? "is-impact-feedback"
      : "";
  return (
    <div
      className={`hardware-evolution hardware-evolution-${context} equipment-${tier} ${processing ? "is-processing" : "is-still"} ${feedbackClass}`}
      aria-label={label}
      data-testid={
        context === "scene"
          ? "workstation-equipment"
          : "upgrade-hardware-bench-art"
      }
      data-workstation-rig={rig.id}
      data-workstation-module-count={installedModules.length}
      data-workstation-equipment-state={processing ? "processing" : "still"}
      data-hardware-tier={tier}
      data-purchase-feedback-key={purchaseFeedbackKey ?? "idle"}
      data-impact-feedback-key={impactFeedbackKey ?? "idle"}
      data-impact-phase={impactPhase ?? "idle"}
      role="img"
    >
      <svg
        className="hardware-evolution-svg"
        viewBox="0 0 220 124"
        aria-hidden="true"
        focusable="false"
      >
        <ellipse
          className="hardware-desk-shadow"
          cx={tier === "workstation" ? 111 : 106}
          cy="111"
          rx={tier === "workstation" ? 84 : tier === "gpu" ? 78 : 48}
          ry="6"
        />
        <path className="hardware-desk-line" d="M 26 111 Q 110 101 194 111" />
        {tier === "bedroom" ? (
          <g className="hardware-rig hardware-rig-mini">
            <path
              className="hardware-chassis hardware-chassis-back"
              d="M 57 25 L 111 30 L 110 94 L 51 89 Z"
            />
            <path
              className="hardware-chassis hardware-chassis-front"
              d="M 46 31 L 101 36 L 100 101 L 44 95 Z"
            />
            <path
              className="hardware-heatsink"
              d="M 53 42 H 89 M 53 47 H 89 M 53 52 H 89"
            />
            <HardwareFan cx={73} cy={69} radius={15} />
            <path className="hardware-vent" d="M 48 84 H 93 M 48 88 H 93" />
            <circle className="hardware-led" cx="93" cy="42" r="2.4" />
          </g>
        ) : tier === "gpu" ? (
          <g className="hardware-rig hardware-rig-gpu">
            <path
              className="hardware-chassis hardware-chassis-back"
              d="M 28 34 L 172 28 L 178 94 L 25 100 Z"
            />
            <path
              className="hardware-chassis hardware-chassis-front"
              d="M 31 39 L 170 34 L 171 99 L 29 104 Z"
            />
            <rect
              className="hardware-gpu-card"
              x="39"
              y="46"
              width="58"
              height="39"
              rx="3"
            />
            <rect
              className="hardware-gpu-card"
              x="103"
              y="44"
              width="58"
              height="39"
              rx="3"
            />
            <HardwareFan cx={68} cy={65} radius={13} />
            <HardwareFan cx={132} cy={63} radius={13} />
            <path
              className="hardware-heatsink"
              d="M 45 51 H 92 M 109 49 H 156"
            />
            <path className="hardware-vent" d="M 42 89 H 158 M 43 94 H 158" />
            <circle className="hardware-led" cx="163" cy="41" r="2.3" />
          </g>
        ) : (
          <g className="hardware-rig hardware-rig-workstation">
            <path
              className="hardware-chassis hardware-chassis-back"
              d="M 38 16 L 111 11 L 116 108 L 35 113 Z"
            />
            <path
              className="hardware-chassis hardware-chassis-front"
              d="M 48 20 L 106 17 L 109 108 L 46 111 Z"
            />
            <path
              className="hardware-rack-side"
              d="M 122 25 L 172 21 L 176 104 L 120 108 Z"
            />
            {[0, 1, 2, 3].map((index) => (
              <rect
                className="hardware-rack-bay"
                height="14"
                key={index}
                width="48"
                x="54"
                y={27 + index * 19}
                rx="2"
              />
            ))}
            <HardwareFan cx={79} cy={35} radius={7} />
            <HardwareFan cx={79} cy={54} radius={7} />
            <HardwareFan cx={79} cy={73} radius={7} />
            <HardwareFan cx={79} cy={92} radius={7} />
            <path
              className="hardware-rack-rail"
              d="M 128 35 H 166 M 128 55 H 166 M 128 75 H 166 M 128 95 H 166"
            />
            <circle className="hardware-led" cx="164" cy="31" r="2.3" />
          </g>
        )}
        <HardwareModuleLights
          modules={installedModules}
          processing={processing}
          tier={tier}
        />
        <path
          className="hardware-cable-line"
          d="M 38 111 Q 35 119 23 119 Q 14 119 15 112"
        />
      </svg>
      <span className="visually-hidden workstation-equipment-head">
        <b>{rigLabel}</b>
      </span>
    </div>
  );
}

/** Durable visual signature of the exact rig and installed modules. */
function WorkshopEquipmentSignature({
  state,
  processing,
  feedbackKey = null,
  feedbackPhase = null,
}: {
  state: SimulationState;
  processing: boolean;
  feedbackKey?: string | null;
  feedbackPhase?: UpgradeTransition["phase"] | null;
}) {
  return (
    <HardwareEvolutionIllustration
      state={state}
      processing={processing}
      context="scene"
      purchaseFeedbackKey={feedbackPhase === "purchase" ? feedbackKey : null}
      impactFeedbackKey={
        feedbackPhase && feedbackPhase !== "purchase" ? feedbackKey : null
      }
      impactPhase={feedbackPhase}
    />
  );
}

function UpgradeHardwareBench({
  state,
  purchaseFeedbackKey,
}: {
  state: SimulationState;
  purchaseFeedbackKey: string | null;
}) {
  return (
    <div
      className="upgrade-hardware-bench"
      data-testid="upgrade-hardware-bench"
      data-upgrade-purchase-key={purchaseFeedbackKey ?? "idle"}
      key={purchaseFeedbackKey ?? "idle"}
    >
      <HardwareEvolutionIllustration
        state={state}
        processing={false}
        context="bench"
        purchaseFeedbackKey={purchaseFeedbackKey}
      />
    </div>
  );
}

function workshopStageArtwork(stageId: WorkshopStageId): string {
  switch (stageId) {
    case "bedroom":
      return workshopArt;
    case "expansion":
      return workshopExpansionArt;
    case "research":
      return workshopResearchArt;
    case "laboratory":
      return workshopLaboratoryArt;
  }
}

function WorkshopArtViewer({
  state,
  onClose,
  feedbackKey = null,
  feedbackKind = null,
  feedbackPhase = null,
}: {
  state: SimulationState;
  onClose: () => void;
  feedbackKey?: string | null;
  feedbackKind?: "settlement" | "upgrade" | null;
  feedbackPhase?: UpgradeTransition["phase"] | null;
}) {
  const stage = selectWorkshopStage(state);
  const lifeState = workshopLifeStateFor(
    state,
    feedbackKey,
    undefined,
    undefined,
    feedbackKind,
    feedbackPhase,
  );
  const closeRef = useRef<HTMLButtonElement>(null);
  const viewerRef = useRef<HTMLDivElement>(null);
  useDialogFocusScope({
    rootRef: viewerRef,
    onClose,
    initialFocus: closeRef,
  });

  return (
    <div
      ref={viewerRef}
      className={`workshop-art-viewer viewer-stage-${stage.id}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="workshop-art-viewer-title"
      aria-describedby="workshop-art-viewer-caption"
      data-testid="workshop-art-viewer"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="workshop-art-viewer-card">
        <div className="workshop-art-viewer-heading">
          <div>
            <span className="eyebrow">Earned scene</span>
            <h2 id="workshop-art-viewer-title">{stage.label}</h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="secondary-action workshop-art-viewer-close"
            onClick={onClose}
            aria-label="Close full scene"
          >
            Close
          </button>
        </div>
        <figure className="workshop-art-viewer-figure">
          <div
            className="workshop-art-viewer-scene"
            data-testid="workshop-art-viewer-scene"
          >
            <img
              src={workshopStageArtwork(stage.id)}
              alt={`Goldilocks Engine ${stage.label} scene`}
              width="2172"
              height="724"
              decoding="async"
            />
            <WorkshopLifeLayer
              stage={stage.id}
              lifeState={lifeState}
              immersive
            />
          </div>
          <figcaption id="workshop-art-viewer-caption">
            {stage.id === "bedroom"
              ? "The original desk and computer begin the run."
              : stage.id === "expansion"
                ? "The rig grows into a hands-on GPU bench."
                : stage.id === "research"
                  ? "Research turns the room into a working studio."
                  : "The local lab makes the original computer part of a larger system."}
          </figcaption>
        </figure>
      </div>
    </div>
  );
}

interface SavedPreset extends AutoRoutingPreset {
  id: string;
  name: string;
  slots: readonly PipelineSlotState[];
  hardwareId: string;
  workloadId: string;
  branchEnabled: boolean;
  computeAllocation: number;
  memoryReserve: number;
  activeExpansionId: string | null;
  modelTierId?: string;
  quantization?: "q4" | "q8";
  careerSpecialization?: string | null;
}

const PRESET_KEY = "goldilocks-pipeline-presets-v2";
const LEGACY_PRESET_KEY = "goldilocks-pipeline-presets-v1";
const TUTORIAL_KEY = "goldilocks-quick-start-dismissed-v1";
const TARGET_KEY = "goldilocks-next-useful-target-v1";

interface DeletedPreset {
  preset: SavedPreset;
  index: number;
}

/**
 * The offline Worker report owns the applied freelance hours. Reuse the same
 * pure route accounting against the exact pre-command snapshot for its recap.
 */
function offlineCareerCompletionProjection(
  before: SimulationState,
  after: SimulationState,
): CareerEveningProjection | null {
  const report = after.career.offlinePolicy.lastReport;
  if (!report || report.appliedHours <= 0) return null;

  const previousReport = before.career.offlinePolicy.lastReport;
  if (
    previousReport &&
    JSON.stringify(previousReport) === JSON.stringify(report)
  )
    return null;

  return projectCareerEvening(before, {
    freelance: report.appliedHours,
    competition: 0,
    product: 0,
    maintenance: 0,
  });
}

const diagnosticCopy: Readonly<
  Record<DiagnosticUnlockId, { name: string; description: string }>
> = {
  "leakage-warning": {
    name: "Leakage warnings",
    description:
      "Makes repeated public-preview risk explicit. Information only; no production multiplier.",
  },
  "shift-monitor": {
    name: "Shift monitor",
    description:
      "Shows that product evidence may not cover changed inputs. Information only; no production multiplier.",
  },
  "bottleneck-map": {
    name: "Bottleneck map",
    description:
      "Keeps capital commitments beside the active constraint. Information only; no production multiplier.",
  },
  "decision-history": {
    name: "Decision history",
    description:
      "Keeps configuration churn visible across a replay. Information only; no production multiplier.",
  },
  "confidence-intervals": {
    name: "Confidence intervals",
    description:
      "Frames private evidence as bounded confidence rather than a capability guarantee. Information only; no production multiplier.",
  },
};

function formatNumber(value: number, digits = 0): string {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
  }).format(value);
}

function loadUsefulTarget(): string | null {
  try {
    const value = localStorage.getItem(TARGET_KEY);
    if (value === "dismissed") return null;
    return value && modules.some((item) => item.id === value)
      ? value
      : "precision-cleaner";
  } catch {
    return "precision-cleaner";
  }
}

function persistUsefulTarget(targetId: string | null): void {
  try {
    if (targetId === null) localStorage.setItem(TARGET_KEY, "dismissed");
    else localStorage.setItem(TARGET_KEY, targetId);
  } catch {
    // Target choice is advisory; a storage failure must not affect the run.
  }
}

function compatiblePositionCount(
  state: SimulationState,
  placement: PendingPlacement,
): number {
  const module = getModule(placement.moduleId);
  return state.slots.filter(
    (slot) =>
      slot.slotId !== placement.fromSlotId &&
      module.slotTypes.includes(getSlot(slot.slotId).type),
  ).length;
}

function slotAtPoint(x: number, y: number) {
  return document
    .elementsFromPoint(x, y)
    .map((element) => element.closest<HTMLElement>("[data-slot-id]"))
    .find((slot) => slot !== null)?.dataset.slotId;
}

function actionSentence(actions: readonly string[]): string {
  if (actions.length === 0) return "";
  const [first, ...rest] = actions;
  const capitalized = `${first?.charAt(0).toUpperCase()}${first?.slice(1)}`;
  if (rest.length === 0) return `${capitalized}.`;
  if (rest.length === 1) return `${capitalized} or ${rest[0]}.`;
  return `${capitalized}, ${rest.slice(0, -1).join(", ")}, or ${rest.at(-1)}.`;
}

function loadPresets(): SavedPreset[] {
  try {
    const parsed: unknown = JSON.parse(
      localStorage.getItem(PRESET_KEY) ??
        localStorage.getItem(LEGACY_PRESET_KEY) ??
        "[]",
    );
    if (!Array.isArray(parsed)) return [];
    const ids = new Set<string>();
    return parsed
      .filter((value): value is SavedPreset => {
        if (typeof value !== "object" || value === null) return false;
        const preset = value as Record<string, unknown>;
        if (
          typeof preset.id !== "string" ||
          preset.id.length === 0 ||
          preset.id.length > 64 ||
          ids.has(preset.id) ||
          typeof preset.name !== "string" ||
          preset.name.trim().length === 0 ||
          preset.name.length > 64 ||
          (preset.hardwareId !== undefined &&
            (typeof preset.hardwareId !== "string" ||
              !hardware.some((item) => item.id === preset.hardwareId))) ||
          typeof preset.branchEnabled !== "boolean" ||
          typeof preset.computeAllocation !== "number" ||
          !Number.isFinite(preset.computeAllocation) ||
          preset.computeAllocation < 25 ||
          preset.computeAllocation > 100 ||
          typeof preset.memoryReserve !== "number" ||
          !Number.isFinite(preset.memoryReserve) ||
          preset.memoryReserve < 0 ||
          preset.memoryReserve > 30 ||
          typeof preset.workloadId !== "string" ||
          !workloads.some((workload) => workload.id === preset.workloadId) ||
          !Array.isArray(preset.slots) ||
          ![5, slotSpecs.length].includes(preset.slots.length)
        )
          return false;

        const presetSlots = preset.slots;
        const expected =
          presetSlots.length === 5
            ? ["source", "prepare", "runtime", "verify", "sink"]
            : slotSpecs.map((slot) => slot.id);
        const validSlots = presetSlots.every((value, index) => {
          if (typeof value !== "object" || value === null) return false;
          const slotState = value as Record<string, unknown>;
          const slot = slotSpecs.find(
            (candidate) => candidate.id === expected[index],
          );
          const module =
            slotState.moduleId === null
              ? null
              : modules.find(
                  (candidate) => candidate.id === slotState.moduleId,
                );
          return (
            typeof slotState.slotId === "string" &&
            slotState.slotId === slot?.id &&
            ((slotState.moduleId === null && slot?.type === "process") ||
              (typeof slotState.moduleId === "string" &&
                module != null &&
                slot !== undefined &&
                module.slotTypes.includes(slot.type)))
          );
        });
        if (validSlots) {
          ids.add(preset.id);
          if (preset.hardwareId === undefined)
            (preset as Record<string, unknown>).hardwareId = "bedroom-cpu";
          const activeExpansionId =
            presetSlots.length === slotSpecs.length
              ? "workstation-expansion-i"
              : null;
          if (
            preset.activeExpansionId !== undefined &&
            preset.activeExpansionId !== null &&
            !pipelineExpansions.some(
              (item) => item.id === preset.activeExpansionId,
            )
          )
            return false;
          (preset as Record<string, unknown>).activeExpansionId =
            preset.activeExpansionId ?? activeExpansionId;
        }
        return validSlots;
      })
      .slice(0, 6);
  } catch {
    return [];
  }
}

function persistPresets(presets: readonly SavedPreset[]): boolean {
  try {
    localStorage.setItem(PRESET_KEY, JSON.stringify(presets));
    localStorage.removeItem(LEGACY_PRESET_KEY);
    return true;
  } catch {
    return false;
  }
}

function shouldShowTutorial(): boolean {
  try {
    return localStorage.getItem(TUTORIAL_KEY) !== "true";
  } catch {
    return true;
  }
}

function ResourceStrip({
  state,
  rewardKey = null,
}: {
  state: SimulationState;
  rewardKey?: string | null;
}) {
  const rig = getHardware(state.hardwareId);
  const values = [
    {
      glyph: glyphs.resource.money,
      label: "Money",
      value: formatCompactCurrency(state.resources.money),
    },
    {
      glyph: glyphs.resource.time,
      label: "Sim age",
      value: `${formatNumber(getSimulationAgeHours(state), 1)}h`,
    },
    {
      glyph: glyphs.resource.compute,
      label: "Compute CU",
      value: `${formatNumber((rig.compute * state.computeAllocation) / 100, 1)}/${rig.compute}`,
    },
    {
      glyph: glyphs.resource.memory,
      label: "Memory use",
      value: `${formatNumber(state.metrics.memoryUsed, 1)}/${formatNumber(rig.memory, 1)}GB`,
    },
    {
      glyph: glyphs.resource.reputation,
      label: "Rep",
      value: formatNumber(state.resources.reputation, 1),
    },
  ];
  return (
    <dl className="resource-strip" aria-label="Primary resources">
      {values.map((item) => (
        <div
          key={item.label}
          className={
            item.label === "Money" && rewardKey ? "resource-money-reward" : ""
          }
          data-resource-label={item.label.toLowerCase().replaceAll(" ", "-")}
        >
          <dt>
            <DecorativeGlyph>{item.glyph}</DecorativeGlyph> {item.label}
          </dt>
          <dd
            data-testid={
              item.label === "Money" ? "resource-money-value" : undefined
            }
          >
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function TimeSpeedControl({
  value,
  onChange,
}: {
  value: TimeSpeed;
  onChange: (speed: number) => void;
}) {
  return (
    <section className="time-controls" aria-labelledby="time-speed-title">
      <div>
        <strong id="time-speed-title">Simulation time</strong>
        <small>Runs queued work; separate from animation and pause.</small>
      </div>
      <div className="speed-options" role="group" aria-label="Time speed">
        {TIME_SPEEDS.map((speed) => (
          <button
            key={speed}
            type="button"
            aria-pressed={value === speed}
            onClick={() => onChange(speed)}
          >
            {speed}×
          </button>
        ))}
      </div>
    </section>
  );
}

function QuickStart({
  onDismiss,
  open,
  modal = false,
  returnFocus,
}: {
  onDismiss: () => void;
  open: boolean;
  modal?: boolean;
  returnFocus?: RefObject<HTMLElement | null>;
}) {
  const [step, setStep] = useState(0);
  const stepCount = 4;
  const dismissRef = useRef<HTMLButtonElement>(null);
  const quickStartRef = useRef<HTMLElement>(null);
  useDialogFocusScope({
    rootRef: quickStartRef,
    active: open && modal,
    onClose: onDismiss,
    returnFocus,
    initialFocus: dismissRef,
  });

  return (
    <section
      ref={quickStartRef}
      className="quick-start"
      role={open && modal ? "dialog" : undefined}
      aria-modal={open && modal ? "true" : undefined}
      aria-hidden={open ? undefined : true}
      aria-labelledby="quick-start-title"
      data-testid="quick-start"
      data-editorial-surface="quick-start"
      data-editorial-current-state="The first-session route is always reopenable."
      data-editorial-consequence="The finite guide keeps the first action legible without changing simulation state."
      data-editorial-cost-risk="Risk: skipping the guide leaves the same work and controls available; no progress is lost."
      data-editorial-next-action="Follow one numbered step, then use the named bottom tab."
    >
      <div className="section-heading">
        <div>
          <span className="eyebrow">First run / always reopenable</span>
          <h2 id="quick-start-title">Quick start: earn, diagnose, improve</h2>
        </div>
        <button
          ref={dismissRef}
          type="button"
          className="text-action"
          onClick={onDismiss}
        >
          Dismiss tutorial
        </button>
      </div>
      <div className="tutorial-welcome" aria-hidden="true">
        <img
          className="tutorial-welcome-art"
          src={workshopArt}
          alt=""
          width="2172"
          height="724"
          decoding="async"
        />
        <span className="tutorial-welcome-shade" />
      </div>
      <div
        className="tutorial-progress"
        role="tablist"
        aria-label="Quick start steps"
      >
        {Array.from({ length: stepCount }, (_, index) => (
          <button
            key={index}
            type="button"
            role="tab"
            aria-selected={step === index}
            aria-label={`Quick start step ${index + 1}`}
            onClick={() => setStep(index)}
          >
            {index + 1}
          </button>
        ))}
      </div>
      <ol className="tutorial-steps">
        <li hidden={step !== 0} aria-hidden={step !== 0}>
          <strong>Earn money through completed work.</strong>
          <p>
            Open Jobs, choose an unlocked workload, then queue it. A failed job
            earns no gross payout.
          </p>
          <details className="tutorial-mechanics">
            <summary>Show payout mechanics</summary>
            <p className="tutorial-detail">
              Gross per success: Interactive Chat $1.40 · Batch Classification
              $2.00 · Long Document $2.20 · Competition Training $0.20. These
              are fresh-demand launch quotes. Accepted bursts lock falling
              quotes; repeated success saturates one workload, while neglected
              demand recovers with simulated time.
            </p>
          </details>
        </li>
        <li hidden={step !== 1} aria-hidden={step !== 1}>
          <strong>
            Read CU, memory, and pressure before changing equipment.
          </strong>
          <p>
            Read the HUD before you tune the rig: CU, memory, and pressure point
            to the next safe move.
          </p>
          <details className="tutorial-mechanics">
            <summary>Show resource mechanics</summary>
            <p>
              CU means normalized Compute Units: a stable comparison between rig
              capacity and workload demand, not a claim about physical FLOPS.
              Memory use includes workload plus installed modules. Rig capacity
              is total RAM; Memory reserve is RAM deliberately held back, so
              only the remainder is usable by this pipeline. To reduce thermal
              pressure, lower the compute budget or choose a workload with lower
              CU demand; the Animations control changes visuals only and does
              not affect heat or simulation time.
            </p>
          </details>
        </li>
        <li hidden={step !== 2} aria-hidden={step !== 2}>
          <strong>Earn, compare, buy, then equip or add.</strong>
          <p>
            Upgrades turns earned cash into choices. Compare the tradeoff, buy
            once, then place the item explicitly in Build.
          </p>
          <details className="tutorial-mechanics">
            <summary>Show upgrade mechanics</summary>
            <p>
              Open Upgrades to compare price, CU, memory, power, reliability,
              throughput, latency, quality, running cost, and compatibility.
              Successful jobs fund purchases. Buying makes an item owned; it
              does not silently equip it. Equip an owned rig there, or choose an
              owned module's explicit Place in Build action, then choose a
              highlighted compatible Build slot by tap or touch-drag. Every
              faster or stronger option adds a constraint.
            </p>
            <p className="tutorial-detail">
              The cheapest module is reachable within five successful starter
              jobs. A used rig is reachable within fifteen even after that first
              module purchase. Workstation Expansion I is a later capital
              target: buy it once, activate it explicitly, then fill or bypass
              three new positions. It never auto-buys or auto-fills modules.
            </p>
          </details>
        </li>
        <li hidden={step !== 3} aria-hidden={step !== 3}>
          <strong>Separate time, animation, pause, and presets.</strong>
          <p>
            Time controls progression; animation controls the look. Pause and
            presets keep your experiments reversible.
          </p>
          <details className="tutorial-mechanics">
            <summary>Show time and save mechanics</summary>
            <p>
              Simulation time 1×/4×/16×/64× changes how quickly work advances.
              Every speed uses the same fixed simulation quanta for long
              progression checks. Animations is visual only and never changes
              simulation time. Pause retains both active and waiting work. Jobs
              can clear waiting tasks after confirmation without clearing a
              partially processed active task or changing its locked quote. In
              Inspect, Save current stores the honest pipeline topology; use its
              labeled Delete button, confirm, then Undo if needed.
            </p>
          </details>
        </li>
      </ol>
      <div className="tutorial-step-nav">
        <button
          type="button"
          className="secondary-action"
          disabled={step === 0}
          onClick={() => setStep((current) => Math.max(0, current - 1))}
        >
          Previous step
        </button>
        <span aria-live="polite">
          Step {step + 1} of {stepCount}
        </span>
        <button
          type="button"
          className="secondary-action"
          disabled={step === stepCount - 1}
          onClick={() =>
            setStep((current) => Math.min(stepCount - 1, current + 1))
          }
        >
          Next step
        </button>
      </div>
    </section>
  );
}

function FirstSessionGuide({
  presentation,
  currentTab,
}: {
  presentation: FirstSessionPresentation;
  currentTab: TabId;
}) {
  if (!presentation.active) return null;
  const inRequiredTab = presentation.requiredTab === currentTab;
  const step =
    presentation.action === "queue-starter"
      ? "1"
      : presentation.action === "observe-settlement"
        ? "2"
        : "3";
  const compactTitle =
    presentation.action === "queue-starter"
      ? "Queue starter"
      : presentation.action === "observe-settlement"
        ? "Observe settlement"
        : presentation.action === "earn-remainder"
          ? "Earn toward the next module"
          : presentation.action === "buy-module"
            ? "Buy the next module"
            : presentation.action === "start-placement"
              ? "Start placement"
              : "Place the module";
  const compactAction =
    presentation.action === "queue-starter"
      ? ""
      : presentation.action === "observe-settlement"
        ? "Read the latest result"
        : presentation.actionLabel;
  if (inRequiredTab) {
    return (
      <section
        className="first-session-guide first-session-guide-inline"
        aria-live="polite"
        aria-labelledby="first-session-guide-title"
        data-testid="first-session-guide"
        data-onboarding-action={presentation.action}
        data-editorial-surface="onboarding"
        data-editorial-current-state={presentation.title}
        data-editorial-consequence={presentation.body}
        data-editorial-cost-risk="Current work is preserved; the handoff does not navigate or change simulation state."
        data-editorial-next-action={`Use the bottom ${presentation.requiredTabLabel} tab.`}
      >
        <span className="visually-hidden">step {step} of 3</span>
        <span className="visually-hidden" data-testid="onboarding-required-tab">
          Required tab · {presentation.requiredTabLabel}
        </span>
        <h2 id="first-session-guide-title" className="visually-hidden">
          {presentation.title}
        </h2>
        <p className="visually-hidden" data-testid="onboarding-explanation">
          {compactAction} {presentation.body}
        </p>
      </section>
    );
  }
  return (
    <section
      className="first-session-guide"
      aria-live="polite"
      aria-labelledby="first-session-guide-title"
      data-testid="first-session-guide"
      data-onboarding-action={presentation.action}
      data-editorial-surface="onboarding"
      data-editorial-current-state={presentation.title}
      data-editorial-consequence={presentation.body}
      data-editorial-cost-risk="Current work is preserved; the handoff does not navigate or change simulation state."
      data-editorial-next-action={`Use the bottom ${presentation.requiredTabLabel} tab.`}
    >
      <div className="onboarding-guide-heading">
        <span className="eyebrow">First session · step {step} of 3</span>
        <span
          className="onboarding-required-tab"
          data-testid="onboarding-required-tab"
        >
          Required tab · {presentation.requiredTabLabel}
        </span>
      </div>
      <h2 id="first-session-guide-title">
        {compactTitle}
        <span className="visually-hidden">{presentation.title}</span>
      </h2>
      <p
        className="onboarding-explanation"
        data-testid="onboarding-explanation"
      >
        <span>{compactAction}</span>
        <span className="visually-hidden">{presentation.body}</span>
      </p>
      {inRequiredTab ? null : (
        <p className="onboarding-handoff" data-testid="onboarding-handoff">
          Use the bottom {presentation.requiredTabLabel} tab. This handoff does
          not navigate or change your current work.
        </p>
      )}
    </section>
  );
}

const screenInfoLabels: Record<TabId, string> = {
  build: "Build",
  jobs: "Jobs",
  career: "Career",
  upgrades: "Upgrades",
  inspect: "Inspect",
  research: "Research",
  laboratory: "Lab",
  world: "World",
};

const screenInfoGlyphs: Record<TabId, Glyph> = {
  build: glyphs.navigation.build,
  jobs: glyphs.navigation.jobs,
  career: glyphs.navigation.career,
  upgrades: glyphs.navigation.upgrades,
  inspect: glyphs.navigation.inspect,
  research: glyphs.navigation.research,
  laboratory: glyphs.navigation.laboratory,
  world: glyphs.navigation.world,
};

const screenInfoIntro: Record<TabId, string> = {
  build:
    "Tune the rail, then observe the result. Configure and placement are explicit; nothing buys, equips, or installs itself.",
  jobs: "After the first settlement, choose between two live routes. Each tile prices the current quote, delivery risk, actual cost, and a sequential estimate toward the next upgrade; Queue remains explicit.",
  career:
    "Draft up to four evening hours, review the forecast, then run once. Offline work is bounded freelance only and never spends beyond policy.",
  upgrades:
    "Cash creates ownership. Equip a rig or place a module as a separate, player-confirmed action; every gain carries a tradeoff.",
  inspect:
    "Compare predicted and observed signals, capture a baseline, and use the ledger when a result needs a cause rather than a guess.",
  research:
    "Evidence opens after a delivery, reputation, Cup submission, or product release. Once open, inspect evidence, assemble complementary strengths, and spend one bounded experiment at a time; a failure can still improve the next decision. Locked questions name the missing requirement.",
  laboratory:
    "Build capacity deliberately: machines, pipelines, collaborators, method, and scenario choices all remain inspectable.",
  world:
    "Attention, fear, and expectation are pressures around measured capability. Respond to the current narrative; no response is automatic.",
};

function ScreenInfo({
  tab,
  state,
  onboarding,
  onClose,
  returnFocus,
}: {
  tab: TabId;
  state: SimulationState;
  onboarding: FirstSessionPresentation;
  onClose: () => void;
  returnFocus?: RefObject<HTMLElement | null>;
}) {
  const label = screenInfoLabels[tab];
  const activeTask = state.jobs.activeTask ?? state.jobs.parallelTask;
  const selectedWorkload = getWorkload(state.workloadId);
  const lastSettlement = state.lastSettlement;
  const offlineReport = state.career.offlinePolicy.lastReport;
  const offlineAutomationReport = state.career.offlineAutomation?.lastReport;
  const facts: Array<{ label: string; value: string }> = [];
  let nextAction =
    "Choose the smallest explicit action, then inspect its result.";

  if (tab === "build") {
    const stage = state.slots.find((slot) => slot.slotId === "prepare");
    facts.push({
      label: "Rail",
      value: `${state.slots.length} stages · ${stage?.moduleId ? "configured" : "one slot open"}`,
    });
    facts.push({
      label: "Signal",
      value: `${state.metrics.dominantBottleneck} · ${Math.round(state.metrics.reliability * 100)}% reliability`,
    });
    nextAction = onboarding.active
      ? (onboarding.actionLabel ?? "Follow the first-session step.")
      : activeTask
        ? "Observe the active task, then change one stage if needed."
        : "Select a stage or open the module drawer.";
  } else if (tab === "jobs") {
    const offerMetrics = calculateMetrics({
      ...state,
      workloadId: selectedWorkload.id,
    });
    const offer = estimateWorkloadOffer(
      offerMetrics,
      getWorkloadQuote(state, selectedWorkload.id),
    );
    facts.push({
      label: "Now",
      value: `${selectedWorkload.name} · ${formatCompactCurrency(getWorkloadQuote(state, selectedWorkload.id).grossQuote)} quote`,
    });
    facts.push({
      label: "Forecast",
      value: `${offer.expectedNet >= 0 ? "+" : ""}${formatCompactCurrency(offer.expectedNet)} net · ${Math.round(offerMetrics.reliability * 100)}% delivery`,
    });
    if (lastSettlement) {
      facts.push({
        label: "Last result",
        value: `${lastSettlement.failed ? "Failed" : "Delivered"} · ${lastSettlement.netChange >= 0 ? "+" : ""}${formatExactCurrency(lastSettlement.netChange)} cash`,
      });
    }
    nextAction = lastSettlement?.failed
      ? "Repair the named constraint or choose a viable route."
      : activeTask
        ? "Observe the locked settlement before changing the route."
        : "Queue 1, or compare the explicit three-task plans.";
  } else if (tab === "career") {
    facts.push({
      label: "Tonight",
      value: `${state.career.schedule.hoursRemaining.toFixed(2)}h unallocated · night ${state.career.schedule.day}`,
    });
    facts.push({
      label: "Savings",
      value: formatCompactCurrency(state.career.savings),
    });
    if (offlineReport) {
      const net = offlineReport.gross - offlineReport.configuredCost;
      facts.push({
        label: "Return",
        value: `${offlineReport.appliedHours.toFixed(2)}h · ${net >= 0 ? "+" : ""}${formatExactCurrency(net)} net`,
      });
    }
    if (offlineAutomationReport) {
      facts.push({
        label: "Delegated",
        value: `${offlineAutomationReport.appliedHours.toFixed(2)}h · ${offlineAutomationReport.completedJobs} jobs · ${formatExactCurrency(offlineAutomationReport.totalSpend)} spend`,
      });
    }
    nextAction = offlineAutomationReport
      ? "Review delegated actions and deferred decisions before changing policy."
      : offlineReport
        ? "Review the return, then draft the next evening or adjust policy."
        : "Allocate time, review the forecast, then run once.";
  } else if (tab === "upgrades") {
    facts.push({
      label: "Cash",
      value: formatCompactCurrency(state.resources.money),
    });
    facts.push({
      label: "Equipped",
      value: getHardware(state.hardwareId).name,
    });
    facts.push({
      label: "Owned",
      value: `${state.ownedModuleIds.length} modules · ${state.ownedHardwareIds.length} rigs`,
    });
    nextAction = onboarding.active
      ? (onboarding.actionLabel ?? "Compare the recommended item.")
      : "Compare one affordable or owned item before buying or equipping.";
  } else if (tab === "inspect") {
    facts.push({
      label: "Bottleneck",
      value: state.metrics.dominantBottleneck,
    });
    facts.push({
      label: "Observed",
      value: `${state.metrics.observedQuality.toFixed(2)} quality · ${Math.round(state.metrics.observability * 100)}% evidence`,
    });
    facts.push({
      label: "Baseline",
      value: state.baselineMetrics ? "captured" : "not captured",
    });
    nextAction = state.baselineMetrics
      ? "Change one variable, then compare the observed delta."
      : "Capture a baseline before testing a change.";
  } else if (tab === "research") {
    facts.push({
      label: "Goal",
      value: state.research.goal?.text ?? "not set",
    });
    facts.push({
      label: "Frontier",
      value: `${state.research.frontier.completedProjectIds.length} complete · ${state.research.frontier.discoveredProjectIds.length} visible`,
    });
    facts.push({
      label: "Team",
      value: `${state.research.teamMemberIds.length} assigned · ${state.research.retainedKnowledge.toFixed(2)} retained`,
    });
    nextAction = state.research.activeProject
      ? "Keep the team intact until the measurement completes."
      : "Set a goal, inspect one question, then start a bounded study.";
  } else if (tab === "laboratory") {
    facts.push({
      label: "Access",
      value: state.laboratory.unlocked ? "unlocked" : "locked",
    });
    facts.push({
      label: "Capacity",
      value: `${state.laboratory.machines.length} machines · ${state.laboratory.pipelines.length} pipelines`,
    });
    facts.push({
      label: "Method",
      value: `${state.laboratory.reproducibility.documentedRuns} documented runs · ${Math.round(state.laboratory.reproducibility.score * 100)}% reproducible`,
    });
    nextAction = state.laboratory.unlocked
      ? "Acquire or assign one capacity choice, then queue a bounded run."
      : "Complete the first unmet requirement shown in the locked card.";
  } else {
    facts.push({
      label: "Attention",
      value: `${state.hypeFear.attention.toFixed(1)} / 100`,
    });
    facts.push({
      label: "Pressure",
      value: `${Math.round(state.hypeFear.fear * 100)}% fear · ${Math.round(state.hypeFear.expectationDebt * 100)}% debt`,
    });
    facts.push({
      label: "Narrative",
      value: state.hypeFear.pendingResponse
        ? "response required"
        : state.hypeFear.activeNarrativeId
          ? "countdown active"
          : "none active",
    });
    nextAction = state.hypeFear.pendingResponse
      ? "Choose one response; its stakeholder consequence is recorded."
      : "Cover the next narrative or return after evidence changes.";
  }

  return (
    <OverlayBoundary
      className="screen-info-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={`${label} info`}
    >
      <DetailsSurface
        title={`${label} info`}
        glyph={screenInfoGlyphs[tab]}
        onClose={onClose}
        returnFocus={returnFocus}
        autoFocusClose
        modal
      >
        <p className="screen-info-lede">{screenInfoIntro[tab]}</p>
        <dl className="screen-info-facts">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
        {onboarding.active && onboarding.body ? (
          <p className="screen-info-onboarding">
            <strong>First session:</strong> {onboarding.body}
          </p>
        ) : null}
        <p className="screen-info-next">
          <strong>Next:</strong> {nextAction}
        </p>
      </DetailsSurface>
    </OverlayBoundary>
  );
}

function WarningBanner({ state }: { state: SimulationState }) {
  const rig = getHardware(state.hardwareId);
  const workload = getWorkload(
    state.jobs.activeTask?.workloadId ??
      state.jobs.parallelTask?.workloadId ??
      state.workloadId,
  );
  const reserveGb = rig.memory - state.metrics.memoryAvailable;
  const canLowerReserve = state.memoryReserve > 0;
  const canUseLighterModule = state.slots.some((slotState) => {
    if (!slotState.moduleId) return false;
    const currentModule = getModule(slotState.moduleId);
    const slot = getSlot(slotState.slotId);
    return modules.some(
      (candidate) =>
        candidate.slotTypes.includes(slot.type) &&
        candidate.memory < currentModule.memory,
    );
  });
  const canUseLowerMemoryWorkload = workloads.some(
    (candidate) => candidate.memoryDemand < workload.memoryDemand,
  );
  const canLowerCompute = state.computeAllocation > 25;
  const canUseLowerCuWorkload = workloads.some(
    (candidate) => candidate.computeDemand < workload.computeDemand,
  );
  const nominal = state.lastWarning.includes("inside");
  let guidance =
    "Pressure is currently inside the modelled envelope. Queue work, then compare module order, policies, and observed results; this estimate does not prove future jobs will succeed.";
  if (state.metrics.memoryPressure > 1) {
    const actions = [
      canLowerReserve ? "lower the reserve" : null,
      canUseLighterModule
        ? "choose lighter compatible modules (drawer cards show GB)"
        : null,
      canUseLowerMemoryWorkload ? "choose a lower-memory workload" : null,
    ].filter((action): action is string => action !== null);
    const availableActions =
      actionSentence(actions) ||
      "Reserve, compatible-module memory, and workload memory demand are already at their current minima; this configuration cannot fit on the current rig.";
    const effectQualification = actions.length
      ? "These changes can reduce pressure; the warning does not assume one sole cause."
      : "The warning identifies a hard fit boundary, not one sole cause.";
    guidance = `This configuration needs ${formatNumber(state.metrics.memoryUsed, 1)} GB, but only ${formatNumber(state.metrics.memoryAvailable, 1)} GB is usable of ${formatNumber(rig.memory, 1)} GB total rig capacity; ${formatNumber(reserveGb, 1)} GB (${state.memoryReserve}%) is reserved. ${availableActions} ${effectQualification}`;
  } else if (state.metrics.thermalPressure > 1) {
    const actions = [
      canLowerCompute ? "lower compute budget" : null,
      canUseLowerCuWorkload ? "choose a workload with lower CU demand" : null,
    ].filter((action): action is string => action !== null);
    const availableActions =
      actionSentence(actions) ||
      "Compute budget and workload CU demand are already at their current minima; no current policy can reduce estimated heat further.";
    guidance = `Estimated thermal load is ${formatNumber(state.metrics.thermalLoad, 1)} against a ${rig.thermalLimit} limit. ${availableActions} Module swaps mainly change memory, throughput, quality, and reliability in this toy—not heat directly. The Animations control changes visuals only; it does not affect heat or simulation time. Throttling is predicted, not a certain hardware fault.`;
  } else if (state.metrics.orderWarnings.includes("no model stage")) {
    guidance = `Add an owned model module to an empty compatible process position, or move one back into the active graph. A pipeline without a model cannot produce an answer: accepted tasks fail and pay ${formatCompactCurrency(0)} gross.`;
  } else if (state.metrics.orderWarnings.length > 0) {
    guidance =
      "Put preparation before model and evaluation after model. Reordering changes throughput, quality, and reliability together; compare the baseline instead of assuming every delta has one cause.";
  } else if (state.metrics.reliability < 0.82) {
    guidance =
      "Choose a more reliable compatible module or stronger evaluation. Low reliability raises failure risk, but the event log distinguishes a direct failure cause from contributing conditions.";
  } else if (state.metrics.evaluationCoverage < 0.4) {
    guidance =
      "Try Robust Evaluation or Shadow evaluation for more evidence. Both can reduce throughput, and more evidence narrows blind spots without guaranteeing correctness.";
  }
  return (
    <aside
      className={`warning-banner ${nominal ? "nominal" : ""}`}
      aria-live="polite"
      aria-label="Current warning and actions"
    >
      <DecorativeGlyph>
        {nominal ? glyphs.status.passed : glyphs.status.warning}
      </DecorativeGlyph>
      <div>
        <strong>{state.lastWarning}</strong>
        <details>
          <summary>Warning details and valid responses</summary>
          <p>{guidance}</p>
          <p className="navigation-hint">
            Use the bottom tabs for Build, Jobs, Career, Upgrades, and Inspect.
          </p>
        </details>
      </div>
    </aside>
  );
}

function SecondaryControls({
  state,
  timeSpeed,
  onTimeSpeedChange,
}: {
  state: SimulationState;
  timeSpeed: TimeSpeed;
  onTimeSpeedChange: (speed: number) => void;
}) {
  const simulationContextRef = useRef<HTMLDetailsElement>(null);
  const nominal = state.lastWarning.includes("inside");
  const chooseTimeSpeed = (speed: number) => {
    onTimeSpeedChange(speed);
    // A speed choice is immediate. Return to the tab's dominant decision
    // instead of leaving secondary global controls over its first viewport.
    simulationContextRef.current?.removeAttribute("open");
  };
  return (
    <section className="secondary-controls" aria-label="Simulation context">
      <details
        className="simulation-context"
        data-testid="simulation-context"
        ref={simulationContextRef}
      >
        <summary
          aria-label={`Simulation time ${timeSpeed}×. ${state.lastWarning} Open controls and warning details.`}
        >
          <span className="simulation-context-speed">
            <DecorativeGlyph>{glyphs.resource.time}</DecorativeGlyph>
            <strong>Simulation</strong>
            <small>{timeSpeed}×</small>
          </span>
          <span
            className={`simulation-context-status ${nominal ? "nominal" : "warning"}`}
          >
            <DecorativeGlyph>
              {nominal ? glyphs.status.passed : glyphs.status.warning}
            </DecorativeGlyph>
            <span>{state.lastWarning}</span>
          </span>
        </summary>
        <div className="simulation-context-panel">
          <TimeSpeedControl value={timeSpeed} onChange={chooseTimeSpeed} />
          <WarningBanner state={state} />
        </div>
      </details>
    </section>
  );
}

function SaveRecoveryNotice({
  status,
  onDismiss,
}: {
  status: SaveRecoveryStatus;
  onDismiss: () => void;
}) {
  if (status.disposition === "none") return null;
  return (
    <aside
      className="save-recovery-notice"
      data-testid="save-recovery-status"
      role="status"
      aria-label="Save recovery status"
    >
      <div className="save-recovery-heading">
        <strong>Save recovery · {status.reason.replaceAll("-", " ")}</strong>
        <button
          type="button"
          aria-label="Dismiss recovery note"
          onClick={onDismiss}
        >
          Dismiss
        </button>
      </div>
      <p className="save-recovery-summary">
        Reset: {status.reset.join("; ") || "none"}.{" "}
        {status.backupCreated
          ? "Backup preserved."
          : "No raw backup available."}
      </p>
      <div className="save-recovery-details" aria-label="Recovery details">
        <p>
          Preserved:{" "}
          {status.preserved.join("; ") || "nothing from the saved run"}. Reset:{" "}
          {status.reset.join("; ") || "none"}.
        </p>
        <p>
          Next action: {status.nextAction}
          {status.backupCreated
            ? " One bounded raw recovery backup was preserved."
            : " No raw backup was available."}
        </p>
      </div>
    </aside>
  );
}

function PwaUpdateNotice({
  state,
  onUpdate,
  compact = false,
}: {
  state: PwaUpdateAvailableDetail;
  onUpdate: () => void;
  compact?: boolean;
}) {
  const activating = state.status === "activating";
  const failed = state.status === "failed";
  const savePending = failed && state.reason === "save-pending";
  const actionLabel = activating ? "Updating…" : failed ? "Retry" : "Update";
  const actionTitle = activating
    ? "Applying game update"
    : savePending
      ? "Update paused: save pending"
      : failed
        ? "Update failed — Retry"
        : "Update available";
  return (
    <aside
      className={`pwa-update-notice${compact ? " pwa-update-notice-compact" : ""}`}
      data-testid="pwa-update-notice"
      data-pwa-update-status={state.status}
      data-pwa-update-reason={state.reason ?? ""}
      role="status"
      aria-live="polite"
      aria-label="Game update"
    >
      {!compact ? (
        <div className="pwa-update-copy">
          <strong>{failed ? "Update paused" : "Update available"}</strong>
          <small>
            {savePending
              ? "Your save is still being written. Try again when it is safe."
              : failed
                ? "The current shell is still safe. Try again when ready."
                : "Your current run stays safe. Apply it when you choose."}
          </small>
        </div>
      ) : null}
      <button
        type="button"
        className="pwa-update-action"
        onClick={onUpdate}
        disabled={activating}
        aria-label={actionTitle}
        title={actionTitle}
      >
        {actionLabel}
      </button>
    </aside>
  );
}

function ModuleCard({
  moduleId,
  slotId,
  selected,
  compactTitle = false,
  owned = true,
  equipped = false,
  processing = false,
  statusOverride,
  requirement,
  compatibleWithSelectedStage,
  onSelect,
  onDragStart,
}: {
  moduleId: string;
  slotId?: string;
  selected: boolean;
  compactTitle?: boolean;
  owned?: boolean;
  equipped?: boolean;
  processing?: boolean;
  statusOverride?: string;
  requirement?: string;
  compatibleWithSelectedStage?: boolean;
  onSelect: (moduleId: string, fromSlotId?: string) => void;
  onDragStart: (
    event: ReactPointerEvent,
    moduleId: string,
    fromSlotId?: string,
  ) => void;
}) {
  const module = getModule(moduleId);
  const status =
    statusOverride ??
    (equipped
      ? "EQUIPPED"
      : owned
        ? "OWNED · DETAILS / DRAG"
        : module.projectRewardOnly
          ? "LOCKED · CAREER PROJECT"
          : `LOCKED · BUY ${formatCompactCurrency(module.purchaseCost)}`);
  return (
    <button
      type="button"
      className={`module-card ${compactTitle ? "pipeline-module-card" : ""} ${selected ? "selected" : ""} ${owned ? "owned" : "locked"} ${processing ? "is-processing" : ""} ${compatibleWithSelectedStage === false ? "incompatible" : ""}`}
      aria-pressed={selected}
      aria-label={`${module.name}. ${status}. ${requirement ? `${requirement} ` : ""}${module.description}`}
      title={module.name}
      data-module-id={module.id}
      onClick={() => onSelect(module.id, slotId)}
      onPointerDown={(event) => {
        if (owned) onDragStart(event, module.id, slotId);
      }}
    >
      <span
        className={`module-code module-art role-${module.role}`}
        aria-hidden="true"
      >
        <DecorativeGlyph>
          {pipelineGlyph(module.role, "process")}
        </DecorativeGlyph>
        {!compactTitle ? <small>{module.shortName}</small> : null}
      </span>
      <span className="module-copy">
        <strong className={compactTitle ? "module-name-full" : undefined}>
          {module.name}
        </strong>
        {compactTitle ? (
          <span className="module-name-compact" aria-hidden="true">
            {module.shortName}
          </span>
        ) : null}
        <small>
          {module.throughput}/m · {module.memory} GB ·{" "}
          {formatNumber(module.reliability * 100, 1)}%
        </small>
        <span className="module-status">{status}</span>
        {requirement ? (
          <small className="module-requirement">{requirement}</small>
        ) : null}
      </span>
      <span className="drag-grip" aria-hidden="true">
        ⠿
      </span>
    </button>
  );
}

function PipelineFlow({
  state,
  reducedMotion,
}: {
  state: SimulationState;
  reducedMotion: boolean;
}) {
  const task = state.jobs.activeTask ?? state.jobs.parallelTask;
  const progress = task ? Math.max(0, Math.min(1, task.progress)) : 0;
  const failureIndex = state.failedModuleId
    ? state.slots.findIndex((slot) => slot.moduleId === state.failedModuleId)
    : -1;
  const currentIndex = task
    ? Math.min(
        state.slots.length - 1,
        Math.floor(progress * state.slots.length),
      )
    : failureIndex >= 0
      ? failureIndex
      : -1;
  const currentSlot =
    currentIndex >= 0 ? getSlot(state.slots[currentIndex]!.slotId) : null;
  const paused = state.jobs.paused;
  const moving = task !== null && !paused;
  const status = paused
    ? "Paused at current stage"
    : failureIndex >= 0
      ? `Stopped at ${getSlot(state.slots[failureIndex]!.slotId).name}`
      : task
        ? `${getWorkload(task.workloadId).name} · ${Math.round(progress * 100)}%`
        : state.jobs.queued > 0
          ? `${state.jobs.queued} queued · waiting for dispatch`
          : "Ready for dispatch";

  return (
    <div
      className={`pipeline-flow ${moving ? "is-moving" : "is-still"} ${paused ? "is-paused" : ""} ${failureIndex >= 0 ? "is-failed" : ""} ${reducedMotion ? "still" : ""}`}
      aria-label="Animated data flow through the ordered pipeline"
      data-testid="pipeline-flow"
      data-flow-progress={Math.round(progress * 100)}
      data-flow-stage={currentSlot?.id ?? "none"}
    >
      <div className="pipeline-flow-heading">
        <span className="eyebrow">Data flow</span>
        <strong>{status}</strong>
      </div>
      <div className="pipeline-flow-track" aria-hidden="true">
        <span className="pipeline-flow-rail" />
        {state.slots.map((slotState, index) => {
          const slot = getSlot(slotState.slotId);
          const passed = currentIndex >= index;
          return (
            <span
              className={`pipeline-flow-node ${passed ? "passed" : ""} ${currentIndex === index ? "current" : ""}`}
              key={slot.id}
              style={{
                left: `${(index / Math.max(1, state.slots.length - 1)) * 100}%`,
              }}
            >
              <i />
              <small>{slot.name}</small>
            </span>
          );
        })}
        {task ? (
          <span
            className="pipeline-flow-packet"
            style={{ left: `${progress * 100}%` }}
          >
            <i />
            <span className="visually-hidden">
              {moving ? "Moving" : "Paused"} at {currentSlot?.name ?? "start"}
            </span>
          </span>
        ) : null}
      </div>
      <div className="pipeline-flow-footer">
        <span>{currentSlot ? `At ${currentSlot.name}` : "No active task"}</span>
        <span>{getSlot(state.metrics.bottleneckSlotId).name} constraint</span>
      </div>
    </div>
  );
}

function Pipeline({
  state,
  selected,
  selectedStageId,
  detail,
  onSelectStage,
  onOpenDetails,
  onCloseDetails,
  onBeginPlacement,
  onDragStart,
  onInstall,
  onOpenLibrary,
  command,
  reducedMotion,
}: {
  state: SimulationState;
  selected: PendingPlacement | null;
  selectedStageId: string;
  detail: ModuleDetail | null;
  onSelectStage: (slotId: string) => void;
  onOpenDetails: (moduleId: string, fromSlotId?: string) => void;
  onCloseDetails: () => void;
  onBeginPlacement: (moduleId: string, fromSlotId?: string) => void;
  onDragStart: (
    event: ReactPointerEvent,
    moduleId: string,
    fromSlotId?: string,
  ) => void;
  onInstall: (slotId: string) => void;
  onOpenLibrary: () => void;
  command: (command: SimulationCommand) => void;
  reducedMotion: boolean;
}) {
  const failureIndex = state.failedModuleId
    ? state.slots.findIndex((slot) => slot.moduleId === state.failedModuleId)
    : -1;
  const queueSlot = state.metrics.bottleneckSlotId;
  const processing =
    (state.jobs.activeTask !== null || state.jobs.parallelTask != null) &&
    !state.jobs.paused;
  return (
    <section
      className={`panel pipeline-panel build-pipeline-panel ${state.jobs.activeTask || state.jobs.queued > 0 ? "is-running" : "is-idle"} ${processing ? "is-processing" : "is-still"}`}
      aria-labelledby="pipeline-title"
      data-testid="pipeline-panel"
      data-pipeline-state={
        state.jobs.activeTask || state.jobs.queued > 0 ? "running" : "idle"
      }
      data-pipeline-processing={processing ? "true" : "false"}
    >
      <div className="section-heading">
        <div>
          <span className="eyebrow">Active pipeline</span>
          <h2 id="pipeline-title">Local inference rig</h2>
        </div>
        <span
          className={`status-chip ${state.jobs.paused ? "paused" : "live"}`}
        >
          {state.jobs.paused ? "Ⅱ Paused" : "● Live"}
        </span>
        <button
          type="button"
          className="pipeline-drawer-trigger secondary-action"
          aria-haspopup="dialog"
          aria-label="Open module drawer"
          onClick={onOpenLibrary}
        >
          <DecorativeGlyph>{glyphs.equipment.module}</DecorativeGlyph>
          <span aria-hidden="true">Modules</span>
        </button>
        <button
          type="button"
          className={`compact-branch-control ${state.branchEnabled ? "enabled" : ""}`}
          aria-label="Toggle shadow evaluation"
          aria-pressed={state.branchEnabled}
          onClick={() => command({ type: "TOGGLE_BRANCH" })}
          title="Toggle shadow evaluation"
        >
          <span aria-hidden="true">⑂</span>
        </button>
      </div>

      <div className="dispatch-strip" aria-label="Live dispatch">
        <span className="pipeline-dispatch-name">
          <DecorativeGlyph>{glyphs.status.active}</DecorativeGlyph>
          {state.jobs.activeTask
            ? getWorkload(state.jobs.activeTask.workloadId).name
            : state.jobs.parallelTask
              ? `Parallel · ${getWorkload(state.jobs.parallelTask.workloadId).name}`
              : state.jobs.queued > 0
                ? "Queued for dispatch"
                : "Awaiting dispatch"}
        </span>
        <span className="pipeline-dispatch-progress">
          {state.jobs.activeTask
            ? `${Math.round(state.jobs.activeTask.progress * 100)}%`
            : state.jobs.parallelTask
              ? `${Math.round(state.jobs.parallelTask.progress * 100)}%`
              : "0%"}
        </span>
        <span className="pipeline-dispatch-queue">
          {state.jobs.queued} queued
        </span>
        <span className="pipeline-dispatch-bottleneck">
          {getSlot(state.metrics.bottleneckSlotId).name}
        </span>
        <PipelineFlow state={state} reducedMotion={reducedMotion} />
      </div>
      {state.activeExpansionId ? (
        <p className="pipeline-scroll-hint">
          Expanded: 8 stages. Process 4–6 and Output remain in this same ordered
          rail; page scroll reaches every position.
        </p>
      ) : null}
      <ol
        className={`pipeline ${processing ? "is-processing" : "is-still"} ${reducedMotion ? "still" : ""}`}
        data-testid="pipeline"
        aria-label={`${state.slots.length} stage ordered pipeline`}
      >
        {state.slots.map((slotState, index) => {
          const slot = getSlot(slotState.slotId);
          const module = slotState.moduleId
            ? getModule(slotState.moduleId)
            : null;
          const compatible = selected
            ? module?.id !== selected.moduleId &&
              getModule(selected.moduleId).slotTypes.includes(slot.type)
            : false;
          const failed = failureIndex === index;
          const propagated = failureIndex >= 0 && index > failureIndex;
          const stageSelected = selectedStageId === slot.id;
          const bottleneck = slot.id === queueSlot;
          return (
            <li className="pipeline-stage-group" key={slot.id}>
              <div
                className={`pipeline-slot ${compatible ? "compatible" : ""} ${failed ? "failed" : ""} ${propagated ? "propagated" : ""} ${stageSelected ? "selected-stage" : ""} ${bottleneck ? "bottleneck" : ""}`}
                data-slot-id={slot.id}
                data-testid={`slot-${slot.id}`}
                data-bottleneck={bottleneck ? "true" : undefined}
              >
                <div className="slot-meta">
                  <button
                    type="button"
                    className="stage-select"
                    aria-pressed={stageSelected}
                    aria-label={`Select ${slot.name} stage`}
                    onClick={() => onSelectStage(slot.id)}
                  >
                    <b>{index + 1}</b> ·{" "}
                    <DecorativeGlyph>
                      {pipelineGlyph(module?.role ?? "empty", slot.type)}
                    </DecorativeGlyph>{" "}
                    {slot.name}
                  </button>
                  {bottleneck ? (
                    <span
                      className="queue-badge bottleneck-badge"
                      aria-label={
                        state.jobs.queued > 0
                          ? `${state.jobs.queued} jobs queued at bottleneck`
                          : `${getSlot(queueSlot).name} is the current bottleneck`
                      }
                    >
                      {state.jobs.queued > 0
                        ? `Q ${state.jobs.queued}`
                        : "LIMIT"}
                    </span>
                  ) : null}
                </div>
                {module ? (
                  <>
                    <ModuleCard
                      moduleId={module.id}
                      slotId={slot.id}
                      compactTitle
                      equipped
                      processing={processing}
                      selected={
                        selected?.moduleId === module.id &&
                        selected.fromSlotId === slot.id
                      }
                      onSelect={(moduleId, fromSlotId) => {
                        onSelectStage(slot.id);
                        onOpenDetails(moduleId, fromSlotId);
                      }}
                      onDragStart={onDragStart}
                    />
                  </>
                ) : (
                  <button
                    type="button"
                    className="empty-module stage-empty-action"
                    aria-pressed={stageSelected}
                    aria-label={`Select ${slot.name} empty bypassed stage`}
                    onClick={() => onSelectStage(slot.id)}
                  >
                    <strong>
                      <DecorativeGlyph>{glyphs.pipeline.empty}</DecorativeGlyph>{" "}
                      Empty / bypassed
                    </strong>
                    <small>
                      No memory, latency, cost, or processing effect.
                    </small>
                  </button>
                )}
                {compatible ? (
                  <button
                    className="snap-action"
                    type="button"
                    onClick={() => onInstall(slot.id)}
                  >
                    Snap here
                  </button>
                ) : null}
                {failed ? (
                  <span className="failure-label">✕ FAULT ORIGIN</span>
                ) : null}
                {propagated ? (
                  <span className="failure-label">✕ OUTPUT REJECTED</span>
                ) : null}
              </div>
              {slot.id === "runtime" ? (
                <div
                  className={`branch-junction ${state.branchEnabled ? "enabled" : ""}`}
                >
                  <button
                    type="button"
                    aria-label="Toggle shadow evaluation"
                    onClick={() => command({ type: "TOGGLE_BRANCH" })}
                    aria-pressed={state.branchEnabled}
                  >
                    <span aria-hidden="true">⑂</span>
                    <span>
                      <strong>Shadow evaluation</strong>
                      <small>
                        {state.branchEnabled
                          ? "20% traffic · evidence +10%"
                          : "Branch disabled"}
                      </small>
                    </span>
                  </button>
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>
      {detail?.fromSlotId ? (
        <DetailsSurface
          title={getModule(detail.moduleId).name}
          glyph={pipelineGlyph(getModule(detail.moduleId).role, "process")}
          onClose={onCloseDetails}
        >
          <p>{getModule(detail.moduleId).description}</p>
          <dl className="compact-details-grid">
            <div>
              <dt>Throughput</dt>
              <dd>{getModule(detail.moduleId).throughput}/m</dd>
            </div>
            <div>
              <dt>Memory</dt>
              <dd>{getModule(detail.moduleId).memory} GB</dd>
            </div>
            <div>
              <dt>Reliability</dt>
              <dd>
                {formatNumber(getModule(detail.moduleId).reliability * 100, 1)}%
              </dd>
            </div>
            <div>
              <dt>Operating cost</dt>
              <dd>
                {formatExactCurrency(getModule(detail.moduleId).costPerJob)}/job
              </dd>
            </div>
          </dl>
          <p>
            Details do not change the pipeline. Start placement explicitly to
            highlight compatible positions and inspect the resulting deltas.
          </p>
          <button
            type="button"
            className="equip-action"
            onClick={() => onBeginPlacement(detail.moduleId, detail.fromSlotId)}
          >
            Place {getModule(detail.moduleId).name} in Build
          </button>
          <button
            type="button"
            className="danger-action"
            aria-label={`Remove ${getModule(detail.moduleId).name} from ${getSlot(detail.fromSlotId).name} and bypass position`}
            onClick={() => {
              command({ type: "REMOVE_MODULE", slotId: detail.fromSlotId! });
              onCloseDetails();
            }}
          >
            Remove / bypass {getSlot(detail.fromSlotId).name}
          </button>
        </DetailsSurface>
      ) : null}
    </section>
  );
}

function ModuleLibrary({
  state,
  selected,
  selectedStageId,
  detail,
  onOpenDetails,
  onCloseDetails,
  onBeginPlacement,
  onDragStart,
}: {
  state: SimulationState;
  selected: PendingPlacement | null;
  selectedStageId: string;
  detail: ModuleDetail | null;
  onOpenDetails: (moduleId: string, fromSlotId?: string) => void;
  onCloseDetails: () => void;
  onBeginPlacement: (moduleId: string, fromSlotId?: string) => void;
  onDragStart: (
    event: ReactPointerEvent,
    moduleId: string,
    fromSlotId?: string,
  ) => void;
}) {
  const [showEveryModule, setShowEveryModule] = useState(false);
  const selectedSlot = state.slots.find(
    (slot) => slot.slotId === selectedStageId,
  );
  const selectedSlotSpec = selectedSlot ? getSlot(selectedSlot.slotId) : null;
  const inventory = selectModuleInventory(state, selectedStageId, {
    prioritizeUnplacedOwned: true,
  });
  const compatibleOwnedCount = inventory
    .find((section) => section.id === "owned")
    ?.entries.filter((entry) => entry.compatibleWithSelectedStage).length;
  const detailEntry = detail
    ? inventory
        .flatMap((section) => section.entries)
        .find((entry) => entry.module.id === detail.moduleId)
    : null;
  return (
    <section className="panel library-panel" aria-labelledby="library-title">
      <div className="section-heading compact">
        <div>
          <span className="eyebrow">Selected-stage inventory</span>
          <h2 id="library-title">Inspect, then place in Build</h2>
          <p className="section-note">
            The selected rail stage stays above this compact inventory. Drag an
            owned card or use its named placement action; buying remains in the
            bottom Upgrades tab.
          </p>
        </div>
      </div>
      {selectedSlotSpec ? (
        <div
          className="selected-stage-context"
          aria-label="Selected stage context"
        >
          <span className="eyebrow">Selected stage</span>
          <strong>
            {selectedSlotSpec.name} · {selectedSlotSpec.type}
          </strong>
          <small>
            {compatibleOwnedCount ?? 0} compatible owned module
            {compatibleOwnedCount === 1 ? "" : "s"} · all cards name live
            ownership, price, and compatibility.
          </small>
        </div>
      ) : null}
      <div className="module-inventory-sections">
        {inventory.map((section) => {
          const entries = showEveryModule
            ? section.entries
            : moduleInventoryDefaultEntries(section);
          return (
            <section
              className={`module-inventory-section ${section.id}`}
              key={section.id}
              aria-labelledby={`module-inventory-${section.id}`}
            >
              <div className="module-inventory-heading">
                <h3 id={`module-inventory-${section.id}`}>{section.label}</h3>
                <span>{section.entries.length}</span>
              </div>
              {entries.length ? (
                <div
                  className="module-library"
                  data-inventory-section={section.id}
                >
                  {entries.map((entry) => (
                    <ModuleCard
                      key={entry.module.id}
                      moduleId={entry.module.id}
                      selected={
                        selected?.moduleId === entry.module.id &&
                        !selected.fromSlotId
                      }
                      owned={entry.owned}
                      equipped={entry.equipped}
                      compatibleWithSelectedStage={
                        entry.compatibleWithSelectedStage
                      }
                      statusOverride={
                        entry.equipped
                          ? "EQUIPPED"
                          : entry.owned
                            ? "OWNED · DETAILS / DRAG"
                            : entry.affordable
                              ? `AFFORDABLE · BUY ${formatCompactCurrency(entry.module.purchaseCost)}`
                              : `LOCKED · BUY ${formatCompactCurrency(entry.module.purchaseCost)}`
                      }
                      requirement={entry.requirement}
                      onSelect={onOpenDetails}
                      onDragStart={onDragStart}
                    />
                  ))}
                </div>
              ) : (
                <p className="inventory-empty">
                  No modules currently match this live state.
                </p>
              )}
            </section>
          );
        })}
      </div>
      {!showEveryModule ? (
        <button
          type="button"
          className="catalogue-toggle"
          onClick={() => setShowEveryModule(true)}
        >
          {`Show every module (${modules.filter((module) => !module.projectRewardOnly).length})`}
        </button>
      ) : (
        <button
          type="button"
          className="catalogue-toggle"
          onClick={() => setShowEveryModule(false)}
        >
          Show compact next choices
        </button>
      )}
      {detail && !detail.fromSlotId && detailEntry ? (
        <DetailsSurface
          title={detailEntry.module.name}
          glyph={pipelineGlyph(detailEntry.module.role, "process")}
          onClose={onCloseDetails}
        >
          <p>{detailEntry.module.description}</p>
          <dl className="compact-details-grid">
            <div>
              <dt>Compatibility</dt>
              <dd>{detailEntry.module.slotTypes.join("/")}</dd>
            </div>
            <div>
              <dt>Throughput</dt>
              <dd>{detailEntry.module.throughput}/m</dd>
            </div>
            <div>
              <dt>Memory</dt>
              <dd>{detailEntry.module.memory} GB</dd>
            </div>
            <div>
              <dt>Reliability</dt>
              <dd>{formatNumber(detailEntry.module.reliability * 100, 1)}%</dd>
            </div>
          </dl>
          <p className="purchase-reason">{detailEntry.requirement}</p>
          {detailEntry.owned ? (
            <button
              type="button"
              className="equip-action"
              onClick={() => onBeginPlacement(detail.moduleId)}
            >
              Place {detailEntry.module.name} in Build
            </button>
          ) : (
            <p className="purchase-reason">
              Details do not begin placement. Buy this exact module in the
              bottom Upgrades tab, then return to Build to choose a compatible
              position.
            </p>
          )}
        </DetailsSurface>
      ) : null}
    </section>
  );
}

function PlacementTray({
  state,
  placement,
  onCancel,
}: {
  state: SimulationState;
  placement: PendingPlacement | null;
  onCancel: () => void;
}) {
  if (!placement) return null;
  const module = getModule(placement.moduleId);
  const compatible = compatiblePositionCount(state, placement);
  return (
    <aside className="placement-tray" role="status" aria-live="polite">
      <div>
        <span className="eyebrow">Placement ready</span>
        <strong>Place {module.name}</strong>
        <small>
          {compatible} compatible position{compatible === 1 ? "" : "s"} · choose
          Snap here or complete a touch-drag.
        </small>
      </div>
      <button type="button" onClick={onCancel}>
        Cancel placement
      </button>
    </aside>
  );
}

function BuildView({
  state,
  command,
  onboarding,
  investmentFocus,
  personalGoal,
  simultaneousGoalPin,
  onSimultaneousGoalPinChange,
  selected,
  selectedStageId,
  detail,
  onSelectStage,
  onOpenDetails,
  onCloseDetails,
  onBeginPlacement,
  onCancelPlacement,
  onDragStart,
  onInstall,
  onOpenArtwork,
  reducedMotion,
  timeSpeed,
  secondaryControls,
  trackingPreference,
  onTrackingPreferenceChange,
  workshopFeedbackKey = null,
  workshopFeedbackKind = null,
  workshopFeedbackPhase = null,
}: {
  state: SimulationState;
  command: (command: SimulationCommand) => void;
  onboarding: FirstSessionPresentation;
  investmentFocus: InvestmentFocusId | null;
  personalGoal: PersonalGoalId | null;
  simultaneousGoalPin: SimultaneousGoalPin | null;
  onSimultaneousGoalPinChange: (goal: SimultaneousGoalPin | null) => void;
  selected: PendingPlacement | null;
  selectedStageId: string;
  detail: ModuleDetail | null;
  onSelectStage: (slotId: string) => void;
  onOpenDetails: (moduleId: string, fromSlotId?: string) => void;
  onCloseDetails: () => void;
  onBeginPlacement: (moduleId: string, fromSlotId?: string) => void;
  onCancelPlacement: () => void;
  onDragStart: (
    event: ReactPointerEvent,
    moduleId: string,
    fromSlotId?: string,
  ) => void;
  onInstall: (slotId: string) => void;
  onOpenArtwork: () => void;
  reducedMotion: boolean;
  timeSpeed: TimeSpeed;
  secondaryControls: ReactNode;
  trackingPreference?: ChallengeTrackingPreference;
  onTrackingPreferenceChange?: (next: ChallengeTrackingPreference) => void;
  workshopFeedbackKey?: string | null;
  workshopFeedbackKind?: "settlement" | "upgrade" | null;
  workshopFeedbackPhase?: UpgradeTransition["phase"] | null;
}) {
  const effectiveChallengeTracking =
    trackingPreference ?? loadChallengeTracking();
  const onChallengeTrackingChange =
    onTrackingPreferenceChange ?? (() => undefined);
  const [presentation, setPresentation] = useState<"build" | "run">("build");
  const [libraryOpen, setLibraryOpen] = useState(false);
  const libraryTriggerRef = useRef<HTMLButtonElement>(null);
  const libraryRef = useRef<HTMLDivElement>(null);
  const libraryRestoreFocusRef = useRef<boolean | null>(true);
  const [placementSource, setPlacementSource] = useState<"library" | null>(
    null,
  );
  const expansion = pipelineExpansions[0];
  const expansionOwned = expansion
    ? state.ownedExpansionIds.includes(expansion.id)
    : false;
  const focus = investmentFocusOptions(state).find(
    (option) => option.id === investmentFocus,
  );
  const personal = personalGoalOption(
    state,
    personalGoal,
    undefined,
    timeSpeed,
  );
  const objective = onboarding.active
    ? onboarding.title
    : personal
      ? personal.targetName
      : focus
        ? focus.achieved
          ? focus.id === "expand-pipeline"
            ? "Configure six process positions"
            : "Inspect the equipped compute ceiling"
          : focus.title
        : !expansionOwned
          ? `Fund ${expansion?.name ?? "pipeline expansion"}`
          : state.activeExpansionId
            ? "Configure six process positions"
            : "Activate the owned expansion";
  const objectiveProgress = onboarding.active
    ? onboarding.progressPercent
    : personal
      ? personal.fundedPercent
      : focus
        ? focus.fundedPercent
        : !expansionOwned
          ? Math.min(
              100,
              (state.resources.money / (expansion?.purchaseCost ?? 1)) * 100,
            )
          : state.activeExpansionId
            ? Math.min(
                100,
                (state.slots.filter(
                  (slot) =>
                    getSlot(slot.slotId).type === "process" && slot.moduleId,
                ).length /
                  6) *
                  100,
              )
            : 0;
  const openingCue = onboarding.active
    ? null
    : selectOpeningRunCue(state, investmentFocus, personalGoal);
  const simultaneousGoals = selectSimultaneousGoals(
    state,
    personalGoal,
    timeSpeed,
    simultaneousGoalPin,
    onboarding.active,
    investmentFocus,
  );
  const beginPlacementFromLibrary = (moduleId: string, fromSlotId?: string) => {
    // Placement is a deliberate handoff from the drawer to the persistent
    // Build rail; do not steal focus back to the drawer opener on this close.
    libraryRestoreFocusRef.current = false;
    setPlacementSource("library");
    setLibraryOpen(false);
    onBeginPlacement(moduleId, fromSlotId);
  };
  const openLibrary = () => {
    if (document.activeElement instanceof HTMLButtonElement)
      libraryTriggerRef.current = document.activeElement;
    libraryRestoreFocusRef.current = true;
    setLibraryOpen(true);
  };
  const closeLibrary = () => {
    libraryRestoreFocusRef.current = true;
    setLibraryOpen(false);
  };
  useDialogFocusScope({
    rootRef: libraryRef,
    active: libraryOpen,
    onClose: closeLibrary,
    returnFocus: libraryTriggerRef,
    restoreFocusRef: libraryRestoreFocusRef,
  });
  const cancelPlacement = () => {
    const shouldReopenLibrary = placementSource === "library";
    const moduleId = selected?.moduleId;
    setPlacementSource(null);
    onCancelPlacement();
    if (shouldReopenLibrary) {
      libraryRestoreFocusRef.current = true;
      setLibraryOpen(true);
      requestAnimationFrame(() => {
        if (!moduleId) return;
        requestAnimationFrame(() => {
          document
            .querySelector<HTMLElement>(
              `.build-library-drawer [data-module-id="${moduleId}"]`,
            )
            ?.focus();
        });
      });
    }
  };
  const installPlacement = (slotId: string) => {
    setPlacementSource(null);
    onInstall(slotId);
  };
  return (
    <>
      <WorkstationHero
        state={state}
        onInspect={() => onSelectStage(selectedStageId)}
        onOpenArtwork={onOpenArtwork}
        feedbackKey={workshopFeedbackKey}
        feedbackKind={workshopFeedbackKind}
        feedbackPhase={workshopFeedbackPhase}
        headerAction={
          effectiveChallengeTracking.trackedChallengeId ? (
            <ChallengeTracker
              state={state}
              preference={effectiveChallengeTracking}
              onPreferenceChange={onChallengeTrackingChange}
              compact
              docked
            />
          ) : null
        }
      />
      <FirstSessionGuide presentation={onboarding} currentTab="build" />
      <section
        className={`mission-card build-mission-card ${onboarding.active ? "onboarding-mission" : ""}`}
        aria-label="Current objective and bottleneck"
        data-editorial-surface="global-objective"
        data-editorial-current-state={objective}
        data-editorial-consequence={`The next measured constraint is ${state.metrics.dominantBottleneck}.`}
        data-editorial-cost-risk="Changing the current pipeline remains an explicit player choice."
        data-goal-count={simultaneousGoals.length}
        data-editorial-next-action={
          onboarding.active
            ? `Use the bottom ${onboarding.requiredTabLabel} tab.`
            : objective
        }
      >
        <div>
          <span className="eyebrow">
            {onboarding.active ? "First-session action" : "Current objective"}
          </span>
          <strong>{objective}</strong>
          {onboarding.active ? (
            <small className="objective-handoff">
              Required tab · {onboarding.requiredTabLabel}
            </small>
          ) : null}
          <div
            className="progress-track"
            aria-label={`${Math.round(objectiveProgress)} percent of current objective`}
          >
            <span
              style={{
                width: `${objectiveProgress}%`,
              }}
            />
          </div>
          {personal ? (
            <small
              className="objective-forecast"
              data-testid="personal-goal-eta"
            >
              {personal.etaLabel} · {personal.offlineLabel}
            </small>
          ) : null}
          {openingCue ? (
            <small
              className="opening-run-cue"
              data-testid="opening-run-cue"
              data-opening-phase={openingCue.phase}
              data-opening-tab={openingCue.requiredTab}
              aria-label={`${openingCue.visibleLabel}. ${openingCue.body}. ${OPENING_TAB_LABELS[openingCue.requiredTab]} tab next.`}
            >
              <b>{openingCue.visibleLabel}</b>
              <span className="visually-hidden">{openingCue.body}</span>
              <em>{OPENING_TAB_LABELS[openingCue.requiredTab]} next</em>
            </small>
          ) : null}
        </div>
        <div>
          <span className="eyebrow">Dominant bottleneck</span>
          <strong className="bottleneck">
            {state.metrics.dominantBottleneck}
          </strong>
        </div>
        <div
          className="presentation-toggle"
          role="group"
          aria-label="Pipeline presentation"
        >
          <button
            type="button"
            aria-pressed={presentation === "build"}
            aria-label="Configure current pipeline presentation"
            onClick={() => setPresentation("build")}
          >
            <DecorativeGlyph>{glyphs.navigation.build}</DecorativeGlyph>{" "}
            Configure
          </button>
          <button
            type="button"
            aria-pressed={presentation === "run"}
            aria-label="Observe current pipeline presentation"
            onClick={() => setPresentation("run")}
          >
            ▶ Observe
          </button>
        </div>
        <SimultaneousGoalsStrip
          goals={simultaneousGoals}
          onPinChange={onSimultaneousGoalPinChange}
        />
      </section>
      <Pipeline
        state={state}
        command={command}
        selected={presentation === "build" ? selected : null}
        selectedStageId={selectedStageId}
        detail={presentation === "build" ? detail : null}
        onSelectStage={
          presentation === "build" ? onSelectStage : () => undefined
        }
        onOpenDetails={
          presentation === "build" ? onOpenDetails : () => undefined
        }
        onCloseDetails={
          presentation === "build" ? onCloseDetails : () => undefined
        }
        onBeginPlacement={
          presentation === "build" ? onBeginPlacement : () => undefined
        }
        onDragStart={presentation === "build" ? onDragStart : () => undefined}
        onInstall={
          presentation === "build" ? installPlacement : () => undefined
        }
        onOpenLibrary={openLibrary}
        reducedMotion={reducedMotion}
      />
      <DecisionSummary
        decision={presentBuildDecision(state, selectedStageId, {
          active: onboarding.active,
          action: onboarding.action,
          requiredTabLabel: onboarding.requiredTabLabel ?? undefined,
        })}
      />
      <div className="build-actions" role="group" aria-label="Build tools">
        <button
          type="button"
          className="secondary-action build-library-trigger"
          ref={libraryTriggerRef}
          aria-haspopup="dialog"
          aria-expanded={libraryOpen}
          onClick={openLibrary}
        >
          <DecorativeGlyph>{glyphs.equipment.module}</DecorativeGlyph> Open
          module drawer
        </button>
        <small>
          Choose a stage above, then inspect compatible owned modules in the
          drawer. The active rig stays visible while you compare.
        </small>
      </div>
      {secondaryControls}
      {presentation === "build" ? (
        <>
          <PlacementTray
            state={state}
            placement={selected}
            onCancel={cancelPlacement}
          />
          {libraryOpen ? (
            <div
              ref={libraryRef}
              className="build-library-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Build module drawer"
            >
              <div className="build-library-drawer-heading">
                <strong>
                  <DecorativeGlyph>{glyphs.equipment.module}</DecorativeGlyph>{" "}
                  Module drawer
                </strong>
                <button
                  type="button"
                  className="secondary-action"
                  onClick={closeLibrary}
                  aria-label="Close module drawer"
                >
                  Close
                </button>
              </div>
              <ModuleLibrary
                state={state}
                selected={selected}
                selectedStageId={selectedStageId}
                detail={detail}
                onOpenDetails={onOpenDetails}
                onCloseDetails={onCloseDetails}
                onBeginPlacement={beginPlacementFromLibrary}
                onDragStart={onDragStart}
              />
            </div>
          ) : null}
        </>
      ) : (
        <p className="observation-note is-observing">
          <DecorativeGlyph>{glyphs.resource.evidence}</DecorativeGlyph>{" "}
          Observation presentation: worker progress, queue, stage state, and
          settlement feedback remain live. Return to Build to edit the rail.
        </p>
      )}
    </>
  );
}

function MoneyLoop({
  state,
  reducedMotion,
  targetId,
  goalModuleId,
  personalGoalId,
  onPersonalGoalChange,
  timeSpeed,
  freshSettlementKey,
  onTargetChange,
  onboardingActive,
}: {
  state: SimulationState;
  reducedMotion: boolean;
  targetId: string | null;
  goalModuleId: string | null;
  personalGoalId?: PersonalGoalId | null;
  onPersonalGoalChange?: (goal: PersonalGoalId | null) => void;
  timeSpeed: TimeSpeed;
  freshSettlementKey?: string | null;
  onTargetChange: (targetId: string | null) => void;
  onboardingActive: boolean;
}) {
  const workload = getWorkload(state.workloadId);
  const quote = getWorkloadQuote(state, workload.id);
  const offerMetrics = calculateMetrics({
    ...state,
    workloadId: workload.id,
  });
  const offer = estimateWorkloadOffer(offerMetrics, quote);
  const settlement = state.lastSettlement;
  // A quote card is a compact summary, so each figure earns mill precision
  // only when that figure needs it. Exact settlement accounting remains in
  // the local presentation selector's native Details disclosure below.
  const quoteMoney = (amount: number) => formatCompactCurrency(amount);
  const targetOptions = modules
    .filter(
      (item) =>
        item.purchaseCost > 0 && !state.ownedModuleIds.includes(item.id),
    )
    .sort((left, right) => left.purchaseCost - right.purchaseCost);
  const target = targetOptions.find((item) => item.id === targetId) ?? null;
  const goalModule = goalModuleId
    ? (modules.find((item) => item.id === goalModuleId) ?? null)
    : null;
  const personalGoal = personalGoalOption(
    state,
    personalGoalId ?? null,
    undefined,
    timeSpeed,
  );
  const goalOwned = goalModule
    ? state.ownedModuleIds.includes(goalModule.id)
    : false;
  const goalInstalled = goalModule
    ? state.slots.some((slot) => slot.moduleId === goalModule.id)
    : false;
  // A selected personal goal is the single live savings thread. Keep the
  // older coarse useful-target preference intact in storage, but do not show
  // it beside a personal hardware/expansion/module target.
  const fundingTarget = personalGoal ? null : (goalModule ?? target);
  const fundingPercent = fundingTarget
    ? goalModule
      ? goalOwned
        ? 100
        : Math.min(100, (state.resources.money / goalModule.purchaseCost) * 100)
      : Math.min(
          100,
          (state.resources.money / fundingTarget.purchaseCost) * 100,
        )
    : 0;
  const fundingRemaining = fundingTarget
    ? goalOwned
      ? 0
      : Math.max(0, fundingTarget.purchaseCost - state.resources.money)
    : 0;
  const failureEvent = findSettlementFailureRecord(settlement, state.ledger);
  const recoveryQuote = settlement
    ? getWorkloadQuote(state, settlement.workloadId)
    : null;
  const settlementPresentation = selectSettlementPresentation({
    settlement,
    workloadName: settlement ? getWorkload(settlement.workloadId).name : null,
    completedJobs: state.jobs.completed,
    failureCause: settlementFailureCauseText(failureEvent),
    recoveryQuote,
    // The finite guide already owns the exact current first-session action;
    // repeating it in the settlement would create duplicate onboarding copy.
    showNextCue: !onboardingActive,
  });
  return (
    <section
      className={`money-loop ${settlement?.failed ? "has-failure" : ""}`}
      aria-labelledby="money-loop-title"
    >
      <div className="money-loop-route" aria-label="Money loop">
        <span>1 Choose</span>
        <span aria-hidden="true">→</span>
        <span>2 Queue</span>
        <span aria-hidden="true">→</span>
        <span>3 Run</span>
        <span aria-hidden="true">→</span>
        <span>4 Complete</span>
        <span aria-hidden="true">→</span>
        <span>5 Payout</span>
      </div>
      <div className="money-loop-copy">
        <div>
          <span className="eyebrow">Selected-work live quote</span>
          <h3 id="money-loop-title">{workload.name}</h3>
          <p>
            {quoteMoney(quote.grossQuote)} gross if accepted now ·{" "}
            {quoteMoney(offerMetrics.operatingCost)} estimated operating cost ·{" "}
            {offer.expectedNet >= 0 ? "+" : ""}
            {quoteMoney(offer.expectedNet)} expected net at{" "}
            {Math.round(offerMetrics.reliability * 100)}% modeled delivery.
            Demand {quote.demandPercent}% · {quote.trend}.{" "}
            {quote.forecastGrossQuote !== undefined
              ? `Forecast ${quoteMoney(quote.forecastGrossQuote)} (${quote.forecastDelta && quote.forecastDelta > 0 ? "+" : ""}${quoteMoney(quote.forecastDelta ?? 0)}). `
              : ""}
            {offer.guaranteedFailure
              ? `Guaranteed failure in this configuration: ${quoteMoney(0)} expected gross.`
              : `Failed jobs receive ${quoteMoney(0)} gross.`}
          </p>
          <small>
            {quote.reason} Actual cost is locked only by the configuration that
            completes the task.
          </small>
        </div>
        <div
          className={`settlement ${settlement?.failed ? "failure" : ""} ${freshSettlementKey && settlement && (settlement.ledgerEventId ?? `${settlement.taskId}:${settlement.tick}`) === freshSettlementKey ? "settlement-pulse" : ""}`}
          aria-live="polite"
        >
          <span className="eyebrow">Latest settlement</span>
          {settlementPresentation.settlement &&
          settlementPresentation.accounting ? (
            <>
              <strong
                className={
                  settlementPresentation.settlement.netChange < 0
                    ? "bad"
                    : "good"
                }
              >
                {settlementPresentation.netChange}
              </strong>
              <p
                className="settlement-overview"
                data-testid="settlement-overview"
              >
                <strong>{settlementPresentation.outcome}</strong>{" "}
                {settlementPresentation.overview}
              </p>
              {settlementPresentation.recognition ? (
                <p className="settlement-recognition">
                  {settlementPresentation.recognition}
                  {reducedMotion
                    ? " Recorded immediately (reduced motion)."
                    : ""}
                </p>
              ) : null}
              {settlementPresentation.failureCause ? (
                <p className="settlement-recovery">
                  <strong>Failure record:</strong>{" "}
                  {settlementPresentation.failureCause}{" "}
                  {settlementPresentation.recovery}
                </p>
              ) : null}
              {settlementPresentation.nextCue ? (
                <p className="settlement-next-cue">
                  {settlementPresentation.nextCue}
                </p>
              ) : null}
              <details
                className="settlement-accounting"
                data-testid="settlement-accounting"
              >
                <summary>Settlement accounting and provenance</summary>
                <div className="settlement-accounting-body">
                  <p>{settlementPresentation.accounting.task}</p>
                  <p>{settlementPresentation.accounting.outcomeCounts}</p>
                  <p>{settlementPresentation.accounting.equation}</p>
                  <p>{settlementPresentation.accounting.payment}</p>
                  <p>{settlementPresentation.accounting.cashChange}</p>
                  <p>{settlementPresentation.accounting.precision}</p>
                </div>
              </details>
            </>
          ) : (
            <strong data-testid="settlement-overview">
              {settlementPresentation.overview}
            </strong>
          )}
        </div>
      </div>
      {fundingTarget ? (
        <section
          className="next-target funding-progress"
          aria-label="Next useful target"
        >
          <span className="funding-progress-art" aria-hidden="true">
            <DecorativeGlyph>
              {pipelineGlyph(fundingTarget.role, "process")}
            </DecorativeGlyph>
          </span>
          <div>
            <span className="eyebrow">Next useful target</span>
            {fundingTarget ? (
              <strong>
                {fundingTarget.name} ·{" "}
                {formatCompactCurrency(fundingTarget.purchaseCost)} ·{" "}
                {goalModule
                  ? goalInstalled
                    ? "active now"
                    : goalOwned
                      ? "owned · place it"
                      : `${Math.round(fundingPercent)}% funded`
                  : state.resources.money >= fundingTarget.purchaseCost
                    ? "affordable now"
                    : `${formatCompactCurrency(fundingRemaining)} remaining`}
              </strong>
            ) : null}
            <div
              className="progress-track funding-progress-track"
              role="meter"
              aria-label={`${fundingTarget.name} funding progress`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(fundingPercent)}
            >
              <span style={{ width: `${fundingPercent}%` }} />
            </div>
            <small className="funding-progress-caption">
              {goalInstalled
                ? "Production impact is live. Compare the next bottleneck after the next delivery."
                : goalOwned
                  ? "Ownership is durable. Placement remains an explicit Build action."
                  : `${formatCompactCurrency(fundingRemaining)} to go · successful deliveries fund this target.`}
            </small>
          </div>
          {!onboardingActive && targetOptions.length ? (
            <div className="target-controls">
              <label>
                <span className="visually-hidden">Next useful target</span>
                <select
                  value={targetId ?? ""}
                  onChange={(event) =>
                    onTargetChange(event.currentTarget.value || null)
                  }
                >
                  <option value="">No target</option>
                  {targetOptions.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} · {formatCompactCurrency(item.purchaseCost)}
                    </option>
                  ))}
                </select>
              </label>
              {target ? (
                <button type="button" onClick={() => onTargetChange(null)}>
                  Dismiss target
                </button>
              ) : null}
            </div>
          ) : null}
        </section>
      ) : null}
      {personalGoal ? (
        <section
          className="personal-goal-inline"
          aria-label="Personal goal progress"
          data-testid="personal-goal-inline"
        >
          <span className="personal-goal-inline-mark" aria-hidden="true">
            <DecorativeGlyph>
              {personalGoal.kind === "hardware"
                ? glyphs.equipment.rig
                : personalGoal.kind === "expansion"
                  ? glyphs.equipment.expansion
                  : glyphs.equipment.module}
            </DecorativeGlyph>
          </span>
          <div>
            <span className="eyebrow">
              Personal goal · {personalGoal.status}
            </span>
            <strong>{personalGoal.targetName}</strong>
            <div
              className="progress-track personal-goal-inline-track"
              role="meter"
              aria-label={`${personalGoal.targetName} personal goal progress`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(personalGoal.fundedPercent)}
            >
              <span style={{ width: `${personalGoal.fundedPercent}%` }} />
            </div>
            <small>
              {personalGoal.ready
                ? personalGoal.etaLabel
                : `${formatCompactCurrency(personalGoal.remaining)} to go · ${personalGoal.etaLabel}`}
              {" · "}
              {personalGoal.offlineLabel}
            </small>
            {onPersonalGoalChange ? (
              <label className="personal-goal-inline-control">
                <span className="visually-hidden">Change personal goal</span>
                <select
                  aria-label="Change personal goal"
                  value={personalGoalId ?? ""}
                  onChange={(event) =>
                    onPersonalGoalChange(
                      isPersonalGoalId(event.currentTarget.value)
                        ? event.currentTarget.value
                        : null,
                    )
                  }
                >
                  <option value="">Clear personal goal</option>
                  {personalGoalOptions(
                    state,
                    undefined,
                    undefined,
                    timeSpeed,
                  ).map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.targetName} · {formatCompactCurrency(option.cost)}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
          </div>
        </section>
      ) : null}
      <p className="earnings-total">
        Run totals: {formatCompactCurrency(state.jobs.grossEarned)} gross earned
        · {formatCompactCurrency(state.jobs.operatingCostsPaid)} operating costs
        paid.
      </p>
    </section>
  );
}

function UpgradeFeedback({ state }: { state: SimulationState }) {
  if (!state.lastUpgradeNotice) return null;
  const compactMessage = (
    state.lastUpgradeNotice.message.split(". ", 1)[0] ??
    state.lastUpgradeNotice.message
  ).replace(/: .+$/, "");
  return (
    <div
      className={`upgrade-feedback ${state.lastUpgradeNotice.kind}`}
      role="status"
      aria-label="Latest upgrade action"
      aria-description={state.lastUpgradeNotice.message}
      title={state.lastUpgradeNotice.message}
    >
      <strong>Upgrade result</strong>
      <span className="upgrade-feedback-summary">{compactMessage}</span>
      <span className="visually-hidden">{state.lastUpgradeNotice.message}</span>
    </div>
  );
}

function progressItemName(transition: UpgradeTransition): string | null {
  if (!transition.itemId) return null;
  return (
    modules.find((item) => item.id === transition.itemId)?.name ??
    hardware.find((item) => item.id === transition.itemId)?.name ??
    pipelineExpansions.find((item) => item.id === transition.itemId)?.name ??
    null
  );
}

function signedProgressCurrency(amount: number): string {
  if (amount === 0) return formatCompactCurrency(0);
  return `${amount > 0 ? "+" : "−"}${formatCompactCurrency(Math.abs(amount))}`;
}

function formatMetricDelta(
  value: number,
  digits: number,
  suffix: string,
  inverse = false,
): string | null {
  if (Math.abs(value) < 0.0001) return null;
  const sign = value > 0 ? "+" : "−";
  const tone = value > 0 !== inverse ? "good" : "bad";
  return `${sign}${formatNumber(Math.abs(value), digits)}${suffix}:${tone}`;
}

function RewardMomentArt({ kind }: { kind: "milestone" | "unlock" | "chain" }) {
  return (
    <span
      className={`reward-moment-art reward-moment-${kind}`}
      data-testid="reward-moment"
      aria-hidden="true"
    >
      <svg viewBox="0 0 42 42" focusable="false">
        {kind === "unlock" ? (
          <>
            <path d="M9 34V15l12-8 12 8v19Z" />
            <path d="M15 34V22h12v12M21 7v8M17 11h8" />
            <circle cx="21" cy="26" r="2.4" />
          </>
        ) : kind === "chain" ? (
          <>
            <path d="M12 17l-3 3a7 7 0 0 0 10 10l4-4" />
            <path d="m30 25 3-3a7 7 0 0 0-10-10l-4 4" />
            <path d="m16 26 10-10" />
          </>
        ) : (
          <>
            <path d="m21 5 4.5 10 11 1-8.5 7.3 2.6 10.7L21 28.5 11.4 34l2.6-10.7L5.5 16l11-1Z" />
            <circle cx="21" cy="20" r="2.2" />
          </>
        )}
      </svg>
    </span>
  );
}

function UpgradeMomentArt({ phase }: { phase: UpgradeTransition["phase"] }) {
  return (
    <span
      className={`upgrade-moment-art upgrade-moment-${phase}`}
      data-testid="upgrade-moment"
      aria-hidden="true"
    >
      <svg viewBox="0 0 42 42" focusable="false">
        {phase === "activation" ? (
          <>
            <path d="M21 5v32M5 21h32" />
            <circle cx="21" cy="21" r="11" />
            <path d="m16 21 3.5 3.5L27 17" />
          </>
        ) : phase === "removal" ? (
          <>
            <rect x="9" y="10" width="24" height="22" rx="3" />
            <path d="M14 15h14M14 21h14M14 27h8" />
            <path d="m27 28 8 8M35 28l-8 8" />
          </>
        ) : (
          <>
            <rect x="8" y="10" width="26" height="22" rx="3" />
            <path d="M13 16h16M13 22h9M13 28h13" />
            <path d="M33 8v8M29 12h8" />
          </>
        )}
      </svg>
    </span>
  );
}

function ProgressToast({
  transition,
  reducedMotion,
  deliveryChain = 0,
}: {
  transition: ProgressTransition | null;
  reducedMotion: boolean;
  deliveryChain?: number;
}) {
  if (!transition) return null;
  if (transition.kind === "settlement") {
    const workload = getWorkload(transition.settlement.workloadId);
    const title =
      transition.settlementCount > 1
        ? `${transition.settlementCount} deliveries settled`
        : transition.settlement.failed === 1
          ? "Delivery failed"
          : "Delivery paid";
    return (
      <aside
        className={`progress-toast settlement-toast ${transition.settlement.failed === 1 ? "failure" : "success"} ${transition.milestones.length || transition.unlockedFeatures.length ? "major-reward" : "quiet-reward"} ${deliveryChain >= 2 && transition.failedCount === 0 ? "has-chain" : ""} ${reducedMotion ? "still" : ""}`}
        role="status"
        aria-live="polite"
        data-testid="progress-toast"
        data-progress-kind="settlement"
        data-progress-key={transition.key}
        data-delivery-chain={deliveryChain}
      >
        <span className="progress-toast-mark" aria-hidden="true">
          <DecorativeGlyph>
            {transition.settlement.failed === 1
              ? glyphs.status.failure
              : glyphs.status.passed}
          </DecorativeGlyph>
        </span>
        <span className="progress-toast-copy">
          <strong>{title}</strong>
          <small>
            {workload.name} ·{" "}
            <span className="visually-hidden">
              {signedProgressCurrency(transition.netChange)} net
            </span>
          </small>
          {transition.failureCause ? (
            <span className="progress-toast-cause">
              {transition.failureCause}
            </span>
          ) : null}
        </span>
        <span
          className="progress-toast-cash earnings-delta"
          data-testid="settlement-cash-delta"
          aria-label={`Cash change ${signedProgressCurrency(transition.netChange)}`}
        >
          {signedProgressCurrency(transition.netChange)}
          <small>cash</small>
        </span>
        <span className="progress-toast-ledger">
          <b>{formatCompactCurrency(transition.grossPayout)}</b>
          <small>gross</small>
          <b>{formatCompactCurrency(transition.operatingCostPaid)}</b>
          <small>cost paid</small>
        </span>
        {transition.milestones.length || transition.unlockedFeatures.length ? (
          <span
            className="progress-toast-rewards"
            data-testid="settlement-rewards"
            aria-label="Rewards and newly available features"
          >
            <RewardMomentArt
              kind={transition.unlockedFeatures.length ? "unlock" : "milestone"}
            />
            {transition.milestones.length ? (
              <span className="progress-toast-reward-group">
                <b>Milestone ·</b>
                <span> {transition.milestones.join(" · ")}</span>
              </span>
            ) : null}
            {transition.unlockedFeatures.length ? (
              <span className="progress-toast-reward-group">
                <b>Unlocked ·</b>
                <span> {transition.unlockedFeatures.join(" · ")}</span>
              </span>
            ) : null}
            {deliveryChain >= 2 && transition.failedCount === 0 ? (
              <span
                className="progress-toast-combo"
                data-testid="reward-combo"
                aria-label={`Delivery chain ${deliveryChain}. Visual recognition only. No cash multiplier.`}
              >
                <b>CHAIN {deliveryChain}</b>
                <small>visual streak</small>
              </span>
            ) : null}
          </span>
        ) : deliveryChain >= 2 && transition.failedCount === 0 ? (
          <span
            className="progress-toast-rewards progress-toast-rewards-chain"
            data-testid="settlement-rewards"
            aria-label="Delivery chain visual recognition"
          >
            <RewardMomentArt kind="chain" />
            <span
              className="progress-toast-combo"
              data-testid="reward-combo"
              aria-label={`Delivery chain ${deliveryChain}. Visual recognition only. No cash multiplier.`}
            >
              <b>CHAIN {deliveryChain}</b>
              <small>visual streak</small>
            </span>
          </span>
        ) : null}
      </aside>
    );
  }

  const itemName = progressItemName(transition);
  const phaseLabel: Record<UpgradeTransition["phase"], string> = {
    purchase: "OWNED",
    equip: "EQUIPPED",
    placement: "INSTALLED",
    activation: "ONLINE",
    removal: "BYPASSED",
    change: "UPDATED",
  };
  const metrics = [
    formatMetricDelta(transition.metrics.throughputPerMinute, 1, "/m"),
    formatMetricDelta(transition.metrics.memoryAvailable, 1, " GB"),
    formatMetricDelta(transition.metrics.reliability * 100, 1, "%"),
    formatMetricDelta(transition.metrics.operatingCost, 3, "/job", true),
  ].filter((value): value is string => value !== null);
  const impactSummary = [
    `throughput ${formatNumber(transition.beforeMetrics.throughputPerMinute, 1)}/m → ${formatNumber(transition.afterMetrics.throughputPerMinute, 1)}/m`,
    `reliability ${formatNumber(transition.beforeMetrics.reliability * 100, 1)}% → ${formatNumber(transition.afterMetrics.reliability * 100, 1)}%`,
    `cost ${formatExactCurrency(transition.beforeMetrics.operatingCost)}/job → ${formatExactCurrency(transition.afterMetrics.operatingCost)}/job`,
  ];
  return (
    <aside
      className={`progress-toast upgrade-toast ${transition.phase} ${reducedMotion ? "still" : ""}`}
      role="status"
      aria-live="polite"
      data-testid="progress-toast"
      data-progress-kind="upgrade"
      data-progress-key={transition.key}
      data-upgrade-phase={transition.phase}
    >
      <span className="progress-toast-mark" aria-hidden="true">
        <DecorativeGlyph>
          {transition.phase === "purchase"
            ? glyphs.equipment.module
            : transition.phase === "removal"
              ? glyphs.pipeline.bypass
              : transition.phase === "activation"
                ? glyphs.status.active
                : glyphs.status.equipped}
        </DecorativeGlyph>
      </span>
      <UpgradeMomentArt phase={transition.phase} />
      <span className="progress-toast-copy">
        <strong>{itemName ?? "Pipeline change"}</strong>
        <small>
          {phaseLabel[transition.phase]} ·{" "}
          {transition.phase === "purchase"
            ? "Place in Build."
            : "Live metrics updated."}
        </small>
        <span
          className="progress-toast-impact"
          aria-label="Before and after pipeline impact"
        >
          {transition.phase === "purchase"
            ? "Ownership changed · place it to affect the live rail"
            : impactSummary.join(" · ")}
        </span>
      </span>
      {metrics.length ? (
        <span
          className="progress-toast-metrics"
          aria-label="Observed metric changes"
        >
          {metrics.map((metric) => {
            const [label, tone] = metric.split(":");
            return (
              <b className={tone} key={metric}>
                {label}
              </b>
            );
          })}
        </span>
      ) : null}
    </aside>
  );
}

type RewardFlightGeometry = {
  left: number;
  top: number;
  deltaX: number;
  deltaY: number;
};

/** A decorative cash token travels from the earned delta to the real HUD. */
function RewardCashFlight({
  transition,
  reducedMotion,
}: {
  transition: ProgressTransition | null;
  reducedMotion: boolean;
}) {
  const [geometry, setGeometry] = useState<RewardFlightGeometry | null>(null);
  const [finished, setFinished] = useState(false);

  useLayoutEffect(() => {
    setGeometry(null);
    setFinished(false);
    if (
      !transition ||
      reducedMotion ||
      transition.kind !== "settlement" ||
      transition.failedCount > 0 ||
      transition.netChange <= 0
    )
      return;
    const frame = window.requestAnimationFrame(() => {
      const source = document.querySelector<HTMLElement>(
        '[data-testid="settlement-cash-delta"]',
      );
      const target = document.querySelector<HTMLElement>(
        '[data-testid="resource-money-value"]',
      );
      if (!source || !target) return;
      const sourceBox = source.getBoundingClientRect();
      const targetBox = target.getBoundingClientRect();
      const sourceX = sourceBox.left + sourceBox.width / 2;
      const sourceY = sourceBox.top + sourceBox.height / 2;
      const targetX = targetBox.left + targetBox.width / 2;
      const targetY = targetBox.top + targetBox.height / 2;
      setGeometry({
        left: sourceX,
        top: sourceY,
        deltaX: targetX - sourceX,
        deltaY: targetY - sourceY,
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [reducedMotion, transition]);

  if (!geometry || finished) return null;
  return (
    <span
      className="reward-cash-flight"
      data-testid="reward-cash-flight"
      aria-hidden="true"
      style={
        {
          left: `${geometry.left}px`,
          top: `${geometry.top}px`,
          "--reward-flight-x": `${geometry.deltaX}px`,
          "--reward-flight-y": `${geometry.deltaY}px`,
        } as CSSProperties
      }
      onAnimationEnd={() => setFinished(true)}
    >
      +
      {formatCompactCurrency(
        transition?.kind === "settlement" ? transition.netChange : 0,
      )}
    </span>
  );
}

function formatOpportunityStake(stake: OpportunityStake): string {
  const sign = stake.amount > 0 ? "+" : stake.amount < 0 ? "−" : "";
  const amount = Math.abs(stake.amount);
  if (stake.unit === "cash")
    return `${sign}${formatCompactCurrency(amount)}${stake.label === "rate" ? "/h" : ""}`;
  if (stake.unit === "reputation") return `${sign}${amount.toFixed(2)} rep`;
  if (stake.unit === "progress") return `${sign}${amount.toFixed(3)}`;
  if (stake.unit === "risk") return `${sign}${amount.toFixed(2)} risk`;
  if (stake.unit === "attention") return `${sign}${amount.toFixed(0)} reach`;
  if (stake.unit === "coverage") return `${sign}${amount.toFixed(2)} cover`;
  if (stake.unit === "knowledge")
    return `${sign}${amount.toFixed(2)} knowledge`;
  if (stake.unit === "debt") return `${sign}${amount.toFixed(2)} debt`;
  if (stake.unit === "time") return `${sign}${amount.toFixed(2)}h`;
  if (stake.unit === "warning")
    return `${sign}${amount.toFixed(0)} warning${amount === 1 ? "" : "s"}`;
  if (stake.unit === "lock")
    return `${sign}${amount.toFixed(0)} locked lane${amount === 1 ? "" : "s"}`;
  return amount > 0 ? "owned" : "no spend";
}

function opportunityStakeLabel(stake: OpportunityStake): string {
  // These compact relationship labels already exist in the formatted unit;
  // repeating them creates noisy strings such as "rep +0.12 rep" on narrow
  // portrait cards.
  if (
    stake.label === "rep" ||
    stake.label === "locks" ||
    stake.label === "rate"
  )
    return formatOpportunityStake(stake);
  return `${stake.label} ${formatOpportunityStake(stake)}`;
}

function RelationshipRail({
  state,
  opportunityId,
}: {
  state: SimulationState;
  opportunityId?: OpportunityId;
}) {
  const relationshipId =
    (opportunityId ? relationshipForOpportunity(opportunityId) : null) ??
    state.relationships?.lastUpdate?.relationshipId;
  if (!relationshipId || !state.relationships) return null;
  const record = relationshipRecord(state.relationships, relationshipId);
  const spec = relationshipSpec(relationshipId);
  const stage =
    [
      "new contact",
      "working trust",
      "trusted channel",
      "partner",
      "exclusive ally",
    ][record.stage] ?? "new contact";
  return (
    <div className="relationship-rail" data-testid="relationship-rail">
      <RelationshipPortrait id={relationshipId} />
      <div className="relationship-rail-copy">
        <span className="eyebrow">Relationship · {stage}</span>
        <strong>{spec.name}</strong>
        <small>
          {spec.role} · {record.affinity}/100 trust
        </small>
        {state.relationships.lastUpdate?.relationshipId === relationshipId ? (
          <small className="relationship-rail-update">
            {state.relationships.lastUpdate.title} ·{" "}
            {state.relationships.lastUpdate.summary}
          </small>
        ) : null}
        {state.relationships.contract?.id === "mara-retainer" &&
        relationshipId === "mara-client" ? (
          <small className="relationship-rail-contract">
            {state.relationships.contract.exclusive
              ? "Exclusive retainer"
              : "Permanent retainer"}{" "}
            · +{formatCompactCurrency(state.relationships.contract.cashPerHour)}
            /h ·{" "}
            {formatCompactCurrency(
              state.relationships.contract.totalEarned,
            )}{" "}
            earned
          </small>
        ) : null}
      </div>
    </div>
  );
}

function OpportunityDock({
  state,
  command,
  reducedMotion,
}: {
  state: SimulationState;
  command: (command: SimulationCommand) => void;
  reducedMotion: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [dismissedReceiptKey, setDismissedReceiptKey] = useState<string | null>(
    null,
  );
  const pending = state.opportunities.pending;
  const receipt = state.opportunities.lastResolution;
  const receiptKey = receipt
    ? `${receipt.offerId}:${receipt.choiceId}:${receipt.resolvedAtTick}`
    : null;
  const visibleReceipt =
    receipt && dismissedReceiptKey !== receiptKey ? receipt : null;
  useEffect(() => {
    if (dismissedReceiptKey !== null && dismissedReceiptKey !== receiptKey)
      setDismissedReceiptKey(null);
  }, [dismissedReceiptKey, receiptKey]);
  useEffect(() => {
    if (!receiptKey) return;
    const timer = window.setTimeout(() => {
      setDismissedReceiptKey(receiptKey);
    }, REWARD_NOTIFICATION_AUTO_DISMISS_MS);
    return () => window.clearTimeout(timer);
  }, [receiptKey]);
  if (
    !pending &&
    !visibleReceipt &&
    !state.relationships?.lastUpdate &&
    !state.relationships?.contract
  )
    return null;
  const warning =
    pending && state.lastUpgradeNotice?.kind === "warning"
      ? state.lastUpgradeNotice.message
      : null;
  return (
    <aside
      className={`opportunity-dock ${open ? "is-open" : ""} ${reducedMotion ? "still" : ""}`}
      data-testid="opportunity-dock"
      aria-label="Dynamic opportunities"
    >
      <RelationshipRail
        state={state}
        opportunityId={pending?.opportunityId ?? visibleReceipt?.opportunityId}
      />
      {pending ? (
        <>
          <button
            type="button"
            className="opportunity-trigger"
            data-testid="opportunity-trigger"
            aria-expanded={open}
            aria-controls="opportunity-offer-panel"
            aria-label="Open optional opportunity"
            title={pending.title}
            onClick={() => setOpen((value) => !value)}
          >
            <OpportunityIllustration id={pending.opportunityId} />
            <span className="opportunity-trigger-copy">
              <span className="eyebrow">{pending.kicker}</span>
              <strong>{pending.title}</strong>
            </span>
            <span className="opportunity-trigger-mark" aria-hidden="true">
              {open ? "⌃" : "＋"}
            </span>
          </button>
          {open ? (
            <section
              id="opportunity-offer-panel"
              className="opportunity-panel"
              data-testid="opportunity-panel"
              aria-label={pending.title}
            >
              <div className="opportunity-panel-head">
                <div>
                  <span className="eyebrow">{pending.kicker}</span>
                  <h2>{pending.summary}</h2>
                </div>
                <OpportunityIllustration id={pending.opportunityId} />
              </div>
              <details className="opportunity-details">
                <summary>ⓘ Context and stakes</summary>
                <p>{pending.details}</p>
              </details>
              {warning ? (
                <p className="opportunity-warning" role="status">
                  {warning}
                </p>
              ) : null}
              <div className="opportunity-options">
                {pending.options.map((option) => (
                  <button
                    type="button"
                    key={option.id}
                    className={`opportunity-option ${option.id === "primary" ? "primary-action" : "secondary-action"}`}
                    data-testid={`opportunity-option-${option.id}`}
                    onClick={() => {
                      command({
                        type: "RESOLVE_OPPORTUNITY",
                        offerId: pending.id,
                        choiceId: option.id,
                      });
                      setOpen(false);
                    }}
                  >
                    <strong>{option.label}</strong>
                    <small>{option.summary}</small>
                    <span className="opportunity-stakes">
                      {option.stakes.length > 0
                        ? option.stakes.map((stake) => (
                            <span key={`${stake.label}:${stake.unit}`}>
                              {opportunityStakeLabel(stake)}
                            </span>
                          ))
                        : "No immediate spend"}
                    </span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="opportunity-defer secondary-action"
                data-testid="opportunity-defer"
                onClick={() => {
                  command({
                    type: "RESOLVE_OPPORTUNITY",
                    offerId: pending.id,
                    choiceId: "defer",
                  });
                  setOpen(false);
                }}
              >
                Hold for later · no expiry, no offline penalty
              </button>
            </section>
          ) : null}
        </>
      ) : visibleReceipt ? (
        <button
          type="button"
          className="opportunity-receipt"
          role="status"
          aria-live="polite"
          aria-label="Dismiss opportunity receipt"
          data-testid="opportunity-receipt"
          data-auto-dismiss-ms={REWARD_NOTIFICATION_AUTO_DISMISS_MS}
          onPointerDown={(event) => {
            // The compact beacon sits over the current deck. Consume the
            // gesture so a tap cannot activate the control beneath it.
            event.preventDefault();
            event.stopPropagation();
          }}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            setDismissedReceiptKey(receiptKey);
          }}
        >
          <OpportunityIllustration id={visibleReceipt.opportunityId} />
          <span>
            <span className="eyebrow">Opportunity resolved</span>
            <strong>{visibleReceipt.title}</strong>
            <small>
              {visibleReceipt.choiceLabel}: {visibleReceipt.summary} ·{" "}
              {visibleReceipt.stakes.map(formatOpportunityStake).join(" · ")}
            </small>
          </span>
        </button>
      ) : null}
    </aside>
  );
}

function UpgradeRoute() {
  return (
    <div className="upgrade-route" aria-label="Upgrade journey">
      <span>Money</span>
      <span aria-hidden="true">→</span>
      <span>Compare</span>
      <span aria-hidden="true">→</span>
      <span>Cost</span>
      <span aria-hidden="true">→</span>
      <span>Buy</span>
      <span aria-hidden="true">→</span>
      <span>Owned</span>
      <span aria-hidden="true">→</span>
      <span>Equip / add</span>
      <span aria-hidden="true">→</span>
      <span>Observe Δ</span>
    </div>
  );
}

function impactValue(value: number, digits: number, suffix: string): string {
  return `${formatNumber(value, digits)}${suffix}`;
}

function impactDelta(
  before: number,
  after: number,
  digits: number,
  suffix: string,
  inverse = false,
): { text: string; tone: "good" | "bad" | "flat" } {
  const delta = after - before;
  if (Math.abs(delta) < 0.0001) return { text: "no change", tone: "flat" };
  const positive = delta > 0;
  return {
    text: `${positive ? "+" : "−"}${formatNumber(Math.abs(delta), digits)}${suffix}`,
    tone: positive !== inverse ? "good" : "bad",
  };
}

type ImpactRow = {
  id: string;
  label: string;
  before: number;
  after: number;
  digits: number;
  suffix: string;
  inverse?: boolean;
};

function getImpactRows(projection: PipelineImpactProjection): ImpactRow[] {
  return [
    {
      id: "throughput",
      label: "Throughput",
      before: projection.baseline.throughputPerMinute,
      after: projection.projected.throughputPerMinute,
      digits: 1,
      suffix: "/m",
    },
    {
      id: "reliability",
      label: "Reliability",
      before: projection.baseline.reliability * 100,
      after: projection.projected.reliability * 100,
      digits: 1,
      suffix: "%",
    },
    {
      id: "cost",
      label: "Cost",
      before: projection.baseline.operatingCost,
      after: projection.projected.operatingCost,
      digits: 3,
      suffix: "/job",
      inverse: true,
    },
    {
      id: "latency",
      label: "Latency",
      before: projection.baseline.latencySeconds,
      after: projection.projected.latencySeconds,
      digits: 2,
      suffix: "s",
      inverse: true,
    },
    {
      id: "memory",
      label: "Memory",
      before: projection.baseline.memoryUsed,
      after: projection.projected.memoryUsed,
      digits: 1,
      suffix: " GB",
      inverse: true,
    },
    {
      id: "quality",
      label: "Predicted quality",
      before: projection.baseline.predictedQuality,
      after: projection.projected.predictedQuality,
      digits: 1,
      suffix: "",
    },
  ];
}

function renderImpactRow(row: ImpactRow) {
  const delta = impactDelta(
    row.before,
    row.after,
    row.digits,
    row.suffix,
    row.inverse ?? false,
  );
  return (
    <div className="upgrade-impact-row" key={row.id}>
      <span>{row.label}</span>
      <span className="upgrade-impact-values">
        {impactValue(row.before, row.digits, row.suffix)}
        <b aria-hidden="true">→</b>
        {impactValue(row.after, row.digits, row.suffix)}
      </span>
      <strong className={delta.tone}>{delta.text}</strong>
    </div>
  );
}

function ChallengeUpgradeImpact({
  state,
  challengeId,
  kind,
  itemId,
  price,
  details = false,
}: {
  state: SimulationState;
  challengeId: OptimizationChallengeId | null;
  kind: "hardware" | "module";
  itemId: string;
  price: number;
  details?: boolean;
}) {
  if (!challengeId) return null;
  const challenges =
    state.meta.challenges ?? createInitialOptimizationChallenges();
  const progress = challengeProgressView(challengeId, challenges);
  if (!progress.unlocked || progress.complete) return null;
  const impact = challengeUpgradeImpact(state, challengeId, kind, itemId);
  if (!impact) return null;
  const availabilityLabel = {
    installed: "Installed",
    available: "Available · buy then activate",
    activation: "Owned · activate in Build",
    unaffordable: "Unaffordable at current funds",
    locked: "Locked by catalogue timing",
    unavailable: "Unavailable for this build",
  }[impact.availability];
  const thresholdLabel =
    impact.status === "ready"
      ? "Projected threshold fits"
      : impact.status === "miss"
        ? "Projected threshold misses"
        : "Observed-only; settle to verify";
  const speed = challengeId === "speed-demon" ? speedObservation(state) : null;
  const observedSpeed =
    speed?.observedSuccessfulRate === null
      ? "Observed successful rate not measured"
      : speed
        ? `Observed successful ${speed.observedSuccessfulRate.toFixed(1)}/m · gap ${speed.gapToThreshold?.toFixed(1)}/m`
        : null;
  if (details) {
    return (
      <section
        className="challenge-upgrade-impact details"
        data-testid="challenge-upgrade-impact-detail"
        aria-label={`${progress.title} full upgrade impact`}
      >
        <h4>{progress.title} · projected fit</h4>
        <dl>
          <div>
            <dt>Observed medal</dt>
            <dd>
              {progress.current}/{progress.target} {progress.targetLabel} ·{" "}
              {progress.complete ? "Gold" : `next ${progress.remaining} left`}
            </dd>
          </div>
          <div>
            <dt>Projection</dt>
            <dd>
              {impact.metricLabel} · {impact.metricBefore} →{" "}
              {impact.metricAfter}
            </dd>
          </div>
          {observedSpeed ? (
            <div>
              <dt>Speed evidence</dt>
              <dd>{observedSpeed}</dd>
            </div>
          ) : null}
          <div>
            <dt>Threshold</dt>
            <dd>
              {thresholdLabel} · {impact.threshold}
            </dd>
          </div>
          <div>
            <dt>Purchase</dt>
            <dd>
              {availabilityLabel} · Price {formatCompactCurrency(price)}
            </dd>
          </div>
        </dl>
        <p>Forecast only · settle to verify; no spending.</p>
      </section>
    );
  }
  return (
    <div
      className={`challenge-upgrade-impact ${impact.status}`}
      data-testid="challenge-upgrade-impact"
      aria-label={`${progress.title} upgrade impact`}
      title={`${progress.title}. ${impact.metricLabel}: ${impact.metricBefore} to ${impact.metricAfter}. ${thresholdLabel}. ${impact.threshold}. ${availabilityLabel}. Price ${formatCompactCurrency(price)}.`}
    >
      <span className="challenge-impact-compact-line">
        <span className="visually-hidden">{progress.title} · </span>
        <b>
          {impact.compactBefore} → {impact.compactAfter}
        </b>
        <span aria-hidden="true"> · </span>
        <b>{impact.compactThreshold}</b>
      </span>
      <small>
        {observedSpeed ?? `${thresholdLabel} · ${availabilityLabel}`}
      </small>
    </div>
  );
}

function formatSignedRate(value: number): string {
  if (!Number.isFinite(value)) return "—";
  return `${value >= 0 ? "+" : "−"}${formatExactCurrency(Math.abs(value))}/h`;
}

function formatCompactSignedRate(value: number): string {
  if (!Number.isFinite(value)) return "—";
  const magnitude = Math.abs(value);
  const precision = magnitude >= 100 ? 0 : magnitude >= 10 ? 1 : 2;
  return (value >= 0 ? "+" : "−") + "$" + magnitude.toFixed(precision) + "/h";
}

function formatPaybackHours(value: number | null): string {
  if (value === null || !Number.isFinite(value) || value <= 0) return "—";
  if (value < 1 / 60) return `${Math.max(1, Math.round(value * 3600))}s`;
  if (value < 1) return `${Math.max(1, Math.round(value * 60))}m`;
  return `${formatNumber(value, value >= 10 ? 0 : 1)}h`;
}

function formatObservationHours(value: number | null): string {
  if (value === null || !Number.isFinite(value) || value <= 0) return "partial";
  return value < 0.005
    ? "< 0.01 elapsed h"
    : `${formatNumber(value, 2)} elapsed h`;
}

function roiStatusLabel(roi: UpgradeRoiProjection): string {
  if (roi.status === "payback")
    return `${formatPaybackHours(roi.paybackHours)} payback`;
  if (roi.status === "loss-making") return "No payback · loss-making";
  if (roi.status === "no-uplift") return "No payback · no uplift";
  return "ROI unavailable";
}

function roiCompactStatusLabel(roi: UpgradeRoiProjection): string {
  if (roi.status === "payback")
    return `${formatPaybackHours(roi.paybackHours)} payback`;
  if (roi.status === "invalid") return "ROI unavailable";
  return "No payback";
}

function UpgradeRoiSummary({
  roi,
  details = false,
}: {
  roi: UpgradeRoiProjection;
  details?: boolean;
}) {
  return (
    <div
      className={`upgrade-roi upgrade-roi-${roi.status}`}
      data-testid="upgrade-roi"
    >
      {details ? (
        <>
          <div className="upgrade-roi-heading">
            <span className="eyebrow">ROI · same quote</span>
            <strong>{roiStatusLabel(roi)}</strong>
          </div>
          <div className="upgrade-roi-rates">
            <span>
              Net /h {formatSignedRate(roi.baselineNetPerHour)} →{" "}
              {formatSignedRate(roi.projectedNetPerHour)}
            </span>
            <strong>Δ {formatSignedRate(roi.upliftPerHour)}</strong>
          </div>
          <p>
            Price {formatExactCurrency(roi.price)} · quote{" "}
            {formatExactCurrency(roi.quoteGross)} ({roi.quoteSource}) · demand{" "}
            {roi.demandPercent}% {roi.demandTrend}. {roi.reason}
          </p>
        </>
      ) : (
        <div className="upgrade-impact-row upgrade-roi-compact-line">
          <span>{roiCompactStatusLabel(roi)}</span>
          <strong>{formatCompactSignedRate(roi.upliftPerHour)}</strong>
        </div>
      )}
    </div>
  );
}

function UpgradeImpactDetails({
  projection,
  roi,
  breakpoints = [],
  challengeImpact,
}: {
  projection: PipelineImpactProjection;
  roi?: UpgradeRoiProjection | null;
  breakpoints?: readonly BreakpointPreview[];
  challengeImpact?: ReactNode;
}) {
  return (
    <section
      className="upgrade-impact-details"
      aria-label="Full projected pipeline impact"
    >
      {challengeImpact}
      {roi ? <UpgradeRoiSummary roi={roi} details /> : null}
      <div className="upgrade-impact-details-heading">
        <span className="eyebrow">Projected impact</span>
        <strong>Same workload · {projection.targetSlotName}</strong>
      </div>
      <div className="upgrade-impact-details-rows">
        {getImpactRows(projection).map(renderImpactRow)}
      </div>
      <small>
        {projection.replacedModuleId
          ? "Replaces the current module in this position."
          : "Uses the next compatible position in the ordered rail."}
      </small>
      <BreakpointDetails previews={breakpoints} />
    </section>
  );
}

function UpgradeImpactPreview({
  projection,
  label,
  itemId,
  roi,
  challengeImpact,
}: {
  projection: PipelineImpactProjection;
  label: string;
  itemId: string;
  roi?: UpgradeRoiProjection | null;
  challengeImpact?: ReactNode;
}) {
  const rows = getImpactRows(projection);
  const primary =
    rows.find((row) => Math.abs(row.after - row.before) >= 0.0001) ?? rows[0]!;
  const delta = impactDelta(
    primary.before,
    primary.after,
    primary.digits,
    primary.suffix,
    primary.inverse ?? false,
  );
  return (
    <figure
      className="upgrade-impact"
      data-testid="upgrade-impact-preview"
      data-upgrade-id={itemId}
      aria-label={`${label} projected pipeline impact`}
    >
      <figcaption>
        <span className="eyebrow">Impact</span>
        <strong>
          {projection.placement === "replace" ? "→" : "+"}{" "}
          {projection.targetSlotName}
        </strong>
      </figcaption>
      <div className="upgrade-impact-summary">
        <div className="upgrade-impact-row upgrade-impact-primary">
          <span>
            {primary.id === "reliability" ? "Reliab." : primary.label}
          </span>
          <span className="upgrade-impact-values">
            {impactValue(primary.before, primary.digits, primary.suffix)}
            <b aria-hidden="true">→</b>
            {impactValue(primary.after, primary.digits, primary.suffix)}
          </span>
          <strong className={delta.tone}>{delta.text}</strong>
        </div>
        {roi ? <UpgradeRoiSummary roi={roi} /> : null}
        {challengeImpact}
      </div>
      <small>Full impact in Compare</small>
      <span className="visually-hidden">
        Same workload projection. Throughput and all secondary impact signals
        are available in Compare details.
      </span>
    </figure>
  );
}

function upgradeDecisionDelta(projection: PipelineImpactProjection | null) {
  if (!projection) return "Compare details";
  const primary =
    getImpactRows(projection).find(
      (row) => Math.abs(row.after - row.before) >= 0.0001,
    ) ?? getImpactRows(projection)[0]!;
  const delta = impactDelta(
    primary.before,
    primary.after,
    primary.digits,
    primary.suffix,
    primary.inverse ?? false,
  );
  const label = primary.id === "reliability" ? "Reliab." : primary.label;
  return `${label} ${delta.text}`;
}

function UpgradeDecisionStrip({
  itemName,
  price,
  funds,
  status,
  delta,
  roi,
}: {
  itemName: string;
  price: number;
  funds: number;
  status: string;
  delta: string;
  roi?: UpgradeRoiProjection | null;
}) {
  const deficit = Math.max(0, price - funds);
  const statusTone =
    status === "Ready" || status === "Owned" || status === "Active";
  return (
    <div
      className={`upgrade-decision-strip ${statusTone ? "is-ready" : "is-blocked"}`}
      aria-label={`${itemName} decision: price ${formatExactCurrency(price)}, cash ${formatExactCurrency(funds)}, ${status}, ${delta}`}
      data-testid="upgrade-decision-strip"
    >
      <div>
        <span>Price</span>
        <strong>
          {price === 0 ? "Starter" : formatCompactCurrency(price)}
        </strong>
      </div>
      <div>
        <span>Cash</span>
        <strong>{formatCompactCurrency(funds)}</strong>
      </div>
      <div className="upgrade-decision-funding">
        <span>
          {status === "Ready"
            ? "Funded"
            : status === "Owned" || status === "Active"
              ? "State"
              : "Need"}
        </span>
        <strong>
          {status === "Ready" || status === "Owned" || status === "Active"
            ? status
            : deficit > 0
              ? formatCompactCurrency(deficit)
              : status}
        </strong>
      </div>
      <div className="upgrade-decision-delta">
        <span>Delta</span>
        <strong>{delta}</strong>
        {roi ? (
          <small>
            {roiCompactStatusLabel(roi)} ·{" "}
            {formatCompactSignedRate(roi.upliftPerHour)}
          </small>
        ) : null}
      </div>
    </div>
  );
}

function BreakpointPreviewList({
  previews,
}: {
  previews: readonly BreakpointPreview[];
}) {
  if (!previews.length) return null;
  return (
    <div
      className="upgrade-breakpoint-list"
      data-testid="upgrade-breakpoints"
      aria-label="Discrete threshold previews"
    >
      {previews.map((preview) => {
        const crossing = preview.status === "crosses";
        if (preview.kind === "memory-fit") {
          const currentGap = preview.currentGap ?? 0;
          const projectedGap = preview.projectedGap ?? 0;
          const currentLabel =
            currentGap > 0
              ? `Over by ${formatNumber(currentGap, 1)} GB`
              : "Fits now";
          const projectedLabel =
            projectedGap > 0
              ? `${formatNumber(projectedGap, 1)} GB over`
              : `Fits on ${preview.activationLabel ?? "equip"}`;
          const compactProjectedLabel =
            projectedGap > 0 ? `${formatNumber(projectedGap, 1)} over` : "fits";
          return (
            <div
              className={`upgrade-breakpoint ${crossing ? "crosses" : "near"}`}
              key={preview.id}
              aria-label={`${preview.title}: ${crossing ? "threshold crossed" : "near threshold"}`}
            >
              <div className="upgrade-breakpoint-heading">
                <span className="eyebrow">
                  {crossing ? "THRESHOLD" : "NEAR"}
                </span>
                <strong>
                  <span className="breakpoint-title-normal">
                    {preview.workloadName}
                  </span>
                  <span className="breakpoint-title-compact">Long Doc</span>
                </strong>
              </div>
              <span className="upgrade-breakpoint-copy">
                <span className="breakpoint-copy-normal">
                  {currentLabel} → {projectedLabel}
                </span>
                <span className="breakpoint-copy-compact">
                  {formatNumber(currentGap, 1)} → {compactProjectedLabel}
                </span>
              </span>
            </div>
          );
        }
        return (
          <div
            className={`upgrade-breakpoint ${crossing ? "crosses" : "near"}`}
            key={preview.id}
            aria-label={`${preview.title}: ${crossing ? "threshold crossed" : "near threshold"}`}
          >
            <div className="upgrade-breakpoint-heading">
              <span className="eyebrow">{crossing ? "UNLOCK" : "NEXT"}</span>
              <strong>
                <span className="breakpoint-title-normal">
                  {preview.workloadName}
                </span>
                <span className="breakpoint-title-compact">Fine-tune</span>
              </strong>
            </div>
            <span className="upgrade-breakpoint-copy">
              <span className="breakpoint-copy-normal">
                {crossing ? "Unlocks on purchase" : "Capability gate next"}
              </span>
              <span className="breakpoint-copy-compact">
                {crossing ? "Purchase → unlock" : "Capability next"}
              </span>
            </span>
          </div>
        );
      })}
    </div>
  );
}

function BreakpointDetails({
  previews,
}: {
  previews: readonly BreakpointPreview[];
}) {
  if (!previews.length) return null;
  return (
    <div className="upgrade-breakpoint-details" aria-label="Threshold details">
      <span className="eyebrow">Threshold details</span>
      {previews.map((preview) => {
        if (preview.kind === "memory-fit") {
          return (
            <p key={preview.id}>
              {preview.workloadName} uses{" "}
              {formatNumber(preview.currentUsed ?? 0, 1)} /{" "}
              {formatNumber(preview.currentAvailable ?? 0, 1)} GB now and{" "}
              {formatNumber(preview.projectedUsed ?? 0, 1)} /{" "}
              {formatNumber(preview.projectedAvailable ?? 0, 1)} GB on{" "}
              {preview.activationLabel ?? "equip"}. Over-capacity is a
              guaranteed failure. Downgrading or removing the installed item
              returns the current gap.
            </p>
          );
        }
        return (
          <p key={preview.id}>
            {preview.workloadName} currently requires{" "}
            {preview.requirements.join(" · ")}. Ownership is separate from
            activation; downgrading or removing the owner returns the capability
            lock.
          </p>
        );
      })}
    </div>
  );
}

function RigUpgradeCard({
  state,
  hardwareId,
  command,
  detailOpen,
  onOpenDetails,
  onCloseDetails,
  trackedChallengeId = null,
}: {
  state: SimulationState;
  hardwareId: string;
  command: (command: SimulationCommand) => void;
  detailOpen: boolean;
  onOpenDetails: () => void;
  onCloseDetails: () => void;
  trackedChallengeId?: OptimizationChallengeId | null;
}) {
  const item = getHardware(hardwareId);
  const equipped = state.hardwareId === item.id;
  const owned = state.ownedHardwareIds.includes(item.id);
  const timeReady =
    getSimulationAgeHours(state) >= (item.availableAfterHour ?? 0);
  const affordable = state.resources.money >= item.purchaseCost && timeReady;
  const current = getHardware(state.hardwareId);
  const impact = projectHardwareImpact(state, item.id);
  const roi =
    !equipped && !owned && timeReady && impact
      ? projectUpgradeRoi(state, impact, item.purchaseCost)
      : null;
  const breakpoints = selectBreakpointPreviews(state, "hardware", item.id);
  const reasonId = `rig-reason-${item.id}`;
  return (
    <article
      className={`upgrade-card ${equipped ? "equipped" : owned ? "owned" : "locked"}`}
      aria-labelledby={`rig-title-${item.id}`}
    >
      <div className="upgrade-card-heading">
        <div>
          <span
            className={`upgrade-art upgrade-art-rig-${item.id}`}
            aria-hidden="true"
          >
            <DecorativeGlyph>{glyphs.equipment.rig}</DecorativeGlyph>
            <span className="upgrade-art-core" />
            <span className="upgrade-art-bars" />
          </span>
          <span className="equipment-state">
            {equipped
              ? "EQUIPPED"
              : owned
                ? "OWNED"
                : affordable
                  ? "AFFORDABLE"
                  : !timeReady
                    ? `LOCKED · HOUR ${item.availableAfterHour}`
                    : "LOCKED · INSUFFICIENT FUNDS"}
          </span>
          <h3 id={`rig-title-${item.id}`}>
            <DecorativeGlyph>{glyphs.equipment.rig}</DecorativeGlyph>{" "}
            {item.name}
          </h3>
        </div>
        <strong className="upgrade-price">
          {item.purchaseCost === 0
            ? "STARTER"
            : formatCompactCurrency(item.purchaseCost)}
        </strong>
      </div>
      <UpgradeDecisionStrip
        itemName={item.name}
        price={item.purchaseCost}
        funds={state.resources.money}
        status={
          equipped
            ? "Active"
            : owned
              ? "Owned"
              : affordable
                ? "Ready"
                : !timeReady
                  ? `Opens at ${item.availableAfterHour}h`
                  : `Need ${formatCompactCurrency(Math.max(0, item.purchaseCost - state.resources.money))}`
        }
        delta={equipped ? "Active now" : upgradeDecisionDelta(impact)}
        roi={roi}
      />
      <p>{item.description}</p>
      <p
        className="decision-deltas"
        aria-label={`Key comparison with equipped ${current.name}`}
      >
        <span>
          {item.compute - current.compute >= 0 ? "+" : ""}
          {item.compute - current.compute} CU
        </span>
        <span>
          {item.memory - current.memory >= 0 ? "+" : ""}
          {item.memory - current.memory} GB
        </span>
        <span>
          {item.watts - current.watts >= 0 ? "+" : ""}
          {item.watts - current.watts} W
        </span>
      </p>
      {!equipped && impact ? (
        <UpgradeImpactPreview
          projection={impact}
          label={item.name}
          itemId={`hardware-${item.id}`}
          roi={roi}
          challengeImpact={
            trackedChallengeId ? (
              <ChallengeUpgradeImpact
                state={state}
                challengeId={trackedChallengeId}
                kind="hardware"
                itemId={item.id}
                price={item.purchaseCost}
              />
            ) : null
          }
        />
      ) : null}
      {trackedChallengeId && (equipped || !impact) ? (
        <ChallengeUpgradeImpact
          state={state}
          challengeId={trackedChallengeId}
          kind="hardware"
          itemId={item.id}
          price={item.purchaseCost}
        />
      ) : null}
      <BreakpointPreviewList previews={breakpoints} />
      {!equipped && !owned && impact && !timeReady ? (
        <p className="upgrade-roi-locked">
          ROI unlocks when this rig is available; Compare shows the installed
          preview only.
        </p>
      ) : null}
      <ItemDetailsDisclosure
        summary="Compare rig details and tradeoffs"
        title={item.name}
        open={detailOpen}
        onOpen={onOpenDetails}
        onClose={onCloseDetails}
      >
        {impact ? (
          <UpgradeImpactDetails
            projection={impact}
            roi={roi}
            breakpoints={breakpoints}
            challengeImpact={
              trackedChallengeId ? (
                <ChallengeUpgradeImpact
                  state={state}
                  challengeId={trackedChallengeId}
                  kind="hardware"
                  itemId={item.id}
                  price={item.purchaseCost}
                  details
                />
              ) : null
            }
          />
        ) : (
          <>
            {trackedChallengeId ? (
              <ChallengeUpgradeImpact
                state={state}
                challengeId={trackedChallengeId}
                kind="hardware"
                itemId={item.id}
                price={item.purchaseCost}
                details
              />
            ) : null}
            <BreakpointDetails previews={breakpoints} />
          </>
        )}
        <dl className="stat-grid">
          <div>
            <dt>Compute</dt>
            <dd>{item.compute} CU</dd>
          </div>
          <div>
            <dt>Memory</dt>
            <dd>{item.memory} GB</dd>
          </div>
          <div>
            <dt>Power / heat</dt>
            <dd>
              {item.watts} W · {item.thermalLimit} limit
            </dd>
          </div>
          <div>
            <dt>Reliability</dt>
            <dd>{formatNumber(item.reliability * 100, 1)}%</dd>
          </div>
          <div>
            <dt>Maintenance</dt>
            <dd>{formatExactCurrency(item.maintenance)}</dd>
          </div>
          <div>
            <dt>Versus equipped</dt>
            <dd>
              {item.compute - current.compute >= 0 ? "+" : ""}
              {item.compute - current.compute} CU ·{" "}
              {item.memory - current.memory >= 0 ? "+" : ""}
              {item.memory - current.memory} GB ·{" "}
              {item.watts - current.watts >= 0 ? "+" : ""}
              {item.watts - current.watts} W
            </dd>
          </div>
        </dl>
      </ItemDetailsDisclosure>
      {!owned ? (
        <button
          type="button"
          className="purchase-action"
          disabled={!affordable}
          aria-label={`Buy ${item.name} for ${formatCompactCurrency(item.purchaseCost)}`}
          aria-describedby={reasonId}
          onClick={() => {
            onCloseDetails();
            command({ type: "BUY_HARDWARE", hardwareId: item.id });
          }}
        >
          <span aria-hidden="true">
            Buy · {formatCompactCurrency(item.purchaseCost)}
          </span>
        </button>
      ) : equipped ? (
        <button type="button" className="owned-action" disabled>
          Equipped now
        </button>
      ) : (
        <button
          type="button"
          className="equip-action"
          onClick={() => {
            onCloseDetails();
            command({ type: "EQUIP_HARDWARE", hardwareId: item.id });
          }}
        >
          Equip {item.name}
        </button>
      )}
      <p id={reasonId} className="purchase-reason">
        {owned
          ? equipped
            ? "Its CU, memory, power, reliability, and running cost are active."
            : "Owned permanently for this run; equipping does not charge again."
          : affordable
            ? "Affordable now. Buying creates ownership; equipping is a separate choice."
            : !timeReady
              ? `Need ${formatCompactCurrency(Math.max(0, item.purchaseCost - state.resources.money))} more at current funds. Order window opens at simulated hour ${item.availableAfterHour}; current age ${getSimulationAgeHours(state).toFixed(1)}h. Money alone cannot bypass this catalogue pacing gate.`
              : `Need ${formatCompactCurrency(item.purchaseCost - state.resources.money)} more. Queue successful jobs; no partial or duplicate deduction occurs.`}
      </p>
    </article>
  );
}

function ModuleUpgradeCard({
  state,
  entry,
  command,
  onChoose,
  detailOpen,
  onOpenDetails,
  onCloseDetails,
  recommended = false,
  placementPending = false,
  trackedChallengeId = null,
}: {
  state: SimulationState;
  entry: ModuleInventoryEntry;
  command: (command: SimulationCommand) => void;
  onChoose: (moduleId: string) => void;
  detailOpen: boolean;
  onOpenDetails: () => void;
  onCloseDetails: () => void;
  recommended?: boolean;
  placementPending?: boolean;
  trackedChallengeId?: OptimizationChallengeId | null;
}) {
  const item = entry.module;
  const { affordable, equipped, owned } = entry;
  const comparison = state.slots
    .flatMap((slot) => (slot.moduleId ? [getModule(slot.moduleId)] : []))
    .find((candidate) => candidate.role === item.role);
  const impact = !equipped ? projectModuleImpact(state, item.id) : null;
  const roi =
    !equipped && !owned && !item.projectRewardOnly && impact
      ? projectUpgradeRoi(state, impact, item.purchaseCost)
      : null;
  const breakpoints = selectBreakpointPreviews(state, "module", item.id);
  const reasonId = `module-reason-${item.id}`;
  return (
    <article
      className={`upgrade-card ${equipped ? "equipped" : owned ? "owned" : "locked"} ${recommended ? "recommended-upgrade" : ""}`}
      aria-labelledby={`module-title-${item.id}`}
      data-testid={recommended ? "recommended-first-module" : undefined}
    >
      <div className="upgrade-card-heading">
        <div>
          <span
            className={`upgrade-art upgrade-art-module-${item.role}`}
            aria-hidden="true"
            data-module-id={item.id}
          >
            <DecorativeGlyph>
              {pipelineGlyph(item.role, "process")}
            </DecorativeGlyph>
            <span className="upgrade-art-core" />
            <span className="upgrade-art-bars" />
          </span>
          {recommended ? (
            <span className="onboarding-recommendation-label">
              Recommended next module
            </span>
          ) : null}
          <span className="equipment-state">
            {equipped
              ? "EQUIPPED"
              : owned
                ? "OWNED"
                : affordable
                  ? "AFFORDABLE"
                  : "LOCKED · INSUFFICIENT FUNDS"}
          </span>
          <h3 id={`module-title-${item.id}`}>
            <DecorativeGlyph>
              {pipelineGlyph(item.role, "process")}
            </DecorativeGlyph>{" "}
            {item.name}
          </h3>
        </div>
        <strong className="upgrade-price">
          {formatCompactCurrency(item.purchaseCost)}
        </strong>
      </div>
      <UpgradeDecisionStrip
        itemName={item.name}
        price={item.purchaseCost}
        funds={state.resources.money}
        status={
          equipped
            ? "Active"
            : owned
              ? "Owned"
              : affordable
                ? "Ready"
                : `Need ${formatCompactCurrency(Math.max(0, item.purchaseCost - state.resources.money))}`
        }
        delta={
          equipped
            ? "Active now"
            : item.projectRewardOnly && !owned
              ? "Career reward"
              : upgradeDecisionDelta(impact)
        }
        roi={roi}
      />
      <p>{item.description}</p>
      {comparison ? (
        <p
          className="decision-deltas"
          aria-label={`Key comparison with ${comparison.name}`}
        >
          <ComparisonDelta
            label="Throughput compared with equipped module"
            current={item.throughput}
            baseline={comparison.throughput}
            suffix="/m"
            digits={1}
          />
          <ComparisonDelta
            label="Memory compared with equipped module"
            current={item.memory}
            baseline={comparison.memory}
            suffix=" GB"
            inverse
            digits={1}
          />
          <ComparisonDelta
            label="Operating cost compared with equipped module"
            current={item.costPerJob}
            baseline={comparison.costPerJob}
            suffix="/job"
            inverse
            digits={3}
          />
        </p>
      ) : null}
      {!equipped && impact ? (
        <UpgradeImpactPreview
          projection={impact}
          label={item.name}
          itemId={`module-${item.id}`}
          roi={roi}
          challengeImpact={
            trackedChallengeId ? (
              <ChallengeUpgradeImpact
                state={state}
                challengeId={trackedChallengeId}
                kind="module"
                itemId={item.id}
                price={item.purchaseCost}
              />
            ) : null
          }
        />
      ) : null}
      {trackedChallengeId && (equipped || !impact) ? (
        <ChallengeUpgradeImpact
          state={state}
          challengeId={trackedChallengeId}
          kind="module"
          itemId={item.id}
          price={item.purchaseCost}
        />
      ) : null}
      <BreakpointPreviewList previews={breakpoints} />
      <ItemDetailsDisclosure
        summary="Compare module details and tradeoffs"
        title={item.name}
        open={detailOpen}
        onOpen={onOpenDetails}
        onClose={onCloseDetails}
      >
        {impact ? (
          <UpgradeImpactDetails
            projection={impact}
            roi={roi}
            breakpoints={breakpoints}
            challengeImpact={
              trackedChallengeId ? (
                <ChallengeUpgradeImpact
                  state={state}
                  challengeId={trackedChallengeId}
                  kind="module"
                  itemId={item.id}
                  price={item.purchaseCost}
                  details
                />
              ) : null
            }
          />
        ) : (
          <>
            {trackedChallengeId ? (
              <ChallengeUpgradeImpact
                state={state}
                challengeId={trackedChallengeId}
                kind="module"
                itemId={item.id}
                price={item.purchaseCost}
                details
              />
            ) : null}
            <BreakpointDetails previews={breakpoints} />
          </>
        )}
        <dl className="stat-grid module-stats">
          <div>
            <dt>Compatibility</dt>
            <dd>
              {item.role} · {item.slotTypes.join("/")}
            </dd>
          </div>
          <div>
            <dt>Throughput</dt>
            <dd>{item.throughput}/m</dd>
          </div>
          <div>
            <dt>Latency</dt>
            <dd>{item.latency}s</dd>
          </div>
          <div>
            <dt>Memory</dt>
            <dd>{item.memory} GB</dd>
          </div>
          <div>
            <dt>Quality</dt>
            <dd>+{item.quality}</dd>
          </div>
          <div>
            <dt>Reliability</dt>
            <dd>{formatNumber(item.reliability * 100, 1)}%</dd>
          </div>
          <div>
            <dt>Observability</dt>
            <dd>{formatNumber(item.observability * 100)}%</dd>
          </div>
          <div>
            <dt>Operating cost</dt>
            <dd>{formatExactCurrency(item.costPerJob)}/job</dd>
          </div>
        </dl>
        {comparison ? (
          <p className="comparison-copy">
            Versus equipped {comparison.name}:{" "}
            {item.throughput - comparison.throughput >= 0 ? "+" : ""}
            {formatNumber(item.throughput - comparison.throughput, 1)}/m
            throughput · {item.memory - comparison.memory >= 0 ? "+" : ""}
            {formatNumber(item.memory - comparison.memory, 1)} GB ·{" "}
            {item.quality - comparison.quality >= 0 ? "+" : ""}
            {item.quality - comparison.quality} quality ·{" "}
            {item.costPerJob - comparison.costPerJob >= 0 ? "+" : ""}$
            {formatNumber(item.costPerJob - comparison.costPerJob, 3)}/job.
          </p>
        ) : null}
      </ItemDetailsDisclosure>
      {!owned && item.projectRewardOnly ? (
        <p className="placement-handoff" role="status">
          Earn this module from its Long Project in Career. It is not sold in
          Upgrades.
        </p>
      ) : !owned ? (
        <button
          type="button"
          className={`${recommended ? "primary-action " : ""}purchase-action`}
          disabled={!affordable}
          aria-label={`Buy ${item.name} for ${formatCompactCurrency(item.purchaseCost)}`}
          aria-describedby={reasonId}
          onClick={() => {
            onCloseDetails();
            command({ type: "BUY_MODULE", moduleId: item.id });
          }}
          data-testid={recommended ? "onboarding-primary-action" : undefined}
        >
          <span aria-hidden="true">
            Buy · {formatCompactCurrency(item.purchaseCost)}
          </span>
        </button>
      ) : placementPending ? (
        <p
          className="placement-handoff"
          role="status"
          data-testid="placement-handoff"
        >
          Placement ready in Build. Use the Build tab to choose a highlighted
          compatible position; no navigation or install happened here.
        </p>
      ) : (
        <button
          type="button"
          className={`${recommended ? "primary-action " : ""}equip-action`}
          onClick={() => {
            onCloseDetails();
            onChoose(item.id);
          }}
          data-testid={recommended ? "onboarding-primary-action" : undefined}
        >
          Place {item.name} in Build
        </button>
      )}
      <p id={reasonId} className="purchase-reason">
        {owned
          ? "Owned permanently for this run. Details stay informational; Place in Build is the explicit handoff that highlights compatible targets."
          : entry.requirement}
      </p>
    </article>
  );
}

function PipelineExpansionCard({
  state,
  command,
  detailOpen,
  onOpenDetails,
  onCloseDetails,
}: {
  state: SimulationState;
  command: (command: SimulationCommand) => void;
  detailOpen: boolean;
  onOpenDetails: () => void;
  onCloseDetails: () => void;
}) {
  const spec = getPipelineExpansion("workstation-expansion-i");
  const owned = state.ownedExpansionIds.includes(spec.id);
  const active = state.activeExpansionId === spec.id;
  const affordable = state.resources.money >= spec.purchaseCost;
  const occupiedExtra = state.slots.some(
    (slot) => slot.slotId.startsWith("process-") && slot.moduleId !== null,
  );
  const breakpoints = selectBreakpointPreviews(state, "expansion", spec.id);
  return (
    <article
      className={`upgrade-card expansion-card ${active ? "equipped" : owned ? "owned" : "locked"}`}
      aria-labelledby="expansion-title"
    >
      <div className="upgrade-card-heading">
        <div>
          <span
            className="upgrade-art upgrade-art-expansion"
            aria-hidden="true"
          >
            <DecorativeGlyph>{glyphs.equipment.expansion}</DecorativeGlyph>
          </span>
          <span className="equipment-state">
            {active
              ? "ACTIVE · 6 PROCESS POSITIONS"
              : owned
                ? "OWNED · READY TO ACTIVATE"
                : affordable
                  ? "AFFORDABLE"
                  : "LOCKED · INSUFFICIENT FUNDS"}
          </span>
          <h3 id="expansion-title">
            <DecorativeGlyph>{glyphs.equipment.expansion}</DecorativeGlyph>{" "}
            {spec.name}
          </h3>
        </div>
        <strong className="upgrade-price">
          {formatCompactCurrency(spec.purchaseCost)}
        </strong>
      </div>
      <UpgradeDecisionStrip
        itemName={spec.name}
        price={spec.purchaseCost}
        funds={state.resources.money}
        status={
          active ? "Active" : owned ? "Owned" : affordable ? "Ready" : "Locked"
        }
        delta="3 → 6 positions"
      />
      <div className="capacity-route" aria-label="Pipeline capacity change">
        <span>3 process positions</span>
        <span aria-hidden="true">→</span>
        <strong>6 process positions</strong>
      </div>
      <div
        className="empty-position-symbols"
        aria-label="Three new empty bypassed positions"
      >
        <span>◇ 4 · EMPTY</span>
        <span>◇ 5 · EMPTY</span>
        <span>◇ 6 · EMPTY</span>
      </div>
      <BreakpointPreviewList previews={breakpoints} />
      <ItemDetailsDisclosure
        summary="Compare expansion details and tradeoffs"
        title={spec.name}
        open={detailOpen}
        onOpen={onOpenDetails}
        onClose={onCloseDetails}
      >
        <p>{spec.description}</p>
        <p>{spec.tradeoff}</p>
        <p className="purchase-reason">
          Three new positions begin empty/bypassed. Purchase never buys, clones,
          or auto-fills a module. Owned modules remain movable across all active
          compatible positions.
        </p>
        <BreakpointDetails previews={breakpoints} />
      </ItemDetailsDisclosure>
      {!owned ? (
        <button
          type="button"
          className="purchase-action"
          disabled={!affordable}
          onClick={() => {
            onCloseDetails();
            command({ type: "BUY_EXPANSION", expansionId: spec.id });
          }}
        >
          Buy {spec.name} for {formatCompactCurrency(spec.purchaseCost)}
        </button>
      ) : !active ? (
        <button
          type="button"
          className="equip-action"
          onClick={() => {
            onCloseDetails();
            command({ type: "SET_EXPANSION_ACTIVE", active: true });
          }}
        >
          Activate six-position pipeline
        </button>
      ) : (
        <button
          type="button"
          className="owned-action"
          disabled={occupiedExtra}
          onClick={() => {
            onCloseDetails();
            command({ type: "SET_EXPANSION_ACTIVE", active: false });
          }}
        >
          {occupiedExtra
            ? "Empty Process 4–6 to deactivate"
            : "Return to starter capacity"}
        </button>
      )}
      {!owned ? (
        <p className="purchase-reason">
          {formatCompactCurrency(
            Math.min(state.resources.money, spec.purchaseCost),
          )}{" "}
          / {formatCompactCurrency(spec.purchaseCost)} funded ·{" "}
          {Math.round(
            Math.min(100, (state.resources.money / spec.purchaseCost) * 100),
          )}
          %
        </p>
      ) : null}
    </article>
  );
}

function InvestmentFocusPanel({
  state,
  command,
  selected,
  onSelect,
  personalGoal,
  onPersonalGoalChange,
  timeSpeed,
}: {
  state: SimulationState;
  command: (command: SimulationCommand) => void;
  selected: InvestmentFocusId | null;
  onSelect: (focus: InvestmentFocusId) => void;
  personalGoal: PersonalGoalId | null;
  onPersonalGoalChange: (goal: PersonalGoalId | null) => void;
  timeSpeed: TimeSpeed;
}) {
  const options = investmentFocusOptions(state);
  return (
    <section
      className="panel investment-focus-panel"
      aria-labelledby="investment-focus-title"
      data-testid="investment-focus"
    >
      <div className="section-heading compact investment-focus-header">
        <div className="investment-focus-title">
          <span className="eyebrow">Player-directed goal</span>
          <h2 id="investment-focus-title">Choose your next investment</h2>
          <p className="section-note">
            Pick one lane; purchases stay explicit.
          </p>
        </div>
        <PersonalGoalPanel
          state={state}
          command={command}
          selected={personalGoal}
          onSelect={onPersonalGoalChange}
          timeSpeed={timeSpeed}
          compact
          header
        />
      </div>
      <div className="investment-focus-options">
        {options.map((option: InvestmentFocusOption) => {
          const focused = option.id === selected;
          return (
            <article
              key={option.id}
              className={`investment-focus-card ${focused ? "focused" : ""} ${option.achieved ? "achieved" : ""}`}
              data-testid={`investment-focus-${option.id}`}
            >
              <div className="investment-focus-heading">
                <div>
                  <span className="investment-focus-kicker">
                    {option.title}
                  </span>
                  <h3>{option.targetName}</h3>
                </div>
                <div className="investment-focus-price">
                  <span className="equipment-state">
                    {option.compactStatus}
                  </span>
                  <span className="investment-focus-cost">
                    {formatCompactCurrency(option.targetCost)}
                  </span>
                </div>
              </div>
              <div className="investment-focus-metrics">
                <span>
                  <small>CHANGE</small>
                  <b>{option.metric}</b>
                </span>
                <span>
                  <small>FUNDING</small>
                  <b>
                    {Math.round(option.fundedPercent)}% ·{" "}
                    {formatCompactCurrency(option.remainingCost)}
                  </b>
                  <span
                    className="progress-track investment-focus-progress"
                    role="meter"
                    aria-label={`${option.targetName} funding progress`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(option.fundedPercent)}
                  >
                    <span style={{ width: `${option.fundedPercent}%` }} />
                  </span>
                </span>
              </div>
              <p className="investment-focus-consequence">
                <strong>Tradeoff</strong> {option.compactConsequence}
              </p>
              <p className="investment-focus-next">
                <strong>Next</strong> {option.compactNextAction}
              </p>
              <button
                type="button"
                className={focused ? "primary-action" : "secondary-action"}
                aria-pressed={focused}
                onClick={() => onSelect(option.id)}
              >
                {focused ? "Focused goal" : "Focus this goal"}
              </button>
            </article>
          );
        })}
      </div>
      <p className="investment-focus-note">
        Focus changes the objective summary only. Purchases, equipment, and
        simulation time remain explicit actions in their existing cards.
      </p>
    </section>
  );
}

function PersonalGoalPanel({
  state,
  command,
  selected,
  onSelect,
  timeSpeed,
  compact = false,
  header = false,
}: {
  state: SimulationState;
  command?: (command: SimulationCommand) => void;
  selected: PersonalGoalId | null;
  onSelect: (goal: PersonalGoalId | null) => void;
  timeSpeed: TimeSpeed;
  compact?: boolean;
  header?: boolean;
}) {
  const options = personalGoalOptions(state, undefined, undefined, timeSpeed);
  const goal = personalGoalOption(state, selected, undefined, timeSpeed);
  const glyph =
    goal?.kind === "hardware"
      ? glyphs.equipment.rig
      : goal?.kind === "expansion"
        ? glyphs.equipment.expansion
        : glyphs.equipment.module;
  const readinessCopy = goal
    ? goal.owned
      ? goal.active
        ? "Active now · compare the next bottleneck"
        : goal.kind === "module"
          ? "Owned · place it explicitly in Build"
          : goal.kind === "hardware"
            ? "Owned · equip it explicitly in Upgrades"
            : "Owned · activate it explicitly in Upgrades"
      : goal.ready
        ? `Ready to buy · ${formatCompactCurrency(goal.cost)} price`
        : `${Math.round(goal.fundedPercent)}% funded · ${formatCompactCurrency(goal.remaining)} to go`
    : "";
  const purchaseCommand =
    goal && !goal.owned && goal.ready && !goal.status.startsWith("LOCKED")
      ? goal.kind === "module"
        ? ({ type: "BUY_MODULE", moduleId: goal.targetId } as const)
        : goal.kind === "hardware"
          ? ({ type: "BUY_HARDWARE", hardwareId: goal.targetId } as const)
          : ({ type: "BUY_EXPANSION", expansionId: goal.targetId } as const)
      : null;
  return (
    <section
      className={`panel personal-goal-panel ${compact ? "personal-goal-panel-compact" : ""} ${header ? "personal-goal-panel-header" : ""}`}
      aria-label={header ? "Personal savings goal" : undefined}
      aria-labelledby={header ? undefined : "personal-goal-title"}
      data-testid="personal-goal-panel"
    >
      <div className="section-heading compact">
        <div>
          <span className="eyebrow">Personal objective</span>
          <h2 id="personal-goal-title">
            {compact ? "Savings target" : "Choose what you are saving for"}
          </h2>
        </div>
        {goal ? (
          <button
            type="button"
            className="secondary-action personal-goal-clear"
            onClick={() => onSelect(null)}
          >
            Clear
          </button>
        ) : null}
      </div>
      <label className="personal-goal-picker">
        <span>Goal</span>
        <select
          aria-label="Personal savings goal"
          value={selected ?? ""}
          onChange={(event) =>
            onSelect(
              isPersonalGoalId(event.currentTarget.value)
                ? event.currentTarget.value
                : null,
            )
          }
        >
          <option value="">No goal selected</option>
          <optgroup label="Modules">
            {options
              .filter((option) => option.kind === "module")
              .map((option) => (
                <option key={option.id} value={option.id}>
                  {option.targetName} · {formatCompactCurrency(option.cost)}
                </option>
              ))}
          </optgroup>
          <optgroup label="Hardware">
            {options
              .filter((option) => option.kind === "hardware")
              .map((option) => (
                <option key={option.id} value={option.id}>
                  {option.targetName} · {formatCompactCurrency(option.cost)}
                </option>
              ))}
          </optgroup>
          <optgroup label="Pipeline">
            {options
              .filter((option) => option.kind === "expansion")
              .map((option) => (
                <option key={option.id} value={option.id}>
                  {option.targetName} · {formatCompactCurrency(option.cost)}
                </option>
              ))}
          </optgroup>
        </select>
      </label>
      {goal ? (
        <article
          className={`personal-goal-card ${goal.ready ? "is-ready" : ""} ${header ? "personal-goal-card-header" : ""}`}
          data-testid="personal-goal-card"
        >
          <span className="personal-goal-art" aria-hidden="true">
            <DecorativeGlyph>{glyph}</DecorativeGlyph>
          </span>
          <div className="personal-goal-copy">
            <div className="personal-goal-title-row">
              <div>
                <span className="equipment-state">{goal.status}</span>
                <strong>{goal.targetName}</strong>
              </div>
              <span className="personal-goal-cost">
                {formatCompactCurrency(goal.cost)}
              </span>
            </div>
            <div
              className="progress-track personal-goal-progress"
              role="meter"
              aria-label={`${goal.targetName} personal goal progress`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(goal.fundedPercent)}
            >
              <span style={{ width: `${goal.fundedPercent}%` }} />
            </div>
            <div className="personal-goal-meta">
              <span>{readinessCopy}</span>
              <span>{goal.etaLabel}</span>
            </div>
            <div className="personal-goal-impact">
              <span>
                <small>BENEFIT</small>
                <b title={goal.benefitDetail}>{goal.benefit}</b>
              </span>
              <span>
                <small>TRADEOFF</small>
                <b title={goal.tradeoffDetail}>{goal.tradeoff}</b>
              </span>
            </div>
            <small className="personal-goal-offline">{goal.offlineLabel}</small>
            {command && purchaseCommand ? (
              <button
                type="button"
                className="primary-action personal-goal-buy"
                data-testid="personal-goal-buy"
                aria-label={`Buy ${goal.targetName} for ${formatCompactCurrency(goal.cost)}`}
                onClick={() => command(purchaseCommand)}
              >
                Buy {goal.targetName} · {formatCompactCurrency(goal.cost)}
              </button>
            ) : null}
          </div>
        </article>
      ) : (
        <p className="personal-goal-empty">
          Pick one target. The same goal will follow your Build, Jobs, and
          return briefings until you clear it.
        </p>
      )}
    </section>
  );
}

function AutoUpgradesPanel({
  state,
  command,
}: {
  state: SimulationState;
  command: (command: SimulationCommand) => void;
}) {
  const policy = state.autoUpgrades ?? createInitialAutoUpgradesState();
  const unlock = autoUpgradesUnlockProgress(state);
  const preview = autoUpgradesPreview(state);
  const dispatch = (
    changes: Partial<{
      enabled: boolean;
      investmentPercent: number;
      reserveCash: number;
      strategy: AutoUpgradeStrategy;
    }>,
  ) =>
    command({
      type: "SET_AUTO_UPGRADES",
      enabled: changes.enabled ?? policy.enabled,
      investmentPercent: changes.investmentPercent ?? policy.investmentPercent,
      reserveCash: changes.reserveCash ?? policy.reserveCash,
      strategy: changes.strategy ?? policy.strategy,
    });
  return (
    <section
      className={`auto-upgrades-panel${policy.enabled ? " auto-upgrades-panel-on" : ""}`}
      aria-labelledby="auto-upgrades-title"
      data-testid="auto-upgrades-panel"
    >
      <div className="auto-upgrades-heading">
        <div>
          <span className="eyebrow">Worker policy</span>
          <h2 id="auto-upgrades-title">Auto Upgrades</h2>
        </div>
        <span
          className={`auto-upgrades-status ${!unlock.unlocked ? "locked" : policy.enabled ? "on" : "off"}`}
          data-testid="auto-upgrades-status"
        >
          {!unlock.unlocked ? "LOCKED" : policy.enabled ? "ON" : "OFF"}
        </span>
      </div>
      {!unlock.unlocked ? (
        <p className="auto-upgrades-lock" data-testid="auto-upgrades-unlock">
          Unlock · {unlock.requirements.join(" · ")}
        </p>
      ) : (
        <>
          <button
            type="button"
            className={policy.enabled ? "primary-action" : "secondary-action"}
            aria-pressed={policy.enabled}
            data-testid="auto-upgrades-enable"
            onClick={() => dispatch({ enabled: !policy.enabled })}
          >
            {policy.enabled ? "Turn off" : "Turn on"}
          </button>
          <div className="auto-upgrades-summary" role="status">
            <strong>{formatExactCurrency(policy.reinvestmentPool)} pool</strong>
            <span>
              {policy.purchased} purchased · {formatExactCurrency(policy.spent)}{" "}
              spent
            </span>
          </div>
          <details className="auto-upgrades-rules">
            <summary>
              Rules · {policy.investmentPercent}% reinvest ·{" "}
              {formatExactCurrency(policy.reserveCash)} reserve
            </summary>
            <div className="auto-upgrades-controls">
              <label>
                <span>
                  Reinvest <strong>{policy.investmentPercent}%</strong>
                </span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={policy.investmentPercent}
                  aria-label="Auto Upgrades reinvestment percent"
                  data-testid="auto-upgrades-percent"
                  onChange={(event) =>
                    dispatch({
                      investmentPercent: event.currentTarget.valueAsNumber,
                    })
                  }
                />
              </label>
              <label>
                <span>Reserve cash</span>
                <input
                  type="number"
                  min="0"
                  max="1000"
                  step="0.25"
                  inputMode="decimal"
                  value={policy.reserveCash}
                  aria-label="Auto Upgrades cash reserve"
                  data-testid="auto-upgrades-reserve"
                  onChange={(event) => {
                    const value = event.currentTarget.valueAsNumber;
                    if (Number.isFinite(value))
                      dispatch({ reserveCash: value });
                  }}
                />
              </label>
              <label>
                <span>Strategy</span>
                <select
                  value={policy.strategy}
                  aria-label="Auto Upgrades strategy"
                  data-testid="auto-upgrades-strategy"
                  onChange={(event) =>
                    dispatch({
                      strategy: event.currentTarget
                        .value as AutoUpgradeStrategy,
                    })
                  }
                >
                  <option value="performance">Performance</option>
                  <option value="efficiency">Efficiency</option>
                  <option value="return-on-investment">
                    Return on investment
                  </option>
                </select>
              </label>
            </div>
          </details>
          <div
            className="auto-upgrades-preview"
            data-testid="auto-upgrades-preview"
          >
            <span className="eyebrow">Next purchase</span>
            <strong>
              {preview.selected
                ? `${preview.selected.name} · ${formatExactCurrency(preview.selected.cost)}`
                : preview.action === "wait"
                  ? "Building the pool"
                  : "No purchase"}
            </strong>
            <small>{preview.selected?.benefit ?? preview.reason}</small>
          </div>
        </>
      )}
      {unlock.unlocked ? (
        <details className="auto-upgrades-info">
          <summary>Info</summary>
          <p>
            Online only. Positive realized job profit feeds the pool by the
            chosen percentage. Auto Upgrades buys ownership when the pool and
            reserve allow it. Equip hardware, place modules, and activate
            expansions yourself.
          </p>
        </details>
      ) : null}
    </section>
  );
}

function UpgradesView({
  state,
  command,
  onChooseModule,
  onboarding,
  pendingPlacementModuleId,
  investmentFocus,
  onInvestmentFocusChange,
  personalGoal,
  onPersonalGoalChange,
  timeSpeed,
  trackingPreference,
  onTrackingPreferenceChange,
  purchaseFeedbackKey,
}: {
  state: SimulationState;
  command: (command: SimulationCommand) => void;
  onChooseModule: (moduleId: string) => void;
  onboarding: FirstSessionPresentation;
  pendingPlacementModuleId: string | null;
  investmentFocus: InvestmentFocusId | null;
  onInvestmentFocusChange: (focus: InvestmentFocusId) => void;
  personalGoal?: PersonalGoalId | null;
  onPersonalGoalChange: (goal: PersonalGoalId | null) => void;
  timeSpeed: TimeSpeed;
  trackingPreference: ChallengeTrackingPreference;
  onTrackingPreferenceChange: (next: ChallengeTrackingPreference) => void;
  purchaseFeedbackKey: string | null;
}) {
  const effectiveChallengeTracking = trackingPreference;
  const onChallengeTrackingChange = onTrackingPreferenceChange;
  const moduleInventory = selectModuleInventory(state);
  const recommendedEntry = onboarding.recommendedModuleId
    ? moduleInventory
        .flatMap((section) => section.entries)
        .find((entry) => entry.module.id === onboarding.recommendedModuleId)
    : null;
  const autoUpgradesReady = autoUpgradesUnlockProgress(state).unlocked;
  // Details are an explicit comparison choice. Keeping the surface closed on
  // entry leaves the current purchase/equip action reachable on compact decks
  // instead of opening a fixed detail layer over it.
  const [selectedDetailId, setSelectedDetailId] = useState<string | null>(null);
  const [showEveryModule, setShowEveryModule] = useState(false);
  const catalogueInventory =
    onboarding.active && recommendedEntry
      ? moduleInventory.map((section) => ({
          ...section,
          entries: section.entries.filter(
            (entry) => entry.module.id !== recommendedEntry.module.id,
          ),
        }))
      : moduleInventory;
  const detailProps = (id: string) => ({
    detailOpen: selectedDetailId === id,
    onOpenDetails: () => setSelectedDetailId(id),
    onCloseDetails: () => setSelectedDetailId(null),
  });
  const autoUpgradesHeaderAction = autoUpgradesReady ? (
    <ItemDetailsDisclosure
      summary="Open Auto Upgrades policy"
      title="Auto Upgrades"
      modal
      open={selectedDetailId === "auto-upgrades"}
      onOpen={() => setSelectedDetailId("auto-upgrades")}
      onClose={() => setSelectedDetailId(null)}
    >
      <AutoUpgradesPanel state={state} command={command} />
    </ItemDetailsDisclosure>
  ) : (
    <span
      className="progression-header-preview"
      title="Auto Upgrades unlocks after six manual jobs, 0.25 reputation, and Auto Jobs"
    >
      Auto Upgrades · locked
    </span>
  );
  const surfaceHeaderAction = effectiveChallengeTracking.trackedChallengeId ? (
    <div className="surface-pager-header-actions">
      <ChallengeTracker
        state={state}
        preference={effectiveChallengeTracking}
        onPreferenceChange={onChallengeTrackingChange}
        compact
        docked
      />
      {autoUpgradesHeaderAction}
    </div>
  ) : (
    autoUpgradesHeaderAction
  );
  return (
    <SurfacePager
      label="Upgrades"
      initialPage={
        onboarding.active && recommendedEntry
          ? 1
          : state.firstSession.step === "complete"
            ? 1
            : 0
      }
      headerAction={surfaceHeaderAction}
    >
      <section className="panel store-intro" aria-labelledby="upgrades-title">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Persistent equipment economy</span>
            <h2 id="upgrades-title">Upgrades</h2>
          </div>
          <strong className="store-money">
            {formatCompactCurrency(state.resources.money)} available
          </strong>
        </div>
        <UpgradeRoute />
        <p>
          Successful settlements fund equipment. Prices deduct exactly once;
          ownership survives reload and offline play. Compare the equipped item
          before buying: every option trades capability for power, memory,
          latency, reliability, observability, or operating cost.
        </p>
        <DecisionSummary
          decision={presentUpgradesDecision(
            state,
            recommendedEntry?.module.name ?? null,
            recommendedEntry?.module.purchaseCost ?? null,
            pendingPlacementModuleId !== null,
          )}
        />
      </section>
      {state.firstSession.step === "complete" ? (
        <InvestmentFocusPanel
          state={state}
          command={command}
          selected={investmentFocus}
          onSelect={onInvestmentFocusChange}
          personalGoal={personalGoal ?? null}
          onPersonalGoalChange={onPersonalGoalChange}
          timeSpeed={timeSpeed}
        />
      ) : null}
      {onboarding.active && recommendedEntry ? (
        <section
          className="panel onboarding-recommendation"
          aria-labelledby="onboarding-recommendation-title"
        >
          <div className="section-heading compact">
            <div>
              <span className="eyebrow">First-session next choice</span>
              <h2 id="onboarding-recommendation-title">
                Recommended module before expansion
              </h2>
              <p className="section-note">
                {onboarding.action === "earn-remainder"
                  ? `Earn ${formatCompactCurrency(onboarding.remainingMoney ?? 0)} more in Jobs before this purchase.`
                  : onboarding.action === "buy-module"
                    ? "This is the next paid module to compare and buy. Expansion and rigs remain available after this focused choice."
                    : "This module remains the first-session handoff. Expansion and rigs stay available below without displacing it."}
              </p>
            </div>
          </div>
          <PersonalGoalPanel
            state={state}
            command={command}
            selected={personalGoal ?? null}
            onSelect={onPersonalGoalChange}
            timeSpeed={timeSpeed}
            compact
            header
          />
          <div className="upgrade-list">
            <ModuleUpgradeCard
              state={state}
              entry={recommendedEntry}
              command={command}
              onChoose={onChooseModule}
              recommended
              placementPending={
                pendingPlacementModuleId === recommendedEntry.module.id
              }
              trackedChallengeId={trackingPreference.trackedChallengeId}
              {...detailProps(`module:${recommendedEntry.module.id}`)}
            />
          </div>
        </section>
      ) : null}
      <section className="panel" aria-labelledby="pipeline-store-title">
        <div className="section-heading compact">
          <div>
            <span className="eyebrow">Single-pipeline capacity</span>
            <h2 id="pipeline-store-title">Workstation expansion</h2>
          </div>
        </div>
        <PipelineExpansionCard
          state={state}
          command={command}
          {...detailProps("expansion:workstation-expansion-i")}
        />
      </section>
      <section
        className="panel rig-store-panel"
        aria-labelledby="rig-store-title"
      >
        <div className="section-heading compact">
          <div>
            <span className="eyebrow">Capacity with consequences</span>
            <h2 id="rig-store-title">Rigs</h2>
          </div>
        </div>
        <UpgradeHardwareBench
          state={state}
          purchaseFeedbackKey={purchaseFeedbackKey}
        />
        <div className="upgrade-list">
          {[...hardware]
            .sort((a, b) => {
              const challengeRank = (id: string) =>
                trackingPreference.trackedChallengeId && id !== state.hardwareId
                  ? 0
                  : 1;
              const rank = (id: string, cost: number) =>
                state.ownedHardwareIds.includes(id)
                  ? 0
                  : cost <= state.resources.money
                    ? 1
                    : 2;
              return (
                challengeRank(a.id) - challengeRank(b.id) ||
                rank(a.id, a.purchaseCost) - rank(b.id, b.purchaseCost) ||
                a.purchaseCost - b.purchaseCost
              );
            })
            .map((item) => (
              <RigUpgradeCard
                key={item.id}
                state={state}
                hardwareId={item.id}
                command={command}
                {...detailProps(`rig:${item.id}`)}
                trackedChallengeId={trackingPreference.trackedChallengeId}
              />
            ))}
        </div>
      </section>
      <section className="panel" aria-labelledby="module-store-title">
        <div className="section-heading compact">
          <div>
            <span className="eyebrow">
              Pipeline tradeoffs · compact catalogue
            </span>
            <h2 id="module-store-title">Module upgrades</h2>
            <p className="section-note">
              Current ownership and cash sort the next valid choices first.
              Every exact module, requirement, and comparison remains available
              below on request.
            </p>
          </div>
        </div>
        {!showEveryModule ? (
          <button
            type="button"
            className="catalogue-toggle"
            onClick={() => setShowEveryModule(true)}
          >
            {`Show every module (${modules.filter((module) => !module.projectRewardOnly).length})`}
          </button>
        ) : (
          <button
            type="button"
            className="catalogue-toggle"
            onClick={() => setShowEveryModule(false)}
          >
            Show compact next choices
          </button>
        )}
        <div className="upgrade-inventory-sections">
          {catalogueInventory.map((section) => {
            const entries = showEveryModule
              ? section.entries
              : moduleInventoryDefaultEntries(section);
            return (
              <section
                className={`upgrade-inventory-section ${section.id}`}
                key={section.id}
                aria-labelledby={`upgrade-inventory-${section.id}`}
              >
                <div className="module-inventory-heading">
                  <h3 id={`upgrade-inventory-${section.id}`}>
                    {section.label}
                  </h3>
                  <span>{section.entries.length}</span>
                </div>
                {entries.length ? (
                  <div className="upgrade-list">
                    {entries.map((entry) => (
                      <ModuleUpgradeCard
                        key={entry.module.id}
                        state={state}
                        entry={entry}
                        command={command}
                        onChoose={onChooseModule}
                        trackedChallengeId={
                          trackingPreference.trackedChallengeId
                        }
                        {...detailProps(`module:${entry.module.id}`)}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="inventory-empty">
                    No modules currently match this live state.
                  </p>
                )}
              </section>
            );
          })}
        </div>
      </section>
    </SurfacePager>
  );
}

function DispatchPlans({
  plans,
  onDispatch,
  disabled,
}: {
  plans: readonly DispatchPlanOption[];
  onDispatch: (plan: DispatchPlanOption) => void;
  disabled: boolean;
}) {
  return (
    <section
      className="panel dispatch-plans"
      aria-labelledby="dispatch-plans-title"
      data-testid="dispatch-plans"
    >
      <div className="section-heading compact">
        <div>
          <span className="eyebrow">Player-directed market rhythm</span>
          <h2 id="dispatch-plans-title">Choose a dispatch plan</h2>
          <p className="section-note">
            The next three accepted tasks keep their own workload and quote.
            Pick the rhythm that fits your current bottleneck.
          </p>
        </div>
      </div>
      <div className="dispatch-plan-list">
        {plans.map((plan) => (
          <article
            className={`dispatch-plan-card ${plan.guaranteedFailure || plan.expectedNet <= 0 ? "risk" : ""}`}
            key={plan.id}
            data-testid={`dispatch-plan-${plan.id}`}
          >
            <div className="dispatch-plan-heading">
              <div>
                <span className="eyebrow">
                  {plan.workloadNames.join(" → ")}
                </span>
                <h3>{plan.title}</h3>
              </div>
              <strong className={plan.expectedNet >= 0 ? "good" : "bad"}>
                {plan.expectedNet >= 0 ? "+" : ""}
                {formatCompactCurrency(plan.expectedNet)} expected net
              </strong>
            </div>
            <p>{plan.summary}</p>
            <p className="dispatch-plan-tradeoff">{plan.tradeoff}</p>
            <dl className="dispatch-plan-metrics">
              <div>
                <dt>Accepted work</dt>
                <dd>{plan.taskCount} tasks</dd>
              </div>
              <div>
                <dt>Locked gross</dt>
                <dd>{formatCompactCurrency(plan.grossQuote)}</dd>
              </div>
              <div>
                <dt>Quote range</dt>
                <dd>
                  {formatCompactCurrency(plan.firstQuote)} →{" "}
                  {formatCompactCurrency(plan.lastQuote)}
                </dd>
              </div>
            </dl>
            <p className="dispatch-plan-next">
              <strong>Next action:</strong> {plan.nextAction}
            </p>
            <button
              type="button"
              className={
                plan.id === "market-rotation"
                  ? "primary-action"
                  : "secondary-action"
              }
              disabled={
                disabled || plan.guaranteedFailure || plan.expectedNet <= 0
              }
              onClick={() => onDispatch(plan)}
            >
              {plan.guaranteedFailure || plan.expectedNet <= 0
                ? "Reconfigure before dispatch"
                : `Dispatch ${plan.title.toLowerCase()}`}
            </button>
          </article>
        ))}
      </div>
      <p className="dispatch-plan-note">
        This is a queue action, not an auto-policy. You can inspect each locked
        task, pause processing, or clear waiting work without refund or demand
        change.
      </p>
    </section>
  );
}

type PerformanceRecordRow = {
  id: "net" | "net-per-hour" | "deliveries-per-minute" | "success-rate";
  label: string;
  current: number | null;
  best: number | null;
};

function PerformancePopover({
  performanceOpen,
  performance,
  performanceWindow,
  performanceRows,
  performanceEntries,
  maxPerformanceNet,
  selectedPerformanceEntry,
  selectedEntry,
  newRecord,
  signedPerformanceNet,
  performanceValue,
  onClose,
  onSelectEntry,
  returnFocus,
}: {
  performanceOpen: boolean;
  performance: PerformanceHistory;
  performanceWindow: PerformanceWindowMetrics;
  performanceRows: readonly PerformanceRecordRow[];
  performanceEntries: readonly PerformanceHistory["recent"][number][];
  maxPerformanceNet: number;
  selectedPerformanceEntry: string | null;
  selectedEntry: PerformanceHistory["recent"][number] | undefined;
  newRecord: PerformanceHistory["lastRecord"];
  signedPerformanceNet: (value: number | null) => string;
  performanceValue: (
    metricId: PerformanceRecordRow["id"],
    value: number | null,
  ) => string;
  onClose: () => void;
  onSelectEntry: (eventId: string) => void;
  returnFocus: RefObject<HTMLElement | null>;
}) {
  const popoverRef = useRef<HTMLDivElement>(null);
  useDialogFocusScope({
    rootRef: popoverRef,
    active: performanceOpen,
    onClose,
    returnFocus,
  });

  if (!performanceOpen) return null;
  return (
    <div
      ref={popoverRef}
      className="performance-popover"
      role="dialog"
      aria-modal="true"
      aria-labelledby="performance-popover-title"
      data-testid="performance-popover"
      tabIndex={-1}
    >
      <div className="performance-popover-heading">
        <div>
          <span className="eyebrow">Own pace</span>
          <h2 id="performance-popover-title">Personal records</h2>
        </div>
        <button
          type="button"
          className="performance-popover-close"
          aria-label="Close personal records"
          onClick={onClose}
        >
          Close
        </button>
      </div>
      <p className="performance-window-label">
        Current window · {performanceWindow.sampleSize}/
        {PERFORMANCE_RATE_WINDOW} jobs · Run {performance.runId + 1}
      </p>
      <div
        className="performance-record-table"
        role="table"
        aria-label="Current and best personal performance"
      >
        <div
          className="performance-record-row performance-record-header"
          role="row"
        >
          <span role="columnheader">Metric</span>
          <span role="columnheader">Current</span>
          <span role="columnheader">Best</span>
        </div>
        {performanceRows.map((row) => (
          <div className="performance-record-row" role="row" key={row.id}>
            <span role="cell">{row.label}</span>
            <strong role="cell">{performanceValue(row.id, row.current)}</strong>
            <strong role="cell">{performanceValue(row.id, row.best)}</strong>
          </div>
        ))}
      </div>
      <div className="performance-history-heading">
        <strong>Recent net</strong>
        <small>{performance.totalSettlements} observed · tap a bar</small>
      </div>
      <div
        className="performance-history-bars"
        aria-label="Recent settlement net history"
      >
        {performanceEntries.map((entry) => (
          <button
            type="button"
            key={entry.settlementEventId}
            className={`performance-history-bar ${entry.success ? "success" : "failure"} ${entry.runId === performance.runId ? "current-run" : "previous-run"}`}
            aria-label={`${entry.success ? "Success" : "Failure"}. ${signedPerformanceNet(entry.economicNet)} net. ${entry.runId === performance.runId ? "Current run" : "Previous run"}.`}
            aria-pressed={selectedPerformanceEntry === entry.settlementEventId}
            onClick={() => onSelectEntry(entry.settlementEventId)}
          >
            <span
              className="performance-history-bar-fill"
              style={{
                height: `${Math.max(14, (Math.abs(entry.economicNet) / maxPerformanceNet) * 100)}%`,
              }}
            />
          </button>
        ))}
        {!performanceEntries.length ? (
          <small className="performance-history-empty">
            No settlements yet
          </small>
        ) : null}
      </div>
      {selectedEntry ? (
        <p className="performance-entry-detail" role="status">
          {selectedEntry.success ? "Success" : "Failure"} ·{" "}
          {signedPerformanceNet(selectedEntry.economicNet)} net ·{" "}
          {selectedEntry.runId === performance.runId
            ? "current run"
            : "previous run"}
        </p>
      ) : null}
      {newRecord ? (
        <p
          className="performance-record-recognition"
          role="status"
          data-testid="performance-new-record"
        >
          New personal record · {newRecord.metric.replaceAll("-", " ")}
        </p>
      ) : null}
      <p className="performance-history-note">
        Rates use the last {PERFORMANCE_RATE_WINDOW} current-run jobs, including
        failures. Records and history survive reload and prestige. Money,
        equipment, and queues still reset.
      </p>
    </div>
  );
}

function JobsMetricStrip({
  state,
  cost,
  net,
  delivery,
}: {
  state: SimulationState;
  cost: number;
  net: number;
  delivery: number;
}) {
  const [metric, setMetric] = useState<EconomyMetricId | "records">("net-rate");
  const [infoOpen, setInfoOpen] = useState(false);
  const [performanceOpen, setPerformanceOpen] = useState(false);
  const performanceTriggerRef = useRef<HTMLButtonElement>(null);
  const [selectedPerformanceEntry, setSelectedPerformanceEntry] = useState<
    string | null
  >(null);
  const summary = useMemo<EconomySummary>(
    () => summarizeEconomy({ ledger: state.ledger }),
    [state.ledger],
  );
  const performance =
    state.meta.performance ?? createInitialPerformanceHistory();
  const currentPerformanceEntries = performance.recent.filter(
    (entry) => entry.runId === performance.runId,
  );
  const latestPerformance = currentPerformanceEntries.at(-1) ?? null;
  const performanceWindow = currentPerformanceWindow(performance);
  const newRecord =
    performance.lastRecord &&
    latestPerformance?.settlementEventId ===
      performance.lastRecord.settlementEventId
      ? performance.lastRecord
      : null;
  const signedPerformanceNet = (value: number | null): string =>
    value === null || !Number.isFinite(value)
      ? "—"
      : `${value >= 0 ? "+" : "−"}${formatCompactCurrency(Math.abs(value))}`;
  const metricValue = (id: EconomyMetricId): string => {
    if (id === "net-rate")
      return summary.economicNetPerHour === null
        ? "Awaiting"
        : formatCompactSignedRate(summary.economicNetPerHour);
    if (id === "deliveries")
      return summary.deliveriesPerMinute === null
        ? "Awaiting"
        : `${formatNumber(summary.deliveriesPerMinute, 2)}/m`;
    return summary.successRate === null
      ? "Awaiting"
      : `${formatNumber(summary.successRate, 0)}%`;
  };
  const sparkline = summary.sparkline;
  const sparklinePoints = useMemo(
    () =>
      sparkline.length
        ? sparkline
            .map((value, index) => {
              const min = Math.min(...sparkline);
              const max = Math.max(...sparkline);
              const range = Math.max(0.001, max - min);
              const x =
                sparkline.length === 1
                  ? 2
                  : (index / (sparkline.length - 1)) * 56 + 2;
              const y = 16 - ((value - min) / range) * 12;
              return `${x.toFixed(1)},${y.toFixed(1)}`;
            })
            .join(" ")
        : "2,16 58,16",
    [sparkline],
  );
  const performanceValue = (
    metricId: "net" | "net-per-hour" | "deliveries-per-minute" | "success-rate",
    value: number | null,
  ): string => {
    if (value === null || !Number.isFinite(value)) return "—";
    if (metricId === "net") return signedPerformanceNet(value);
    if (metricId === "net-per-hour") return formatCompactSignedRate(value);
    if (metricId === "deliveries-per-minute")
      return `${formatNumber(value, 2)}/m`;
    return `${formatNumber(value, 0)}%`;
  };
  const performanceRows = [
    {
      id: "net" as const,
      label: "Net",
      current: performanceWindow.net,
      best: performance.best.net?.value ?? null,
    },
    {
      id: "net-per-hour" as const,
      label: "Net / hour",
      current: performanceWindow.netPerHour,
      best: performance.best.netPerHour?.value ?? null,
    },
    {
      id: "deliveries-per-minute" as const,
      label: "Deliveries / min",
      current: performanceWindow.deliveriesPerMinute,
      best: performance.best.deliveriesPerMinute?.value ?? null,
    },
    {
      id: "success-rate" as const,
      label: "Success rate",
      current: performanceWindow.successRate,
      best: performance.best.successRate?.value ?? null,
    },
  ];
  const performanceEntries = performance.recent.slice(-8);
  const maxPerformanceNet = Math.max(
    0.001,
    ...performanceEntries.map((entry) => Math.abs(entry.economicNet)),
  );
  const selectedEntry = performanceEntries.find(
    (entry) => entry.settlementEventId === selectedPerformanceEntry,
  );
  // The compact economy summary is ledger-derived, while personal records are
  // durable performance memory. A restored run can legitimately retain the
  // structured performance entries after its bounded ledger no longer carries
  // those settlement rows. Keep the live dashboard shell in that state so PR
  // history does not disappear behind the fresh-run cue.
  const hasSettlements =
    summary.samples.length > 0 || performance.totalSettlements > 0;
  return (
    <section
      className="jobs-metric-strip jobs-signal-strip"
      aria-label="Jobs live metrics"
      data-testid="jobs-metric-strip"
    >
      {hasSettlements ? (
        <div
          className="economy-dashboard-tabs"
          role="group"
          aria-label="Dominant economy metric"
        >
          <button
            type="button"
            className={metric === "net-rate" ? "is-selected" : undefined}
            aria-pressed={metric === "net-rate"}
            data-metric-empty={
              summary.economicNetPerHour === null ? "true" : "false"
            }
            onClick={() => setMetric("net-rate")}
            data-testid="economy-metric-net"
          >
            <span className="eyebrow">Net</span>
            <strong
              data-testid={
                metric === "net-rate" ? "economy-dominant-value" : undefined
              }
            >
              {metricValue("net-rate")}
            </strong>
            <small>
              {summary.economicNetPerHour === null ? (
                "next"
              ) : (
                <>
                  <span>Cost</span> {formatExactCurrency(cost)}/job
                </>
              )}
            </small>
            <svg
              className="economy-sparkline"
              viewBox="0 0 60 18"
              role="img"
              aria-label={
                sparkline.length > 1
                  ? "Observed economic net trend"
                  : "Economic net trend waiting for more settlements"
              }
            >
              <polyline points={sparklinePoints} />
            </svg>
          </button>
          <button
            type="button"
            className={metric === "deliveries" ? "is-selected" : undefined}
            aria-pressed={metric === "deliveries"}
            data-metric-empty={
              summary.deliveriesPerMinute === null ? "true" : "false"
            }
            onClick={() => setMetric("deliveries")}
            data-testid="economy-metric-deliveries"
          >
            <span className="eyebrow">Delivery</span>
            <strong
              data-testid={
                metric === "deliveries" ? "economy-dominant-value" : undefined
              }
            >
              {metricValue("deliveries")}
            </strong>
            <small>
              {summary.deliveriesPerMinute === null ? "next" : "/ elapsed min"}
            </small>
          </button>
          <button
            type="button"
            className={metric === "success-rate" ? "is-selected" : undefined}
            aria-pressed={metric === "success-rate"}
            data-metric-empty={summary.successRate === null ? "true" : "false"}
            onClick={() => setMetric("success-rate")}
            data-testid="economy-metric-success"
          >
            <span className="eyebrow">Success</span>
            <strong
              data-testid={
                metric === "success-rate" ? "economy-dominant-value" : undefined
              }
            >
              {metricValue("success-rate")}
            </strong>
            <small>{summary.successRate === null ? "next" : "rate"}</small>
          </button>
          <button
            ref={performanceTriggerRef}
            type="button"
            className={metric === "records" ? "is-selected" : undefined}
            aria-pressed={metric === "records"}
            aria-label={
              performance.best.net
                ? `Personal records. Best net ${signedPerformanceNet(performance.best.net.value)}.`
                : "Personal records. No record yet."
            }
            aria-haspopup="dialog"
            onClick={() => {
              setMetric("records");
              setInfoOpen(false);
              setPerformanceOpen(true);
              setSelectedPerformanceEntry(null);
            }}
            data-testid="economy-metric-records"
          >
            <span className="eyebrow">PR</span>
            <strong data-testid="performance-best-net">
              {signedPerformanceNet(performance.best.net?.value ?? null)}
            </strong>
            <small>{performance.totalSettlements} seen</small>
            {newRecord ? (
              <span className="performance-new-mark">NEW</span>
            ) : null}
          </button>
        </div>
      ) : (
        <div className="jobs-empty-signal" role="status">
          <div>
            <span className="eyebrow">Economy baseline</span>
            <strong>Rates start after job</strong>
            <small>
              <span>Cost</span> {formatExactCurrency(cost)}/job ·{" "}
              <span>Net</span>/<span>Delivery</span> · Info
            </small>
          </div>
          <button
            ref={performanceTriggerRef}
            type="button"
            className="jobs-empty-record-trigger"
            aria-label="Personal records. No record yet."
            aria-haspopup="dialog"
            onClick={() => {
              setMetric("records");
              setInfoOpen(false);
              setPerformanceOpen(true);
              setSelectedPerformanceEntry(null);
            }}
            data-testid="economy-metric-records"
          >
            <span className="eyebrow">PR</span>
            <strong data-testid="performance-best-net">—</strong>
            <small>0 seen</small>
          </button>
        </div>
      )}
      <details
        className="economy-info"
        onToggle={(event) => setInfoOpen(event.currentTarget.open)}
      >
        <summary>Info</summary>
        {infoOpen ? (
          <div className="economy-info-popover">
            <button
              type="button"
              className="economy-info-close"
              aria-label="Close economy details"
              onClick={(event) => {
                const details = event.currentTarget.closest("details");
                setInfoOpen(false);
                details?.removeAttribute("open");
                details?.querySelector<HTMLElement>("summary")?.focus();
              }}
            >
              Close
            </button>
            <p data-testid="economy-source">
              {summary.sourceLabel}. Settlements only; purchases/deposits
              excluded. Rates use 1× elapsed hours between the first and last
              retained result; the first result anchors the window.
            </p>
            <dl>
              <div>
                <dt>Window</dt>
                <dd>{formatObservationHours(summary.observationHours)}</dd>
              </div>
              <div>
                <dt>Gross / Full cost / Paid cost</dt>
                <dd>
                  {formatExactCurrency(summary.gross)} /{" "}
                  {formatExactCurrency(summary.configuredCost)} /{" "}
                  {formatExactCurrency(summary.paidCost)}
                </dd>
              </div>
              <div>
                <dt>Economic net / Cash change</dt>
                <dd>
                  {formatSignedRate(summary.economicNet).replace(/\/h$/, "")} /{" "}
                  {formatSignedRate(summary.cashNet).replace(/\/h$/, "")}
                </dd>
              </div>
              <div>
                <dt>Results</dt>
                <dd>
                  {summary.successes} ok · {summary.failures} failed
                </dd>
              </div>
            </dl>
            <p className="economy-info-method">
              Full cost is configured economic cost; paid cost is cash deducted.
              Economic net and cash change can differ at the cash floor. Success
              rate counts every retained settlement; Net and Delivery use the
              elapsed interval after the first baseline.
            </p>
            <p className="economy-info-quote">
              Current quote estimate: {formatExactCurrency(net)} expected net ·{" "}
              {formatNumber(delivery * 100, 0)}% modeled delivery. Existing jobs
              keep their locked quote.
            </p>
          </div>
        ) : null}
      </details>
      <PerformancePopover
        performanceOpen={performanceOpen}
        performance={performance}
        performanceWindow={performanceWindow}
        performanceRows={performanceRows}
        performanceEntries={performanceEntries}
        maxPerformanceNet={maxPerformanceNet}
        selectedPerformanceEntry={selectedPerformanceEntry}
        selectedEntry={selectedEntry}
        newRecord={newRecord}
        signedPerformanceNet={signedPerformanceNet}
        performanceValue={performanceValue}
        onClose={() => {
          setPerformanceOpen(false);
          setSelectedPerformanceEntry(null);
        }}
        onSelectEntry={(eventId) =>
          setSelectedPerformanceEntry(
            eventId === selectedPerformanceEntry ? null : eventId,
          )
        }
        returnFocus={performanceTriggerRef}
      />
    </section>
  );
}

function MarketWorkloadIllustration({ workloadId }: { workloadId: string }) {
  if (workloadId === "batch-classification") {
    return (
      <svg
        className="market-choice-illustration market-choice-illustration-batch"
        viewBox="0 0 96 72"
        aria-hidden="true"
        focusable="false"
      >
        <path className="market-illustration-shadow" d="M8 57h80v7H8z" />
        <path className="market-illustration-frame" d="M13 18h50v34H13z" />
        <path className="market-illustration-screen" d="M18 23h40v24H18z" />
        <path
          className="market-illustration-line"
          d="M22 40l8-8 7 5 10-10 7 6"
        />
        <circle className="market-illustration-dot" cx="30" cy="32" r="3" />
        <circle className="market-illustration-dot" cx="47" cy="27" r="3" />
        <path className="market-illustration-card" d="M69 27h15v23H69z" />
        <path
          className="market-illustration-line"
          d="M73 33h7M73 39h7M73 45h5"
        />
        <path className="market-illustration-accent" d="M66 21h19v4H66z" />
      </svg>
    );
  }
  return (
    <svg
      className="market-choice-illustration market-choice-illustration-chat"
      viewBox="0 0 96 72"
      aria-hidden="true"
      focusable="false"
    >
      <path className="market-illustration-shadow" d="M8 57h80v7H8z" />
      <path className="market-illustration-frame" d="M13 16h57v37H13z" />
      <path className="market-illustration-screen" d="M18 21h47v27H18z" />
      <path className="market-illustration-bubble" d="M23 27h30v12H23z" />
      <path className="market-illustration-line" d="M28 32h19M28 36h12" />
      <path className="market-illustration-bubble-alt" d="M35 41h24v7H35z" />
      <path
        className="market-illustration-accent"
        d="M76 22h3v25h-3zM84 29h3v18h-3z"
      />
      <circle className="market-illustration-dot" cx="77.5" cy="17" r="3" />
      <circle className="market-illustration-dot" cx="85.5" cy="24" r="3" />
    </svg>
  );
}

function marketForecastLabel(choice: MarketChoice): string {
  if (!choice.fundingTarget) return "All current upgrades owned";
  if (choice.fundingRemaining === 0)
    return `${choice.fundingTarget.name} ready now`;
  if (choice.estimatedDeliveries === null) return "Not viable at this rig";
  return `≈ ${choice.estimatedDeliveries} → ${choice.fundingTarget.name}`;
}

function MarketChoicePanel({
  state,
  preferredTargetId,
  command,
}: {
  state: SimulationState;
  preferredTargetId: string | null;
  command: (command: SimulationCommand) => void;
}) {
  const choices = selectMarketChoices(state, preferredTargetId);
  if (!choices.length) return null;
  const selected = choices.find(
    (choice) => choice.workload.id === state.workloadId,
  );
  return (
    <section
      className="market-choice-panel"
      aria-labelledby="market-choice-title"
      data-testid="market-choice-panel"
    >
      <div className="market-choice-heading">
        <h2 id="market-choice-title">Next contract</h2>
        <span className="market-choice-counter">2 LIVE OFFERS</span>
      </div>
      <div
        className="market-choice-rail"
        role="list"
        aria-label="Current workload offers"
      >
        {choices.map((choice) => {
          const isSelected = choice.workload.id === state.workloadId;
          const riskLabel = choice.guaranteedFailure
            ? "blocked by current rig"
            : `${Math.round(choice.metrics.reliability * 100)}% delivery`;
          const netLabel = `${choice.expectedNet >= 0 ? "+" : "−"}${formatCompactCurrency(Math.abs(choice.expectedNet))}`;
          const spokenNetLabel = `${netLabel} expected net`;
          return (
            <article
              className={`market-choice-card ${isSelected ? "selected" : ""} ${choice.guaranteedFailure || choice.expectedNet <= 0 ? "risk" : ""}`}
              key={choice.workload.id}
              role="listitem"
              data-testid={`market-choice-${choice.workload.id}`}
              data-market-selected={isSelected ? "true" : "false"}
            >
              <button
                type="button"
                className="market-choice-main"
                aria-pressed={isSelected}
                aria-label={`${choice.workload.name}. ${formatCompactCurrency(choice.quote.grossQuote)} quote. ${spokenNetLabel}. ${riskLabel}. ${marketForecastLabel(choice)}`}
                onClick={() =>
                  command({
                    type: "SET_WORKLOAD",
                    workloadId: choice.workload.id,
                  })
                }
              >
                <MarketWorkloadIllustration workloadId={choice.workload.id} />
                <span className="market-choice-title-block">
                  <strong>{choice.workload.name}</strong>
                  <small>{isSelected ? "SELECTED" : "SELECT"}</small>
                </span>
                <span className="market-choice-quote">
                  {formatCompactCurrency(choice.quote.grossQuote)}
                </span>
              </button>
              <div
                className="market-choice-metrics"
                aria-label={`${choice.workload.name} live forecast`}
              >
                <span>
                  <small>NET</small>
                  <b className={choice.expectedNet > 0 ? "good" : "bad"}>
                    {netLabel}
                  </b>
                </span>
                <span>
                  <small>DEMAND</small>
                  <b>
                    {choice.quote.demandPercent}% · {choice.quote.trend}
                  </b>
                </span>
                <span>
                  <small>RISK</small>
                  <b>{riskLabel}</b>
                </span>
              </div>
              <div className="market-choice-goal">
                <span className="market-choice-goal-icon" aria-hidden="true">
                  ↗
                </span>
                <span>
                  <small>NEXT UPGRADE</small>
                  <strong>{marketForecastLabel(choice)}</strong>
                </span>
              </div>
            </article>
          );
        })}
      </div>
      <p className="market-choice-selection" role="status" aria-live="polite">
        {selected
          ? `Queue will run ${selected.workload.name} at ${formatCompactCurrency(selected.quote.grossQuote)} locked gross.`
          : `Queue still runs ${getWorkload(state.workloadId).name}; tap a tile to change it.`}
      </p>
    </section>
  );
}

function AutoJobsPanel({
  state,
  command,
  onOpenRig,
  presets,
}: {
  state: SimulationState;
  command: (command: SimulationCommand) => void;
  onOpenRig?: () => void;
  presets: readonly SavedPreset[];
}) {
  const policy = state.autoJobs ?? createInitialAutoJobsState();
  const routing = state.autoRouting;
  const unlock = autoJobsUnlockProgress(state);
  const preview = autoJobsOfferPreview(state);
  const routingPreview = autoRoutingPreview(state);
  const [routingPresetIds, setRoutingPresetIds] = useState<readonly string[]>(
    () => routing?.presets.map((preset) => preset.id) ?? [],
  );
  const [routingStrategy, setRoutingStrategy] = useState<AutoRoutingStrategy>(
    () => routing?.strategy ?? "profit-per-hour",
  );
  const routingStrategyLabel =
    routingStrategy === "reliability"
      ? "reliability"
      : routingStrategy === "resource-use"
        ? "least operating cost"
        : "net / hour";
  const routingDraftKey = `${routing?.strategy ?? "profit-per-hour"}:${routing?.presets.map((preset) => preset.id).join(",") ?? ""}`;
  const routingDraftKeyRef = useRef(routingDraftKey);
  useEffect(() => {
    if (routingDraftKeyRef.current === routingDraftKey) return;
    routingDraftKeyRef.current = routingDraftKey;
    setRoutingPresetIds(routing?.presets.map((preset) => preset.id) ?? []);
    setRoutingStrategy(routing?.strategy ?? "profit-per-hour");
  }, [routing, routingDraftKey]);
  const unlockedWorkloads = workloads.filter(
    (workload) => workloadUnlockProgress(state, workload.id).unlocked,
  );
  const dispatchPolicy = (
    changes: Partial<{
      enabled: boolean;
      minMarginPercent: number;
      reserveCash: number;
      preferredWorkloadId: string | null;
    }>,
  ) =>
    command({
      type: "SET_AUTO_JOBS",
      enabled: changes.enabled ?? policy.enabled,
      minMarginPercent: changes.minMarginPercent ?? policy.minMarginPercent,
      reserveCash: changes.reserveCash ?? policy.reserveCash,
      preferredWorkloadId:
        "preferredWorkloadId" in changes
          ? changes.preferredWorkloadId
          : policy.preferredWorkloadId,
    });
  const netLabel = `${policy.netChange >= 0 ? "+" : "−"}${formatExactCurrency(Math.abs(policy.netChange))}`;
  const activeAuto =
    state.jobs.activeTask?.source === "auto" ||
    state.jobs.parallelTask?.source === "auto";
  const selectedRoutingPresets = presets.filter((preset) =>
    routingPresetIds.includes(preset.id),
  );
  const dispatchRouting = (changes: {
    enabled?: boolean;
    strategy?: AutoRoutingStrategy;
    presets?: readonly SavedPreset[];
  }) =>
    command({
      type: "SET_AUTO_ROUTING",
      enabled: changes.enabled ?? routing?.enabled ?? false,
      strategy: changes.strategy ?? routingStrategy,
      presets: (changes.presets ??
        selectedRoutingPresets) as readonly AutoRoutingPreset[],
    });
  const visibleReason =
    unlock.unlocked && policy.lastStopReason === "locked"
      ? "Ready to turn on."
      : policy.lastReason;
  return (
    <section
      className={`auto-jobs-panel${activeAuto ? " auto-jobs-panel-running" : ""}`}
      aria-labelledby="auto-jobs-title"
      data-testid="auto-jobs-panel"
    >
      <div className="auto-jobs-heading">
        <div>
          <span className="eyebrow">Automation</span>
          <h3 id="auto-jobs-title">Auto Jobs</h3>
        </div>
        <span
          className={`auto-jobs-status ${!unlock.unlocked ? "locked" : policy.enabled ? "on" : "off"}`}
          data-testid="auto-jobs-status"
        >
          {!unlock.unlocked ? "LOCKED" : policy.enabled ? "ON" : "OFF"}
        </span>
      </div>
      {!unlock.unlocked ? (
        <p className="auto-jobs-lock" data-testid="auto-jobs-unlock">
          Unlock: {unlock.requirements.join(" · ")}
        </p>
      ) : (
        <>
          <button
            type="button"
            className={policy.enabled ? "primary-action" : "secondary-action"}
            aria-pressed={policy.enabled}
            data-testid="auto-jobs-enable"
            onClick={() => dispatchPolicy({ enabled: !policy.enabled })}
          >
            {policy.enabled ? "Turn off" : "Turn on"}
          </button>
          <div className="auto-jobs-policy-disclosures">
            <details className="auto-jobs-rules">
              <summary>
                Rules · {policy.minMarginPercent}% min ·{" "}
                {formatExactCurrency(policy.reserveCash)} reserve
              </summary>
              <div className="auto-jobs-controls">
                <label>
                  <span>
                    Min margin <strong>{policy.minMarginPercent}%</strong>
                  </span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={policy.minMarginPercent}
                    data-testid="auto-jobs-margin"
                    aria-label="Minimum estimated profit margin percent"
                    onChange={(event) =>
                      dispatchPolicy({
                        minMarginPercent: event.currentTarget.valueAsNumber,
                      })
                    }
                  />
                </label>
                <label>
                  <span>Reserve cash</span>
                  <input
                    type="number"
                    min="0"
                    max="1000"
                    step="0.25"
                    value={policy.reserveCash}
                    inputMode="decimal"
                    data-testid="auto-jobs-reserve"
                    aria-label="Auto Jobs cash reserve"
                    onChange={(event) => {
                      const value = event.currentTarget.valueAsNumber;
                      if (Number.isFinite(value))
                        dispatchPolicy({ reserveCash: value });
                    }}
                  />
                </label>
                <label>
                  <span>Workload rule</span>
                  <select
                    value={policy.preferredWorkloadId ?? ""}
                    data-testid="auto-jobs-workload"
                    aria-label="Preferred automatic workload"
                    onChange={(event) =>
                      dispatchPolicy({
                        preferredWorkloadId: event.currentTarget.value || null,
                      })
                    }
                  >
                    <option value="">Use selected first</option>
                    {unlockedWorkloads.map((workload) => (
                      <option value={workload.id} key={workload.id}>
                        {workload.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </details>
            <details
              className="auto-routing-controls"
              data-testid="auto-routing-controls"
            >
              <summary>
                Auto Routing · {routing?.presets.length ?? 0} preset
                {(routing?.presets.length ?? 0) === 1 ? "" : "s"} ·{" "}
                {routingStrategyLabel}
              </summary>
              <div className="auto-routing-body">
                <label>
                  <span>Strategy</span>
                  <select
                    value={routingStrategy}
                    data-testid="auto-routing-strategy"
                    aria-label="Auto Routing strategy"
                    onChange={(event) =>
                      setRoutingStrategy(
                        event.currentTarget.value as AutoRoutingStrategy,
                      )
                    }
                  >
                    <option value="profit-per-hour">Net / hour</option>
                    <option value="reliability">Reliability</option>
                    <option value="resource-use">Least operating cost</option>
                  </select>
                </label>
                <div
                  className="auto-routing-preset-list"
                  aria-label="Approved Auto Routing presets"
                >
                  {presets.length ? (
                    presets.map((preset) => {
                      const checked = routingPresetIds.includes(preset.id);
                      return (
                        <label className="auto-routing-preset" key={preset.id}>
                          <input
                            type="checkbox"
                            checked={checked}
                            aria-label={`Approve ${preset.name} for Auto Routing`}
                            onChange={() =>
                              setRoutingPresetIds((current) =>
                                current.includes(preset.id)
                                  ? current.filter((id) => id !== preset.id)
                                  : [...current, preset.id],
                              )
                            }
                          />
                          <span>
                            <strong>{preset.name}</strong>
                            <small>
                              {getHardware(preset.hardwareId).name} ·{" "}
                              {getWorkload(preset.workloadId).name}
                            </small>
                          </span>
                        </label>
                      );
                    })
                  ) : (
                    <p className="empty-state">
                      Save a preset in Inspect first.
                    </p>
                  )}
                </div>
                <div className="auto-routing-actions">
                  <button
                    type="button"
                    className={
                      routing?.enabled ? "primary-action" : "secondary-action"
                    }
                    disabled={
                      !routing?.enabled && selectedRoutingPresets.length === 0
                    }
                    aria-pressed={routing?.enabled ?? false}
                    data-testid="auto-routing-enable"
                    onClick={() =>
                      dispatchRouting({ enabled: !(routing?.enabled ?? false) })
                    }
                  >
                    {routing?.enabled ? "Stop routing" : "Turn on routing"}
                  </button>
                  <button
                    type="button"
                    className="secondary-action"
                    disabled={selectedRoutingPresets.length === 0}
                    data-testid="auto-routing-apply"
                    onClick={() =>
                      dispatchRouting({ enabled: routing?.enabled ?? false })
                    }
                  >
                    Apply presets
                  </button>
                </div>
                <div
                  className="auto-routing-preview"
                  data-testid="auto-routing-preview"
                  role="status"
                >
                  <strong>
                    {routingPreview.action === "switch"
                      ? `Switch → ${routingPreview.selected?.presetName}`
                      : routingPreview.action === "stay"
                        ? `Stay → ${routingPreview.selected?.presetName ?? "current rig"}`
                        : "No switch"}
                  </strong>
                  <span>{routingPreview.reason}</span>
                  {routingPreview.selected &&
                  routingPreview.action === "switch" ? (
                    <small>
                      −{formatExactCurrency(routingPreview.selected.switchCost)}{" "}
                      · {routingPreview.selected.setupDelaySeconds.toFixed(1)}s
                      setup ·{" "}
                      {formatExactCurrency(routingPreview.selected.expectedNet)}{" "}
                      net
                    </small>
                  ) : null}
                </div>
              </div>
            </details>
          </div>
          <div
            className="auto-jobs-preview"
            data-testid="auto-jobs-preview"
            role="status"
          >
            <div className="auto-jobs-preview-heading">
              <span className="eyebrow">Next offer</span>
              <span className="auto-jobs-preview-mode">
                {activeAuto ? "Running" : policy.enabled ? "Armed" : "Preview"}
              </span>
            </div>
            {activeAuto ? (
              <strong>Auto task in progress</strong>
            ) : preview.offer ? (
              <>
                <strong className="auto-jobs-preview-workload">
                  {preview.offer.fallback
                    ? "Fallback"
                    : policy.enabled
                      ? "Next"
                      : "Off · next"}
                  : {getWorkload(preview.offer.workloadId).name}
                </strong>
                <span className="auto-jobs-preview-metrics">
                  <strong>
                    +{formatExactCurrency(preview.offer.expectedNet)} net
                  </strong>
                  <strong>
                    {preview.offer.marginPercent.toFixed(0)}% margin
                  </strong>
                </span>
              </>
            ) : (
              <strong className="auto-jobs-preview-workload">
                {preview.reason}
              </strong>
            )}
          </div>
          <div className="auto-jobs-report" data-testid="auto-jobs-report">
            <span>
              {policy.accepted} accepted · {policy.completed} complete ·{" "}
              {policy.failed} failed
            </span>
            <strong>Net {netLabel}</strong>
          </div>
          <p className="auto-jobs-reason">{visibleReason}</p>
        </>
      )}
      {unlock.unlocked ? (
        <details className="auto-jobs-info">
          <summary>Info</summary>
          <p>
            Online only: Auto Jobs takes safe work, protects the reserve, and
            locks each quote. Manual work wins. No offline routing or upgrade
            buys. Auto Routing uses approved presets, charges setup, and waits
            before processing.
          </p>
        </details>
      ) : null}
      {onOpenRig && unlock.unlocked ? (
        <button
          type="button"
          className="secondary-action auto-jobs-rig-button"
          data-testid="auto-jobs-rig-controls"
          onClick={onOpenRig}
        >
          Open rig controls
        </button>
      ) : null}
    </section>
  );
}

export function JobsView({
  state,
  command,
  commandBatch,
  presets = [],
  reducedMotion,
  usefulTarget,
  onUsefulTargetChange,
  investmentFocus,
  personalGoal,
  onPersonalGoalChange,
  timeSpeed = 1,
  onboarding,
  freshSettlementKey,
  trackingPreference,
  onTrackingPreferenceChange,
}: {
  state: SimulationState;
  command: (command: SimulationCommand) => void;
  commandBatch: (commands: readonly SimulationCommand[]) => void;
  presets?: readonly SavedPreset[];
  reducedMotion: boolean;
  usefulTarget: string | null;
  onUsefulTargetChange: (targetId: string | null) => void;
  investmentFocus?: InvestmentFocusId | null;
  personalGoal?: PersonalGoalId | null;
  onPersonalGoalChange?: (goal: PersonalGoalId | null) => void;
  timeSpeed?: TimeSpeed;
  onboarding: FirstSessionPresentation;
  freshSettlementKey?: string | null;
  trackingPreference?: ChallengeTrackingPreference;
  onTrackingPreferenceChange?: (next: ChallengeTrackingPreference) => void;
}) {
  const effectiveChallengeTracking =
    trackingPreference ?? loadChallengeTracking();
  const onChallengeTrackingChange =
    onTrackingPreferenceChange ?? (() => undefined);
  const [confirmClear, setConfirmClear] = useState(false);
  const [comparisonOpen, setComparisonOpen] = useState(false);
  const [comparisonPage, setComparisonPage] = useState(0);
  const [dispatchedPlan, setDispatchedPlan] = useState<{
    title: string;
    taskCount: number;
    ledgerStart: number;
  } | null>(null);
  const waitingCount = state.jobs.waitingTasks.length;
  const selectedWorkload = getWorkload(state.workloadId);
  const guidingStarter = state.firstSession.step === "queue-starter";
  const observingStarter = state.firstSession.step === "observe-settlement";
  const earningRecommendedModule = onboarding.action === "earn-remainder";
  const queueOneIsPrimary =
    !onboarding.active || guidingStarter || earningRecommendedModule;
  const queueControlsLocked = guidingStarter || observingStarter;
  const displayedWorkload = queueControlsLocked
    ? getWorkload("interactive-chat")
    : selectedWorkload;
  const selectedQuote = getWorkloadQuote(state, displayedWorkload.id);
  const selectedMetrics = calculateMetrics({
    ...state,
    workloadId: displayedWorkload.id,
  });
  const selectedOffer = estimateWorkloadOffer(selectedMetrics, selectedQuote);
  const dispatchPlans = dispatchPlanOptions(state);
  const openingCue = onboarding.active
    ? null
    : selectOpeningRunCue(state, investmentFocus ?? null, personalGoal ?? null);
  const selectedPersonalGoal = personalGoalOption(
    state,
    personalGoal ?? null,
    undefined,
    timeSpeed,
  );
  const selectedInvestmentFocus = investmentFocusOptions(state).find(
    (option) => option.id === investmentFocus,
  );
  const selectedFundingTarget = selectedPersonalGoal ?? selectedInvestmentFocus;
  const selectedTargetAchieved = selectedFundingTarget
    ? "achieved" in selectedFundingTarget
      ? selectedFundingTarget.achieved
      : selectedFundingTarget.active
    : false;
  const openingFundingTarget: OpeningFundingTarget | null =
    onboarding.active &&
    onboarding.action === "earn-remainder" &&
    onboarding.recommendedModuleId
      ? (() => {
          const module = getModule(onboarding.recommendedModuleId!);
          return {
            id: module.id,
            name: module.name,
            kind: "module" as const,
            cost: module.purchaseCost,
          };
        })()
      : openingCue?.phase === "fund-investment" &&
          selectedFundingTarget &&
          !selectedTargetAchieved
        ? {
            id: selectedFundingTarget.targetId,
            name: selectedFundingTarget.targetName,
            kind:
              "kind" in selectedFundingTarget
                ? selectedFundingTarget.kind
                : selectedFundingTarget.id === "expand-pipeline"
                  ? "expansion"
                  : "hardware",
            cost:
              "cost" in selectedFundingTarget
                ? selectedFundingTarget.cost
                : selectedFundingTarget.targetCost,
          }
        : null;
  const openingQueuePlan = selectOpeningQueuePlan(state, openingFundingTarget);
  const openingDeliveryCue =
    openingCue?.phase === "repeat-deliveries" ? openingCue : null;
  const openingFundingShortcut = openingQueuePlan ? (
    <div className="opening-funding-shortcut">
      <button
        type="button"
        className="secondary-action"
        data-testid="opening-funding-shortcut"
        aria-label={
          "Queue " +
          openingQueuePlan.count +
          " explicit " +
          openingQueuePlanWorkloadName(openingQueuePlan) +
          " jobs toward " +
          openingQueuePlan.target.name +
          "; estimated only, failures can leave funding short. Current locked quote range " +
          formatCompactCurrency(openingQueuePlan.quoteFirst) +
          " to " +
          formatCompactCurrency(openingQueuePlan.quoteLast) +
          "."
        }
        onClick={() =>
          command({
            type: "QUEUE_JOBS",
            count: openingQueuePlan.count,
          })
        }
      >
        <span>
          Queue {openingQueuePlan.count} →{" "}
          {compactOpeningFundingTarget(openingQueuePlan.target)}
        </span>
        <small data-testid="opening-funding-shortcut-note">
          locks {formatCompactCurrency(openingQueuePlan.quoteFirst)} →{" "}
          {formatCompactCurrency(openingQueuePlan.quoteLast)}
        </small>
      </button>
    </div>
  ) : null;
  const planSettlementEvents = dispatchedPlan
    ? state.ledger
        .slice(dispatchedPlan.ledgerStart)
        .filter(
          (event) =>
            event.settlementTaskId && event.settlementNetChange !== undefined,
        )
        .slice(0, dispatchedPlan.taskCount)
    : [];
  const dispatchFinished = Boolean(
    dispatchedPlan &&
      state.jobs.activeTask === null &&
      state.jobs.parallelTask == null &&
      state.jobs.waitingTasks.length === 0 &&
      planSettlementEvents.length >= dispatchedPlan.taskCount,
  );
  // Queue 10 is a non-additive range. Its visible endpoints are independent
  // compact summaries, so undisplayed intervening reservations cannot promote
  // either label to mills.
  const queueTenFirst = getWorkloadQuote(state, state.workloadId, 0).grossQuote;
  const queueTenLast = getWorkloadQuote(state, state.workloadId, 9).grossQuote;
  const queueStarter = () => {
    commandBatch([
      { type: "SET_WORKLOAD", workloadId: "interactive-chat" },
      { type: "QUEUE_JOBS", count: 1 },
    ]);
  };
  const moneyLoop = (
    <MoneyLoop
      state={state}
      reducedMotion={reducedMotion}
      targetId={usefulTarget}
      goalModuleId={
        onboarding.active ? onboarding.recommendedModuleId : usefulTarget
      }
      personalGoalId={personalGoal}
      onPersonalGoalChange={onPersonalGoalChange}
      timeSpeed={timeSpeed}
      freshSettlementKey={freshSettlementKey}
      onTargetChange={onUsefulTargetChange}
      onboardingActive={onboarding.active}
    />
  );
  const dispatchContent = (
    <>
      <p className="concept-note">
        <strong>CU = normalized Compute Units.</strong> Use CU to compare this
        rig's capacity with workload demand; CU is not a physical FLOPS
        measurement.
      </p>
      {dispatchPlans.length ? (
        <DispatchPlans
          plans={dispatchPlans}
          onDispatch={(plan) => {
            setDispatchedPlan({
              title: plan.title,
              taskCount: plan.taskCount,
              ledgerStart: state.ledger.length,
            });
            commandBatch(plan.commands);
          }}
          disabled={state.jobs.queued >= 96}
        />
      ) : null}
    </>
  );
  const workloadChoices = (
    <div className="choice-list">
      {workloads.map((workload) => {
        const unlock = workloadUnlockProgress(state, workload.id);
        const heldForStarter = queueControlsLocked;
        const quote = getWorkloadQuote(state, workload.id);
        const metrics = calculateMetrics({
          ...state,
          workloadId: workload.id,
        });
        const offer = estimateWorkloadOffer(metrics, quote);
        const estimatedNet = offer.expectedNet;
        const risky = estimatedNet <= Math.max(0.05, quote.grossQuote * 0.15);
        return (
          <button
            type="button"
            key={workload.id}
            className={`${state.workloadId === workload.id ? "choice-card workload-choice-card selected" : "choice-card workload-choice-card"} ${unlock.unlocked ? "" : "locked"} ${risky ? "margin-warning" : ""}`}
            aria-pressed={state.workloadId === workload.id}
            disabled={!unlock.unlocked || heldForStarter}
            aria-label={
              heldForStarter
                ? `${workload.name} is available to compare, but the first-session route queues one Interactive Chat job before workload selection.`
                : unlock.unlocked
                  ? `${workload.name}. Current quote ${formatCompactCurrency(quote.grossQuote)}. Estimated cost ${formatCompactCurrency(metrics.operatingCost, [quote.grossQuote, metrics.operatingCost, estimatedNet])}. ${offer.guaranteedFailure ? `Guaranteed failure; expected gross is ${formatCompactCurrency(0)}.` : `Expected net ${estimatedNet >= 0 ? "plus" : "minus"} ${formatCompactCurrency(estimatedNet)} at ${Math.round(metrics.reliability * 100)} percent modeled delivery.`} Demand ${quote.demandPercent} percent, ${quote.trend}.`
                  : `${workload.name} locked. ${unlock.requirements.join("; ")}`
            }
            onClick={() =>
              command({ type: "SET_WORKLOAD", workloadId: workload.id })
            }
          >
            <span
              className={"choice-art workload-art workload-art-" + workload.id}
              aria-hidden="true"
            >
              <DecorativeGlyph>{workloadGlyph(workload.id)}</DecorativeGlyph>
              <span className="workload-art-signal" />
              <span className="workload-art-grid" />
            </span>
            <span className="choice-summary">
              <strong>
                {workload.name} ·{" "}
                {unlock.unlocked
                  ? `${formatCompactCurrency(quote.grossQuote)} quote`
                  : "LOCKED"}
              </strong>
              <small>
                {unlock.unlocked
                  ? offer.guaranteedFailure
                    ? `Not safe in this configuration: delivery pays ${formatCompactCurrency(0)} gross.`
                    : `${Math.round(metrics.reliability * 100)}% modeled delivery · ${estimatedNet >= 0 ? "+" : ""}${formatCompactCurrency(estimatedNet)} expected after cost.`
                  : `Requires ${unlock.requirements.join(" · ")}.`}
              </small>
              {unlock.unlocked && risky ? (
                <small className="cost-warning">
                  COST WARNING: estimated cost approaches or exceeds this quote.
                  Queueing remains your explicit choice.
                </small>
              ) : null}
            </span>
            <span className="choice-stat">
              {workload.computeDemand} CU · {workload.memoryDemand} GB
            </span>
          </button>
        );
      })}
    </div>
  );
  const secondaryContent = (
    <>
      {dispatchContent}
      {workloadChoices}
    </>
  );
  const dispatchRecognition =
    dispatchFinished && dispatchedPlan ? (
      <div className="dispatch-recognition" role="status">
        <strong>{dispatchedPlan.title} complete</strong>
        <span>
          {dispatchedPlan.taskCount} tasks ·{" "}
          {planSettlementEvents.reduce(
            (total, event) => total + (event.settlementNetChange ?? 0),
            0,
          ) >= 0
            ? "+"
            : "−"}
          {formatExactCurrency(
            Math.abs(
              planSettlementEvents.reduce(
                (total, event) => total + (event.settlementNetChange ?? 0),
                0,
              ),
            ),
          )}{" "}
          net
        </span>
        <small>Next: choose another route or inspect the settlement.</small>
      </div>
    ) : null;
  const showMarketChoices =
    onboarding.active &&
    state.lastSettlement !== null &&
    state.firstSession.step !== "queue-starter" &&
    state.firstSession.step !== "observe-settlement" &&
    !comparisonOpen;
  const taskQueue = (
    <div className="task-queue" aria-label="Accepted task queue">
      <div>
        <span className="eyebrow">Active task</span>
        {state.jobs.activeTask ? (
          <strong>
            {getWorkload(state.jobs.activeTask.workloadId).name} ·{" "}
            {formatCompactCurrency(state.jobs.activeTask.lockedGrossQuote)}{" "}
            locked · {Math.round(state.jobs.activeTask.progress * 100)}%
          </strong>
        ) : (
          <strong>None processing</strong>
        )}
      </div>
      {state.jobs.parallelTask ? (
        <div>
          <span className="eyebrow">Parallel lane</span>
          <strong>
            {getWorkload(state.jobs.parallelTask.workloadId).name} ·{" "}
            {formatCompactCurrency(state.jobs.parallelTask.lockedGrossQuote)}{" "}
            locked · {Math.round(state.jobs.parallelTask.progress * 100)}%
          </strong>
        </div>
      ) : null}
      <details>
        <summary>
          {waitingCount} waiting · inspect locked identities and quotes
        </summary>
        {state.jobs.waitingTasks.length ? (
          <ol>
            {state.jobs.waitingTasks.slice(0, 12).map((task) => (
              <li key={task.id}>
                {task.source === "auto" ? "AUTO · " : ""}
                {getWorkload(task.workloadId).name} · {task.id} ·{" "}
                {formatCompactCurrency(task.lockedGrossQuote)} locked
              </li>
            ))}
          </ol>
        ) : (
          <p>No waiting tasks.</p>
        )}
      </details>
      <small>Changing the selected workload affects new tasks only.</small>
    </div>
  );
  const policyPanel = (
    <section
      className="panel jobs-policy-panel"
      aria-labelledby="allocation-title"
    >
      <div className="section-heading compact">
        <div>
          <span className="eyebrow">Bounded policy</span>
          <h2 id="allocation-title">Resource allocation</h2>
        </div>
      </div>
      <label className="range-control">
        <span>
          Compute budget <strong>{state.computeAllocation}%</strong>
        </span>
        <input
          type="range"
          min="25"
          max="100"
          step="5"
          value={state.computeAllocation}
          aria-label="Compute budget percentage"
          onChange={(event) =>
            command({
              type: "SET_COMPUTE_ALLOCATION",
              percent: event.currentTarget.valueAsNumber,
            })
          }
        />
      </label>
      <label className="range-control">
        <span>
          Memory reserve (held back) <strong>{state.memoryReserve}%</strong>
        </span>
        <input
          type="range"
          min="0"
          max="30"
          step="5"
          value={state.memoryReserve}
          aria-label="Memory reserve percentage"
          onChange={(event) =>
            command({
              type: "SET_MEMORY_RESERVE",
              percent: event.currentTarget.valueAsNumber,
            })
          }
        />
      </label>
      <p className="memory-accounting">
        Current memory: {formatNumber(state.metrics.memoryUsed, 1)} GB used /{" "}
        {formatNumber(getHardware(state.hardwareId).memory, 1)} GB rig capacity.{" "}
        {formatNumber(
          getHardware(state.hardwareId).memory - state.metrics.memoryAvailable,
          1,
        )}{" "}
        GB is reserved, leaving {formatNumber(state.metrics.memoryAvailable, 1)}{" "}
        GB usable by the pipeline.
      </p>
    </section>
  );
  const rigPanel = (
    <section className="panel jobs-rig-panel" aria-labelledby="hardware-title">
      <div className="section-heading compact">
        <div>
          <span className="eyebrow">Equipped capacity</span>
          <h2 id="hardware-title">Current rig</h2>
        </div>
      </div>
      <div className="current-rig">
        <span className="equipment-state">EQUIPPED</span>
        <strong>{getHardware(state.hardwareId).name}</strong>
        <p>
          {getHardware(state.hardwareId).compute} normalized CU ·{" "}
          {getHardware(state.hardwareId).memory} GB total memory ·{" "}
          {getHardware(state.hardwareId).watts} W modelled draw.
        </p>
        <p>
          Compare and buy alternate rigs in Upgrades via the bottom tab. Higher
          CU and memory also change power, heat, reliability, maintenance, and
          per-attempt cost; purchases do not automatically equip.
        </p>
      </div>
    </section>
  );
  const comparisonOverlay = comparisonOpen ? (
    <OverlayBoundary
      className="jobs-comparison-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Workload comparison"
    >
      <DetailsSurface
        title="Workload comparison"
        glyph={glyphs.navigation.jobs}
        onClose={() => setComparisonOpen(false)}
        modal
      >
        <SurfacePager label="Jobs comparison" initialPage={comparisonPage}>
          <section
            className="jobs-comparison-page"
            aria-label="Workload comparison and dispatch"
          >
            {onboarding.active ? moneyLoop : null}
            {secondaryContent}
          </section>
          <section
            className="jobs-comparison-page"
            aria-label="Accepted task queue"
          >
            {taskQueue}
          </section>
          <section
            className="jobs-comparison-page jobs-policy-page"
            aria-label="Resource policy and current rig"
          >
            {policyPanel}
            {rigPanel}
          </section>
        </SurfacePager>
      </DetailsSurface>
    </OverlayBoundary>
  ) : null;
  const primaryDeck = (
    <>
      {onboarding.active && effectiveChallengeTracking.trackedChallengeId ? (
        <ChallengeTracker
          state={state}
          preference={effectiveChallengeTracking}
          onPreferenceChange={onChallengeTrackingChange}
          compact
        />
      ) : null}
      <section
        className={`panel workload-panel jobs-primary-workload-panel ${showMarketChoices ? "market-choice-deck" : ""} ${!onboarding.active && (openingFundingTarget || openingQueuePlan) ? "has-opening-funding-deck" : ""}`}
        aria-labelledby="workload-title"
      >
        <div className="section-heading">
          <div>
            <span className="eyebrow visually-hidden">Route work</span>
            <h2 id="workload-title">Workloads</h2>
          </div>
          <span className="counter">
            {state.jobs.activeTask || state.jobs.parallelTask
              ? `${Number(Boolean(state.jobs.activeTask)) + Number(Boolean(state.jobs.parallelTask))} active · `
              : ""}
            {waitingCount} waiting
          </span>
        </div>
        {showMarketChoices ? (
          <>
            <article
              className="dispatch-card selected-dispatch market-legacy-probe"
              aria-hidden="true"
            >
              <div>
                <span
                  className={`workload-art workload-art-${displayedWorkload.id}`}
                />
                <span>
                  <strong>{displayedWorkload.name}</strong>
                </span>
                <b>{formatCompactCurrency(selectedQuote.grossQuote)}</b>
              </div>
            </article>
            <MarketChoicePanel
              state={state}
              preferredTargetId={
                onboarding.active
                  ? onboarding.recommendedModuleId
                  : usefulTarget
              }
              command={command}
            />
          </>
        ) : (
          <article
            className="dispatch-card selected-dispatch jobs-selected-workload"
            aria-label="Selected playable workload"
          >
            <div>
              <span
                className={`workload-art workload-art-${displayedWorkload.id}`}
                aria-hidden="true"
              >
                <DecorativeGlyph>
                  {workloadGlyph(displayedWorkload.id)}
                </DecorativeGlyph>
                <span className="workload-art-signal" />
                <span className="workload-art-grid" />
              </span>
              <span>
                <small>
                  {guidingStarter
                    ? "SAFE STARTER · STEP 1"
                    : observingStarter
                      ? "ACCEPTED STARTER · STEP 2"
                      : "SELECTED · PLAYABLE NOW"}
                </small>
                <strong>{displayedWorkload.name}</strong>
                <em>{displayedWorkload.description}</em>
              </span>
              <b>{formatCompactCurrency(selectedQuote.grossQuote)}</b>
            </div>
            <p className="jobs-outcome-line">
              {Math.round(selectedMetrics.reliability * 100)}% modeled delivery
              · {selectedOffer.expectedNet >= 0 ? "+" : ""}
              {formatCompactCurrency(selectedOffer.expectedNet)} expected after
              cost. A failed delivery pays {formatCompactCurrency(0)} gross.
            </p>
            <p className="jobs-demand-line" data-testid="jobs-demand-line">
              Demand {selectedQuote.demandPercent}% · {selectedQuote.trend}
              {selectedQuote.forecastGrossQuote !== undefined
                ? ` · forecast ${formatCompactCurrency(selectedQuote.forecastGrossQuote)}`
                : ""}
            </p>
            {observingStarter ? (
              <p className="starter-queue-note">
                One Interactive Chat job is accepted. Observe its locked quote,
                cost, and outcome below before queue controls unlock.
              </p>
            ) : (
              <div
                className={`selected-workload-actions${!onboarding.active && openingQueuePlan ? " has-opening-funding-shortcut" : ""}`}
              >
                <button
                  type="button"
                  className={`${queueOneIsPrimary ? "primary-action" : "secondary-action"} queue-one`}
                  onClick={
                    guidingStarter
                      ? queueStarter
                      : () => command({ type: "QUEUE_JOBS", count: 1 })
                  }
                  aria-label={
                    guidingStarter
                      ? "Queue one safe Interactive Chat job"
                      : openingDeliveryCue?.phase === "repeat-deliveries"
                        ? "Queue next opening delivery"
                        : undefined
                  }
                  data-testid={
                    queueOneIsPrimary &&
                    (guidingStarter || earningRecommendedModule)
                      ? "onboarding-primary-action"
                      : undefined
                  }
                >
                  {guidingStarter ? (
                    <>
                      <span>Queue starter</span>
                      <span className="visually-hidden">
                        Queue one safe Interactive Chat job
                      </span>
                    </>
                  ) : openingDeliveryCue?.phase === "repeat-deliveries" ? (
                    "Queue next delivery"
                  ) : (
                    "Queue 1"
                  )}
                </button>
                {!onboarding.active ? openingFundingShortcut : null}
              </div>
            )}
            <details>
              <summary>Quote, cost, and uncertainty details</summary>
              <p>
                Queue-time gross quote{" "}
                {formatExactCurrency(selectedQuote.grossQuote)} · configured
                operating cost{" "}
                {formatExactCurrency(selectedMetrics.operatingCost)}. Success
                pays the locked quote; failure pays {formatExactCurrency(0)}{" "}
                gross. Demand {selectedQuote.demandPercent}%{" "}
                {selectedQuote.trend}. {selectedQuote.reason}{" "}
                {selectedQuote.forecastGrossQuote !== undefined
                  ? `Forecast ${formatExactCurrency(selectedQuote.forecastGrossQuote)} (${selectedQuote.forecastDelta && selectedQuote.forecastDelta > 0 ? "+" : ""}${formatExactCurrency(selectedQuote.forecastDelta ?? 0)}).`
                  : ""}
              </p>
            </details>
          </article>
        )}
        <JobsMetricStrip
          state={state}
          cost={selectedMetrics.operatingCost}
          net={selectedOffer.expectedNet}
          delivery={selectedMetrics.reliability}
        />
        {onboarding.active ? (
          <>
            {!guidingStarter ? (
              <div className="jobs-onboarding-settlement">{moneyLoop}</div>
            ) : null}
            <div className="jobs-comparison-row">
              <button
                type="button"
                className="secondary-action jobs-comparison-trigger"
                aria-label="Open workload comparison"
                onClick={() => {
                  setComparisonPage(0);
                  setComparisonOpen(true);
                }}
              >
                <span aria-hidden="true">Compare</span>
                <span className="visually-hidden">
                  Open workload comparison
                </span>
              </button>
              {openingFundingShortcut}
            </div>
          </>
        ) : null}
        <div className="job-actions jobs-queue-actions">
          {showMarketChoices ? (
            <button
              type="button"
              className={`${queueOneIsPrimary ? "primary-action" : "secondary-action"} queue-one`}
              onClick={() => command({ type: "QUEUE_JOBS", count: 1 })}
              disabled={state.jobs.queued >= 96}
              data-testid={
                queueOneIsPrimary &&
                (guidingStarter || earningRecommendedModule)
                  ? "onboarding-primary-action"
                  : undefined
              }
            >
              Queue 1
            </button>
          ) : null}
          {!queueControlsLocked ? (
            <button
              type="button"
              className={
                onboarding.active ? "secondary-action" : "primary-action"
              }
              onClick={() => command({ type: "QUEUE_JOBS", count: 10 })}
            >
              Queue 10 · locks {formatCompactCurrency(queueTenFirst)} →{" "}
              {formatCompactCurrency(queueTenLast)}
            </button>
          ) : (
            <p className="starter-queue-note">
              Batch queue controls unlock after this one starter job settles.
            </p>
          )}
          <button
            type="button"
            className="secondary-action"
            onClick={() => command({ type: "TOGGLE_PAUSE" })}
          >
            {state.jobs.paused ? "Resume" : "Pause"}
          </button>
          <button
            type="button"
            className="secondary-action clear-waiting-action"
            aria-label={`Clear waiting tasks (${waitingCount})`}
            data-waiting-count={waitingCount}
            disabled={waitingCount === 0}
            onClick={() => setConfirmClear(true)}
          >
            Clear waiting tasks ({waitingCount})
          </button>
        </div>
        {confirmClear ? (
          <div
            className="clear-confirmation"
            role="group"
            aria-label="Confirm clearing waiting tasks"
          >
            <p>
              Clear {waitingCount} waiting task{waitingCount === 1 ? "" : "s"}?
              The active task stays, and there is no payout, refund, or demand
              change.
            </p>
            <button type="button" onClick={() => setConfirmClear(false)}>
              Cancel
            </button>
            <button
              type="button"
              className="danger-action"
              onClick={() => {
                command({ type: "CLEAR_WAITING_TASKS" });
                setConfirmClear(false);
              }}
            >
              Confirm clear waiting
            </button>
          </div>
        ) : null}
        {comparisonOverlay}
      </section>
    </>
  );
  if (onboarding.active) return primaryDeck;
  const autoPolicyPage =
    state.autoJobs?.enabled || state.autoJobs?.lastStopReason === "failed-task"
      ? 5
      : null;
  return (
    <>
      {dispatchRecognition}
      <SurfacePager
        key={`${state.lastSettlement?.taskId ?? "no-settlement"}:${state.jobs.activeTask?.id ?? "no-active"}:${state.jobs.parallelTask?.id ?? "no-parallel"}:${waitingCount > 0 ? "queued" : "empty"}`}
        label="Jobs"
        headerAction={
          effectiveChallengeTracking.trackedChallengeId ? (
            <ChallengeTracker
              state={state}
              preference={effectiveChallengeTracking}
              onPreferenceChange={onChallengeTrackingChange}
              compact
              docked
            />
          ) : null
        }
        initialPage={
          autoPolicyPage !== null
            ? autoPolicyPage
            : state.jobs.activeTask ||
                state.jobs.parallelTask ||
                waitingCount > 0
              ? 4
              : state.lastSettlement
                ? 1
                : 0
        }
      >
        <section
          className="jobs-surface-page jobs-primary-page"
          aria-label="Selected workload and queue actions"
        >
          {primaryDeck}
        </section>
        <section
          className="jobs-surface-page jobs-settlement-page"
          aria-label="Settlement and recovery"
        >
          {moneyLoop}
          {showMarketChoices ? (
            <MarketChoicePanel
              state={state}
              preferredTargetId={usefulTarget}
              command={command}
            />
          ) : null}
        </section>
        <section
          className="jobs-surface-page jobs-dispatch-page"
          aria-label="Dispatch plans"
        >
          {dispatchContent}
        </section>
        <section
          className="jobs-surface-page jobs-workload-page"
          aria-label="Workload choices"
        >
          {workloadChoices}
        </section>
        <section
          className="jobs-surface-page jobs-queue-page"
          aria-label="Accepted task queue"
        >
          {taskQueue}
        </section>
        <section
          className={`jobs-surface-page jobs-policy-page${!onboarding.active ? " jobs-policy-page-with-auto" : ""}`}
          aria-label="Resource policy, Auto Jobs, and current rig"
        >
          {!onboarding.active ? (
            <AutoJobsPanel
              state={state}
              command={command}
              presets={presets}
              onOpenRig={() => {
                setComparisonPage(2);
                setComparisonOpen(true);
              }}
            />
          ) : null}
          {policyPanel}
          {rigPanel}
        </section>
      </SurfacePager>
      {comparisonOverlay}
    </>
  );
}

const causalCategoryLabels: readonly [keyof CausalEvidence, string][] = [
  ["directCauses", "Direct causes"],
  ["contributingFactors", "Contributing factors"],
  ["correlations", "Correlated conditions"],
  ["hypotheses", "Player-visible hypotheses"],
  ["unknowns", "Unknowns"],
];

function DiagnosticMemory({ state }: { state: SimulationState }) {
  const unlocked = state.meta.unlockedDiagnosticIds;
  return (
    <section className="panel diagnostic-memory" aria-labelledby="memory-title">
      <div className="section-heading compact">
        <div>
          <span className="eyebrow">Replay memory / information only</span>
          <h2 id="memory-title">Diagnostic unlocks</h2>
        </div>
        <span className="counter">{unlocked.length}/5 retained</span>
      </div>
      <p className="concept-note">
        Endings retain diagnostic language, never flat production, money,
        quality, reliability, or coverage bonuses. Every new run starts its
        pipeline and economy fresh.
      </p>
      {unlocked.length ? (
        <ul className="diagnostic-list" aria-label="Unlocked diagnostics">
          {unlocked.map((id) => (
            <li key={id}>
              <strong>{diagnosticCopy[id].name}</strong>
              <span>{diagnosticCopy[id].description}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty-state">
          Complete a run to retain one diagnostic lens for replay. It will not
          change production outcomes.
        </p>
      )}
    </section>
  );
}

function PrestigePanel({
  state,
  command,
}: {
  state: SimulationState;
  command: (command: SimulationCommand) => void;
}) {
  const readiness = prestigeReadiness(state);
  const earned = readiness.lessons.filter((lesson) => lesson.earned);
  const [selectedLessonId, setSelectedLessonId] =
    useState<PrestigeLessonId | null>(
      readiness.activeLessonId ?? earned[0]?.spec.id ?? null,
    );
  const [confirming, setConfirming] = useState(false);
  const selectedLesson = selectedLessonId
    ? PRESTIGE_LESSONS[selectedLessonId]
    : null;

  useEffect(() => {
    if (
      selectedLessonId &&
      !readiness.lessons.some(
        (lesson) => lesson.earned && lesson.spec.id === selectedLessonId,
      )
    )
      setSelectedLessonId(earned[0]?.spec.id ?? null);
  }, [earned, readiness.lessons, selectedLessonId]);

  const nextSeed = state.seed >= 0xffff_ffff ? 1 : state.seed + 1;

  return (
    <section className="panel prestige-panel" aria-labelledby="prestige-title">
      <div className="section-heading compact">
        <div>
          <span className="eyebrow">
            Voluntary reset / institutional memory
          </span>
          <h2 id="prestige-title">Prestige</h2>
        </div>
        <span className={readiness.ready ? "equipment-state" : "counter"}>
          {readiness.count} restart{readiness.count === 1 ? "" : "s"}
        </span>
      </div>
      <p className="concept-note">
        Finish a strong run, keep one lesson that changes what you can see, and
        begin the economy again from zero. Prestige never grants money,
        throughput, quality, reliability, or coverage.
      </p>
      {readiness.ready ? (
        <>
          <p className="prestige-ready" role="status">
            Ready. Choose one lesson for the next run.
          </p>
          <div className="prestige-lesson-grid" aria-label="Retained lessons">
            {earned.map((lesson) => {
              const active = selectedLessonId === lesson.spec.id;
              return (
                <button
                  key={lesson.spec.id}
                  type="button"
                  className={`prestige-lesson ${active ? "is-selected" : ""}`}
                  aria-pressed={active}
                  onClick={() => {
                    setSelectedLessonId(lesson.spec.id);
                    setConfirming(false);
                  }}
                >
                  <strong>{lesson.spec.shortName}</strong>
                  <span>{lesson.spec.summary}</span>
                </button>
              );
            })}
          </div>
          {selectedLesson ? (
            <p className="prestige-effect" role="status">
              <strong>{selectedLesson.name}:</strong> {selectedLesson.effect}
            </p>
          ) : null}
          <p className="prestige-reset-summary">
            Retained: selected lesson, diagnostics, ending history. Reset:
            money, equipment, queue, automation, Career, Research, and current
            opportunities.
          </p>
          {!confirming ? (
            <button
              type="button"
              className="primary-action"
              disabled={!selectedLessonId}
              onClick={() => setConfirming(true)}
            >
              Preview Prestige restart
            </button>
          ) : (
            <div
              className="prestige-confirm"
              role="group"
              aria-label="Confirm Prestige restart"
            >
              <p>
                Start seed {nextSeed} with{" "}
                {selectedLesson?.name ?? "one lesson"}? This cannot be undone
                for the current run.
              </p>
              <div className="career-actions">
                <button
                  type="button"
                  className="secondary-action"
                  onClick={() => setConfirming(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="primary-action"
                  disabled={!selectedLessonId}
                  onClick={() => {
                    if (!selectedLessonId) return;
                    command({
                      type: "PRESTIGE_RESTART",
                      lessonId: selectedLessonId,
                      seed: nextSeed,
                      opportunityVariant: randomOpportunityVariant(),
                    });
                    setConfirming(false);
                  }}
                >
                  Confirm Prestige restart
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        <>
          <p className="prestige-locked" role="status">
            Keep building evidence. The next target is {readiness.nextTarget}.
          </p>
          <ul className="conclusion-reasons prestige-reasons">
            {readiness.reasons.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
          <div
            className="prestige-lesson-progress"
            aria-label="Lesson progress"
          >
            {readiness.lessons.map((lesson) => (
              <div key={lesson.spec.id}>
                <span>
                  <strong>{lesson.spec.shortName}</strong>
                  <small>{lesson.spec.requirement}</small>
                </span>
                <progress
                  max={lesson.target}
                  value={Math.min(lesson.target, lesson.progress)}
                />
              </div>
            ))}
          </div>
        </>
      )}
      <details className="prestige-info">
        <summary>Info</summary>
        <p>
          Lessons are earned from different kinds of evidence. A lesson changes
          a future decision surface, while the run itself stays economically
          fresh.
        </p>
      </details>
    </section>
  );
}

function CausalPostmortem({ state }: { state: SimulationState }) {
  const ending = state.career.runEnding;
  const event = getPostmortemEvent(state);
  const causal = event?.causal;
  if (!ending || !event || !causal) return null;
  return (
    <section className="panel postmortem" aria-labelledby="postmortem-title">
      <div className="section-heading">
        <div>
          <span className="eyebrow">
            Bounded causal ledger / recorded evidence
          </span>
          <h2 id="postmortem-title">Run postmortem</h2>
        </div>
        <span
          className={
            ending.outcome === "success" ? "equipment-state" : "counter"
          }
        >
          {ending.outcome === "success" ? "SUCCESS" : "RUN CLOSED"}
        </span>
      </div>
      <p className="postmortem-outcome" role="status">
        <strong>{ending.title}</strong> · Evidence event {event.id}
      </p>
      <dl className="causal-evidence-list">
        {causalCategoryLabels.map(([key, label]) => (
          <div key={key}>
            <dt>{label}</dt>
            <dd>
              <ul>
                {causal[key].map((statement) => (
                  <li key={statement}>{statement}</li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
      <p className="next-run-response">
        <strong>Next-run response:</strong>{" "}
        {endingNextRunResponse(ending.id as RunEndingId)}
      </p>
    </section>
  );
}

function RunEndingView({
  state,
  command,
}: {
  state: SimulationState;
  command: (command: SimulationCommand) => void;
}) {
  const ending = state.career.runEnding;
  if (!ending) return null;
  const nextSeed = state.seed >= 0xffff_ffff ? 1 : state.seed + 1;
  return (
    <>
      <section
        className="panel career-overview run-ending"
        aria-labelledby="career-title"
      >
        <div className="section-heading">
          <div>
            <span className="eyebrow">Deterministic run conclusion</span>
            <h2 id="career-title">Career loop</h2>
          </div>
          <span
            className={
              ending.outcome === "success" ? "equipment-state" : "counter"
            }
          >
            {ending.outcome === "success" ? "COMPLETE" : "CLOSED"}
          </span>
        </div>
        <h3>{ending.title}</h3>
        <p>
          This run is frozen so its postmortem stays tied to retained ledger
          evidence. Restart to replay the same deterministic scenario, or move
          to the next deterministic seed.
        </p>
        <div className="career-actions">
          <button
            type="button"
            className="primary-action"
            onClick={() =>
              command({
                type: "RESET",
                seed: state.seed,
                opportunityVariant: randomOpportunityVariant(),
              })
            }
          >
            Restart this scenario
          </button>
          <button
            type="button"
            className="secondary-action"
            onClick={() =>
              command({
                type: "RESET",
                seed: nextSeed,
                opportunityVariant: randomOpportunityVariant(),
              })
            }
          >
            Replay next scenario
          </button>
        </div>
      </section>
      {state.career.runEnding ? <CausalPostmortem state={state} /> : null}
      <DiagnosticMemory state={state} />
      <PrestigePanel state={state} command={command} />
    </>
  );
}

function CareerDisclosure({
  className = "career-disclosure",
  eyebrow,
  title,
  children,
}: {
  className?: string;
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <details className={className}>
      <summary aria-label={`Show ${title}`}>
        <span>
          <span className="eyebrow">{eyebrow}</span>
          <strong>{title}</strong>
        </span>
        <span aria-hidden="true">Details</span>
      </summary>
      {children}
    </details>
  );
}

function careerRouteRequirement(route: CareerRoute): string {
  switch (route) {
    case "freelance":
      return "Available from the first evening. A usable, reliable pipeline is still required for a payout.";
    case "competition":
      return "Available from the first evening. Submit only after the Cup entry reaches 8.00 progress.";
    case "product":
      return "Available from the first evening. Product revenue remains locked until Deskflow reaches 8.00 build progress and is released.";
    case "maintenance":
      return "Available from the first evening. Its repair benefit is unavailable until released product work creates service debt.";
  }
}

function careerRouteShortName(route: CareerRoute): string {
  switch (route) {
    case "freelance":
      return "Free";
    case "competition":
      return "Cup";
    case "product":
      return "Desk";
    case "maintenance":
      return "Maint";
  }
}

function careerProjectionOutcome(
  route: CareerRoute,
  projection: ReturnType<typeof projectCareerRoute>,
  money: (amount: number) => string,
): string {
  switch (route) {
    case "freelance":
      return `${projection.economicNet >= 0 ? "+" : ""}${money(projection.economicNet)} expected net`;
    case "competition":
      return `+${projection.competitionProgress.toFixed(2)} Cup progress`;
    case "product":
      return projection.productBuildProgress > 0
        ? `+${projection.productBuildProgress.toFixed(2)} Deskflow build`
        : `${projection.productRevenue >= 0 ? "+" : ""}${money(projection.productRevenue)} product revenue`;
    case "maintenance":
      return projection.maintenanceDebtReduction > 0
        ? `-${projection.maintenanceDebtReduction.toFixed(2)} service debt`
        : "No debt repair available";
  }
}

type CareerMoneyProjection = Pick<
  CareerRouteProjection,
  | "gross"
  | "operatingCost"
  | "electricityCost"
  | "configuredCost"
  | "economicNet"
  | "cashChange"
  | "unpaidCostChange"
  | "productRevenue"
>;

/** A route or evening equation shares its own compact precision, never another's. */
function formatCareerProjectionCurrency(
  projection: CareerMoneyProjection,
  amount: number,
): string {
  return formatCompactCurrency(amount, [
    projection.gross,
    projection.operatingCost,
    projection.electricityCost,
    projection.configuredCost,
    projection.economicNet,
    projection.cashChange,
    projection.unpaidCostChange,
    projection.productRevenue,
  ]);
}

function careerProgressSummary(
  projection: CareerEveningProjection,
  money: (amount: number) => string,
): string {
  const progress: string[] = [];
  if (projection.competitionProgress > 0)
    progress.push(`Cup +${projection.competitionProgress.toFixed(2)}`);
  if (projection.productBuildProgress > 0)
    progress.push(
      `Deskflow build +${projection.productBuildProgress.toFixed(2)}`,
    );
  if (projection.productRevenue > 0)
    progress.push(`Product revenue +${money(projection.productRevenue)}`);
  if (projection.maintenanceDebtReduction > 0)
    progress.push(
      `Service debt -${projection.maintenanceDebtReduction.toFixed(2)}`,
    );
  return progress.length ? progress.join(" · ") : "No durable progress change";
}

function returnProgressItems(
  projection: CareerEveningProjection,
  money: (amount: number) => string,
): readonly string[] {
  const items: string[] = [];
  if (projection.competitionProgress > 0)
    items.push(`Cup +${projection.competitionProgress.toFixed(2)}`);
  if (projection.productBuildProgress > 0)
    items.push(`Deskflow +${projection.productBuildProgress.toFixed(2)}`);
  if (projection.productRevenue > 0)
    items.push(`Product ${money(projection.productRevenue)}`);
  if (projection.maintenanceDebtReduction > 0)
    items.push(`Debt −${projection.maintenanceDebtReduction.toFixed(2)}`);
  return items;
}

// Ignore the sub-minute gap created by a normal reload. A return card is for
// an actual away window, not a transient storage round-trip.
const MIN_RETURN_BRIEFING_HOURS = 1 / 60;

function returnOpportunity(
  state: SimulationState,
  feedback: CareerCompletionFeedback,
): {
  newlyAffordable: readonly (typeof modules)[number][];
  next: (typeof modules)[number] | null;
} {
  const beforeMoney = Math.max(
    0,
    state.resources.money - feedback.projection.cashChange,
  );
  const unowned = modules
    .filter(
      (module) =>
        module.purchaseCost > 0 && !state.ownedModuleIds.includes(module.id),
    )
    .sort((left, right) => left.purchaseCost - right.purchaseCost);
  return {
    newlyAffordable: unowned.filter(
      (module) =>
        beforeMoney < module.purchaseCost &&
        state.resources.money >= module.purchaseCost,
    ),
    next: unowned[0] ?? null,
  };
}

function ReturnBriefing({
  state,
  feedback,
  offlineReturnHours,
  offlineAutomationEnabled,
  personalGoalId,
  timeSpeed,
  onDismiss,
  onOpenCareer,
  onOpenUpgrades,
}: {
  state: SimulationState;
  feedback: CareerCompletionFeedback | null;
  offlineReturnHours: number;
  offlineAutomationEnabled: boolean;
  personalGoalId: PersonalGoalId | null;
  timeSpeed: TimeSpeed;
  onDismiss: () => void;
  onOpenCareer: () => void;
  onOpenUpgrades: () => void;
}) {
  const money = (amount: number) => formatCompactCurrency(amount);
  const automationReport = state.career.offlineAutomation?.lastReport;
  if (!feedback && offlineAutomationEnabled && !automationReport) return null;
  const opportunity = feedback ? returnOpportunity(state, feedback) : null;
  const personalGoal = personalGoalOption(
    state,
    personalGoalId,
    offlineReturnHours,
    timeSpeed,
  );
  const progressItems = feedback
    ? returnProgressItems(feedback.projection, money)
    : [];
  const nextTarget =
    opportunity?.newlyAffordable[0] ?? opportunity?.next ?? null;
  const canOpenUpgrades = personalGoal
    ? true
    : nextTarget
      ? state.resources.money >= nextTarget.purchaseCost
      : false;
  const compareTargetName = personalGoal?.targetName ?? nextTarget?.name;
  const fundingPercent = nextTarget
    ? Math.min(100, (state.resources.money / nextTarget.purchaseCost) * 100)
    : 100;
  const otherAffordableCount = opportunity
    ? Math.max(0, opportunity.newlyAffordable.length - 1)
    : 0;
  const opportunityCue = [
    opportunity?.newlyAffordable.length
      ? otherAffordableCount
        ? `+${otherAffordableCount} other${otherAffordableCount === 1 ? "" : "s"} ready`
        : ""
      : "",
    !opportunity?.newlyAffordable.length
      ? progressItems.length
        ? progressItems.join(" · ")
        : nextTarget
          ? "Funding in progress"
          : ""
      : "",
  ]
    .filter(Boolean)
    .join(" · ");
  const workshopStage = selectWorkshopStage(state);
  const workshopStageArt =
    workshopStage.id === "bedroom"
      ? workshopArt
      : workshopStage.id === "expansion"
        ? workshopExpansionArt
        : workshopStage.id === "research"
          ? workshopResearchArt
          : workshopLaboratoryArt;
  return (
    <section
      className={`return-briefing ${feedback ? "has-return-result" : "return-setup-cue"}`}
      aria-labelledby="return-briefing-title"
      data-testid="return-briefing"
      role={feedback ? "status" : undefined}
    >
      <div className="return-briefing-head">
        <span className="return-briefing-art" aria-hidden="true">
          <DecorativeGlyph>{careerGlyph("freelance")}</DecorativeGlyph>
        </span>
        <div>
          <span className="eyebrow">
            {feedback ? "Return report" : "Return setup"}
          </span>
          <h2 id="return-briefing-title">
            {feedback ? "While you were away" : "Next return"}
          </h2>
        </div>
        <button
          type="button"
          className="return-briefing-dismiss"
          aria-label="Dismiss return report"
          onClick={onDismiss}
        >
          ×
        </button>
      </div>
      {feedback ? (
        <>
          <div className="return-briefing-highlight">
            <strong>
              {feedback.projection.cashChange >= 0 ? "+" : "−"}
              {money(Math.abs(feedback.projection.cashChange))}
            </strong>
            <span>
              {feedback.projection.hours.toFixed(2)}h freelance run · Night{" "}
              {feedback.evening}
            </span>
          </div>
          <div className="return-briefing-stats" aria-label="Return results">
            <div>
              <span>Gross</span>
              <strong>{money(feedback.projection.gross)}</strong>
            </div>
            <div>
              <span>Costs</span>
              <strong>{money(feedback.projection.configuredCost)}</strong>
            </div>
            <div>
              <span>Cash now</span>
              <strong>{money(state.resources.money)}</strong>
            </div>
          </div>
          {personalGoal ? (
            <div
              className="return-personal-goal"
              data-testid="return-personal-goal"
            >
              <span className="eyebrow">Your goal · {personalGoal.status}</span>
              <strong>{personalGoal.targetName}</strong>
              <span
                className="return-opportunity-track"
                role="meter"
                aria-label={`${personalGoal.targetName} personal goal progress`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(personalGoal.fundedPercent)}
              >
                <span style={{ width: `${personalGoal.fundedPercent}%` }} />
              </span>
              <small>
                {personalGoal.ready
                  ? personalGoal.etaLabel
                  : `${formatCompactCurrency(personalGoal.remaining)} to go · ${personalGoal.etaLabel}`}
                {" · "}
                {personalGoal.offlineLabel}
              </small>
            </div>
          ) : null}
          <div className="return-briefing-opportunity">
            <span className="return-opportunity-art" aria-hidden="true">
              {nextTarget ? (
                <DecorativeGlyph>
                  {pipelineGlyph(nextTarget.role, "process")}
                </DecorativeGlyph>
              ) : null}
            </span>
            <div className="return-opportunity-copy">
              <span className="eyebrow">Next upgrade</span>
              {opportunity?.newlyAffordable.length ? (
                <strong>
                  {nextTarget?.name} · {money(nextTarget?.purchaseCost ?? 0)} ·
                  READY
                </strong>
              ) : nextTarget ? (
                <strong>
                  {nextTarget.name} ·{" "}
                  {money(
                    Math.max(
                      0,
                      nextTarget.purchaseCost - state.resources.money,
                    ),
                  )}{" "}
                  to go
                </strong>
              ) : (
                <strong>All current module upgrades owned</strong>
              )}
              {opportunityCue ? <small>{opportunityCue}</small> : null}
              {nextTarget ? (
                <span
                  className="return-opportunity-track"
                  role="meter"
                  aria-label={`${nextTarget.name} return funding`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(fundingPercent)}
                >
                  <span style={{ width: `${fundingPercent}%` }} />
                </span>
              ) : null}
            </div>
          </div>
          <details className="return-briefing-details">
            <summary>Exact return accounting</summary>
            <dl>
              <div>
                <dt>Freelance</dt>
                <dd>{feedback.projection.hours.toFixed(2)}h</dd>
              </div>
              <div>
                <dt>Gross</dt>
                <dd>{money(feedback.projection.gross)}</dd>
              </div>
              <div>
                <dt>Operating + electricity</dt>
                <dd>{money(feedback.projection.configuredCost)}</dd>
              </div>
              <div>
                <dt>Constraint</dt>
                <dd>{feedback.projection.constraint}</dd>
              </div>
            </dl>
          </details>
          <div className="return-briefing-actions">
            <button
              type="button"
              className="primary-action"
              onClick={canOpenUpgrades ? onOpenUpgrades : onOpenCareer}
            >
              {canOpenUpgrades
                ? `Compare ${compareTargetName ?? "upgrade"}`
                : "Plan the next evening"}
            </button>
            <button
              type="button"
              className="secondary-action"
              onClick={onDismiss}
            >
              Continue
            </button>
          </div>
        </>
      ) : automationReport ? (
        <>
          <div className="return-briefing-highlight">
            <strong>{automationReport.completedJobs}</strong>
            <span>
              {automationReport.appliedHours.toFixed(2)}h delegated automation ·{" "}
              {formatCompactCurrency(automationReport.totalSpend)} spent
            </span>
          </div>
          <div
            className="return-briefing-stats"
            aria-label="Offline automation results"
          >
            <div>
              <span>Gross</span>
              <strong>{money(automationReport.gross)}</strong>
            </div>
            <div>
              <span>Costs</span>
              <strong>
                {money(
                  automationReport.operatingCost +
                    automationReport.switchingCost,
                )}
              </strong>
            </div>
            <div>
              <span>Cash now</span>
              <strong>{money(state.resources.money)}</strong>
            </div>
          </div>
          <p className="offline-report" role="status">
            {automationReport.stoppedReason}.{" "}
            {automationReport.deferredDecisions[0] ??
              "Review the return report before changing policy."}
          </p>
          <div className="return-briefing-actions">
            <button
              type="button"
              className="primary-action"
              onClick={onOpenCareer}
            >
              Review automation
            </button>
            <button
              type="button"
              className="secondary-action"
              onClick={onDismiss}
            >
              Continue
            </button>
          </div>
        </>
      ) : (
        <>
          <p>
            Away {offlineReturnHours.toFixed(1)}h · Safe freelance automation is
            off. No work was run.
          </p>
          <div className="return-briefing-actions">
            <button
              type="button"
              className="primary-action"
              onClick={onOpenCareer}
            >
              Set a safe return policy
            </button>
            <button
              type="button"
              className="secondary-action"
              onClick={onDismiss}
            >
              Continue
            </button>
          </div>
        </>
      )}
      <div
        className="return-workshop-banner"
        data-workshop-stage={workshopStage.id}
        aria-label={`Current workshop, ${workshopStage.label}`}
      >
        <img
          src={workshopStageArt}
          alt=""
          width="2172"
          height="724"
          decoding="async"
        />
        <span className="return-workshop-shade" aria-hidden="true" />
        <span className="return-workshop-label">
          <span className="eyebrow">Current workshop</span>
          <strong>{workshopStage.label}</strong>
        </span>
      </div>
    </section>
  );
}

function nextCareerDecision(state: SimulationState): string {
  const career = state.career;
  if (!career.product.released && career.product.buildProgress >= 8)
    return "Release Deskflow Local in Career progress.";
  if (career.competition.progress >= 8)
    return "Submit the Bedroom Benchmark Cup entry in Career progress.";
  if (career.exitAchieved)
    return "Review the independent conclusion checklist.";
  if (career.savings < 24)
    return "Choose tomorrow's route or move available cash into savings.";
  return "Allocate tomorrow's four-hour evening.";
}

const CAREER_STRATEGY_ROUTES: readonly CareerRoute[] = [
  "freelance",
  "competition",
  "product",
  "maintenance",
];

function signedCareerMoney(amount: number): string {
  return amount >= 0
    ? `+${formatCompactCurrency(amount)}`
    : `−${formatCompactCurrency(Math.abs(amount))}`;
}

function strategyRouteLabel(route: CareerRoute): string {
  if (route === "freelance") return "freelance";
  if (route === "competition") return "Cup";
  if (route === "product") return "Deskflow";
  return "maint.";
}

function strategyNightProgress(
  state: SimulationState,
  id: CareerStrategyId,
  cashChange: number,
  competitionProgress: number,
  productBuildProgress: number,
  productRevenue: number,
  maintenanceDebtReduction: number,
): string {
  if (id === "cash") return `cash ${signedCareerMoney(cashChange)}`;
  if (id === "cup")
    return `Cup +${competitionProgress.toFixed(2)} · cash ${signedCareerMoney(cashChange)}`;
  if (state.career.product.released)
    return `revenue ${signedCareerMoney(productRevenue)} · debt −${maintenanceDebtReduction.toFixed(2)}`;
  return `build +${productBuildProgress.toFixed(2)} · cash ${signedCareerMoney(cashChange)}`;
}

function strategyChoiceOutcome(
  state: SimulationState,
  id: CareerStrategyId,
  plan: ReturnType<typeof projectCareerStrategy>,
): string {
  if (id === "cash") return signedCareerMoney(plan.cashChange);
  if (id === "cup") return `+${plan.competitionProgress.toFixed(1)} Cup`;
  if (state.career.product.released)
    return `${signedCareerMoney(plan.productRevenue)} rev`;
  return `+${plan.productBuildProgress.toFixed(1)} build`;
}

interface CareerStrategyMeter {
  label: string;
  value: number;
  max: number;
  valueText: string;
  detail: string;
}

function careerStrategyMeter(
  state: SimulationState,
  id: CareerStrategyId,
  plan: ReturnType<typeof projectCareerStrategy>,
  personalGoal: ReturnType<typeof personalGoalOption>,
  projectedLiquidCash: number,
): CareerStrategyMeter {
  if (id === "cash") {
    const target = personalGoal?.cost ?? BEDROOM_EXIT_SAVINGS_REQUIRED;
    return {
      label: personalGoal ? "Goal runway" : "Exit runway",
      value: projectedLiquidCash,
      max: target,
      valueText: `${formatCompactCurrency(projectedLiquidCash)} / ${formatCompactCurrency(target)}`,
      detail: personalGoal
        ? `${personalGoal.targetName} target`
        : "savings milestone",
    };
  }
  if (id === "cup") {
    const value = state.career.competition.progress + plan.competitionProgress;
    return {
      label: "Cup progress",
      value,
      max: 8,
      valueText: `${value.toFixed(2)} / 8.00`,
      detail: `+${plan.competitionProgress.toFixed(2)} this arc · private coverage risk`,
    };
  }
  if (!state.career.product.released) {
    const value =
      state.career.product.buildProgress + plan.productBuildProgress;
    return {
      label: "Deskflow build",
      value,
      max: 8,
      valueText: `${value.toFixed(2)} / 8.00`,
      detail: `+${plan.productBuildProgress.toFixed(2)} this arc · release at 8.00`,
    };
  }
  const startingDebt = state.career.product.serviceDebt;
  const remainingDebt = Math.max(
    0,
    startingDebt - plan.maintenanceDebtReduction,
  );
  return {
    label: "Debt cleared",
    value: startingDebt - remainingDebt,
    max: Math.max(1, startingDebt),
    valueText: `${remainingDebt.toFixed(2)} left`,
    detail: `−${plan.maintenanceDebtReduction.toFixed(2)} this arc · ${signedCareerMoney(plan.productRevenue)} revenue`,
  };
}

function strategyHoursLabel(hours: number): string {
  return `${Number.isInteger(hours) ? hours : hours.toFixed(2)}h`;
}

const CAREER_SPECIALIZATION_COMPARISON_EVENINGS: readonly Readonly<
  Record<CareerRoute, number>
>[] = Array.from({ length: 3 }, () => ({
  freelance: 1.5,
  competition: 1.25,
  product: 1.25,
  maintenance: 0,
}));

function signedCareerProgress(amount: number): string {
  return (amount >= 0 ? "+" : "−") + Math.abs(amount).toFixed(2);
}

function specializationProductMetric(
  state: SimulationState,
  plan: ReturnType<typeof projectCareerPlanWithSpecialization>,
): string {
  return state.career.product.released
    ? "rev " + signedCareerMoney(plan.productRevenue)
    : "build +" + plan.productBuildProgress.toFixed(2);
}

function CareerSpecializationChooser({
  state,
  command,
  onClose,
}: {
  state: SimulationState;
  command: (command: SimulationCommand) => void;
  onClose: () => void;
}) {
  const [selectedId, setSelectedId] = useState<CareerSpecializationId | null>(
    null,
  );
  const available = careerSpecializationAvailable(state);
  const generalistPlan = projectCareerPlanWithSpecialization(
    state,
    null,
    CAREER_SPECIALIZATION_COMPARISON_EVENINGS,
  );
  const selected = selectedId ? careerSpecializationSpec(selectedId) : null;
  const selectedPlan = selectedId
    ? projectCareerPlanWithSpecialization(
        state,
        selectedId,
        CAREER_SPECIALIZATION_COMPARISON_EVENINGS,
      )
    : null;

  return (
    <section
      className="career-specialization-panel"
      aria-label="Career specialization choice"
      data-testid="career-specialization-panel"
    >
      <div className="career-specialization-status" role="status">
        <span>
          {available
            ? "Three evenings complete · one permanent path"
            : `Unlocks after ${CAREER_SPECIALIZATION_UNLOCK_EVENINGS} completed evenings`}
        </span>
        <span className="career-specialization-status-badge">ONE PATH</span>
      </div>
      <p className="career-specialization-lede">
        {available
          ? "Three evenings are complete. Pick one path; the neutral generalist remains available if you close this panel."
          : "Unlocks after " +
            CAREER_SPECIALIZATION_UNLOCK_EVENINGS +
            " completed evenings · " +
            state.career.schedule.completedEvenings +
            " complete."}
      </p>
      <div
        className="career-specialization-choices"
        role="radiogroup"
        aria-label="Career specialization paths"
      >
        {CAREER_SPECIALIZATIONS.map((specialization) => {
          const plan = projectCareerPlanWithSpecialization(
            state,
            specialization.id,
            CAREER_SPECIALIZATION_COMPARISON_EVENINGS,
          );
          const cashDelta = plan.cashChange - generalistPlan.cashChange;
          const cupDelta =
            plan.competitionProgress - generalistPlan.competitionProgress;
          const productDelta = state.career.product.released
            ? plan.productRevenue - generalistPlan.productRevenue
            : plan.productBuildProgress - generalistPlan.productBuildProgress;
          return (
            <button
              key={specialization.id}
              type="button"
              role="radio"
              aria-checked={selectedId === specialization.id}
              className={
                "career-specialization-choice " +
                (selectedId === specialization.id ? "selected" : "")
              }
              data-testid={"career-specialization-" + specialization.id}
              onClick={() => setSelectedId(specialization.id)}
            >
              <span
                className="career-specialization-choice-topline"
                title={specialization.name}
              >
                <DecorativeGlyph>
                  {careerGlyph(specialization.route)}
                </DecorativeGlyph>
                <strong>{specialization.shortName}</strong>
              </span>
              <small title={specialization.effectLabel}>
                {specialization.compactEffectLabel}
              </small>
              <span className="career-specialization-choice-metrics">
                <span>
                  Cash {signedCareerMoney(plan.cashChange)} · Δ
                  <span
                    className={
                      cashDelta >= 0
                        ? "career-specialization-positive"
                        : "career-specialization-negative"
                    }
                  >
                    {signedCareerMoney(cashDelta)}
                  </span>
                </span>
                <span>
                  Cup {signedCareerProgress(plan.competitionProgress)} · Δ
                  <span
                    className={
                      cupDelta >= 0
                        ? "career-specialization-positive"
                        : "career-specialization-negative"
                    }
                  >
                    {signedCareerProgress(cupDelta)}
                  </span>
                </span>
                <span>
                  {state.career.product.released ? "Rev" : "Build"}{" "}
                  {state.career.product.released
                    ? signedCareerMoney(plan.productRevenue)
                    : "+" + plan.productBuildProgress.toFixed(2)}{" "}
                  · Δ
                  <span
                    className={
                      productDelta >= 0
                        ? "career-specialization-positive"
                        : "career-specialization-negative"
                    }
                  >
                    {state.career.product.released
                      ? signedCareerMoney(productDelta)
                      : signedCareerProgress(productDelta)}
                  </span>
                </span>
              </span>
              <span className="career-specialization-choice-detail">
                {specialization.summary}
              </span>
              <span className="visually-hidden">
                {specialization.name}. {specialization.effectLabel}. Compared
                with the generalist over three nights: cash{" "}
                {signedCareerMoney(cashDelta)}, Cup{" "}
                {signedCareerProgress(cupDelta)}, and Deskflow{" "}
                {signedCareerProgress(productDelta)}.
              </span>
            </button>
          );
        })}
      </div>
      {selected && selectedPlan ? (
        <div
          className="career-specialization-confirm"
          data-testid="career-specialization-confirmation"
        >
          <div>
            <span
              className="eyebrow"
              data-testid="career-specialization-permanent"
            >
              Permanent this run
            </span>
            <strong title={selected.name}>
              <DecorativeGlyph>{careerGlyph(selected.route)}</DecorativeGlyph>{" "}
              {selected.shortName} path
            </strong>
            <p title={selected.tradeoff}>{selected.compactEffectLabel}</p>
            <span className="visually-hidden">{selected.tradeoff}</span>
          </div>
          <dl className="career-specialization-comparison">
            <div>
              <dt>3-night cash</dt>
              <dd>{signedCareerMoney(selectedPlan.cashChange)}</dd>
            </div>
            <div>
              <dt>Cup progress</dt>
              <dd>+{selectedPlan.competitionProgress.toFixed(2)}</dd>
            </div>
            <div>
              <dt>Deskflow</dt>
              <dd>{specializationProductMetric(state, selectedPlan)}</dd>
            </div>
          </dl>
        </div>
      ) : (
        <p className="career-specialization-placeholder">
          Select a card to preview the same three-night mix. Nothing is saved
          until you commit.
        </p>
      )}
      <div className="career-specialization-actions">
        <button
          type="button"
          className="primary-action"
          data-testid="career-specialization-confirm"
          disabled={!available || selectedId === null}
          onClick={() => {
            if (!selectedId) return;
            command({
              type: "SELECT_CAREER_SPECIALIZATION",
              specializationId: selectedId,
            });
            onClose();
          }}
        >
          {selected
            ? "Commit " + selected.shortName + " path"
            : "Select a path"}
        </button>
        <button
          type="button"
          className="secondary-action"
          data-testid="career-specialization-cancel"
          onClick={onClose}
        >
          Keep generalist
        </button>
      </div>
      <details className="career-specialization-info">
        <summary>Info · permanent tradeoff</summary>
        <p>
          Three-night forecast only. Plans, purchases, evaluation, and release
          stay open.
        </p>
      </details>
    </section>
  );
}

function LongProjectPlan({
  state,
  command,
  onScheduleDraftChange,
}: {
  state: SimulationState;
  command: (command: SimulationCommand) => void;
  onScheduleDraftChange: (route: CareerRoute, value: number) => void;
}) {
  const activeProjectId = state.longProjects?.activeProjectId ?? null;
  const [selectedId, setSelectedId] = useState<LongProjectId>(
    () => activeProjectId ?? "launch-day",
  );
  useEffect(() => {
    if (activeProjectId) setSelectedId(activeProjectId);
  }, [activeProjectId]);
  const project = findLongProject(selectedId) ?? longProjectSpecs()[0]!;
  const record = longProjectRecord(state, project.id);
  const availability = longProjectAvailability(state, project.id);
  const active = state.longProjects?.activeProjectId ?? null;
  const currentNight =
    project.nights[record.nightsCompleted] ?? project.nights[2];
  const loadNextNight = () => {
    if (record.status !== "active") return;
    for (const route of CAREER_STRATEGY_ROUTES) onScheduleDraftChange(route, 0);
    onScheduleDraftChange(currentNight.route, currentNight.hours);
  };

  return (
    <section
      className="career-long-projects"
      aria-label="Long-term projects"
      data-testid="career-long-projects"
    >
      <div className="career-long-project-heading">
        <div>
          <span className="eyebrow">Long projects</span>
          <strong>Three-night commitments</strong>
        </div>
        <span className="career-strategy-badge">CAREER</span>
      </div>
      <div
        className="career-long-project-picker"
        role="tablist"
        aria-label="Long-term project characters"
      >
        {longProjectSpecs().map((item) => {
          const itemRecord = longProjectRecord(state, item.id);
          const itemAvailability = longProjectAvailability(state, item.id);
          const statusLabel =
            itemRecord.status === "available" && !itemAvailability.available
              ? "LOCKED"
              : longProjectStatusLabel(itemRecord);
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selectedId === item.id}
              className={`career-long-project-tab ${selectedId === item.id ? "selected" : ""}`}
              onClick={() => setSelectedId(item.id)}
              data-testid={`long-project-tab-${item.id}`}
            >
              <RelationshipPortrait id={item.characterId} size="compact" />
              <span>
                <strong>{item.shortTitle}</strong>
                <small>{statusLabel}</small>
              </span>
            </button>
          );
        })}
      </div>
      <article className="career-long-project-detail" role="tabpanel">
        <div className="career-long-project-detail-topline">
          <div>
            <span className="eyebrow">{project.kicker}</span>
            <h4>{project.title}</h4>
          </div>
          <span className="career-long-project-cost">
            {record.status === "completed"
              ? "DONE"
              : `$${project.upfrontCost.toFixed(2)} start`}
          </span>
        </div>
        <p className="career-long-project-summary">{project.summary}</p>
        <div
          className="career-long-project-nights"
          aria-label="Three project nights"
        >
          {project.nights.map((night, index) => {
            const done = record.nightsCompleted > index;
            const current =
              record.nightsCompleted === index && record.status !== "completed";
            return (
              <div
                key={`${project.id}-${night.route}-${index}`}
                className={`career-long-project-night ${done ? "done" : ""} ${current ? "current" : ""}`}
              >
                <span>{done ? "✓" : `0${index + 1}`}</span>
                <strong>{night.route}</strong>
                <small>
                  {night.hours}h · {night.label}
                </small>
              </div>
            );
          })}
        </div>
        {record.status === "choice" ? (
          <div
            className="career-long-project-fork"
            role="group"
            aria-label="Mid-course project choice"
          >
            <span className="eyebrow">Choice due · honest stakes</span>
            <div className="career-long-project-choice-grid">
              {project.choices.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="secondary-action"
                  data-testid={`long-project-choice-${item.id}`}
                  onClick={() =>
                    command({
                      type: "CHOOSE_LONG_PROJECT",
                      projectId: project.id,
                      choiceId: item.id,
                    })
                  }
                >
                  <strong>{item.label}</strong>
                  <small>{item.stakes}</small>
                </button>
              ))}
            </div>
          </div>
        ) : null}
        <div className="career-long-project-action-row">
          {record.status === "available" ? (
            <button
              type="button"
              className="primary-action"
              disabled={!availability.available || active !== null}
              data-testid={`long-project-start-${project.id}`}
              onClick={() =>
                command({ type: "START_LONG_PROJECT", projectId: project.id })
              }
            >
              Start · {project.upfrontCost.toFixed(2)}
            </button>
          ) : null}
          {record.status === "ready" ? (
            <button
              type="button"
              className="primary-action"
              data-testid={`long-project-finish-${project.id}`}
              onClick={() =>
                command({ type: "FINISH_LONG_PROJECT", projectId: project.id })
              }
            >
              Finish & unlock
            </button>
          ) : null}
          {record.status === "completed" ? (
            <strong className="career-long-project-unlock">
              {longProjectRewardLabel(record.rewardId!)}
            </strong>
          ) : null}
          {record.status === "active" ? (
            <>
              <button
                type="button"
                className="secondary-action career-long-project-load"
                data-testid={`long-project-load-${project.id}`}
                onClick={loadNextNight}
              >
                Load next night
              </button>
              <span className="career-long-project-next">
                Next: {currentNight.hours}h {currentNight.route} · run the
                evening to credit it
              </span>
            </>
          ) : null}
          {record.status === "choice" ? (
            <span className="career-long-project-next">
              Choose before the next project night.
            </span>
          ) : null}
          {record.status === "available" && !availability.available ? (
            <span className="career-long-project-next">
              {availability.reason}
            </span>
          ) : null}
        </div>
        <details className="career-strategy-info">
          <summary>Info · project stakes and reward</summary>
          <p>
            {project.details} Plan cue: {project.planHint}. The choice reward is
            permanent and still needs your normal install/activation action.
          </p>
        </details>
      </article>
    </section>
  );
}

function CareerStrategyPanel({
  state,
  command,
  scheduleDraft,
  scheduledDraftHours,
  onScheduleDraftChange,
  personalGoalId,
}: {
  state: SimulationState;
  command: (command: SimulationCommand) => void;
  scheduleDraft: CareerScheduleDraft;
  scheduledDraftHours: number;
  onScheduleDraftChange: (route: CareerRoute, value: number) => void;
  personalGoalId?: PersonalGoalId | null;
}) {
  const [selectedStrategy, setSelectedStrategy] =
    useState<CareerStrategyId>(loadCareerStrategy);
  const [strategySurface, setStrategySurface] = useState<"plan" | "projects">(
    "plan",
  );
  useEffect(() => {
    persistCareerStrategy(selectedStrategy);
  }, [selectedStrategy]);

  const preset = careerStrategyPreset(selectedStrategy);
  const plan = projectCareerStrategy(state, selectedStrategy);
  const planEvenings = careerStrategyEvenings(state, selectedStrategy);
  const allocationLabel =
    selectedStrategy === "product" && state.career.product.released
      ? "1h freelance · 2h Deskflow · 1h maint."
      : preset.allocationLabel;
  const personalGoal = personalGoalOption(state, personalGoalId ?? null);
  const projectedLiquidCash = state.resources.money + plan.cashChange;
  const projectedGoalRemaining = personalGoal
    ? Math.max(0, personalGoal.cost - projectedLiquidCash)
    : 0;
  const meter = careerStrategyMeter(
    state,
    selectedStrategy,
    plan,
    personalGoal,
    projectedLiquidCash,
  );
  const meterPercent = Math.min(
    100,
    Math.max(0, (meter.value / Math.max(0.001, meter.max)) * 100),
  );
  const tonightAllocation = planEvenings[0]!;
  const draftHasWork = scheduledDraftHours > 0;
  const draftMatchesPlan = CAREER_STRATEGY_ROUTES.every(
    (route) => scheduleDraft[route] === tonightAllocation[route],
  );
  const runPathLabel = state.career.specialization
    ? `${careerSpecializationSpec(state.career.specialization).name} · ${careerSpecializationSpec(state.career.specialization).effectLabel}`
    : "Generalist · neutral route values";

  const loadTonightDraft = () => {
    // The click is the explicit replacement boundary. Functional updates keep
    // the four route changes coherent without touching the Worker schedule.
    for (const route of CAREER_STRATEGY_ROUTES) onScheduleDraftChange(route, 0);
    for (const route of CAREER_STRATEGY_ROUTES)
      onScheduleDraftChange(route, tonightAllocation[route]);
  };

  return (
    <section
      className="career-strategy-panel"
      aria-label="Three-night Career strategy preview"
      data-testid="career-strategy-panel"
    >
      <div
        className="career-strategy-view-switch"
        role="tablist"
        aria-label="Career strategy surfaces"
      >
        <button
          type="button"
          role="tab"
          aria-selected={strategySurface === "plan"}
          onClick={() => setStrategySurface("plan")}
        >
          Plan
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={strategySurface === "projects"}
          onClick={() => setStrategySurface("projects")}
        >
          Long projects
        </button>
      </div>
      {strategySurface === "projects" ? (
        <LongProjectPlan
          state={state}
          command={command}
          onScheduleDraftChange={onScheduleDraftChange}
        />
      ) : (
        <>
          <div
            className="career-strategy-choices"
            role="radiogroup"
            aria-label="Career strategy choices"
          >
            {CAREER_STRATEGIES.map((strategy) => (
              <button
                key={strategy.id}
                type="button"
                className={`career-strategy-choice ${selectedStrategy === strategy.id ? "selected" : ""}`}
                role="radio"
                aria-checked={selectedStrategy === strategy.id}
                onClick={() => setSelectedStrategy(strategy.id)}
              >
                <span className="career-strategy-choice-topline">
                  <DecorativeGlyph>
                    {careerGlyph(
                      strategy.id === "cash"
                        ? "freelance"
                        : strategy.id === "cup"
                          ? "competition"
                          : "product",
                    )}
                  </DecorativeGlyph>
                  <strong>{strategy.label}</strong>
                </span>
                <small>
                  {strategy.id === "product" && state.career.product.released
                    ? allocationLabel
                    : strategy.allocationLabel}
                </small>
                <span className="career-strategy-choice-outcome">
                  {strategyChoiceOutcome(
                    state,
                    strategy.id,
                    projectCareerStrategy(state, strategy.id),
                  )}
                </span>
              </button>
            ))}
          </div>
          <div
            className="career-strategy-detail"
            data-testid="career-strategy-detail"
          >
            <div className="career-strategy-detail-heading">
              <div>
                <span
                  className="eyebrow career-strategy-path-inline"
                  title={runPathLabel}
                >
                  3-night outcome · {runPathLabel}
                </span>
                <h4>{preset.title}</h4>
              </div>
              <div className="career-strategy-detail-actions">
                <span className="career-strategy-badge">PREVIEW</span>
                <button
                  type="button"
                  className="primary-action career-strategy-load"
                  data-testid="career-strategy-load"
                  onClick={loadTonightDraft}
                >
                  {draftHasWork && !draftMatchesPlan
                    ? "Replace tonight's draft"
                    : "Load tonight"}
                </button>
              </div>
            </div>
            <div
              className="career-strategy-outcomes"
              aria-label="Three-night outcomes"
            >
              <div className="career-strategy-outcome">
                <span>Cash change</span>
                <strong>{signedCareerMoney(plan.cashChange)}</strong>
                <small>
                  {formatCompactCurrency(projectedLiquidCash)} liquid
                </small>
              </div>
              <div className="career-strategy-outcome">
                <span>Configured cost</span>
                <strong>
                  {formatCompactCurrency(plan.totalConfiguredCost)}
                </strong>
                <small>3 nights · {plan.totalHours.toFixed(2)}h</small>
              </div>
              <div className="career-strategy-outcome career-strategy-outcome-meter">
                <div className="career-strategy-outcome-heading">
                  <span>{meter.label}</span>
                  <strong>{meter.valueText}</strong>
                </div>
                <div
                  className="progress-track career-strategy-meter"
                  role="progressbar"
                  aria-label={`${meter.label} after three nights`}
                  aria-valuemin={0}
                  aria-valuemax={meter.max}
                  aria-valuenow={Math.min(meter.max, Math.max(0, meter.value))}
                >
                  <span style={{ width: `${meterPercent}%` }} />
                </div>
                <small>{meter.detail}</small>
              </div>
            </div>
            <div
              className="career-strategy-arc"
              aria-label="Three-night projection"
            >
              {plan.evenings.map((evening, index) => {
                const previous = plan.evenings.slice(0, index).reduce(
                  (totals, item) => ({
                    cash: totals.cash + item.cashChange,
                    cost: totals.cost + item.configuredCost,
                    cup: totals.cup + item.competitionProgress,
                    build: totals.build + item.productBuildProgress,
                    revenue: totals.revenue + item.productRevenue,
                    debt: totals.debt + item.maintenanceDebtReduction,
                  }),
                  { cash: 0, cost: 0, cup: 0, build: 0, revenue: 0, debt: 0 },
                );
                const allocationText = evening.routes
                  .map(
                    (route) =>
                      `${strategyHoursLabel(route.hours)} ${strategyRouteLabel(route.route)}`,
                  )
                  .join(" + ");
                const cumulativeCash = previous.cash + evening.cashChange;
                const cumulativeCost = previous.cost + evening.configuredCost;
                return (
                  <div className="career-strategy-night" key={index}>
                    <span className="career-strategy-night-index">
                      0{index + 1}
                    </span>
                    <div>
                      <strong>Night {index + 1}</strong>
                      <small>{allocationText || "idle"}</small>
                    </div>
                    <div className="career-strategy-night-result">
                      <strong>
                        {strategyNightProgress(
                          state,
                          selectedStrategy,
                          evening.cashChange,
                          evening.competitionProgress,
                          evening.productBuildProgress,
                          evening.productRevenue,
                          evening.maintenanceDebtReduction,
                        )}
                      </strong>
                      <small>
                        to {signedCareerMoney(cumulativeCash)} · cost{" "}
                        {formatCompactCurrency(cumulativeCost)}
                      </small>
                    </div>
                    <span className="career-strategy-night-constraint">
                      {evening.constraint}
                    </span>
                  </div>
                );
              })}
            </div>
            {personalGoal ? (
              <p
                className="career-strategy-goal"
                data-testid="career-strategy-goal"
              >
                <DecorativeGlyph>{glyphs.resource.savings}</DecorativeGlyph>
                <span>
                  <span className="career-strategy-goal-label">GOAL</span>{" "}
                  <strong>{personalGoal.targetName}</strong> ·{" "}
                  {personalGoal.ready || projectedGoalRemaining <= 0
                    ? "this target funded now"
                    : `${formatCompactCurrency(projectedGoalRemaining)} still needed if cash stays liquid`}
                  .
                </span>
              </p>
            ) : null}
            <details className="career-strategy-info">
              <summary>Info · rules, tradeoffs, and draft handoff</summary>
              <p>
                {preset.tradeoff} Forecast only. Nights are projected
                sequentially on a cloned state; Load tonight edits this tab's
                draft and Run scheduled evening is the only Worker transaction.
              </p>
            </details>
          </div>
        </>
      )}
    </section>
  );
}

function AutomationProfilesPanel({
  state,
  commandBatch,
}: {
  state: SimulationState;
  commandBatch: (commands: readonly SimulationCommand[]) => void;
}) {
  const [selection, setSelection] = useState<AutomationProfileSelection>(() =>
    loadAutomationProfile(),
  );
  const [applyStatus, setApplyStatus] = useState<
    "idle" | "pending" | "applied"
  >("idle");
  const [forecastHours, setForecastHours] = useState<1 | 4 | 8>(4);
  const [profileView, setProfileView] = useState<"forecast" | "policy">(
    "forecast",
  );
  const [infoOpen, setInfoOpen] = useState(false);
  const plan = useMemo(
    () => automationProfilePlan(state, selection),
    [state, selection],
  );
  const forecasts = useMemo(
    () => forecastOfflineStrategies(state, selection),
    [state, selection],
  );
  const comparisonForecasts = useMemo(
    () =>
      AUTOMATION_PROFILES.map((profile) => ({
        profile,
        forecast: forecastOfflineStrategy(
          state,
          { id: profile.id, custom: selection.custom },
          forecastHours,
        ),
      })),
    [forecastHours, selection.custom, state],
  );
  const preset = AUTOMATION_PROFILES.find((item) => item.id === selection.id)!;
  const activeOffline = state.career.offlineAutomation;
  const loosened = [
    activeOffline && plan.spendingCap > activeOffline.spendingCap
      ? "spending cap"
      : null,
    activeOffline && plan.maxRisk > activeOffline.maxRisk ? "risk bound" : null,
    activeOffline && plan.maxRetries > activeOffline.maxRetries
      ? "retry limit"
      : null,
    activeOffline && plan.reserveCash < activeOffline.reserveCash
      ? "cash reserve"
      : null,
    activeOffline &&
    plan.minEvaluationCoverage < activeOffline.minEvaluationCoverage
      ? "evidence minimum"
      : null,
  ].filter((item): item is string => item !== null);
  const setProfile = (id: AutomationProfileId) => {
    const next = { ...selection, id };
    setSelection(next);
    persistAutomationProfile(next);
    setApplyStatus("idle");
    setProfileView(id === "custom" ? "policy" : "forecast");
  };
  const setCustom = (changes: Partial<AutomationProfileOverrides>) => {
    const next = {
      ...selection,
      id: "custom" as const,
      custom: { ...selection.custom, ...changes },
    };
    setSelection(next);
    persistAutomationProfile(next);
    setApplyStatus("idle");
  };
  const apply = () => {
    commandBatch(automationProfileCommands(state, selection));
    persistAutomationProfile(selection);
    setApplyStatus("pending");
  };
  useEffect(() => {
    if (
      applyStatus === "pending" &&
      automationProfileMatchesState(state, selection)
    )
      setApplyStatus("applied");
  }, [applyStatus, selection, state]);
  return (
    <section
      className="automation-profiles-panel panel"
      aria-labelledby="automation-profiles-title"
      data-testid="automation-profiles-panel"
      data-profile-view={profileView}
    >
      <div className="section-heading compact">
        <div>
          <span className="eyebrow">Offline control room</span>
          <h2 id="automation-profiles-title">Automation profiles</h2>
        </div>
        <span className="counter" data-testid="automation-profile-active">
          {preset.label}
        </span>
      </div>
      <p className="concept-note automation-profiles-summary">
        Choose a policy, compare the same 1h / 4h / 8h offline window, then
        apply it explicitly. Forecasts never spend cash, advance time, or alter
        this save.
      </p>
      <div
        className="automation-profile-choices"
        role="radiogroup"
        aria-label="Automation profiles"
      >
        {AUTOMATION_PROFILES.map((profile) => (
          <button
            key={profile.id}
            type="button"
            role="radio"
            aria-checked={selection.id === profile.id}
            aria-label={profile.label}
            className={
              selection.id === profile.id
                ? "automation-profile-choice selected"
                : "automation-profile-choice"
            }
            data-testid={`automation-profile-${profile.id}`}
            onClick={() => setProfile(profile.id)}
          >
            <strong>
              <span className="automation-profile-label-full">
                {profile.label}
              </span>
              <span className="automation-profile-label-short">
                {profile.id === "cash-flow"
                  ? "Cash"
                  : profile.id === "reputation"
                    ? "Rep"
                    : profile.label}
              </span>
            </strong>
            <small>
              {profile.id === "research" ? "fund manually" : profile.summary}
            </small>
          </button>
        ))}
      </div>
      <div
        className="automation-profile-view-tabs"
        role="tablist"
        aria-label="Automation profile views"
      >
        <button
          type="button"
          role="tab"
          aria-selected={profileView === "forecast"}
          onClick={() => setProfileView("forecast")}
        >
          Forecast
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={profileView === "policy"}
          onClick={() => setProfileView("policy")}
        >
          Policy / Custom
        </button>
      </div>
      <div
        className="automation-profile-forecast-controls"
        role="radiogroup"
        aria-label="Forecast duration"
      >
        {[1, 4, 8].map((hours) => (
          <button
            key={hours}
            type="button"
            role="radio"
            aria-checked={forecastHours === hours}
            aria-label={`Compare ${hours}-hour offline forecast`}
            data-testid={"automation-forecast-duration-" + hours}
            onClick={() => setForecastHours(hours as 1 | 4 | 8)}
          >
            <span className="automation-forecast-duration-full">
              Compare {hours}h
            </span>
            <span className="automation-forecast-duration-short">{hours}h</span>
          </button>
        ))}
      </div>
      <div
        className="automation-profile-review"
        data-testid="automation-profile-review"
        aria-label="Review automation policy before applying"
      >
        <strong>Review before Apply</strong>
        <span>
          Offline ≤8h · spend ≤${plan.spendingCap.toFixed(2)} · risk ≤
          {(plan.maxRisk * 100).toFixed(0)}% · reserve ≥$
          {plan.reserveCash.toFixed(2)}
        </span>
        {loosened.length ? (
          <small className="automation-profile-warning" role="alert">
            Loosens {loosened.join(", ")}; review before Apply.
          </small>
        ) : null}
      </div>
      <div className="career-actions automation-profile-actions">
        <button
          type="button"
          className="primary-action"
          data-testid="automation-profile-apply"
          onClick={apply}
        >
          Apply {preset.label} + arm offline
        </button>
        {applyStatus === "pending" ? (
          <span className="automation-profile-applied" role="status">
            Applying · waiting for the durable Worker save
          </span>
        ) : applyStatus === "applied" ? (
          <span className="automation-profile-applied" role="status">
            Applied · offline policy armed
          </span>
        ) : null}
      </div>
      {selection.id === "custom" ? (
        <div
          className="automation-profile-custom"
          data-testid="automation-profile-custom"
        >
          <label>
            Margin
            <input
              type="number"
              min="0"
              max="100"
              step="5"
              value={selection.custom.minMarginPercent}
              aria-label="Custom automation margin"
              onChange={(event) =>
                setCustom({
                  minMarginPercent: event.currentTarget.valueAsNumber,
                })
              }
            />
          </label>
          <label>
            Reserve
            <input
              type="number"
              min="0"
              max="1000"
              step="0.25"
              value={selection.custom.reserveCash}
              aria-label="Custom automation reserve"
              onChange={(event) =>
                setCustom({ reserveCash: event.currentTarget.valueAsNumber })
              }
            />
          </label>
          <label>
            Reinvest
            <input
              type="number"
              min="0"
              max="100"
              step="5"
              value={selection.custom.investmentPercent}
              aria-label="Custom automation reinvestment"
              onChange={(event) =>
                setCustom({
                  investmentPercent: event.currentTarget.valueAsNumber,
                })
              }
            />
          </label>
          <label>
            Spend cap
            <input
              type="number"
              min="0"
              max="100"
              step="0.25"
              value={selection.custom.spendingCap}
              aria-label="Custom automation spending cap"
              onChange={(event) =>
                setCustom({ spendingCap: event.currentTarget.valueAsNumber })
              }
            />
          </label>
          <label>
            Max risk
            <input
              type="number"
              min="0"
              max="1"
              step="0.01"
              value={selection.custom.maxRisk}
              aria-label="Custom automation maximum risk"
              onChange={(event) =>
                setCustom({ maxRisk: event.currentTarget.valueAsNumber })
              }
            />
          </label>
        </div>
      ) : null}
      <div className="automation-profile-detail">
        <div>
          <strong>{preset.title}</strong>
          <small>
            {preset.summary} Priority: {plan.priorityMetric}.
          </small>
        </div>
        <span>{preset.tradeoff}</span>
      </div>
      <div
        className="automation-profile-policy"
        data-testid="automation-profile-policy"
      >
        <strong>Draft applied policy</strong>
        <span>
          Jobs {plan.autoJobsEnabled ? "on" : "off"} · ≥{plan.minMarginPercent}%
          margin · reserve ${plan.reserveCash.toFixed(2)}
        </span>
        <span>
          Routing {plan.routingEnabled ? plan.routingStrategy : "off"} ·
          Upgrades{" "}
          {plan.autoUpgradesEnabled
            ? plan.investmentPercent + "% " + plan.upgradeStrategy
            : "off"}
        </span>
        <span>
          Offline will arm: ≤8h · spend ≤$
          {plan.spendingCap.toFixed(2)} · risk ≤
          {(plan.maxRisk * 100).toFixed(0)}% · reserve ≥$
          {plan.reserveCash.toFixed(2)} · retries ≤{plan.maxRetries}
        </span>
        {plan.researchComputeAllocation !== null ? (
          <span>
            Research compute {plan.researchComputeAllocation}% · faster active
            projects, less general compute headroom
          </span>
        ) : null}
        <small>
          Apply is opt-in and changes policy only; it spends no cash and
          advances no time. Manual work keeps priority; unlocks, reserves,
          evidence, and the existing offline stop rules still gate execution.
        </small>
        {loosened.length ? (
          <small className="automation-profile-warning" role="alert">
            This draft loosens your current {loosened.join(", ")} after Apply;
            review the caps above first.
          </small>
        ) : null}
      </div>
      <div
        className="automation-profile-forecast"
        aria-label="Offline strategy forecast"
        data-testid="automation-profile-forecast"
      >
        <div className="automation-profile-forecast-heading">
          <span>Offline forecast</span>
          <small>{plan.researchProgress}</small>
        </div>
        <div className="automation-profile-forecast-grid">
          {forecasts.map((forecast) => (
            <article
              key={forecast.hours}
              data-testid={`automation-forecast-${forecast.hours}`}
            >
              <strong>{forecast.hours}h</strong>
              <span>Net {formatCompactCurrency(forecast.net)}</span>
              <span>
                {forecast.completedJobs} jobs ·{" "}
                {formatCompactCurrency(forecast.totalSpend)} spend
              </span>
              <span>
                {forecast.reputationChange >= 0 ? "+" : ""}
                {forecast.reputationChange.toFixed(2)} rep
              </span>
              <small>
                {forecast.error ??
                  `${forecast.appliedHours.toFixed(2)}h applied · ${forecast.stoppedReason}`}
              </small>
              {selection.id === "research" ? (
                <small>{forecast.researchProgress}</small>
              ) : null}
            </article>
          ))}
        </div>
        <div
          className="automation-profile-comparison"
          data-testid="automation-profile-comparison"
          aria-label={"All profile forecasts at " + forecastHours + " hours"}
        >
          <div className="automation-profile-comparison-heading">
            <span>All profiles · {forecastHours}h</span>
            <small>same start, same cap rules</small>
          </div>
          <div className="automation-profile-comparison-grid">
            {comparisonForecasts.map(({ profile, forecast }) => (
              <article
                key={profile.id}
                data-testid={"automation-comparison-" + profile.id}
              >
                <strong>{profile.label}</strong>
                <span>Net {formatCompactCurrency(forecast.net)}</span>
                <span>
                  {forecast.completedJobs} jobs ·{" "}
                  {forecast.reputationChange >= 0 ? "+" : ""}
                  {forecast.reputationChange.toFixed(2)} rep
                </span>
                <small>
                  {forecast.error ??
                    formatCompactCurrency(forecast.totalSpend) +
                      " spend · " +
                      forecast.stoppedReason}
                </small>
              </article>
            ))}
          </div>
        </div>
      </div>
      <div className="automation-profile-info">
        <button
          type="button"
          className="automation-profile-info-toggle"
          aria-expanded={infoOpen}
          onClick={() => setInfoOpen((current) => !current)}
        >
          Info
        </button>
        {infoOpen ? (
          <p>
            Profiles configure the existing Auto Jobs, Auto Routing, Auto
            Upgrades, and Offline Automation rails. Research does not start a
            project or spend research cash automatically. The Research profile
            explicitly allocates 100% research compute on Apply: active projects
            finish sooner, with less general compute headroom. If a team is
            already running an active project, the forecast and a real offline
            return advance that project through the same simulation tick;
            interpreting the result stays manual. Every preview is a cloned
            state and has no durable side effects.
          </p>
        ) : null}
      </div>
    </section>
  );
}

export function CareerView({
  state,
  command,
  commandBatch,
  scheduleDraft,
  scheduledDraftHours,
  onScheduleDraftChange,
  hasDurablePersistenceFailure,
  isRunBlocked,
  onRunScheduledEvening,
  onApplySafeOfflinePolicyNow,
  completionFeedback,
  personalGoalId,
  duelPresets,
  onOpenDuelBuildLab,
}: {
  state: SimulationState;
  command: (command: SimulationCommand) => void;
  commandBatch?: (commands: readonly SimulationCommand[]) => void;
  scheduleDraft: CareerScheduleDraft;
  scheduledDraftHours: number;
  onScheduleDraftChange: (route: CareerRoute, value: number) => void;
  hasDurablePersistenceFailure: boolean;
  isRunBlocked: boolean;
  onRunScheduledEvening: () => boolean;
  onApplySafeOfflinePolicyNow: () => void;
  completionFeedback?: CareerCompletionFeedback | null;
  personalGoalId?: PersonalGoalId | null;
  duelPresets?: readonly Pick<DuelBuildOption, "id" | "name" | "build">[];
  onOpenDuelBuildLab?: () => void;
}) {
  const career = state.career;
  const applyCommandBatch =
    commandBatch ??
    ((commands: readonly SimulationCommand[]) => {
      commands.forEach((next) => command(next));
    });
  const [routeDetails, setRouteDetails] = useState<CareerRoute | null>(null);
  const routeDetailsOriginRef = useRef<HTMLElement | null>(null);
  const [strategyOverlayOpen, setStrategyOverlayOpen] = useState(false);
  const strategyTriggerRef = useRef<HTMLButtonElement | null>(null);
  const [automationProfileOverlayOpen, setAutomationProfileOverlayOpen] =
    useState(false);
  const automationProfileTriggerRef = useRef<HTMLButtonElement | null>(null);
  const [specializationOverlayOpen, setSpecializationOverlayOpen] =
    useState(false);
  const specializationTriggerRef = useRef<HTMLButtonElement | null>(null);
  const [savingsAmount, setSavingsAmount] = useState(1);
  const [offlineDraft, setOfflineDraft] = useState(() => ({
    enabled: career.offlinePolicy.enabled,
    maxHours: career.offlinePolicy.maxHours,
    maxElectricityCost: career.offlinePolicy.maxElectricityCost,
    maxOperatingCost: career.offlinePolicy.maxOperatingCost,
    minReliability: career.offlinePolicy.minReliability,
  }));
  const [offlineAutomationDraft, setOfflineAutomationDraft] = useState(() => {
    const policy = career.offlineAutomation;
    return {
      enabled: policy?.enabled ?? false,
      maxHours: policy?.maxHours ?? 4,
      spendingCap: policy?.spendingCap ?? 10,
      maxRetries: policy?.maxRetries ?? 1,
      maxRisk: policy?.maxRisk ?? 0.18,
      minEvaluationCoverage: policy?.minEvaluationCoverage ?? 0,
      reserveCash: policy?.reserveCash ?? 3,
    };
  });
  const [offlineAutomationOpen, setOfflineAutomationOpen] = useState(false);
  const [offlineAutomationPreviewVisible, setOfflineAutomationPreviewVisible] =
    useState(false);
  const [prestigeOpen, setPrestigeOpen] = useState(false);

  if (career.runEnding)
    return <RunEndingView state={state} command={command} />;

  const conclusion = independentRunReadiness(state);
  const workerScheduleRejection = latestCareerScheduleWorkerRejection(state);
  const routeProjections = bedroomCareerRoutes.map((route) =>
    projectCareerRoute(state, route.id, scheduleDraft[route.id]),
  );
  const eveningProjection = projectCareerEvening(state, scheduleDraft);
  const compactMoney = (amount: number) => formatCompactCurrency(amount);
  const completionMoney = (amount: number) =>
    completionFeedback
      ? formatCareerProjectionCurrency(completionFeedback.projection, amount)
      : compactMoney(amount);
  const exactMoney = (amount: number) => formatExactCurrency(amount);
  const detailRoute = routeDetails
    ? (bedroomCareerRoutes.find((route) => route.id === routeDetails) ?? null)
    : null;
  const detailProjection = detailRoute
    ? routeProjections.find((projection) => projection.route === detailRoute.id)
    : null;
  const detailMetrics = detailRoute
    ? calculateMetrics({ ...state, workloadId: detailRoute.workloadId })
    : null;
  const activeTier =
    localModelTiers.find((tier) => tier.id === career.activeModelTierId) ??
    localModelTiers[0]!;
  const runStatus = hasDurablePersistenceFailure
    ? "Blocked: waiting for a successful durable save before another evening can start."
    : isRunBlocked
      ? "Blocked: the submitted evening is waiting for its durable Worker acknowledgement."
      : scheduledDraftHours === 0
        ? "Blocking reason: allocate at least 0.25h before the Worker can run tonight."
        : "Ready: the Worker will commit all four allocations as one evening.";
  const visibleConstraint =
    eveningProjection.routes.find(
      (projection) => !projection.constraint.startsWith("Configured operating"),
    )?.constraint ?? eveningProjection.constraint;
  const completionConstraint = completionFeedback
    ? (completionFeedback.projection.routes.find(
        (projection) =>
          !projection.constraint.startsWith("Configured operating"),
      )?.constraint ?? completionFeedback.projection.constraint)
    : visibleConstraint;
  const currentSpecialization = career.specialization
    ? careerSpecializationSpec(career.specialization)
    : null;
  const specializationAvailable = careerSpecializationAvailable(state);
  const activePrestigeSignal = prestigeLessonSignal(state);
  const careerRivalHeaderTools = (
    <div className="career-rival-header-tools">
      <RivalEventCue state={state} />
      <CareerDisclosure
        className="cast-rivalry-disclosure"
        eyebrow="Living cast"
        title="People & active rivals"
      >
        <CastRivalryPanel state={state} />
      </CareerDisclosure>
    </div>
  );

  return (
    <>
      <SurfacePager
        label="Career"
        initialPage={1}
        headerAction={careerRivalHeaderTools}
      >
        <section
          className="panel career-overview"
          aria-labelledby="career-title"
        >
          <div className="section-heading career-overview-heading">
            <div>
              <span className="eyebrow">
                Bedroom Developer / finite evenings
              </span>
              <h2 id="career-title">Career loop</h2>
            </div>
            <div className="career-overview-heading-actions">
              <span
                className={career.exitAchieved ? "equipment-state" : "counter"}
              >
                {career.exitAchieved
                  ? "EXIT READY"
                  : `Night ${career.schedule.day}`}
              </span>
              <div
                className="career-specialization-banner"
                aria-label="Career path"
                data-testid="career-specialization-banner"
              >
                <span className="career-path-chip-label">
                  {currentSpecialization?.name ?? "Generalist"}
                </span>
                <button
                  ref={specializationTriggerRef}
                  type="button"
                  className="secondary-action career-specialization-trigger"
                  disabled={currentSpecialization !== null}
                  aria-expanded={specializationOverlayOpen}
                  aria-label={
                    currentSpecialization
                      ? `Career path locked to ${currentSpecialization.name} for this run`
                      : specializationAvailable
                        ? "Choose your path"
                        : `Path locked until ${CAREER_SPECIALIZATION_UNLOCK_EVENINGS} completed evenings`
                  }
                  title={
                    currentSpecialization
                      ? `${currentSpecialization.name} · locked this run`
                      : specializationAvailable
                        ? "Choose your path"
                        : `Unlocks after ${CAREER_SPECIALIZATION_UNLOCK_EVENINGS} completed evenings`
                  }
                  onClick={() => setSpecializationOverlayOpen(true)}
                >
                  <span aria-hidden="true">Path</span>
                  <span className="visually-hidden">
                    {currentSpecialization
                      ? "Locked this run"
                      : specializationAvailable
                        ? "Choose your path"
                        : "Path locked"}
                  </span>
                </button>
              </div>
            </div>
          </div>
          <p className="career-objective" data-testid="career-objective">
            <strong>Tonight:</strong> draft up to four hours; idle time earns
            nothing.
            <span className="visually-hidden">
              Spend one four-hour evening on cash, a Cup entry, Deskflow, or
              maintenance. Idle time creates no career income or progress.
            </span>
          </p>
          {activePrestigeSignal ? (
            <p className="prestige-signal" role="status">
              <strong>Lesson lens:</strong> {activePrestigeSignal}
            </p>
          ) : null}
          <dl
            className="career-quick-resources"
            aria-label="Tonight's Career resources"
          >
            <div>
              <dt>Cash</dt>
              <dd>{compactMoney(state.resources.money)}</dd>
            </div>
            <div>
              <dt>Savings</dt>
              <dd>{compactMoney(career.savings)}</dd>
            </div>
            <div>
              <dt>Tonight</dt>
              <dd>{scheduledDraftHours.toFixed(2)} / 4.00h</dd>
            </div>
            <div>
              <dt>Constraint</dt>
              <dd>{state.metrics.dominantBottleneck}</dd>
            </div>
          </dl>
          <DecisionSummary
            decision={presentCareerDecision(
              state,
              scheduledDraftHours,
              eveningProjection,
              isRunBlocked,
            )}
          />
          {specializationOverlayOpen ? (
            <OverlayBoundary
              className="career-strategy-overlay"
              role="dialog"
              aria-modal="true"
              aria-label="Choose your Career path"
            >
              <DetailsSurface
                title="Choose your Career path"
                glyph={careerGlyph("product")}
                onClose={() => {
                  setSpecializationOverlayOpen(false);
                  requestAnimationFrame(() =>
                    specializationTriggerRef.current?.focus(),
                  );
                }}
                returnFocus={specializationTriggerRef}
                modal
              >
                <CareerSpecializationChooser
                  state={state}
                  command={command}
                  onClose={() => setSpecializationOverlayOpen(false)}
                />
              </DetailsSurface>
            </OverlayBoundary>
          ) : null}
        </section>

        <section
          className="panel evening-panel career-composer"
          aria-labelledby="evening-title"
        >
          <div className="section-heading">
            <div>
              <span className="eyebrow">Tonight · four-hour budget</span>
              <h2 id="evening-title" aria-label="Career loop">
                <span className="career-heading-full">Career loop</span>
                <span className="career-heading-compact" aria-hidden="true">
                  Tonight's run
                </span>
              </h2>
              <p className="section-note">Tonight's four hours</p>
            </div>
            <div
              className="career-hour-budget"
              aria-label={`Tonight ${scheduledDraftHours.toFixed(2)} of 4.00 hours scheduled`}
            >
              <span className="career-hour-budget-used">
                {scheduledDraftHours.toFixed(2)} / 4.00h
              </span>
              <span className="career-hour-budget-track" aria-hidden="true">
                <span
                  style={{
                    width: `${Math.min(100, (scheduledDraftHours / 4) * 100)}%`,
                  }}
                />
              </span>
              <strong className="store-money" data-testid="career-unallocated">
                {Math.max(0, 4 - scheduledDraftHours).toFixed(2)}h open
              </strong>
            </div>
          </div>
          <div className="career-route-list">
            {bedroomCareerRoutes.map((route, index) => {
              const projection = routeProjections[index]!;
              return (
                <div
                  className="career-route is-inactive"
                  id={`career-route-${route.id}`}
                  data-route-id={route.id}
                  key={route.id}
                >
                  <div className="career-route-summary">
                    <span className="career-route-identity">
                      <span
                        className={`career-route-art career-route-art-${route.id}`}
                        aria-hidden="true"
                      >
                        <DecorativeGlyph>
                          {careerGlyph(route.id)}
                        </DecorativeGlyph>
                      </span>
                      <strong title={route.name}>
                        {careerRouteShortName(route.id)}
                      </strong>
                      <span className="career-allocation">
                        {scheduleDraft[route.id].toFixed(2)}h allocated
                      </span>
                    </span>
                    <p>
                      <strong>Benefit:</strong> {route.primaryBenefit}
                    </p>
                    <p>
                      <strong>Tradeoff:</strong> {route.opportunityCost}
                    </p>
                  </div>
                  <p
                    className="career-route-projection"
                    data-testid={`career-projection-${route.id}`}
                  >
                    <strong>Estimate · {projection.hours.toFixed(2)}h:</strong>{" "}
                    {careerProjectionOutcome(route.id, projection, (amount) =>
                      formatCareerProjectionCurrency(projection, amount),
                    )}
                    {projection.hours > 0
                      ? ` · ${formatCareerProjectionCurrency(
                          projection,
                          projection.configuredCost,
                        )} configured cost`
                      : " · assign time to estimate costs"}
                  </p>
                  <span className="career-route-constraint">
                    <DecorativeGlyph>{glyphs.status.warning}</DecorativeGlyph>{" "}
                    {projection.constraint}
                  </span>
                  <span className="career-hours-control">
                    <span
                      className="hour-tokens"
                      aria-label={`${route.name} hour allocation tokens`}
                    >
                      {[1, 2, 3, 4].map((hour) => (
                        <button
                          key={hour}
                          type="button"
                          className={
                            scheduleDraft[route.id] >= hour ? "filled" : ""
                          }
                          aria-label={`Allocate ${hour} hours to ${route.name}`}
                          aria-pressed={scheduleDraft[route.id] === hour}
                          onClick={() => onScheduleDraftChange(route.id, hour)}
                        >
                          {scheduleDraft[route.id] >= hour ? "●" : "○"}
                        </button>
                      ))}
                    </span>
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      max="4"
                      step="0.25"
                      value={scheduleDraft[route.id]}
                      aria-label={`${route.name} evening hours`}
                      onChange={(event) =>
                        onScheduleDraftChange(
                          route.id,
                          event.currentTarget.valueAsNumber,
                        )
                      }
                    />
                  </span>
                </div>
              );
            })}
          </div>
          <div
            className="career-route-details-grid"
            aria-label="Career route details"
          >
            {bedroomCareerRoutes.map((route) => {
              return (
                <button
                  key={route.id}
                  type="button"
                  className="secondary-action"
                  aria-label={`${detailRoute ? "Switch to" : ""}${detailRoute ? " " : ""}${route.name} details`}
                  aria-expanded={detailRoute?.id === route.id}
                  onClick={(event) => {
                    routeDetailsOriginRef.current = event.currentTarget;
                    setRouteDetails(route.id);
                  }}
                >
                  <span className="career-route-details-label">
                    {careerRouteShortName(route.id)}
                  </span>
                  <span
                    className="career-route-details-glyph"
                    aria-hidden="true"
                  >
                    ⓘ
                  </span>
                </button>
              );
            })}
          </div>
          {detailRoute && detailProjection && detailMetrics ? (
            <DetailsSurface
              title={detailRoute.name}
              glyph={careerGlyph(detailRoute.id)}
              onClose={() => setRouteDetails(null)}
              returnFocus={routeDetailsOriginRef}
            >
              <p>{detailRoute.description}</p>
              <dl className="career-detail-grid">
                <div>
                  <dt>Primary benefit</dt>
                  <dd>{detailRoute.primaryBenefit}</dd>
                </div>
                <div>
                  <dt>Opportunity cost</dt>
                  <dd>{detailRoute.opportunityCost}</dd>
                </div>
                <div>
                  <dt>Availability / unlock</dt>
                  <dd>{careerRouteRequirement(detailRoute.id)}</dd>
                </div>
                <div>
                  <dt>
                    Exact estimate at {detailProjection.hours.toFixed(2)}h
                  </dt>
                  <dd>
                    {exactMoney(detailProjection.gross)} gross ·{" "}
                    {exactMoney(detailProjection.operatingCost)} operating ·{" "}
                    {exactMoney(detailProjection.electricityCost)} electricity ·{" "}
                    {exactMoney(detailProjection.economicNet)} economic net
                  </dd>
                </div>
                <div>
                  <dt>Rig / model effect</dt>
                  <dd>
                    {getHardware(state.hardwareId).name} · {activeTier.name} ·{" "}
                    {career.quantization.toUpperCase()} ·{" "}
                    {detailMetrics.latencySeconds.toFixed(2)}s latency ·{" "}
                    {(detailMetrics.reliability * 100).toFixed(1)}% reliability
                  </dd>
                </div>
                <div>
                  <dt>Evidence qualification</dt>
                  <dd>
                    {detailRoute.id === "competition"
                      ? `${(career.evaluation.coverage * 100).toFixed(0)}% private coverage; ${career.evaluation.privateAssessment} assessment. Coverage narrows risk but never guarantees a private result.`
                      : detailRoute.id === "product"
                        ? `${(career.evaluation.distributionShiftRisk * 100).toFixed(0)}% modeled shift risk; released service can still add debt or a reliability incident.`
                        : "This is a configuration-derived estimate. Exact configured costs and settled amounts remain in Inspect and the ledger."}
                  </dd>
                </div>
              </dl>
            </DetailsSurface>
          ) : null}
          <div className="career-actions">
            <button
              type="button"
              className="primary-action career-run-action"
              disabled={isRunBlocked}
              aria-busy={isRunBlocked || undefined}
              aria-describedby={
                hasDurablePersistenceFailure
                  ? "career-persistence-recovery"
                  : undefined
              }
              onClick={onRunScheduledEvening}
            >
              Run scheduled evening
            </button>
            <button
              type="button"
              className="secondary-action career-offline-action"
              onClick={onApplySafeOfflinePolicyNow}
            >
              Apply safe offline policy now
            </button>
            <p className="career-run-status" data-testid="career-run-status">
              <span className="career-run-status-full">
                <strong>
                  Scheduled: {scheduledDraftHours.toFixed(2)}h / 4.00h.
                </strong>{" "}
                {Math.max(0, 4 - scheduledDraftHours).toFixed(2)}h unallocated.{" "}
                {runStatus}
              </span>
              <span className="career-run-status-compact" aria-hidden="true">
                {scheduledDraftHours.toFixed(2)}h scheduled ·{" "}
                {Math.max(0, 4 - scheduledDraftHours).toFixed(2)}h open
              </span>
            </p>
          </div>
          {hasDurablePersistenceFailure ? (
            <p
              id="career-persistence-recovery"
              className="career-schedule-feedback"
              role="status"
            >
              <strong>Saving is temporarily unavailable.</strong> This tab is
              retrying the latest Worker state. Keep it open and free storage; a
              submitted evening stays locked until its result is stored.
            </p>
          ) : null}
          {workerScheduleRejection ? (
            <p className="career-schedule-feedback" role="status">
              <strong>Worker rejected the scheduled evening:</strong>{" "}
              {workerScheduleRejection}
            </p>
          ) : null}
          {completionFeedback ? (
            <section
              className="career-completion-feedback"
              aria-label="Latest evening result"
              role="status"
            >
              <div className="section-heading compact">
                <div>
                  <span className="eyebrow">Completed locally</span>
                  <h2>Night {completionFeedback.evening} result</h2>
                </div>
                <span className="equipment-state">READY</span>
              </div>
              <dl>
                <div>
                  <dt>Hours</dt>
                  <dd>
                    {completionFeedback.projection.hours.toFixed(2)}h used
                  </dd>
                </div>
                <div>
                  <dt>Money / progress</dt>
                  <dd>
                    {completionFeedback.projection.cashChange >= 0 ? "+" : ""}
                    {completionMoney(
                      completionFeedback.projection.cashChange,
                    )}{" "}
                    ·{" "}
                    {careerProgressSummary(
                      completionFeedback.projection,
                      completionMoney,
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Electricity / operating</dt>
                  <dd>
                    {completionMoney(
                      completionFeedback.projection.electricityCost,
                    )}{" "}
                    electricity ·{" "}
                    {completionMoney(
                      completionFeedback.projection.operatingCost,
                    )}{" "}
                    operating
                  </dd>
                </div>
                <div>
                  <dt>Constraint</dt>
                  <dd>{completionConstraint}</dd>
                </div>
                <div>
                  <dt>Next decision</dt>
                  <dd>{completionFeedback.nextDecision}</dd>
                </div>
              </dl>
            </section>
          ) : null}
        </section>

        <CareerDisclosure
          eyebrow="Current progress and lifetime totals"
          title="Career progress and route actions"
        >
          <section className="panel" aria-labelledby="funding-title">
            <div className="section-heading compact">
              <div>
                <span className="eyebrow">Three funding routes</span>
                <h2 id="funding-title">
                  Persistent work, not parallel pipelines
                </h2>
              </div>
              <button
                ref={strategyTriggerRef}
                type="button"
                className="secondary-action career-strategy-trigger"
                aria-expanded={strategyOverlayOpen}
                onClick={() => setStrategyOverlayOpen(true)}
              >
                Plan 3 nights
              </button>
            </div>
            {strategyOverlayOpen ? (
              <OverlayBoundary
                className="career-strategy-overlay"
                role="dialog"
                aria-modal="true"
                aria-label="Three-night Career strategy"
              >
                <DetailsSurface
                  title="Three-night Career strategy"
                  glyph={careerGlyph("product")}
                  onClose={() => {
                    setStrategyOverlayOpen(false);
                    requestAnimationFrame(() =>
                      strategyTriggerRef.current?.focus(),
                    );
                  }}
                  returnFocus={strategyTriggerRef}
                  modal
                >
                  <CareerStrategyPanel
                    state={state}
                    command={command}
                    scheduleDraft={scheduleDraft}
                    scheduledDraftHours={scheduledDraftHours}
                    onScheduleDraftChange={onScheduleDraftChange}
                    personalGoalId={personalGoalId}
                  />
                </DetailsSurface>
              </OverlayBoundary>
            ) : null}
            <div className="career-project-grid">
              <article>
                <span className="eyebrow">Freelance / cash now</span>
                <strong>
                  {compactMoney(career.freelanceGross)} gross from{" "}
                  {career.freelanceHours.toFixed(2)}h
                </strong>
                <p>
                  Sensitive to the pipeline's latency and reliability. This is
                  the fastest cash route, but it does not build product progress
                  or a Cup entry.
                </p>
              </article>
              <article>
                <span className="eyebrow">One competition / reputation</span>
                <strong>
                  {career.competition.progress.toFixed(2)} / 8.00 progress ·
                  best {career.competition.bestScore.toFixed(1)}
                </strong>
                <p>
                  Bedroom Benchmark Cup has{" "}
                  {career.competition.overfitRisk.toFixed(2)} overfit risk.
                  Better evaluation lowers the score penalty; submitting clears
                  the current entry work without destroying the run.
                </p>
                <button
                  type="button"
                  className="secondary-action"
                  onClick={() => command({ type: "SUBMIT_COMPETITION" })}
                >
                  Submit Cup entry
                </button>
              </article>
              <article>
                <span className="eyebrow">One product / durable revenue</span>
                <strong>
                  {career.product.released
                    ? `Released · ${compactMoney(career.product.lifetimeRevenue)} revenue`
                    : `${career.product.buildProgress.toFixed(2)} / 8.00 build`}
                </strong>
                <p>
                  Deskflow Local has {career.product.serviceDebt.toFixed(2)}{" "}
                  service debt. Product hours before release build it; after
                  release they earn revenue but can add debt. Maintenance pays
                  debt down.
                </p>
                <button
                  type="button"
                  className="secondary-action"
                  onClick={() => command({ type: "RELEASE_PRODUCT" })}
                >
                  Release Deskflow Local
                </button>
              </article>
            </div>
          </section>
        </CareerDisclosure>

        <CareerDisclosure
          eyebrow="Public proxy / private evidence"
          title="Evaluation discipline"
        >
          <section
            className="panel evaluation-panel"
            aria-labelledby="evaluation-title"
          >
            <div className="section-heading compact">
              <div>
                <span className="eyebrow">Public proxy / private evidence</span>
                <h2 id="evaluation-title">Evaluation discipline</h2>
              </div>
              <span className="counter">
                {(career.evaluation.coverage * 100).toFixed(0)}% covered
              </span>
            </div>
            <p className="concept-note">
              Public previews are visible benchmark proxies. Private evaluation
              costs cash and returns an evidence band, not an exact
              actual-capability number. Coverage reduces leakage and
              shifted-input uncertainty but does not guarantee a result.
            </p>
            <dl
              className="evaluation-stat-grid"
              aria-label="Evaluation evidence"
            >
              <div>
                <dt>Public score</dt>
                <dd>
                  {career.evaluation.publicScore === null
                    ? "Not run"
                    : career.evaluation.publicScore.toFixed(1)}
                </dd>
              </div>
              <div>
                <dt>Private assessment</dt>
                <dd>{career.evaluation.privateAssessment}</dd>
              </div>
              <div>
                <dt>Leakage risk</dt>
                <dd>{(career.evaluation.leakageRisk * 100).toFixed(0)}%</dd>
              </div>
              <div>
                <dt>Shift risk</dt>
                <dd>
                  {(career.evaluation.distributionShiftRisk * 100).toFixed(0)}%
                </dd>
              </div>
              <div>
                <dt>Reliability incidents</dt>
                <dd>{career.evaluation.reliabilityIncidents}</dd>
              </div>
              <div>
                <dt>Paid evidence</dt>
                <dd>{exactMoney(career.evaluation.evaluationSpend)}</dd>
              </div>
            </dl>
            <div className="career-actions evaluation-actions">
              <button
                type="button"
                className="secondary-action"
                aria-label="Run public benchmark preview"
                onClick={() => command({ type: "RUN_PUBLIC_EVALUATION" })}
              >
                Run public preview
              </button>
              <button
                type="button"
                className="primary-action"
                aria-label="Run paid private evaluation"
                onClick={() => command({ type: "RUN_PRIVATE_EVALUATION" })}
              >
                Run private evaluation ·{" "}
                {formatCompactCurrency(PRIVATE_EVALUATION_COST)}
              </button>
              <p>
                {career.evaluation.publicEvaluations} public preview
                {career.evaluation.publicEvaluations === 1 ? "" : "s"} ·{" "}
                {career.evaluation.privateEvaluations} paid private sample
                {career.evaluation.privateEvaluations === 1 ? "" : "s"}.
                Warnings remain evidence in the causal ledger; ignoring an
                escalating warning is a durable run decision.
              </p>
            </div>
          </section>
        </CareerDisclosure>

        <CareerDisclosure eyebrow="Explicit reserves" title="Savings and costs">
          <section className="panel" aria-labelledby="savings-title">
            <div className="section-heading compact">
              <div>
                <span className="eyebrow">Explicit reserves</span>
                <h2 id="savings-title">Savings and costs</h2>
              </div>
            </div>
            <p className="concept-note">
              All route costs are charged as configured operating cost plus
              local electricity at $0.24/kWh. Cash cannot go below zero; unpaid
              costs stay visible and future route income pays them first.
            </p>
            <div className="savings-controls">
              <label>
                Amount
                <input
                  type="number"
                  inputMode="decimal"
                  min="0.001"
                  step="0.25"
                  value={savingsAmount}
                  aria-label="Savings transfer amount"
                  onChange={(event) =>
                    setSavingsAmount(event.currentTarget.valueAsNumber)
                  }
                />
              </label>
              <button
                type="button"
                className="secondary-action"
                onClick={() =>
                  command({ type: "DEPOSIT_SAVINGS", amount: savingsAmount })
                }
              >
                Deposit savings
              </button>
              <button
                type="button"
                className="secondary-action"
                onClick={() =>
                  command({ type: "WITHDRAW_SAVINGS", amount: savingsAmount })
                }
              >
                Withdraw savings
              </button>
            </div>
          </section>
        </CareerDisclosure>

        <CareerDisclosure
          eyebrow="Durable local models"
          title="Model tiers and quantization"
        >
          <section className="panel" aria-labelledby="model-tier-title">
            <div className="section-heading compact">
              <div>
                <span className="eyebrow">Durable local models</span>
                <h2 id="model-tier-title">Model tiers and quantization</h2>
              </div>
            </div>
            <p className="concept-note">
              A tier modifies a model stage in the one current pipeline. It is
              not a new work queue, vendor countdown, or second pipeline.
            </p>
            <div className="career-model-list">
              {localModelTiers.map((tier) => {
                const unlock = localModelTierUnlockProgress(state, tier.id);
                const active = career.activeModelTierId === tier.id;
                return (
                  <button
                    type="button"
                    key={tier.id}
                    className={`${active ? "choice-card selected" : "choice-card"} ${unlock.unlocked ? "" : "locked"}`}
                    aria-pressed={active}
                    onClick={() =>
                      command({
                        type: "SELECT_LOCAL_MODEL_TIER",
                        modelTierId: tier.id,
                      })
                    }
                  >
                    <span>
                      <strong>
                        {tier.name} · {tier.shortName}
                      </strong>
                      <small>
                        {tier.description}{" "}
                        {formatModelTierRequirement(unlock.requirement)}
                      </small>
                    </span>
                    <span className="choice-stat">
                      {unlock.unlocked
                        ? active
                          ? "ACTIVE"
                          : "SELECT"
                        : "LOCKED"}
                    </span>
                  </button>
                );
              })}
            </div>
            <div
              className="quantization-controls"
              role="group"
              aria-label="Local model quantization"
            >
              {(["q4", "q8"] as const).map((profile) => (
                <button
                  type="button"
                  key={profile}
                  aria-pressed={career.quantization === profile}
                  className={
                    career.quantization === profile
                      ? "primary-action"
                      : "secondary-action"
                  }
                  onClick={() => command({ type: "SET_QUANTIZATION", profile })}
                >
                  {profile.toUpperCase()}{" "}
                  {profile === "q4"
                    ? "fast / lower memory"
                    : "quality / higher memory"}
                </button>
              ))}
            </div>
          </section>
        </CareerDisclosure>

        <CareerDisclosure
          className="career-disclosure career-automation-disclosure"
          eyebrow="Bounded offline policy"
          title="Safe freelance-only automation"
        >
          <section className="panel" aria-labelledby="offline-policy-title">
            <div className="section-heading compact">
              <div>
                <span className="eyebrow">Bounded offline policy</span>
                <h2 id="offline-policy-title">
                  Safe freelance-only automation
                </h2>
              </div>
            </div>
            <p className="concept-note">
              Player-authored only. It can perform bounded freelance work when
              safe; it can never buy, submit, release, schedule
              product/competition work, or create unpaid cost. A pending player
              schedule always wins.
            </p>
            <div className="automation-profile-launcher">
              <button
                ref={automationProfileTriggerRef}
                type="button"
                className="secondary-action"
                data-testid="automation-profile-open"
                aria-expanded={automationProfileOverlayOpen}
                onClick={() => setAutomationProfileOverlayOpen(true)}
              >
                Compare Automation Profiles
              </button>
              <small>
                Preview Cash Flow, Growth, Reputation, Research, or Custom
                before changing any rail.
              </small>
            </div>
            {automationProfileOverlayOpen ? (
              <OverlayBoundary
                className="career-strategy-overlay automation-profile-overlay"
                role="dialog"
                aria-modal="true"
                aria-label="Automation profiles"
              >
                <DetailsSurface
                  title="Automation profiles"
                  glyph={careerGlyph("freelance")}
                  onClose={() => {
                    setAutomationProfileOverlayOpen(false);
                    requestAnimationFrame(() =>
                      automationProfileTriggerRef.current?.focus(),
                    );
                  }}
                  returnFocus={automationProfileTriggerRef}
                  modal
                >
                  <AutomationProfilesPanel
                    state={state}
                    commandBatch={applyCommandBatch}
                  />
                </DetailsSurface>
              </OverlayBoundary>
            ) : null}
            <div className="offline-policy-form">
              <label className="policy-toggle">
                <input
                  type="checkbox"
                  checked={offlineDraft.enabled}
                  onChange={(event) => {
                    const enabled = event.currentTarget.checked;
                    setOfflineDraft((draft) => ({
                      ...draft,
                      enabled,
                    }));
                  }}
                />
                Enable safe offline freelance
              </label>
              <label>
                Maximum hours
                <input
                  type="number"
                  min="0"
                  max="4"
                  step="0.25"
                  value={offlineDraft.maxHours}
                  aria-label="Offline maximum hours"
                  onChange={(event) => {
                    const maxHours = event.currentTarget.valueAsNumber;
                    setOfflineDraft((draft) => ({
                      ...draft,
                      maxHours,
                    }));
                  }}
                />
              </label>
              <label>
                Max electricity cost
                <input
                  type="number"
                  min="0"
                  max="5"
                  step="0.01"
                  value={offlineDraft.maxElectricityCost}
                  aria-label="Offline maximum electricity cost"
                  onChange={(event) => {
                    const maxElectricityCost =
                      event.currentTarget.valueAsNumber;
                    setOfflineDraft((draft) => ({
                      ...draft,
                      maxElectricityCost,
                    }));
                  }}
                />
              </label>
              <label>
                Max operating cost
                <input
                  type="number"
                  min="0"
                  max="5"
                  step="0.01"
                  value={offlineDraft.maxOperatingCost}
                  aria-label="Offline maximum operating cost"
                  onChange={(event) => {
                    const maxOperatingCost = event.currentTarget.valueAsNumber;
                    setOfflineDraft((draft) => ({
                      ...draft,
                      maxOperatingCost,
                    }));
                  }}
                />
              </label>
              <label>
                Minimum reliability
                <input
                  type="number"
                  min="0.7"
                  max="0.999"
                  step="0.001"
                  value={offlineDraft.minReliability}
                  aria-label="Offline minimum reliability"
                  onChange={(event) => {
                    const minReliability = event.currentTarget.valueAsNumber;
                    setOfflineDraft((draft) => ({
                      ...draft,
                      minReliability,
                    }));
                  }}
                />
              </label>
            </div>
            <div className="career-actions">
              <button
                type="button"
                className="secondary-action"
                onClick={() =>
                  command({ type: "SET_OFFLINE_POLICY", ...offlineDraft })
                }
              >
                Save safe offline policy
              </button>
              <button
                type="button"
                className="primary-action"
                onClick={onApplySafeOfflinePolicyNow}
              >
                Apply safe offline policy now
              </button>
            </div>
            {career.offlinePolicy.lastReport ? (
              <p className="offline-report" role="status">
                Offline report:{" "}
                {career.offlinePolicy.lastReport.appliedHours.toFixed(2)}h
                applied · {exactMoney(career.offlinePolicy.lastReport.gross)}{" "}
                gross ·{" "}
                {exactMoney(career.offlinePolicy.lastReport.configuredCost)}{" "}
                configured cost ·{" "}
                {exactMoney(
                  career.offlinePolicy.lastReport.gross -
                    career.offlinePolicy.lastReport.configuredCost,
                )}{" "}
                net · {career.offlinePolicy.lastReport.stoppedReason}. Next:
                review the return or adjust policy.
              </p>
            ) : null}
            <div className="offline-automation-disclosure">
              <button
                type="button"
                className="offline-automation-toggle"
                aria-expanded={offlineAutomationOpen}
                onClick={() => setOfflineAutomationOpen((open) => !open)}
              >
                Offline Automation · Jobs / Routing / Upgrades
              </button>
              {offlineAutomationOpen ? (
                <div className="offline-automation-body">
                  <div className="offline-automation-heading">
                    <p className="concept-note">
                      Delegates only the policies you already enabled. It never
                      equips, activates, publishes, or resolves a sensitive
                      decision while you are away.
                    </p>
                    <button
                      type="button"
                      className="secondary-action offline-automation-close"
                      onClick={() => setOfflineAutomationOpen(false)}
                    >
                      Close
                    </button>
                  </div>
                  <div className="offline-policy-form">
                    <label className="policy-toggle">
                      <input
                        type="checkbox"
                        checked={offlineAutomationDraft.enabled}
                        onChange={(event) => {
                          const enabled = event.currentTarget.checked;
                          setOfflineAutomationDraft((draft) => ({
                            ...draft,
                            enabled,
                          }));
                        }}
                      />
                      Enable delegated automation
                    </label>
                    <label>
                      Maximum hours
                      <input
                        type="number"
                        min="0"
                        max="8"
                        step="0.25"
                        value={offlineAutomationDraft.maxHours}
                        aria-label="Offline automation maximum hours"
                        onChange={(event) => {
                          const maxHours = event.currentTarget.valueAsNumber;
                          setOfflineAutomationDraft((draft) => ({
                            ...draft,
                            maxHours,
                          }));
                        }}
                      />
                    </label>
                    <label>
                      Spending cap
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="0.25"
                        value={offlineAutomationDraft.spendingCap}
                        aria-label="Offline automation spending cap"
                        onChange={(event) => {
                          const spendingCap = event.currentTarget.valueAsNumber;
                          setOfflineAutomationDraft((draft) => ({
                            ...draft,
                            spendingCap,
                          }));
                        }}
                      />
                    </label>
                    <label>
                      Cash reserve
                      <input
                        type="number"
                        min="0"
                        max="1000"
                        step="0.25"
                        value={offlineAutomationDraft.reserveCash}
                        aria-label="Offline automation cash reserve"
                        onChange={(event) => {
                          const reserveCash = event.currentTarget.valueAsNumber;
                          setOfflineAutomationDraft((draft) => ({
                            ...draft,
                            reserveCash,
                          }));
                        }}
                      />
                    </label>
                    <label>
                      Failure retries
                      <input
                        type="number"
                        min="0"
                        max="3"
                        step="1"
                        value={offlineAutomationDraft.maxRetries}
                        aria-label="Offline automation retry limit"
                        onChange={(event) => {
                          const maxRetries = event.currentTarget.valueAsNumber;
                          setOfflineAutomationDraft((draft) => ({
                            ...draft,
                            maxRetries,
                          }));
                        }}
                      />
                    </label>
                    <label>
                      Max risk
                      <input
                        type="number"
                        min="0"
                        max="1"
                        step="0.01"
                        value={offlineAutomationDraft.maxRisk}
                        aria-label="Offline automation maximum risk"
                        onChange={(event) => {
                          const maxRisk = event.currentTarget.valueAsNumber;
                          setOfflineAutomationDraft((draft) => ({
                            ...draft,
                            maxRisk,
                          }));
                        }}
                      />
                    </label>
                    <label>
                      Minimum coverage
                      <input
                        type="number"
                        min="0"
                        max="1"
                        step="0.01"
                        value={offlineAutomationDraft.minEvaluationCoverage}
                        aria-label="Offline automation minimum evaluation coverage"
                        onChange={(event) => {
                          const minEvaluationCoverage =
                            event.currentTarget.valueAsNumber;
                          setOfflineAutomationDraft((draft) => ({
                            ...draft,
                            minEvaluationCoverage,
                          }));
                        }}
                      />
                    </label>
                  </div>
                  <div className="career-actions">
                    <button
                      type="button"
                      className="secondary-action"
                      onClick={() =>
                        command({
                          type: "SET_OFFLINE_AUTOMATION",
                          ...offlineAutomationDraft,
                        })
                      }
                    >
                      Save delegation
                    </button>
                    <button
                      type="button"
                      className="primary-action"
                      onClick={() => setOfflineAutomationPreviewVisible(true)}
                    >
                      Preview offline automation
                    </button>
                  </div>
                  {offlineAutomationPreviewVisible ? (
                    <p className="offline-report" role="status">
                      Preview only: up to{" "}
                      {offlineAutomationDraft.maxHours.toFixed(2)}h within the
                      saved spending cap. No time, jobs, spend, or clock
                      progress is committed here; an actual return uses only
                      elapsed time since the last durable save.
                    </p>
                  ) : null}
                  {career.offlineAutomation?.lastReport ? (
                    <p className="offline-report" role="status">
                      Return report:{" "}
                      {career.offlineAutomation.lastReport.appliedHours.toFixed(
                        2,
                      )}
                      h · {career.offlineAutomation.lastReport.completedJobs}{" "}
                      jobs ·{" "}
                      {exactMoney(
                        career.offlineAutomation.lastReport.totalSpend,
                      )}{" "}
                      spent ·{" "}
                      {career.offlineAutomation.lastReport.stoppedReason}.
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>
          </section>
        </CareerDisclosure>

        <CareerDisclosure
          eyebrow="Exit checklist and irreversible conclusion"
          title="Independent conclusion"
        >
          <section
            className="panel conclusion-panel"
            aria-labelledby="conclusion-title"
          >
            <div className="section-heading compact">
              <div>
                <span className="eyebrow">Explicit success condition</span>
                <h2 id="conclusion-title">Independent conclusion</h2>
              </div>
              <span
                className={conclusion.ready ? "equipment-state" : "counter"}
              >
                {conclusion.ready ? "READY" : "EVIDENCE NEEDED"}
              </span>
            </div>
            <p className="concept-note">
              The honest ending is never a hidden roll. It requires the existing
              Bedroom Developer exit plus credible private evidence, adequate
              coverage, paid costs, and restrained incident history.
            </p>
            {conclusion.reasons.length ? (
              <ul className="conclusion-reasons">
                {conclusion.reasons.map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
            ) : (
              <p className="conclusion-ready" role="status">
                Evidence is sufficient for a deliberate independent conclusion.
              </p>
            )}
            <div className="career-actions">
              <button
                type="button"
                className="primary-action"
                disabled={!conclusion.ready}
                aria-describedby="conclusion-status"
                onClick={() => command({ type: "CONCLUDE_INDEPENDENT_RUN" })}
              >
                Conclude independent run
              </button>
              <p id="conclusion-status">
                {conclusion.ready
                  ? "This irreversible conclusion opens its recorded postmortem and diagnostic unlock."
                  : "The listed evidence gaps keep this conclusion unavailable; no progress is lost."}
              </p>
            </div>
            <p className="career-exit" role="status">
              Bedroom Developer exit: save{" "}
              {compactMoney(BEDROOM_EXIT_SAVINGS_REQUIRED)}, submit one Cup
              entry, release Deskflow Local, and unlock Kiln 13B. Current:{" "}
              {exactMoney(career.savings)} · {career.competition.submissions}/1
              submission ·{" "}
              {career.product.released
                ? "product released"
                : "product unreleased"}{" "}
              ·{" "}
              {career.unlockedModelTierIds.includes("kiln-13b")
                ? "Kiln unlocked"
                : "Kiln locked"}
              .
            </p>
            {career.exitAchieved ? (
              <div className="prestige-inline-disclosure">
                <button
                  type="button"
                  className="prestige-inline-toggle"
                  aria-expanded={prestigeOpen}
                  aria-label={`${prestigeOpen ? "Hide" : "Show"} Prestige`}
                  onClick={() => setPrestigeOpen((open) => !open)}
                >
                  <span>
                    <span className="eyebrow">Voluntary restart</span>
                    <strong>Prestige</strong>
                  </span>
                  <span aria-hidden="true">
                    {prestigeOpen ? "Hide" : "Details"}
                  </span>
                </button>
                {prestigeOpen ? (
                  <PrestigePanel state={state} command={command} />
                ) : null}
              </div>
            ) : null}
          </section>
        </CareerDisclosure>

        <CareerDisclosure
          eyebrow="Information-only replay memory"
          title="Diagnostics"
        >
          <DiagnosticMemory state={state} />
        </CareerDisclosure>

        <CareerDisclosure
          className="career-disclosure rival-duels-disclosure"
          eyebrow="Head-to-head"
          title="Rival duels"
        >
          <RivalDuelsPanel
            state={state}
            duelPresets={duelPresets}
            onOpenBuildLab={onOpenDuelBuildLab}
          />
        </CareerDisclosure>
      </SurfacePager>
    </>
  );
}

function MetricRow({
  label,
  current,
  baseline,
  suffix,
  inverse = false,
}: {
  label: string;
  current: number;
  baseline?: number;
  suffix?: string;
  inverse?: boolean;
}) {
  return (
    <tr>
      <th scope="row">{label}</th>
      <td>
        {formatNumber(current, 2)}
        {suffix}
      </td>
      <td>
        <ComparisonDelta
          label={`${label} comparison`}
          current={current}
          baseline={baseline}
          suffix={suffix}
          inverse={inverse}
        />
      </td>
    </tr>
  );
}

function Comparison({
  metrics,
  baseline,
  label,
}: {
  metrics: PipelineMetrics;
  baseline: PipelineMetrics | null;
  label: string | null;
}) {
  return (
    <table className="metrics-table">
      <caption>
        {baseline
          ? `Compared with ${label ?? "baseline"}`
          : "Capture a baseline to compare configurations."}
      </caption>
      <thead>
        <tr>
          <th>Signal</th>
          <th>Now</th>
          <th>Δ</th>
        </tr>
      </thead>
      <tbody>
        <MetricRow
          label="Throughput"
          current={metrics.throughputPerMinute}
          baseline={baseline?.throughputPerMinute}
          suffix="/m"
        />
        <MetricRow
          label="Latency"
          current={metrics.latencySeconds}
          baseline={baseline?.latencySeconds}
          suffix="s"
          inverse
        />
        <MetricRow
          label="Memory"
          current={metrics.memoryUsed}
          baseline={baseline?.memoryUsed}
          suffix=" GB"
          inverse
        />
        <MetricRow
          label="Predicted quality"
          current={metrics.predictedQuality}
          baseline={baseline?.predictedQuality}
        />
        <MetricRow
          label="Observed quality"
          current={metrics.observedQuality}
          baseline={baseline?.observedQuality}
        />
        <MetricRow
          label="Reliability"
          current={metrics.reliability * 100}
          baseline={baseline ? baseline.reliability * 100 : undefined}
          suffix="%"
        />
        <MetricRow
          label="Evaluation coverage"
          current={metrics.evaluationCoverage * 100}
          baseline={baseline ? baseline.evaluationCoverage * 100 : undefined}
          suffix="%"
        />
      </tbody>
    </table>
  );
}

function InspectPriority({ state }: { state: SimulationState }) {
  const latestEvidence = [...state.ledger]
    .reverse()
    .find(
      (event) =>
        event.directCause || event.contributingCondition || event.causal,
    );
  const latestCause =
    latestEvidence?.directCause ??
    latestEvidence?.causal?.directCauses[0] ??
    latestEvidence?.contributingCondition ??
    null;
  const bottleneckSlot = getSlot(state.metrics.bottleneckSlotId);
  const evidenceCoverage = Number.isFinite(state.metrics.observability)
    ? Math.round(state.metrics.observability * 100)
    : null;

  return (
    <section
      className="inspect-priority"
      aria-label="Current diagnostic priorities"
      data-testid="inspect-priority"
    >
      <article>
        <h3>
          <DecorativeGlyph>{glyphs.status.warning}</DecorativeGlyph> Dominant
          bottleneck
        </h3>
        <strong>{state.metrics.dominantBottleneck}</strong>
        <small>{bottleneckSlot.name} is constrained now.</small>
      </article>
      <article>
        <h3>
          <DecorativeGlyph>{glyphs.status.active}</DecorativeGlyph> Baseline
          delta
        </h3>
        {state.baselineMetrics ? (
          <strong>
            <ComparisonDelta
              label="Throughput compared with baseline"
              current={state.metrics.throughputPerMinute}
              baseline={state.baselineMetrics.throughputPerMinute}
              suffix="/m"
              digits={1}
            />
          </strong>
        ) : (
          <strong>No baseline yet</strong>
        )}
        <small>
          {state.baselineMetrics
            ? (state.baselineLabel ?? "Saved baseline")
            : "Capture before changing one variable."}
        </small>
      </article>
      <article>
        <h3>
          <DecorativeGlyph>{glyphs.resource.evidence}</DecorativeGlyph> Latest
          causal evidence
        </h3>
        <strong>{latestCause ?? "No causal record yet"}</strong>
        <small>
          {evidenceCoverage === null
            ? "Evidence coverage: NO DATA"
            : `Evidence gap: ${100 - evidenceCoverage}% unknown`}
        </small>
      </article>
    </section>
  );
}

function inspectQualityValue(value: number | undefined): string {
  return typeof value === "number" && Number.isFinite(value)
    ? `${formatNumber(value, 1)} pts`
    : "NO DATA";
}

function inspectSignalWidth(value: number | undefined) {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  return `${Math.min(100, Math.max(0, value))}%`;
}

function InspectSignalBoard({ state }: { state: SimulationState }) {
  const baseline = state.baselineMetrics;
  const qualityDelta =
    Number.isFinite(state.metrics.predictedQuality) &&
    Number.isFinite(state.metrics.observedQuality)
      ? state.metrics.observedQuality - state.metrics.predictedQuality
      : null;
  const signals = [
    {
      id: "predicted",
      label: "Predicted",
      value: state.metrics.predictedQuality,
      tone: "signal",
    },
    {
      id: "observed",
      label: "Observed",
      value: state.metrics.observedQuality,
      tone: "evidence",
    },
  ] as const;

  return (
    <section
      className="inspect-signal-board"
      aria-labelledby="inspect-signal-title"
      data-testid="inspect-signal-board"
    >
      <div className="inspect-signal-heading">
        <div>
          <h3 id="inspect-signal-title">Quality score</h3>
          <span className="inspect-signal-scale">
            0–100 pts · observed vs predicted
          </span>
        </div>
        <span className="inspect-signal-delta">
          Observed − predicted{" "}
          {qualityDelta === null
            ? "NO DATA"
            : `${qualityDelta >= 0 ? "+" : "−"}${formatNumber(Math.abs(qualityDelta), 1)} pts`}
        </span>
      </div>
      <div
        className="inspect-quality-chart"
        role="group"
        aria-label="Predicted and observed quality score, 0 to 100 points"
      >
        {signals.map((signal) => {
          const width = inspectSignalWidth(signal.value);
          return (
            <div className="inspect-signal-row" key={signal.id}>
              <span className="inspect-signal-label">{signal.label}</span>
              <div
                className={`inspect-signal-track ${width === null ? "is-unknown" : signal.tone}`}
                aria-hidden="true"
              >
                {width === null ? null : <span style={{ width }} />}
              </div>
              <strong>{inspectQualityValue(signal.value)}</strong>
            </div>
          );
        })}
        {baseline ? (
          <div
            className="inspect-baseline-row"
            data-testid="inspect-baseline-row"
          >
            <span>Baseline</span>
            <span>
              P {inspectQualityValue(baseline.predictedQuality)} · O{" "}
              {inspectQualityValue(baseline.observedQuality)}
            </span>
            <small>{state.baselineLabel ?? "Saved configuration"}</small>
          </div>
        ) : (
          <div
            className="inspect-baseline-row is-empty"
            data-testid="inspect-baseline-empty"
          >
            <span>Baseline</span>
            <strong>No baseline yet</strong>
            <small>Capture one to see change over time.</small>
          </div>
        )}
      </div>
    </section>
  );
}

interface BuildComparisonOption {
  id: string;
  label: string;
  source: string;
  build: BuildSnapshot;
}

function buildSnapshotFromPreset(
  state: SimulationState,
  preset: SavedPreset,
): BuildSnapshot {
  return {
    hardwareId: preset.hardwareId,
    workloadId: preset.workloadId,
    slots: preset.slots.map((slot) => ({ ...slot })),
    branchEnabled: preset.branchEnabled,
    computeAllocation: preset.computeAllocation,
    memoryReserve: preset.memoryReserve,
    activeExpansionId: preset.activeExpansionId,
    modelTierId: preset.modelTierId ?? state.career.activeModelTierId,
    quantization: preset.quantization ?? state.career.quantization,
    careerSpecialization:
      preset.careerSpecialization === undefined
        ? (state.career.specialization ?? null)
        : (preset.careerSpecialization as BuildSnapshot["careerSpecialization"]),
  };
}

function benchmarkMetricValue(
  metric: "net" | "rate" | "percent" | "number" | "watts" | "gb",
  value: number | null,
): string {
  if (value === null || !Number.isFinite(value)) return "—";
  if (metric === "net") return formatCompactCurrency(value);
  if (metric === "rate") return `${formatCompactCurrency(value)}/h`;
  if (metric === "percent") return `${formatNumber(value, 0)}%`;
  if (metric === "watts") return `${formatNumber(value, 0)} W`;
  if (metric === "gb") return `${formatNumber(value, 1)} GB`;
  return formatNumber(value, 2);
}

type MetricDirection = "higher" | "lower";
type MetricWinner = "left" | "right" | "tie" | null;

function metricWinner(
  left: number | null,
  right: number | null,
  direction: MetricDirection,
): MetricWinner {
  if (
    left === null ||
    right === null ||
    !Number.isFinite(left) ||
    !Number.isFinite(right)
  )
    return null;
  if (Math.abs(left - right) <= 0.000_1) return "tie";
  if (direction === "lower") return left < right ? "left" : "right";
  return left > right ? "left" : "right";
}

const CHALLENGE_TIER_LABELS = ["Unranked", "Bronze", "Silver", "Gold"] as const;
const REWARD_NOTIFICATION_AUTO_DISMISS_MS = 5000;

function OptimizationChallengeAwardToast({
  state,
}: {
  state: SimulationState;
}) {
  const awards = state.meta.challenges?.recentAwards ?? [];
  const awardKey = awards
    .map(
      (award) =>
        `${award.challengeId}:${award.tier}:${award.eventId}:${award.rewardPoints}`,
    )
    .join("|");
  const [dismissedKey, setDismissedKey] = useState<string | null>(null);
  useEffect(() => {
    if (dismissedKey !== null && dismissedKey !== awardKey)
      setDismissedKey(null);
  }, [awardKey, dismissedKey]);
  useEffect(() => {
    if (!awardKey) return;
    const timer = window.setTimeout(() => {
      setDismissedKey(awardKey);
    }, REWARD_NOTIFICATION_AUTO_DISMISS_MS);
    return () => window.clearTimeout(timer);
  }, [awardKey]);
  if (awards.length === 0) return null;
  if (dismissedKey === awardKey) return null;
  const dismiss = (event: ReactPointerEvent<HTMLButtonElement>) => {
    // The award is a notification, never a transparent overlay. Consume the
    // gesture before the browser can dispatch it to a control beneath it.
    event.preventDefault();
    event.stopPropagation();
    setDismissedKey(awardKey);
  };
  return (
    <aside
      className="challenge-award-toast"
      role="status"
      aria-live="polite"
      data-testid="challenge-award-toast"
      data-auto-dismiss-ms={REWARD_NOTIFICATION_AUTO_DISMISS_MS}
    >
      <span className="challenge-award-toast-mark" aria-hidden="true">
        MEDAL
      </span>
      <span className="challenge-award-toast-message">
        <strong>
          {awards.length === 1
            ? `${CHALLENGE_TIER_LABELS[awards[0]!.tier]} earned`
            : `${awards.length} medals earned`}
        </strong>
        <small>
          {awards
            .map(
              (award) =>
                `${challengeDefinition(award.challengeId).title} · +${award.rewardPoints} insight`,
            )
            .join(" · ")}
        </small>
      </span>
      <button
        type="button"
        className="challenge-award-toast-dismiss"
        data-testid="challenge-award-dismiss"
        aria-label="Dismiss medal notification"
        onPointerDown={dismiss}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
        }}
      >
        Hide
      </button>
    </aside>
  );
}

function ChallengeTracker({
  state,
  preference,
  onPreferenceChange,
  compact = false,
  docked = false,
  suggestedChallengeId = null,
  showGuidanceInfo = true,
}: {
  state: SimulationState;
  preference: ChallengeTrackingPreference;
  onPreferenceChange: (next: ChallengeTrackingPreference) => void;
  compact?: boolean;
  docked?: boolean;
  suggestedChallengeId?: OptimizationChallengeId | null;
  showGuidanceInfo?: boolean;
}) {
  const challenges =
    state.meta.challenges ?? createInitialOptimizationChallenges();
  const recentAwards = challenges.recentAwards ?? [];
  const tracked = preference.trackedChallengeId
    ? challengeProgressView(preference.trackedChallengeId, challenges)
    : null;
  const pinned = tracked?.unlocked ? tracked : null;
  const medalChallengeIds = recentAwards.map((award) => award.challengeId);
  const recommendation = preference.recommendationsEnabled
    ? pinned && !pinned.complete
      ? recommendChallenge(state, challenges, pinned.id)
      : pinned
        ? null
        : suggestedChallengeId
          ? recommendChallenge(state, challenges, suggestedChallengeId)
          : recommendNextChallenge(state, challenges, medalChallengeIds)
    : null;
  const nextSuggestion =
    preference.recommendationsEnabled && pinned
      ? recommendNextChallenge(state, challenges, [pinned.id])
      : null;
  const medalJustEarned = recentAwards.length > 0;
  const showNextSuggestion =
    nextSuggestion !== null && (pinned?.complete === true || medalJustEarned);
  const primary = pinned ?? recommendation?.challenge ?? null;
  const guidance =
    recommendation ?? (showNextSuggestion ? nextSuggestion : null);
  const compactProgressLabel = primary
    ? primary.complete
      ? "done"
      : `${CHALLENGE_TIER_LABELS[primary.tier + 1]!.charAt(0)}·${primary.remaining}`
    : "";
  const [guidanceOpen, setGuidanceOpen] = useState(false);
  useEffect(() => {
    if (!guidanceOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setGuidanceOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [guidanceOpen]);
  if (!primary) {
    const allComplete = OPTIMIZATION_CHALLENGE_DEFINITIONS.every(
      (definition) => challengeProgressView(definition.id, challenges).complete,
    );
    return (
      <section
        className={`challenge-tracker ${compact ? "compact" : ""} ${docked ? "docked" : ""}`}
        data-testid="challenge-tracker"
        aria-label="Challenge tracking"
      >
        <span className="eyebrow">Challenge tracking</span>
        <strong>
          {allComplete ? "All challenges complete" : "Recommendations are off"}
        </strong>
        <small>
          {allComplete
            ? "Every unlocked challenge is Gold. Keep playing to improve the live economy."
            : "Choose a challenge in Build Lab or enable recommendations."}
        </small>
        {!allComplete && !preference.recommendationsEnabled ? (
          <button
            type="button"
            className="secondary-action"
            onClick={() =>
              onPreferenceChange({
                ...preference,
                recommendationsEnabled: true,
              })
            }
            data-testid="challenge-recommendations-enable"
          >
            Enable recommendations
          </button>
        ) : null}
      </section>
    );
  }
  return (
    <section
      className={`challenge-tracker ${compact ? "compact" : ""} ${docked ? "docked" : ""}`}
      data-testid="challenge-tracker"
      aria-label="Challenge tracking"
    >
      <div className="challenge-tracker-heading">
        <div>
          <span className="eyebrow">
            {pinned?.id === primary.id
              ? "Pinned challenge"
              : "Suggested challenge"}
          </span>
          <strong>{primary.title}</strong>
        </div>
        <span>
          {primary.tier >= 3 ? "GOLD" : `${primary.current}/${primary.target}`}
          <small data-compact-label={compactProgressLabel}>
            {primary.complete
              ? "complete"
              : `next ${CHALLENGE_TIER_LABELS[primary.tier + 1]} · ${primary.remaining} left`}
          </small>
        </span>
        {guidance && showGuidanceInfo ? (
          <button
            type="button"
            className="challenge-tracker-info"
            aria-label="Show challenge guidance"
            aria-expanded={guidanceOpen}
            onClick={() => setGuidanceOpen((open) => !open)}
            data-testid="challenge-tracker-info"
          >
            Info
          </button>
        ) : null}
      </div>
      <div
        className="challenge-tracker-progress"
        role="progressbar"
        aria-label={`${primary.title} progress`}
        aria-valuemin={0}
        aria-valuemax={primary.target}
        aria-valuenow={Math.min(primary.current, primary.target)}
      >
        <span style={{ width: `${primary.progressPercent}%` }} />
      </div>
      {recommendation ? (
        <p className="challenge-tracker-recommendation">
          <b>{recommendation.headline}</b> {recommendation.detail}
        </p>
      ) : (
        <p className="challenge-tracker-recommendation">
          {showNextSuggestion ? (
            <>
              <b>Next fit · {nextSuggestion.challenge.title}</b>{" "}
              {nextSuggestion.detail}
            </>
          ) : (
            <>
              <b>
                {primary.complete ? "Gold complete." : "Observed progress."}
              </b>{" "}
              {primary.complete
                ? preference.recommendationsEnabled
                  ? "Choose the next fitting challenge below."
                  : "Enable recommendations to choose the next fitting challenge."
                : "Recommendations are off; settlements still update this bar."}
            </>
          )}
        </p>
      )}
      {!primary.complete ? (
        <small className="challenge-tracker-next">
          Next {CHALLENGE_TIER_LABELS[primary.tier + 1]} · {primary.remaining}{" "}
          remaining
        </small>
      ) : null}
      {showNextSuggestion ? (
        <div className="challenge-tracker-suggestion">
          <span>
            Next fit · <b>{nextSuggestion.challenge.title}</b>
          </span>
          <button
            type="button"
            className="secondary-action"
            onClick={() =>
              onPreferenceChange({
                ...preference,
                trackedChallengeId: nextSuggestion.challenge.id,
              })
            }
            data-testid="challenge-track-next"
          >
            Track next
          </button>
        </div>
      ) : null}
      <div className="challenge-tracker-actions">
        {pinned ? (
          <button
            type="button"
            className="text-action"
            onClick={() =>
              onPreferenceChange({
                ...preference,
                trackedChallengeId: null,
              })
            }
            data-testid="challenge-unpin"
          >
            Unpin
          </button>
        ) : (
          <button
            type="button"
            className="secondary-action"
            onClick={() =>
              onPreferenceChange({
                ...preference,
                trackedChallengeId: primary.id,
              })
            }
            data-testid="challenge-pin"
          >
            Track this
          </button>
        )}
        {recommendation ? (
          <span className="challenge-tracker-next">
            {recommendation.actionTab} · {recommendation.actionLabel}
          </span>
        ) : null}
      </div>
      {guidanceOpen && guidance ? (
        <div
          className="challenge-tracker-guidance"
          role="dialog"
          aria-label={`${guidance.challenge.title} guidance`}
          data-testid="challenge-tracker-guidance"
        >
          <div className="challenge-tracker-guidance-heading">
            <strong>{guidance.headline}</strong>
            <button
              type="button"
              className="details-close"
              onClick={() => setGuidanceOpen(false)}
            >
              Close
            </button>
          </div>
          <p>{guidance.detail}</p>
          <small>
            {guidance.confidence === "observed"
              ? "Observed evidence · settle again to confirm"
              : "Configuration hint · spending and activation stay explicit"}
          </small>
        </div>
      ) : null}
    </section>
  );
}

function OptimizationChallengesPanel({
  state,
  trackingPreference,
  onTrackingPreferenceChange,
  onNavigate,
}: {
  state: SimulationState;
  trackingPreference: ChallengeTrackingPreference;
  onTrackingPreferenceChange: (next: ChallengeTrackingPreference) => void;
  onNavigate?: (tab: "build" | "jobs" | "upgrades" | "inspect") => void;
}) {
  const challenges =
    state.meta.challenges ?? createInitialOptimizationChallenges();
  const recentAwards =
    challenges.recentAwards ??
    (challenges.lastAward ? [challenges.lastAward] : []);
  const [selectedId, setSelectedId] = useState(
    OPTIMIZATION_CHALLENGE_DEFINITIONS[0]!.id,
  );
  const selectedDefinition = challengeDefinition(selectedId);
  const selectedProgress =
    challenges.progress.find((item) => item.id === selectedDefinition.id) ??
    challenges.progress[0]!;
  const unlocked = challengeIsUnlocked(selectedDefinition, challenges);
  const currentValue =
    selectedDefinition.id === "perfectionist"
      ? selectedProgress.currentStreak
      : selectedProgress.currentValue;
  const target =
    selectedProgress.tier >= 3
      ? selectedDefinition.tiers[2]
      : selectedDefinition.tiers[
          Math.min(2, selectedProgress.tier) as 0 | 1 | 2
        ];
  const progressPercent = Math.min(100, (currentValue / target) * 100);
  const rewardMultiplier = optimizationRewardMultiplier(challenges);
  const recommendation = trackingPreference.recommendationsEnabled
    ? recommendChallenge(
        state,
        challenges,
        trackingPreference.trackedChallengeId,
      )
    : null;
  const selectedHasMedal =
    selectedProgress.tier > 0 ||
    recentAwards.some((award) => award.challengeId === selectedDefinition.id);
  const suggestedNext =
    trackingPreference.recommendationsEnabled && selectedHasMedal
      ? recommendNextChallenge(state, challenges, [selectedDefinition.id])
      : null;
  return (
    <section
      className="optimization-challenges"
      aria-labelledby="optimization-challenges-title"
      data-testid="optimization-challenges"
    >
      <div className="section-heading compact">
        <div>
          <span className="eyebrow">Observed goals</span>
          <h3 id="optimization-challenges-title">Optimization challenges</h3>
        </div>
        <span className="counter" data-testid="challenge-reward-points">
          {challenges.rewardPoints} insight
        </span>
      </div>
      <ChallengeTracker
        state={state}
        preference={trackingPreference}
        onPreferenceChange={onTrackingPreferenceChange}
        suggestedChallengeId={selectedDefinition.id}
        compact
      />
      <div
        className="optimization-challenge-strip"
        role="tablist"
        aria-label="Optimization challenges"
      >
        {OPTIMIZATION_CHALLENGE_DEFINITIONS.map((definition, index) => {
          const progress = challenges.progress.find(
            (item) => item.id === definition.id,
          );
          const isUnlocked = challengeIsUnlocked(definition, challenges);
          return (
            <button
              key={definition.id}
              type="button"
              role="tab"
              aria-selected={selectedId === definition.id}
              aria-label={`Challenge ${index + 1}${isUnlocked ? "" : `, locked until ${definition.unlockAfterPoints} insight points`}`}
              className={
                selectedId === definition.id ? "is-selected" : undefined
              }
              onClick={() => setSelectedId(definition.id)}
              data-testid={`challenge-tab-${definition.id}`}
            >
              <span>
                {definition.id === "workload-tour" ? "Tour" : definition.title}
              </span>
              <strong>{CHALLENGE_TIER_LABELS[progress?.tier ?? 0]}</strong>
              {!isUnlocked ? <small>LOCKED</small> : null}
            </button>
          );
        })}
      </div>
      {recentAwards.length ? (
        <p
          className="optimization-challenge-award"
          role="status"
          data-testid="challenge-last-award"
        >
          {recentAwards
            .map(
              (award) =>
                `New ${CHALLENGE_TIER_LABELS[award.tier]} · ${challengeDefinition(award.challengeId).title} · +${award.rewardPoints} insight`,
            )
            .join(" · ")}
        </p>
      ) : null}
      <article
        className="optimization-challenge-card"
        data-testid="challenge-card"
      >
        <div className="optimization-challenge-card-heading">
          <div>
            <span className="eyebrow">
              {unlocked
                ? CHALLENGE_TIER_LABELS[selectedProgress.tier]
                : "Locked"}
            </span>
            <h4>{selectedDefinition.title}</h4>
          </div>
          <strong>{selectedProgress.bestValue} best</strong>
        </div>
        <p className="optimization-challenge-summary">
          {selectedDefinition.summary}
        </p>
        <div
          className="optimization-challenge-targets"
          aria-label="Bronze Silver Gold targets"
        >
          <span>Bronze {selectedDefinition.tiers[0]}</span>
          <span>Silver {selectedDefinition.tiers[1]}</span>
          <span>Gold {selectedDefinition.tiers[2]}</span>
        </div>
        {unlocked ? (
          <>
            <div
              className="optimization-challenge-progress"
              aria-label={`${currentValue} of ${target} ${selectedDefinition.targetLabel}`}
            >
              <span style={{ width: `${progressPercent}%` }} />
            </div>
            <div className="optimization-challenge-meta">
              <span>
                {currentValue} / {target} this run
              </span>
              <span>
                {selectedProgress.tier >= 3
                  ? "Gold complete"
                  : `Next ${CHALLENGE_TIER_LABELS[selectedProgress.tier + 1]}`}
              </span>
            </div>
          </>
        ) : (
          <p className="optimization-challenge-lock">
            Earn {selectedDefinition.unlockAfterPoints} insight points to reveal
            this challenge.
          </p>
        )}
        <p className="optimization-challenge-reward">
          {(() => {
            const selectedAward = recentAwards.find(
              (award) => award.challengeId === selectedDefinition.id,
            );
            return `${selectedAward ? `New ${CHALLENGE_TIER_LABELS[selectedAward.tier]} medal · +${selectedAward.rewardPoints} insight · ` : ""}Permanent insight bonus · +${formatNumber((rewardMultiplier - 1) * 100, 1)}% throughput · −${formatNumber((rewardMultiplier - 1) * 100, 1)}% cost`;
          })()}
        </p>
        {suggestedNext ? (
          <p className="challenge-next-suggestion-visible">
            <b>Next fit · {suggestedNext.challenge.title}</b>{" "}
            {suggestedNext.detail}
          </p>
        ) : null}
        <small>
          Settled jobs only. Build Lab estimates never award medals.
        </small>
        <div className="optimization-challenge-controls">
          <button
            type="button"
            className="secondary-action"
            disabled={!unlocked}
            onClick={() =>
              onTrackingPreferenceChange({
                ...trackingPreference,
                trackedChallengeId:
                  trackingPreference.trackedChallengeId ===
                  selectedDefinition.id
                    ? null
                    : suggestedNext
                      ? suggestedNext.challenge.id
                      : selectedDefinition.id,
              })
            }
            data-testid="challenge-panel-pin"
          >
            {suggestedNext &&
            trackingPreference.trackedChallengeId !== selectedDefinition.id
              ? "Track next"
              : trackingPreference.trackedChallengeId === selectedDefinition.id
                ? "Unpin"
                : "Track"}
          </button>
          <button
            type="button"
            className="secondary-action"
            role="switch"
            aria-checked={trackingPreference.recommendationsEnabled}
            onClick={() =>
              onTrackingPreferenceChange({
                ...trackingPreference,
                recommendationsEnabled:
                  !trackingPreference.recommendationsEnabled,
              })
            }
            data-testid="challenge-recommendations-toggle"
          >
            {trackingPreference.recommendationsEnabled
              ? "Hints on"
              : "Hints off"}
          </button>
          {suggestedNext &&
          trackingPreference.trackedChallengeId === selectedDefinition.id ? (
            <button
              type="button"
              className="text-action challenge-recommendation-action"
              onClick={() =>
                onTrackingPreferenceChange({
                  ...trackingPreference,
                  trackedChallengeId: suggestedNext.challenge.id,
                })
              }
              data-testid="challenge-panel-track-next"
            >
              Track next
            </button>
          ) : recommendation ? (
            <button
              type="button"
              className="text-action challenge-recommendation-action"
              onClick={() => onNavigate?.(recommendation.actionTab)}
              data-testid="challenge-recommendation-action"
            >
              {recommendation.actionTab === "jobs"
                ? "Jobs"
                : recommendation.actionTab === "build"
                  ? "Build"
                  : recommendation.actionTab === "upgrades"
                    ? "Upgrades"
                    : "Inspect"}
            </button>
          ) : null}
          {recommendation &&
          recommendation.challenge.id !== selectedDefinition.id ? (
            <small className="challenge-next-suggestion">
              Next fit · {recommendation.challenge.title}
            </small>
          ) : null}
        </div>
      </article>
    </section>
  );
}

function BuildOptimizationPanel({
  state,
  presets,
  command,
  trackingPreference,
  onTrackingPreferenceChange,
  onNavigate,
  duelReturn,
}: {
  state: SimulationState;
  presets: readonly SavedPreset[];
  command: (command: SimulationCommand) => void;
  trackingPreference: ChallengeTrackingPreference;
  onTrackingPreferenceChange: (next: ChallengeTrackingPreference) => void;
  onNavigate?: (tab: "build" | "jobs" | "upgrades" | "inspect") => void;
  duelReturn?: ReactNode;
  label?: string;
}) {
  const performance =
    state.meta.performance ?? createInitialPerformanceHistory();
  const options = useMemo<readonly BuildComparisonOption[]>(() => {
    const result: BuildComparisonOption[] = [
      {
        id: "current",
        label: "Current build",
        source: "live",
        build: currentBuildSnapshot(state),
      },
    ];
    const seen = new Set<string>(["current"]);
    const records = [
      ["net", "Best net", performance.best.net],
      ["net-per-hour", "Best net / hour", performance.best.netPerHour],
      [
        "deliveries-per-minute",
        "Best deliveries / min",
        performance.best.deliveriesPerMinute,
      ],
      ["success-rate", "Best success rate", performance.best.successRate],
    ] as const;
    for (const [metric, label, record] of records) {
      if (!record?.build) continue;
      const id = `record-${metric}`;
      if (seen.has(id)) continue;
      seen.add(id);
      result.push({
        id,
        label,
        source: "personal record",
        build: record.build,
      });
    }
    for (const preset of presets) {
      const id = `preset-${preset.id}`;
      if (seen.has(id)) continue;
      seen.add(id);
      result.push({
        id,
        label: preset.name,
        source: "saved preset",
        build: buildSnapshotFromPreset(state, preset),
      });
    }
    return result;
  }, [performance, presets, state]);
  const [leftId, setLeftId] = useState("current");
  const [rightId, setRightId] = useState<string>(options[1]?.id ?? "current");
  const [workloadId, setWorkloadId] = useState(state.workloadId);
  const [horizon, setHorizon] = useState("10");
  const [challengeId, setChallengeId] = useState<
    "none" | OptimizationChallengeId
  >("none");
  const [benchmark, setBenchmark] = useState<{
    comparison: BuildComparison;
    leftId: string;
    rightId: string;
    workloadId: string;
    horizonMinutes: number;
    challengeId: "none" | OptimizationChallengeId;
  } | null>(null);
  const [resultMode, setResultMode] = useState<"metrics" | "details">(
    "metrics",
  );
  useEffect(() => {
    let invalidSelection = false;
    if (!options.some((option) => option.id === leftId)) {
      setLeftId("current");
      invalidSelection = true;
    }
    if (!options.some((option) => option.id === rightId)) {
      setRightId(options[1]?.id ?? "current");
      invalidSelection = true;
    }
    if (invalidSelection) setBenchmark(null);
    if (invalidSelection) setResultMode("metrics");
  }, [leftId, options, rightId]);
  const left = options.find((option) => option.id === leftId) ?? options[0]!;
  const right = options.find((option) => option.id === rightId) ?? options[0]!;
  const benchmarked = benchmark !== null;
  const comparison = benchmark?.comparison ?? null;
  const displayedLeft = benchmark
    ? (options.find((option) => option.id === benchmark.leftId) ?? left)
    : left;
  const displayedRight = benchmark
    ? (options.find((option) => option.id === benchmark.rightId) ?? right)
    : right;
  const rightEligibility = right
    ? restoreBuildEligibility(state, right.build)
    : { eligible: false, reason: "No build selected." };
  const differences = comparison
    ? buildDifferences(
        comparison.left.build ?? displayedLeft.build,
        comparison.right.build ?? displayedRight.build,
      )
    : [];
  const runBenchmark = () => {
    const horizonMinutes = Number(horizon);
    setResultMode("metrics");
    setBenchmark({
      comparison: compareBuilds(state, left.build, right.build, {
        workloadId,
        horizonMinutes,
      }),
      leftId: left.id,
      rightId: right.id,
      workloadId,
      horizonMinutes,
      challengeId,
    });
  };
  const restoreRight = () => {
    if (!right || right.id === "current" || !rightEligibility.eligible) return;
    command({ type: "RESTORE_BUILD", build: right.build });
  };
  const metricRows: readonly [
    string,
    keyof BuildBenchmark | "metrics.memoryPressure" | "metrics.thermalPressure",
    "net" | "rate" | "percent" | "number" | "watts" | "gb",
    MetricDirection,
  ][] = [
    ["Net / hour", "expectedNetPerHour", "rate", "higher"],
    ["Jobs / min", "jobsPerMinute", "number", "higher"],
    ["Success", "successRate", "percent", "higher"],
    ["Power", "powerWatts", "watts", "lower"],
    ["Memory pressure", "metrics.memoryPressure", "percent", "lower"],
    ["Thermal pressure", "metrics.thermalPressure", "percent", "lower"],
    ["Net / window", "expectedNet", "net", "higher"],
  ];
  const valueFor = (result: BuildBenchmark, key: string): number | null => {
    if (key === "metrics.memoryPressure")
      return result.metrics ? result.metrics.memoryPressure * 100 : null;
    if (key === "metrics.thermalPressure")
      return result.metrics ? result.metrics.thermalPressure * 100 : null;
    return (result[key as keyof BuildBenchmark] as number | null) ?? null;
  };
  const visibleMetricRows =
    resultMode === "metrics" ? metricRows.slice(0, 4) : metricRows.slice(4);
  const benchmarkReason = comparison
    ? comparison.right.guaranteedFailure
      ? "Build B has a guaranteed capacity or model failure."
      : comparison.right.eligibility.eligible
        ? "Build B is technically eligible for this workload."
        : comparison.right.eligibility.reason
    : "";
  const selectedBenchmarkChallenge =
    benchmark?.challengeId && benchmark.challengeId !== "none"
      ? challengeDefinition(benchmark.challengeId)
      : null;
  const challengeOptions = OPTIMIZATION_CHALLENGE_DEFINITIONS.filter(
    (definition) =>
      challengeIsUnlocked(
        definition,
        state.meta.challenges ?? createInitialOptimizationChallenges(),
      ),
  );
  const challengePreview =
    comparison && benchmark?.challengeId && benchmark.challengeId !== "none"
      ? challengeBenchmarkPreview(
          benchmark.challengeId,
          comparison.right.build ?? displayedRight.build,
          {
            workloadId: comparison.workloadId,
            expectedNet: comparison.right.expectedNet,
            expectedGross: comparison.right.expectedGross,
            jobsPerMinute: comparison.right.jobsPerMinute,
            successRate: comparison.right.successRate,
            powerWatts: comparison.right.powerWatts,
          },
        )
      : null;
  const metricWinnerLabel = (
    key: keyof BuildBenchmark,
    direction: MetricDirection,
  ): string => {
    if (!comparison) return "—";
    const winner = metricWinner(
      valueFor(comparison.left, key),
      valueFor(comparison.right, key),
      direction,
    );
    return winner === "left"
      ? displayedLeft.label
      : winner === "right"
        ? displayedRight.label
        : "Tie";
  };
  return (
    <section
      className="panel build-optimization-panel"
      aria-label="Build Lab"
      title="Build Lab"
      data-testid="build-optimization-panel"
      data-benchmarked={benchmarked ? "true" : "false"}
    >
      {duelReturn}
      <details className="build-optimization-disclosure">
        <summary>Compare builds and run a benchmark</summary>
        <div className="build-optimization-controls">
          <label>
            <span>Build A</span>
            <select
              value={leftId}
              onChange={(event) => {
                setLeftId(event.target.value);
                setBenchmark(null);
                setResultMode("metrics");
              }}
            >
              {options.map((option) => (
                <option value={option.id} key={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Build B</span>
            <select
              value={rightId}
              onChange={(event) => {
                setRightId(event.target.value);
                setBenchmark(null);
                setResultMode("metrics");
              }}
            >
              {options.map((option) => (
                <option value={option.id} key={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Workload</span>
            <select
              value={workloadId}
              onChange={(event) => {
                setWorkloadId(event.target.value);
                setBenchmark(null);
                setResultMode("metrics");
              }}
            >
              {state.unlockedWorkloadIds.map((id) => (
                <option value={id} key={id}>
                  {getWorkload(id).name}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Window</span>
            <select
              value={horizon}
              onChange={(event) => {
                setHorizon(event.target.value);
                setBenchmark(null);
                setResultMode("metrics");
              }}
            >
              {[5, 10, 20].map((minutes) => (
                <option value={minutes} key={minutes}>
                  {minutes} min
                </option>
              ))}
            </select>
          </label>
        </div>
        <details className="build-challenge-picker">
          <summary data-testid="challenge-benchmark-picker">
            Goal ·{" "}
            {challengeId === "none"
              ? "No challenge"
              : challengeDefinition(challengeId).title}
          </summary>
          <div className="build-challenge-picker-options" role="group">
            <button
              type="button"
              className={challengeId === "none" ? "is-selected" : undefined}
              onClick={(event) => {
                setChallengeId("none");
                setBenchmark(null);
                setResultMode("metrics");
                event.currentTarget.closest("details")?.removeAttribute("open");
              }}
              data-testid="challenge-benchmark-option-none"
            >
              No challenge
            </button>
            {challengeOptions.map((definition) => (
              <button
                type="button"
                key={definition.id}
                className={
                  challengeId === definition.id ? "is-selected" : undefined
                }
                onClick={(event) => {
                  setChallengeId(definition.id);
                  setBenchmark(null);
                  setResultMode("metrics");
                  event.currentTarget
                    .closest("details")
                    ?.removeAttribute("open");
                }}
                data-testid={`challenge-benchmark-option-${definition.id}`}
              >
                {definition.title}
              </button>
            ))}
          </div>
        </details>
        <div className="build-optimization-actions">
          <button
            type="button"
            className="primary-action"
            onClick={runBenchmark}
            data-testid="run-build-benchmark"
          >
            {benchmarked ? "Rerun benchmark" : "Run benchmark"}
          </button>
          {benchmarked ? (
            <button
              type="button"
              className="secondary-action"
              onClick={() => {
                setBenchmark(null);
                setResultMode("metrics");
              }}
            >
              Change inputs
            </button>
          ) : null}
          <button
            type="button"
            className="secondary-action"
            onClick={restoreRight}
            disabled={right.id === "current" || !rightEligibility.eligible}
            aria-describedby={
              right.id !== "current" && !rightEligibility.eligible
                ? "build-restore-warning"
                : undefined
            }
            aria-label={
              right.id === "current"
                ? "Restore B unavailable for the current build"
                : rightEligibility.eligible
                  ? `Restore ${right.label}`
                  : `Restore ${right.label} unavailable: ${rightEligibility.reason}`
            }
            data-testid="restore-build"
          >
            Restore B
          </button>
        </div>
        {!rightEligibility.eligible && right.id !== "current" ? (
          <p
            className="build-optimization-warning"
            id="build-restore-warning"
            role="status"
          >
            {rightEligibility.reason} Restore stays unavailable.
          </p>
        ) : null}
        {comparison ? (
          <div
            className="build-benchmark-result"
            data-testid="build-benchmark-result"
          >
            <p className="build-benchmark-meta">
              Estimated only · {comparison.left.workloadName} ·{" "}
              {comparison.horizonMinutes} min ·{" "}
              {comparison.quote === null
                ? "quote unavailable"
                : `quote ${formatCompactCurrency(comparison.quote)}`}{" "}
              · live state unchanged
            </p>
            {selectedBenchmarkChallenge && challengePreview ? (
              <p
                className={`build-challenge-preview ${challengePreview.status}`}
                data-testid="build-challenge-preview"
              >
                {selectedBenchmarkChallenge.title} · {challengePreview.summary}{" "}
                · estimate only
              </p>
            ) : null}
            <div
              className="build-result-modes"
              role="tablist"
              aria-label="Benchmark views"
            >
              <button
                type="button"
                role="tab"
                aria-selected={resultMode === "metrics"}
                aria-controls="build-benchmark-metrics"
                data-testid="build-result-mode-metrics"
                onClick={() => setResultMode("metrics")}
              >
                Metrics
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={resultMode === "details"}
                aria-controls="build-benchmark-details"
                data-testid="build-result-mode-details"
                onClick={() => setResultMode("details")}
              >
                Details
              </button>
            </div>
            {resultMode === "details" ? (
              <section
                className="build-differences"
                id="build-benchmark-details"
                data-testid="build-benchmark-details"
                aria-labelledby="build-differences-title"
              >
                <h3 id="build-differences-title">Build differences</h3>
                <p className="build-differences-identity">
                  {displayedLeft.label} ({displayedLeft.source}) →{" "}
                  {displayedRight.label} ({displayedRight.source})
                </p>
                {differences.length ? (
                  <dl>
                    {differences.map((difference) => (
                      <div key={difference.label}>
                        <dt>{difference.label}</dt>
                        <dd title={difference.left}>{difference.left}</dd>
                        <dd title={difference.right}>{difference.right}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p>No configuration differences.</p>
                )}
                <p className="build-benchmark-reason">{benchmarkReason}</p>
              </section>
            ) : null}
            <table className="build-compare-table" id="build-benchmark-metrics">
              <thead>
                <tr>
                  <th>Metric</th>
                  <th>
                    <span>{displayedLeft.label}</span>
                    <small>{displayedLeft.source}</small>
                  </th>
                  <th>
                    <span>{displayedRight.label}</span>
                    <small>{displayedRight.source}</small>
                  </th>
                </tr>
              </thead>
              <tbody>
                {visibleMetricRows.map(([label, key, format, direction]) => {
                  const leftValue = valueFor(comparison.left, key);
                  const rightValue = valueFor(comparison.right, key);
                  const winner = metricWinner(leftValue, rightValue, direction);
                  return (
                    <tr key={label}>
                      <th>{label}</th>
                      <td
                        className={
                          winner === "left"
                            ? "is-better"
                            : winner === "right"
                              ? "is-worse"
                              : winner === "tie"
                                ? "is-tie"
                                : undefined
                        }
                      >
                        {benchmarkMetricValue(format, leftValue)}
                      </td>
                      <td
                        className={
                          winner === "right"
                            ? "is-better"
                            : winner === "left"
                              ? "is-worse"
                              : winner === "tie"
                                ? "is-tie"
                                : undefined
                        }
                      >
                        {benchmarkMetricValue(format, rightValue)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {resultMode === "metrics" ? (
              <div className="build-benchmark-takeaways" aria-label="Tradeoffs">
                <span>
                  Output{" "}
                  <strong>
                    {metricWinnerLabel("expectedNetPerHour", "higher")}
                  </strong>
                </span>
                <span>
                  Lower power{" "}
                  <strong>{metricWinnerLabel("powerWatts", "lower")}</strong>
                </span>
              </div>
            ) : null}
            {resultMode === "details" ? (
              <p
                className="build-benchmark-footnote"
                aria-label={`Build B ${comparison.right.guaranteedFailure ? "has a guaranteed capacity or model failure" : comparison.right.eligibility.eligible ? "is technically eligible" : comparison.right.eligibility.reason}. ${comparison.right.powerWatts === null ? "Power unavailable" : `Power ${formatNumber(comparison.right.powerWatts, 0)} watts`}, ${comparison.right.metrics === null ? "memory and thermal pressure unavailable" : `memory pressure ${formatNumber(comparison.right.metrics.memoryPressure * 100, 0)} percent, thermal pressure ${formatNumber(comparison.right.metrics.thermalPressure * 100, 0)} percent`}.`}
                title={comparison.right.eligibility.reason}
              >
                B ·{" "}
                {comparison.right.guaranteedFailure
                  ? "capacity fail"
                  : comparison.right.eligibility.eligible
                    ? "eligible"
                    : "ineligible"}{" "}
                ·{" "}
                {comparison.right.powerWatts === null
                  ? "—"
                  : `${formatNumber(comparison.right.powerWatts, 0)}W`}{" "}
                · MEM{" "}
                {comparison.right.metrics === null
                  ? "—"
                  : `${formatNumber(comparison.right.metrics.memoryPressure * 100, 0)}%`}{" "}
                · THERM{" "}
                {comparison.right.metrics === null
                  ? "—"
                  : `${formatNumber(comparison.right.metrics.thermalPressure * 100, 0)}%`}
              </p>
            ) : null}
          </div>
        ) : (
          <p className="build-optimization-note">
            Pick two builds, then run the same workload through both. The
            benchmark projects the existing engine metrics and never queues
            work.
          </p>
        )}
      </details>
      {!benchmarked ? (
        <OptimizationChallengesPanel
          state={state}
          trackingPreference={trackingPreference}
          onTrackingPreferenceChange={onTrackingPreferenceChange}
          onNavigate={onNavigate}
        />
      ) : null}
    </section>
  );
}

function InspectView({
  state,
  command,
  presets,
  onSavePreset,
  onLoadPreset,
  pendingDeleteId,
  deletedPreset,
  onRequestDelete,
  onCancelDelete,
  onConfirmDelete,
  onUndoDelete,
  supplemental,
  trackingPreference,
  onTrackingPreferenceChange,
  onNavigate,
  duelReturn,
}: {
  state: SimulationState;
  command: (command: SimulationCommand) => void;
  presets: readonly SavedPreset[];
  onSavePreset: () => void;
  onLoadPreset: (preset: SavedPreset) => void;
  pendingDeleteId: string | null;
  deletedPreset: DeletedPreset | null;
  onRequestDelete: (id: string) => void;
  onCancelDelete: () => void;
  onConfirmDelete: () => void;
  onUndoDelete: () => void;
  supplemental?: ReactNode;
  trackingPreference: ChallengeTrackingPreference;
  onTrackingPreferenceChange: (next: ChallengeTrackingPreference) => void;
  onNavigate?: (tab: "build" | "jobs" | "upgrades" | "inspect") => void;
  duelReturn?: ReactNode;
}) {
  return (
    <SurfacePager
      label="Inspect"
      headerAction={<InspectPriority state={state} />}
      headerActionMaxPage={3}
      pageAriaLabels={{
        // Keep the established assistive/automation name while the page's
        // visible label comes from BuildOptimizationPanel's explicit title.
        4: "Inspect section 5",
      }}
    >
      {state.career.runEnding ? <CausalPostmortem state={state} /> : null}
      <section className="panel" aria-labelledby="inspector-title">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Predicted ≠ observed</span>
            <h2 id="inspector-title">Configuration inspector</h2>
          </div>
          <button
            type="button"
            className="text-action"
            onClick={() =>
              command({ type: "CAPTURE_BASELINE", label: "Manual baseline" })
            }
          >
            Capture
          </button>
        </div>
        <InspectSignalBoard state={state} />
        {supplemental ? (
          <div className="inspect-supplemental">{supplemental}</div>
        ) : null}
      </section>

      <section className="panel metrics-panel" aria-labelledby="metrics-title">
        <div className="section-heading compact">
          <div>
            <span className="eyebrow">Exact accounting</span>
            <h2 id="metrics-title">Baseline comparison</h2>
          </div>
        </div>
        <details className="inspect-instrument-details">
          <summary>Open instrument gauges</summary>
          <div className="instrument-grid" aria-label="Live instrument gauges">
            <StatusGauge
              label="Memory pressure"
              value={state.metrics.memoryPressure * 100}
              display={`${formatNumber(state.metrics.memoryPressure * 100)}%`}
              tone={state.metrics.memoryPressure > 1 ? "failure" : "signal"}
            />
            <StatusGauge
              label="Thermal pressure"
              value={state.metrics.thermalPressure * 100}
              display={`${formatNumber(state.metrics.thermalPressure * 100)}%`}
              tone={state.metrics.thermalPressure > 1 ? "failure" : "warning"}
            />
            <StatusGauge
              label="Observability / evidence"
              value={state.metrics.observability * 100}
              display={`${formatNumber(state.metrics.observability * 100)}%`}
              tone="evidence"
            />
            <StatusGauge
              label="Predicted / observed divergence"
              value={Math.abs(
                state.metrics.predictedQuality - state.metrics.observedQuality,
              )}
              display={formatNumber(
                Math.abs(
                  state.metrics.predictedQuality -
                    state.metrics.observedQuality,
                ),
                2,
              )}
              tone="evidence"
            />
          </div>
        </details>
        <DecisionSummary decision={presentInspectDecision(state)} />
        <Comparison
          metrics={state.metrics}
          baseline={state.baselineMetrics}
          label={state.baselineLabel}
        />
      </section>

      <section className="panel" aria-labelledby="preset-title">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Player-authored preset</span>
            <h2 id="preset-title">Configurations</h2>
          </div>
          <button type="button" className="text-action" onClick={onSavePreset}>
            Save current
          </button>
        </div>
        {presets.length ? (
          <div className="preset-list">
            {presets.map((preset) => (
              <div className="preset-item" key={preset.id}>
                <div className="preset-row">
                  <button
                    type="button"
                    className="choice-card preset-load"
                    onClick={() => onLoadPreset(preset)}
                    aria-label={`Load ${preset.name}`}
                  >
                    <span>
                      <strong>{preset.name}</strong>
                      <small>
                        {getHardware(preset.hardwareId).name} ·{" "}
                        {
                          preset.slots.filter(
                            (slot) => getSlot(slot.slotId).type === "process",
                          ).length
                        }{" "}
                        process positions ·{" "}
                        {(() => {
                          const model = preset.slots
                            .flatMap((slot) =>
                              slot.moduleId ? [getModule(slot.moduleId)] : [],
                            )
                            .find((module) => module.role === "model");
                          return model?.name ?? "No model";
                        })()}
                      </small>
                    </span>
                    <span className="choice-stat">LOAD</span>
                  </button>
                  <button
                    type="button"
                    className="delete-action"
                    onClick={() => onRequestDelete(preset.id)}
                    aria-label={`Delete ${preset.name}`}
                  >
                    Delete
                  </button>
                </div>
                {pendingDeleteId === preset.id ? (
                  <div
                    className="delete-confirmation"
                    role="group"
                    aria-label={`Confirm deletion of ${preset.name}`}
                  >
                    <p>Delete {preset.name}? This removes its local copy.</p>
                    <button type="button" onClick={onCancelDelete}>
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="danger-action"
                      onClick={onConfirmDelete}
                    >
                      Confirm delete
                    </button>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        ) : (
          <p className="empty-state">
            No presets yet. Save a configuration before experimenting.
          </p>
        )}
        {deletedPreset ? (
          <div className="undo-banner" role="status">
            <span>{deletedPreset.preset.name} deleted from local presets.</span>
            <button type="button" onClick={onUndoDelete}>
              Undo delete
            </button>
          </div>
        ) : null}
      </section>

      <section className="panel" aria-labelledby="ledger-title">
        <div className="section-heading compact">
          <div>
            <span className="eyebrow">Causal signals</span>
            <h2 id="ledger-title">Recent event log</h2>
          </div>
        </div>
        <ol className="event-log">
          {[...state.ledger]
            .reverse()
            .slice(0, 12)
            .map((event) => (
              <li key={event.id} className={event.kind}>
                <span className="event-mark" aria-hidden="true" />
                <div>
                  <p>{event.message}</p>
                  {event.directCause ? (
                    <small>Direct cause: {event.directCause}</small>
                  ) : null}
                  {event.contributingCondition ? (
                    <small>Contributing: {event.contributingCondition}</small>
                  ) : null}
                  {event.causal ? (
                    <small>
                      Recorded causal evidence: {event.causal.directCauses[0]}
                    </small>
                  ) : null}
                </div>
              </li>
            ))}
        </ol>
      </section>

      <BuildOptimizationPanel
        label="Build Lab"
        state={state}
        presets={presets}
        command={command}
        trackingPreference={trackingPreference}
        onTrackingPreferenceChange={onTrackingPreferenceChange}
        onNavigate={onNavigate}
        duelReturn={duelReturn}
      />
    </SurfacePager>
  );
}

export function App() {
  const {
    state,
    command,
    commandBatch,
    hasDurablePersistenceFailure,
    workerResponseBoundaries,
    consumeWorkerResponseBoundariesThrough,
    lastDurableRequestId,
    saveRecoveryStatus,
    dismissSaveRecoveryStatus,
    timeSpeed,
    setTimeSpeed,
    offlineReturnHours,
    offlineAutomationEnabledOnReturn,
    offlineAutomationAppliedOnReturn,
  } = useSimulation();
  // CareerView is conditionally mounted by tab. Keep this unsubmitted schedule
  // at App scope so Worker ticks and tab visits cannot erase player edits.
  const careerScheduleDraft = useCareerScheduleDraft(
    state,
    lastDurableRequestId,
    hasDurablePersistenceFailure,
  );
  const [careerCompletionFeedback, setCareerCompletionFeedback] =
    useState<CareerCompletionFeedback | null>(null);
  const [returnBriefingDismissed, setReturnBriefingDismissed] = useState(false);
  const [tab, setTab] = useState<TabId>("build");
  const [selected, setSelected] = useState<PendingPlacement | null>(null);
  const [selectedStageId, setSelectedStageId] = useState("prepare");
  const [moduleDetail, setModuleDetail] = useState<ModuleDetail | null>(null);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [presets, setPresets] = useState<SavedPreset[]>(loadPresets);
  const [duelBuildLabReturn, setDuelBuildLabReturn] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [deletedPreset, setDeletedPreset] = useState<DeletedPreset | null>(
    null,
  );
  const [showTutorial, setShowTutorial] = useState(shouldShowTutorial);
  const [tutorialOpened, setTutorialOpened] = useState(shouldShowTutorial);
  const [tutorialBarrier, setTutorialBarrier] = useState(false);
  const [screenInfoOpen, setScreenInfoOpen] = useState(false);
  const screenInfoOriginRef = useRef<HTMLButtonElement>(null);
  const [usefulTarget, setUsefulTarget] = useState<string | null>(
    loadUsefulTarget,
  );
  const [investmentFocus, setInvestmentFocus] =
    useState<InvestmentFocusId | null>(loadInvestmentFocus);
  const [personalGoal, setPersonalGoal] = useState<PersonalGoalId | null>(
    loadPersonalGoal,
  );
  const [simultaneousGoalPin, setSimultaneousGoalPin] =
    useState<SimultaneousGoalPin | null>(loadSimultaneousGoalPin);
  const [challengeTracking, setChallengeTracking] =
    useState<ChallengeTrackingPreference>(loadChallengeTracking);
  const [reducedMotion, setReducedMotion] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  const updateChallengeTracking = useCallback(
    (next: ChallengeTrackingPreference) => {
      const safe: ChallengeTrackingPreference = {
        trackedChallengeId: isOptimizationChallengeId(next.trackedChallengeId)
          ? next.trackedChallengeId
          : null,
        recommendationsEnabled:
          typeof next.recommendationsEnabled === "boolean"
            ? next.recommendationsEnabled
            : true,
      };
      persistChallengeTracking(safe);
      setChallengeTracking(safe);
    },
    [],
  );
  const [progressTransition, setProgressTransition] =
    useState<ProgressTransition | null>(null);
  const [rewardCombo, setRewardCombo] = useState(0);
  const [pwaUpdate, setPwaUpdate] = useState<PwaUpdateAvailableDetail | null>(
    readInitialPwaUpdate,
  );
  const [workshopArtViewerOpen, setWorkshopArtViewerOpen] = useState(false);
  const progressToastTimerRef = useRef<number | null>(null);
  const progressStateRef = useRef<SimulationState | null>(null);
  const rewardComboRef = useRef(0);
  const workshopArtViewerOriginRef = useRef<HTMLElement | null>(null);

  const openWorkshopArtViewer = useCallback(() => {
    workshopArtViewerOriginRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setWorkshopArtViewerOpen(true);
  }, []);

  const closeWorkshopArtViewer = useCallback(() => {
    setWorkshopArtViewerOpen(false);
    const origin = workshopArtViewerOriginRef.current;
    workshopArtViewerOriginRef.current = null;
    requestAnimationFrame(() => {
      if (origin?.isConnected) origin.focus();
    });
  }, []);

  useEffect(() => {
    const onPwaUpdateState = (event: Event): void => {
      const detail = (event as CustomEvent<PwaUpdateAvailableDetail>).detail;
      if (
        !detail ||
        typeof detail.buildId !== "string" ||
        !["available", "activating", "failed"].includes(detail.status)
      )
        return;
      setPwaUpdate({
        ...detail,
        ...(detail.reason === "activation" || detail.reason === "save-pending"
          ? { reason: detail.reason }
          : {}),
      });
    };
    window.addEventListener(PWA_UPDATE_STATE_EVENT, onPwaUpdateState);
    return () =>
      window.removeEventListener(PWA_UPDATE_STATE_EVENT, onPwaUpdateState);
  }, []);

  const requestPwaUpdate = useCallback(() => {
    window.dispatchEvent(new Event(PWA_UPDATE_REQUEST_EVENT));
  }, []);

  // Keep a small layout hint for browser text zoom. Compact command decks stay
  // fixed at normal text; enlarged text gets an explicit bounded fallback for
  // dense contextual surfaces instead of clipping their last control.
  useEffect(() => {
    const root = document.documentElement;
    const updateTextScale = () => {
      const pixels = Number.parseFloat(getComputedStyle(root).fontSize);
      root.dataset.textScale = pixels > 16 ? "large" : "normal";
    };
    updateTextScale();
    const rootObserver = new MutationObserver(updateTextScale);
    rootObserver.observe(root, {
      attributes: true,
      attributeFilter: ["style"],
    });
    const documentObserver = new MutationObserver(updateTextScale);
    documentObserver.observe(document, { childList: true, subtree: true });
    let frame = 0;
    const watchComputedScale = () => {
      updateTextScale();
      frame = window.requestAnimationFrame(watchComputedScale);
    };
    frame = window.requestAnimationFrame(watchComputedScale);
    return () => {
      rootObserver.disconnect();
      documentObserver.disconnect();
      window.cancelAnimationFrame(frame);
      delete root.dataset.textScale;
    };
  }, []);
  const scrollRegionRef = useRef<HTMLDivElement>(null);
  const bottomNavRef = useRef<HTMLElement>(null);
  const bottomNavButtonRefs = useRef<
    Partial<Record<TabId, HTMLButtonElement | null>>
  >({});
  const [bottomNavOverflow, setBottomNavOverflow] = useState({
    left: false,
    right: false,
  });
  const headerSettingsRef = useRef<HTMLDetailsElement>(null);
  const helpOriginRef = useRef<HTMLElement | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const detailOriginRef = useRef<HTMLElement | null>(null);
  const placementOriginRef = useRef<HTMLElement | null>(null);
  const careerFeedbackTransactionsRef = useRef(
    createCareerFeedbackTransactionRegistry(),
  );
  const pendingRecoveredCareerFeedbackRef = useRef(
    new Map<number, CareerCompletionFeedback>(),
  );
  const tabScrollPositions = useRef<Record<TabId, number>>({
    build: 0,
    jobs: 0,
    career: 0,
    upgrades: 0,
    inspect: 0,
    research: 0,
    laboratory: 0,
    world: 0,
  });

  const updateBottomNavOverflow = useCallback(() => {
    const nav = bottomNavRef.current;
    if (!nav) return;
    const maxScrollLeft = Math.max(0, nav.scrollWidth - nav.clientWidth);
    const next = {
      left: nav.scrollLeft > 1,
      right: nav.scrollLeft < maxScrollLeft - 1,
    };
    setBottomNavOverflow((current) =>
      current.left === next.left && current.right === next.right
        ? current
        : next,
    );
  }, []);

  const revealActiveBottomNav = useCallback(() => {
    const nav = bottomNavRef.current;
    const button = bottomNavButtonRefs.current[tab];
    if (!nav || !button) return;
    const navBox = nav.getBoundingClientRect();
    const buttonBox = button.getBoundingClientRect();
    const maxScrollLeft = Math.max(0, nav.scrollWidth - nav.clientWidth);
    const endPadding =
      Number.parseFloat(getComputedStyle(nav).paddingRight) || 0;
    const maxRevealScrollLeft = Math.max(0, maxScrollLeft - endPadding);
    nav.scrollLeft = Math.min(nav.scrollLeft, maxRevealScrollLeft);
    if (buttonBox.left < navBox.left) {
      nav.scrollLeft += buttonBox.left - navBox.left;
    } else if (buttonBox.right > navBox.right) {
      nav.scrollLeft = Math.min(
        maxRevealScrollLeft,
        nav.scrollLeft + buttonBox.right - navBox.right,
      );
    }
  }, [tab]);

  useEffect(() => {
    const nav = bottomNavRef.current;
    if (!nav) return;
    let revealFrame: number | undefined;
    const stabilizeActiveReveal = () => {
      if (revealFrame !== undefined) window.cancelAnimationFrame(revealFrame);
      const startedAt = performance.now();
      const retry = () => {
        revealActiveBottomNav();
        updateBottomNavOverflow();
        if (performance.now() - startedAt < 250) {
          revealFrame = window.requestAnimationFrame(retry);
        } else {
          revealFrame = undefined;
        }
      };
      revealFrame = window.requestAnimationFrame(retry);
    };
    const handleResize = () => {
      updateBottomNavOverflow();
      stabilizeActiveReveal();
    };
    handleResize();
    nav.addEventListener("scroll", updateBottomNavOverflow, { passive: true });
    window.addEventListener("resize", handleResize);
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(nav);
    for (const button of Object.values(bottomNavButtonRefs.current)) {
      if (button) resizeObserver.observe(button);
    }
    return () => {
      nav.removeEventListener("scroll", updateBottomNavOverflow);
      window.removeEventListener("resize", handleResize);
      if (revealFrame !== undefined) window.cancelAnimationFrame(revealFrame);
      resizeObserver.disconnect();
    };
  }, [revealActiveBottomNav, updateBottomNavOverflow]);

  useLayoutEffect(() => {
    revealActiveBottomNav();
    updateBottomNavOverflow();
  }, [revealActiveBottomNav, updateBottomNavOverflow]);

  const clearCareerCompletionFeedbackForRequest = useCallback(
    (requestId: number) => {
      setCareerCompletionFeedback((current) =>
        current?.requestId === requestId ? null : current,
      );
    },
    [],
  );

  const runCareerEvening = useCallback(() => {
    const allocations = { ...careerScheduleDraft.draft };
    let requestId: number | null = null;
    const accepted = careerScheduleDraft.runScheduledEvening(
      commandBatch,
      (submittedRequestId) => {
        requestId = submittedRequestId;
      },
    );
    if (!accepted || requestId === null) return false;
    registerCareerFeedbackTransaction(careerFeedbackTransactionsRef.current, {
      kind: "scheduled-evening",
      allocations,
      requestId,
    });
    return true;
  }, [careerScheduleDraft, commandBatch]);

  const applySafeOfflinePolicyNow = useCallback(() => {
    const requestId = command({
      type: "APPLY_OFFLINE_POLICY",
      requestedHours: 4,
    });
    if (requestId === null) return;
    registerCareerFeedbackTransaction(careerFeedbackTransactionsRef.current, {
      kind: "safe-offline",
      requestId,
    });
  }, [command]);

  useEffect(() => {
    if (state.career.runEnding) {
      clearCareerFeedbackTransactions(careerFeedbackTransactionsRef.current);
      pendingRecoveredCareerFeedbackRef.current.clear();
      setCareerCompletionFeedback(null);
    } else {
      for (const boundary of workerResponseBoundaries) {
        const transaction = claimCareerFeedbackTransaction(
          careerFeedbackTransactionsRef.current,
          boundary.requestId,
        );

        const completedEvening =
          boundary.after.career.schedule.completedEvenings >
          boundary.before.career.schedule.completedEvenings;
        if (!completedEvening) {
          // A rejection/non-completion invalidates only this exact request;
          // previously completed request entries remain independently durable.
          if (transaction)
            invalidateCareerFeedbackTransaction(
              careerFeedbackTransactionsRef.current,
              boundary.requestId,
            );
          clearCareerCompletionFeedbackForRequest(boundary.requestId);
          continue;
        }

        const projection = transaction
          ? transaction.kind === "scheduled-evening"
            ? projectCareerEvening(boundary.before, transaction.allocations)
            : offlineCareerCompletionProjection(boundary.before, boundary.after)
          : offlineCareerCompletionProjection(boundary.before, boundary.after);
        if (!projection) {
          if (transaction)
            invalidateCareerFeedbackTransaction(
              careerFeedbackTransactionsRef.current,
              boundary.requestId,
            );
          clearCareerCompletionFeedbackForRequest(boundary.requestId);
          continue;
        }

        const feedback: CareerCompletionFeedback = {
          requestId: boundary.requestId,
          evening: boundary.after.career.schedule.completedEvenings,
          projection,
          nextDecision: nextCareerDecision(boundary.after),
          origin: transaction ? "career-action" : "offline-return",
        };
        if (transaction) {
          completeCareerFeedbackTransaction(transaction, feedback);
        } else {
          // A response can arrive in the same React batch as a policy save or
          // a later zero-hour apply. The durable boundary still proves that an
          // offline evening completed, so retain its recap until the same
          // durable acknowledgement watermark used by registered actions.
          pendingRecoveredCareerFeedbackRef.current.set(
            feedback.requestId,
            feedback,
          );
        }
      }

      const recoveredFeedback: CareerCompletionFeedback[] = [];
      for (const [requestId, feedback] of [
        ...pendingRecoveredCareerFeedbackRef.current.entries(),
      ]) {
        if (requestId > lastDurableRequestId) continue;
        pendingRecoveredCareerFeedbackRef.current.delete(requestId);
        recoveredFeedback.push(feedback);
      }
      const completed = [
        ...drainDurablyAcknowledgedCareerFeedback(
          careerFeedbackTransactionsRef.current,
          lastDurableRequestId,
        ),
        ...recoveredFeedback,
      ];
      if (completed.length > 0) {
        const latest = completed.reduce((current, candidate) =>
          candidate.requestId > current.requestId ? candidate : current,
        );
        setCareerCompletionFeedback((current) =>
          current !== null && current.requestId > latest.requestId
            ? current
            : latest,
        );
      }
    }

    const lastBoundary = workerResponseBoundaries.at(-1);
    if (lastBoundary)
      consumeWorkerResponseBoundariesThrough(lastBoundary.requestId);
  }, [
    clearCareerCompletionFeedbackForRequest,
    consumeWorkerResponseBoundariesThrough,
    lastDurableRequestId,
    state.career.runEnding,
    workerResponseBoundaries,
  ]);

  useEffect(() => {
    setCareerCompletionFeedback((current) =>
      current && state.career.schedule.completedEvenings < current.evening
        ? null
        : current,
    );
  }, [state.career.schedule.completedEvenings]);

  useEffect(() => {
    if (
      careerCompletionFeedback?.origin === "offline-return" &&
      tab === "build"
    )
      setReturnBriefingDismissed(false);
  }, [
    careerCompletionFeedback?.origin,
    careerCompletionFeedback?.requestId,
    tab,
  ]);

  // The return card belongs to the startup Build surface. A normal navigation
  // choice dismisses it so existing destinations remain immediately usable.
  useEffect(() => {
    if (tab !== "build") setReturnBriefingDismissed(true);
  }, [tab]);

  useEffect(() => {
    const previous = progressStateRef.current;
    progressStateRef.current = state;
    if (!previous) return;
    let latest: ProgressTransition | null = null;
    const transitions = selectProgressTransitions(previous, state);
    if (transitions.length > 0) latest = transitions.at(-1) ?? latest;
    if (!latest) return;
    const nextCombo = nextRewardChain(rewardComboRef.current, latest);
    rewardComboRef.current = nextCombo;
    setRewardCombo(nextCombo);
    setProgressTransition(latest);
    if (progressToastTimerRef.current !== null)
      window.clearTimeout(progressToastTimerRef.current);
    progressToastTimerRef.current = window.setTimeout(() => {
      setProgressTransition((current) =>
        current?.key === latest?.key ? null : current,
      );
      progressToastTimerRef.current = null;
    }, 4200);
  }, [state]);

  useEffect(
    () => () => {
      if (progressToastTimerRef.current !== null)
        window.clearTimeout(progressToastTimerRef.current);
    },
    [],
  );

  const clearPlacement = useCallback((restoreFocus = false) => {
    const origin = placementOriginRef.current;
    placementOriginRef.current = null;
    setSelected(null);
    setDrag(null);
    dragRef.current = null;
    if (!restoreFocus || !origin) return;
    requestAnimationFrame(() => {
      if (origin.isConnected) origin.focus();
    });
  }, []);

  const closeDetails = useCallback(() => {
    detailOriginRef.current = null;
    setModuleDetail(null);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    persistUsefulTarget(usefulTarget);
  }, [usefulTarget]);

  useEffect(() => {
    persistInvestmentFocus(investmentFocus);
  }, [investmentFocus]);

  useEffect(() => {
    persistPersonalGoal(personalGoal);
  }, [personalGoal]);

  useEffect(() => {
    persistSimultaneousGoalPin(simultaneousGoalPin);
  }, [simultaneousGoalPin]);

  useEffect(() => {
    if (!usefulTarget || !state.ownedModuleIds.includes(usefulTarget)) return;
    const next = modules
      .filter(
        (item) =>
          item.purchaseCost > 0 && !state.ownedModuleIds.includes(item.id),
      )
      .sort((left, right) => left.purchaseCost - right.purchaseCost)[0];
    setUsefulTarget(next?.id ?? null);
  }, [state.ownedModuleIds, usefulTarget]);

  useEffect(() => {
    if (!selected) return;
    const module = modules.find((item) => item.id === selected.moduleId);
    const compatible = module
      ? compatiblePositionCount(state, selected) > 0
      : false;
    if (!module || !state.ownedModuleIds.includes(module.id) || !compatible) {
      clearPlacement();
    }
  }, [clearPlacement, selected, state]);

  useEffect(() => {
    if (state.slots.some((slot) => slot.slotId === selectedStageId)) return;
    const nextStage = state.slots.find(
      (slot) => getSlot(slot.slotId).type === "process",
    );
    setSelectedStageId(
      nextStage?.slotId ?? state.slots[0]?.slotId ?? "prepare",
    );
  }, [selectedStageId, state.slots]);

  useEffect(() => {
    if (!selected) return;
    const cancelPlacement = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      clearPlacement(true);
    };
    document.addEventListener("keydown", cancelPlacement);
    return () => document.removeEventListener("keydown", cancelPlacement);
  }, [clearPlacement, selected]);

  const selectedName = useMemo(
    () => (selected ? getModule(selected.moduleId).name : null),
    [selected],
  );
  const onboarding = selectFirstSessionPresentation(
    state,
    selected?.moduleId ?? null,
  );

  useEffect(() => {
    if (!simultaneousGoalPin || onboarding.active) return;
    const reconciled = reconcileSimultaneousGoalPin(
      state,
      personalGoal,
      timeSpeed,
      simultaneousGoalPin,
      onboarding.active,
      investmentFocus,
    );
    if (reconciled !== simultaneousGoalPin) setSimultaneousGoalPin(null);
  }, [
    investmentFocus,
    onboarding.active,
    personalGoal,
    simultaneousGoalPin,
    state,
    timeSpeed,
  ]);

  const switchTab = (next: TabId, preservePlacement = false) => {
    const region = scrollRegionRef.current;
    if (region) tabScrollPositions.current[tab] = region.scrollTop;
    // The first-run guide is contextual to the opening Build deck. Moving to a
    // different destination closes the visual veil so its disclosures cannot
    // intercept that destination's primary actions. Explicit Help reopenings
    // remain blocking until Dismiss/Escape is used.
    if (tutorialOpened && !tutorialBarrier && next !== tab) dismissTutorial();
    closeDetails();
    setScreenInfoOpen(false);
    // A first-session handoff deliberately stays on Upgrades. Keep its
    // pending placement when the player chooses Build from the primary rail;
    // leaving for any other destination still cancels the transient mode.
    if (next !== "build" || (!preservePlacement && selected === null)) {
      clearPlacement();
    }
    setTab(next);
    requestAnimationFrame(() => {
      scrollRegionRef.current?.scrollTo({
        top: tabScrollPositions.current[next],
        behavior: "auto",
      });
    });
  };

  const openDuelBuildLab = () => {
    setDuelBuildLabReturn(true);
    switchTab("inspect");
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document
          .querySelector<HTMLButtonElement>(
            'button[aria-label="Inspect section 5"]',
          )
          ?.click();
      });
    });
  };

  const returnToDuelPrep = () => {
    setDuelBuildLabReturn(false);
    switchTab("career");
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document
          .querySelector<HTMLButtonElement>(
            'button[aria-label="Career section 10"]',
          )
          ?.click();
        requestAnimationFrame(() => {
          const summary = document.querySelector<HTMLElement>(
            'summary[aria-label="Show Rival duels"]',
          );
          if (summary && !summary.parentElement?.hasAttribute("open"))
            summary.click();
        });
      });
    });
  };

  const dismissReturnBriefing = () => {
    setReturnBriefingDismissed(true);
    setCareerCompletionFeedback((current) =>
      current?.origin === "offline-return" ? null : current,
    );
  };

  const openReturnCareer = () => {
    setReturnBriefingDismissed(true);
    setShowTutorial(false);
    setTutorialOpened(false);
    setTutorialBarrier(false);
    setCareerCompletionFeedback((current) =>
      current?.origin === "offline-return" ? null : current,
    );
    switchTab("career");
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const policyTab = document.querySelector<HTMLElement>(
          'button[aria-label="Career section 7"]',
        );
        if (policyTab) policyTab.click();
        requestAnimationFrame(() => {
          const summary = document.querySelector<HTMLElement>(
            'summary[aria-label="Show Safe freelance-only automation"]',
          );
          if (!summary) return;
          const disclosure = summary.parentElement;
          if (disclosure && !disclosure.hasAttribute("open")) summary.click();
          summary.scrollIntoView({ block: "start", behavior: "auto" });
        });
      });
    });
  };

  const openReturnUpgrades = () => {
    setReturnBriefingDismissed(true);
    setShowTutorial(false);
    setTutorialOpened(false);
    setCareerCompletionFeedback((current) =>
      current?.origin === "offline-return" ? null : current,
    );
    switchTab("upgrades");
  };

  const onOpenDetails = (moduleId: string, fromSlotId?: string) => {
    if (!modules.some((module) => module.id === moduleId)) return;
    if (fromSlotId) setSelectedStageId(fromSlotId);
    detailOriginRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setModuleDetail({ moduleId, fromSlotId });
  };

  const selectStage = (slotId: string) => {
    setSelectedStageId(slotId);
    // A stage-specific Details surface owns remove/bypass. Do not leave it
    // actionable after the player has selected another rail position.
    setModuleDetail((current) =>
      current?.fromSlotId && current.fromSlotId !== slotId ? null : current,
    );
  };

  const beginPlacement = (moduleId: string, fromSlotId?: string) => {
    if (!state.ownedModuleIds.includes(moduleId)) return;
    if (fromSlotId) setSelectedStageId(fromSlotId);
    placementOriginRef.current =
      detailOriginRef.current ??
      (document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null);
    detailOriginRef.current = null;
    setModuleDetail(null);
    setSelected({ moduleId, fromSlotId });
  };

  const onInstall = (slotId: string) => {
    if (!selected) return;
    command({
      type: "PLACE_MODULE",
      moduleId: selected.moduleId,
      slotId,
      fromSlotId: selected.fromSlotId,
    });
    clearPlacement();
    setModuleDetail(null);
  };

  const onDragStart = (
    event: ReactPointerEvent,
    moduleId: string,
    fromSlotId?: string,
  ) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (!state.ownedModuleIds.includes(moduleId)) return;
    detailOriginRef.current = null;
    placementOriginRef.current =
      event.currentTarget instanceof HTMLElement ? event.currentTarget : null;
    const allowHorizontalPan =
      event.pointerType === "touch" &&
      fromSlotId === undefined &&
      event.currentTarget.closest(".module-library") !== null;
    if (!allowHorizontalPan)
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Synthetic and assistive pointer events may not own a browser capture;
        // the document-level move/up handlers still provide safe placement.
      }
    const nextDrag = {
      moduleId,
      fromSlotId,
      allowHorizontalPan,
      x: event.clientX,
      y: event.clientY,
      originX: event.clientX,
      originY: event.clientY,
      active: false,
    };
    dragRef.current = nextDrag;
    setDrag(nextDrag);
  };

  const onPointerMove = (event: ReactPointerEvent) => {
    const currentDrag = dragRef.current;
    if (!currentDrag) return;
    const deltaX = event.clientX - currentDrag.originX;
    const deltaY = event.clientY - currentDrag.originY;
    const distance = Math.hypot(deltaX, deltaY);
    if (!currentDrag.active && distance < 8) return;
    if (
      !currentDrag.active &&
      currentDrag.allowHorizontalPan &&
      Math.abs(deltaX) > Math.abs(deltaY)
    ) {
      // The library is a scrollable touch drawer. A horizontal swipe must pan
      // it rather than becoming an accidental placement transaction.
      dragRef.current = null;
      setDrag(null);
      return;
    }
    if (!currentDrag.active) {
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Continue with the app-level capture handlers when capture is absent.
      }
      beginPlacement(currentDrag.moduleId, currentDrag.fromSlotId);
    }
    event.preventDefault();
    const nextDrag = {
      ...currentDrag,
      x: event.clientX,
      y: event.clientY,
      dropSlotId: slotAtPoint(event.clientX, event.clientY),
      active: true,
    };
    dragRef.current = nextDrag;
    setDrag(nextDrag);
  };

  const onPointerUp = (event: ReactPointerEvent) => {
    const currentDrag = dragRef.current;
    if (!currentDrag) return;
    if (!currentDrag.active) {
      dragRef.current = null;
      setDrag(null);
      return;
    }
    event.preventDefault();
    const slotId =
      currentDrag.dropSlotId ?? slotAtPoint(event.clientX, event.clientY);
    if (slotId) {
      command({
        type: "PLACE_MODULE",
        moduleId: currentDrag.moduleId,
        slotId,
        fromSlotId: currentDrag.fromSlotId,
      });
    }
    clearPlacement();
    setModuleDetail(null);
  };

  const onPointerCancel = () => {
    if (dragRef.current?.active) clearPlacement();
    else {
      dragRef.current = null;
      setDrag(null);
    }
  };

  const savePreset = () => {
    const preset: SavedPreset = {
      id: `${Date.now()}`,
      name: `Preset ${presets.length + 1}`,
      slots: state.slots,
      hardwareId: state.hardwareId,
      workloadId: state.workloadId,
      branchEnabled: state.branchEnabled,
      computeAllocation: state.computeAllocation,
      memoryReserve: state.memoryReserve,
      activeExpansionId: state.activeExpansionId,
      modelTierId: state.career.activeModelTierId,
      quantization: state.career.quantization,
      careerSpecialization: state.career.specialization,
    };
    const next = [preset, ...presets].slice(0, 6);
    if (persistPresets(next)) {
      setPresets(next);
      setDeletedPreset(null);
    }
  };

  const dismissTutorial = () => {
    try {
      localStorage.setItem(TUTORIAL_KEY, "true");
    } catch {
      // The tutorial still closes for this session when storage is unavailable.
    }
    setShowTutorial(false);
    setTutorialOpened(false);
    const origin = helpOriginRef.current;
    helpOriginRef.current = null;
    if (origin)
      requestAnimationFrame(() => {
        if (origin.isConnected) origin.focus();
      });
  };

  const openQuickStart = () => {
    setScreenInfoOpen(false);
    helpOriginRef.current =
      headerSettingsRef.current?.querySelector<HTMLElement>("summary") ?? null;
    headerSettingsRef.current?.removeAttribute("open");
    setTutorialOpened(true);
    setShowTutorial(true);
    setTutorialBarrier(true);
  };

  const requestPresetDelete = (id: string) => {
    setPendingDeleteId(id);
  };

  const confirmPresetDelete = () => {
    if (!pendingDeleteId) return;
    const index = presets.findIndex((preset) => preset.id === pendingDeleteId);
    if (index < 0) {
      setPendingDeleteId(null);
      return;
    }
    const preset = presets[index];
    if (!preset) return;
    const next = presets.filter((item) => item.id !== pendingDeleteId);
    if (persistPresets(next)) {
      setPresets(next);
      const routing = state.autoRouting;
      if (routing?.presets.some((item) => item.id === pendingDeleteId)) {
        const remaining = routing.presets.filter(
          (item) => item.id !== pendingDeleteId,
        );
        command({
          type: "SET_AUTO_ROUTING",
          enabled: routing.enabled && remaining.length > 0,
          strategy: routing.strategy,
          presets: remaining,
        });
      }
      setDeletedPreset({ preset, index });
      setPendingDeleteId(null);
    }
  };

  const undoPresetDelete = () => {
    if (!deletedPreset) return;
    const next = [...presets];
    next.splice(
      Math.min(deletedPreset.index, next.length),
      0,
      deletedPreset.preset,
    );
    const bounded = next.slice(0, 6);
    if (persistPresets(bounded)) {
      setPresets(bounded);
      setDeletedPreset(null);
    }
  };

  const loadPreset = (preset: SavedPreset) => {
    const commands: SimulationCommand[] = [
      { type: "EQUIP_HARDWARE", hardwareId: preset.hardwareId },
    ];
    for (const slotId of [
      "prepare",
      "runtime",
      "verify",
      "process-4",
      "process-5",
      "process-6",
    ])
      commands.push({ type: "REMOVE_MODULE", slotId });
    commands.push({
      type: "SET_EXPANSION_ACTIVE",
      active: preset.activeExpansionId !== null,
    });
    for (const slot of preset.slots)
      if (slot.moduleId)
        commands.push({
          type: "PLACE_MODULE",
          moduleId: slot.moduleId,
          slotId: slot.slotId,
        });
    commands.push({
      type: "SET_WORKLOAD",
      workloadId: preset.workloadId,
    });
    commands.push({
      type: "SET_COMPUTE_ALLOCATION",
      percent: preset.computeAllocation,
    });
    commands.push({
      type: "SET_MEMORY_RESERVE",
      percent: preset.memoryReserve,
    });
    if (state.branchEnabled !== preset.branchEnabled)
      commands.push({ type: "TOGGLE_BRANCH" });
    commandBatch(commands);
    clearPlacement();
    closeDetails();
    setScreenInfoOpen(false);
    setTab("build");
  };

  const secondaryControls = (
    <SecondaryControls
      state={state}
      timeSpeed={timeSpeed}
      onTimeSpeedChange={setTimeSpeed}
    />
  );
  const duelReturn = duelBuildLabReturn ? (
    <section
      className="inspect-duel-return"
      aria-label="Rival duel build return"
      data-testid="duel-build-lab-return"
    >
      <div>
        <span className="eyebrow">Duel prep</span>
        <strong>
          Test the next configuration, then return to the match board.
        </strong>
      </div>
      <button
        type="button"
        className="secondary-action"
        onClick={returnToDuelPrep}
        data-testid="return-to-duels"
      >
        Return to Rival Duels
      </button>
    </section>
  ) : null;
  const inspectSupplemental = (
    <>
      <UpgradeFeedback state={state} />
      {secondaryControls}
    </>
  );
  const returnFeedback =
    careerCompletionFeedback?.origin === "offline-return"
      ? careerCompletionFeedback
      : null;
  const showReturnBriefing =
    !returnBriefingDismissed &&
    offlineReturnHours >= MIN_RETURN_BRIEFING_HOURS &&
    (returnFeedback !== null ||
      !offlineAutomationEnabledOnReturn ||
      offlineAutomationAppliedOnReturn);
  const progressionNav = selectProgressionDisclosure(state);
  const visualWorldStage = selectWorkshopStage(state);
  const compactNav = state.firstSession.step !== "complete";
  const lockedNavIds = new Set<TabId>(
    (["research", "laboratory", "world"] as const).filter((id) =>
      progressionNav.features.some(
        (feature) => feature.id === id && feature.status === "locked",
      ),
    ),
  );

  return (
    <div
      className={`app-shell minimal-copy world-stage-${visualWorldStage.id} ${reducedMotion ? "motion-reduced" : ""} ${drag?.active ? "dragging" : ""} ${showReturnBriefing ? "has-return-briefing" : ""}`}
      onPointerMoveCapture={onPointerMove}
      onPointerUpCapture={onPointerUp}
      onPointerCancelCapture={onPointerCancel}
    >
      <a className="skip-link" href="#main-content">
        Skip to controls
      </a>
      {saveRecoveryStatus ? (
        <div className="global-notice-layer" aria-label="Game notices">
          <SaveRecoveryNotice
            status={saveRecoveryStatus}
            onDismiss={dismissSaveRecoveryStatus}
          />
        </div>
      ) : null}
      {pwaUpdate ? (
        <PwaUpdateNotice
          state={pwaUpdate}
          onUpdate={requestPwaUpdate}
          compact
        />
      ) : null}
      <div className="app-scroll-region" ref={scrollRegionRef}>
        <header className="app-header">
          <div className="brand-row">
            <div>
              <span className="brand-kicker">GOLDILOCKS // HOME LAB</span>
              <h1>Goldilocks Engine</h1>
            </div>
            <div className="header-actions">
              <button
                ref={screenInfoOriginRef}
                type="button"
                className="screen-info-trigger"
                aria-label="Open contextual info"
                title={`${screenInfoLabels[tab]} info`}
                aria-expanded={screenInfoOpen}
                aria-controls="screen-info-dialog"
                onClick={() => setScreenInfoOpen(true)}
              >
                ⓘ
              </button>
              <details className="header-settings" ref={headerSettingsRef}>
                <summary aria-label="Help and motion settings">
                  <DecorativeGlyph>settings</DecorativeGlyph>
                </summary>
                <div className="header-settings-panel">
                  <button
                    type="button"
                    className="help-toggle"
                    aria-label="Help / Quick start"
                    aria-expanded={showTutorial}
                    aria-controls="quick-start-title"
                    onClick={openQuickStart}
                  >
                    Open quick start
                  </button>
                  <div className="animation-control">
                    <button
                      type="button"
                      className="motion-toggle"
                      aria-label={
                        reducedMotion ? "Animations off" : "Animations on"
                      }
                      aria-pressed={reducedMotion}
                      onClick={() => setReducedMotion((value) => !value)}
                    >
                      {reducedMotion ? "Motion off" : "Motion on"}
                    </button>
                    <small>Visual only; simulation time is unchanged.</small>
                  </div>
                </div>
              </details>
            </div>
          </div>
          <ResourceStrip
            state={state}
            rewardKey={
              progressTransition?.kind === "settlement" &&
              progressTransition.netChange > 0
                ? progressTransition.key
                : null
            }
          />
          <ProgressToast
            transition={progressTransition}
            reducedMotion={reducedMotion}
            deliveryChain={rewardCombo}
          />
          <RewardCashFlight
            transition={progressTransition}
            reducedMotion={reducedMotion}
          />
          <OptimizationChallengeAwardToast state={state} />
          <OpportunityDock
            state={state}
            command={command}
            reducedMotion={reducedMotion}
          />
        </header>

        <main id="main-content" className={`main-content ${tab}-content`}>
          {screenInfoOpen ? (
            <div id="screen-info-dialog">
              <ScreenInfo
                tab={tab}
                state={state}
                onboarding={onboarding}
                onClose={() => setScreenInfoOpen(false)}
                returnFocus={screenInfoOriginRef}
              />
            </div>
          ) : null}
          {showReturnBriefing ? (
            <ReturnBriefing
              state={state}
              feedback={returnFeedback}
              offlineReturnHours={offlineReturnHours}
              offlineAutomationEnabled={offlineAutomationEnabledOnReturn}
              personalGoalId={personalGoal}
              timeSpeed={timeSpeed}
              onDismiss={dismissReturnBriefing}
              onOpenCareer={openReturnCareer}
              onOpenUpgrades={openReturnUpgrades}
            />
          ) : null}
          {tab !== "build" && tab !== "inspect" ? secondaryControls : null}
          {tab !== "build" && tab !== "inspect" ? (
            <FirstSessionGuide presentation={onboarding} currentTab={tab} />
          ) : null}
          {tab !== "inspect" ? <UpgradeFeedback state={state} /> : null}

          {tab === "build" ? (
            <BuildView
              state={state}
              command={command}
              onboarding={onboarding}
              investmentFocus={investmentFocus}
              personalGoal={personalGoal}
              simultaneousGoalPin={simultaneousGoalPin}
              onSimultaneousGoalPinChange={setSimultaneousGoalPin}
              selected={selected}
              selectedStageId={selectedStageId}
              detail={moduleDetail}
              onSelectStage={selectStage}
              onOpenDetails={onOpenDetails}
              onCloseDetails={closeDetails}
              onBeginPlacement={beginPlacement}
              onCancelPlacement={() => clearPlacement(true)}
              onDragStart={onDragStart}
              onInstall={onInstall}
              onOpenArtwork={openWorkshopArtViewer}
              reducedMotion={reducedMotion}
              timeSpeed={timeSpeed}
              secondaryControls={secondaryControls}
              workshopFeedbackKey={
                progressTransition?.kind === "settlement" ||
                progressTransition?.kind === "upgrade"
                  ? progressTransition.key
                  : null
              }
              workshopFeedbackKind={
                progressTransition?.kind === "settlement" ||
                progressTransition?.kind === "upgrade"
                  ? progressTransition.kind
                  : null
              }
              workshopFeedbackPhase={
                progressTransition?.kind === "upgrade"
                  ? progressTransition.phase
                  : null
              }
              trackingPreference={challengeTracking}
              onTrackingPreferenceChange={updateChallengeTracking}
            />
          ) : tab === "jobs" ? (
            <JobsView
              state={state}
              command={command}
              commandBatch={commandBatch}
              presets={presets}
              reducedMotion={reducedMotion}
              usefulTarget={usefulTarget}
              onUsefulTargetChange={setUsefulTarget}
              investmentFocus={investmentFocus}
              personalGoal={personalGoal}
              onPersonalGoalChange={setPersonalGoal}
              timeSpeed={timeSpeed}
              onboarding={onboarding}
              trackingPreference={challengeTracking}
              onTrackingPreferenceChange={updateChallengeTracking}
              freshSettlementKey={
                progressTransition?.kind === "settlement"
                  ? progressTransition.key
                  : null
              }
            />
          ) : tab === "career" ? (
            <CareerView
              state={state}
              command={command}
              commandBatch={commandBatch}
              scheduleDraft={careerScheduleDraft.draft}
              scheduledDraftHours={careerScheduleDraft.scheduledHours}
              onScheduleDraftChange={careerScheduleDraft.setRouteHours}
              hasDurablePersistenceFailure={hasDurablePersistenceFailure}
              isRunBlocked={careerScheduleDraft.isRunBlocked}
              onRunScheduledEvening={runCareerEvening}
              onApplySafeOfflinePolicyNow={applySafeOfflinePolicyNow}
              completionFeedback={careerCompletionFeedback}
              personalGoalId={personalGoal}
              duelPresets={presets.map((preset) => ({
                id: preset.id,
                name: preset.name,
                build: buildSnapshotFromPreset(state, preset),
              }))}
              onOpenDuelBuildLab={openDuelBuildLab}
            />
          ) : tab === "upgrades" ? (
            <UpgradesView
              state={state}
              command={command}
              onboarding={onboarding}
              pendingPlacementModuleId={selected?.moduleId ?? null}
              investmentFocus={investmentFocus}
              onInvestmentFocusChange={setInvestmentFocus}
              personalGoal={personalGoal}
              onPersonalGoalChange={setPersonalGoal}
              timeSpeed={timeSpeed}
              trackingPreference={challengeTracking}
              onTrackingPreferenceChange={updateChallengeTracking}
              purchaseFeedbackKey={
                progressTransition?.kind === "upgrade" &&
                progressTransition.phase === "purchase"
                  ? progressTransition.key
                  : null
              }
              onChooseModule={(moduleId) => {
                const equippedSlot = state.slots.find(
                  (slot) => slot.moduleId === moduleId,
                );
                beginPlacement(moduleId, equippedSlot?.slotId);
                // The first-session handoff intentionally leaves the player on
                // Upgrades: they choose when to switch to Build, preserving the
                // current scroll position and any in-progress comparison.
                if (
                  onboarding.active &&
                  moduleId === onboarding.recommendedModuleId
                )
                  return;
                switchTab("build", true);
              }}
            />
          ) : tab === "research" ? (
            <ResearchView state={state} command={command} />
          ) : tab === "laboratory" ? (
            <LaboratoryView state={state} command={command} />
          ) : tab === "world" ? (
            <WorldView state={state} command={command} />
          ) : (
            <InspectView
              state={state}
              command={command}
              presets={presets}
              onSavePreset={savePreset}
              onLoadPreset={loadPreset}
              pendingDeleteId={pendingDeleteId}
              deletedPreset={deletedPreset}
              onRequestDelete={requestPresetDelete}
              onCancelDelete={() => setPendingDeleteId(null)}
              onConfirmDelete={confirmPresetDelete}
              onUndoDelete={undoPresetDelete}
              supplemental={inspectSupplemental}
              duelReturn={duelReturn}
              trackingPreference={challengeTracking}
              onTrackingPreferenceChange={updateChallengeTracking}
              onNavigate={(next) => switchTab(next)}
            />
          )}
          {showTutorial ? (
            <div
              className={`quick-start-host ${tutorialOpened ? "quick-start-host-open" : "quick-start-host-deferred"}${tutorialBarrier ? " quick-start-host-blocking" : ""}`}
            >
              {tutorialOpened ? (
                <div className="quick-start-backdrop" aria-hidden="true" />
              ) : null}
              <QuickStart
                onDismiss={dismissTutorial}
                open={tutorialOpened}
                modal={tutorialBarrier}
                returnFocus={helpOriginRef}
              />
            </div>
          ) : null}
        </main>
      </div>

      {workshopArtViewerOpen ? (
        <WorkshopArtViewer
          state={state}
          onClose={closeWorkshopArtViewer}
          feedbackKey={
            progressTransition?.kind === "settlement" ||
            progressTransition?.kind === "upgrade"
              ? progressTransition.key
              : null
          }
          feedbackKind={
            progressTransition?.kind === "settlement" ||
            progressTransition?.kind === "upgrade"
              ? progressTransition.kind
              : null
          }
          feedbackPhase={
            progressTransition?.kind === "upgrade"
              ? progressTransition.phase
              : null
          }
        />
      ) : null}

      <span id="primary-nav-overflow-hint" className="visually-hidden">
        The eight primary destinations stay in a stable order. On narrow
        screens, swipe the navigation strip horizontally to reveal every tab.
      </span>
      <nav
        ref={bottomNavRef}
        className={`bottom-nav${bottomNavOverflow.left ? " has-left-overflow" : ""}${bottomNavOverflow.right ? " has-right-overflow" : ""}`}
        data-progression-mode={compactNav ? "starter" : "open"}
        aria-label="Primary"
        aria-describedby={
          bottomNavOverflow.left || bottomNavOverflow.right
            ? "primary-nav-overflow-hint"
            : undefined
        }
        onScroll={updateBottomNavOverflow}
      >
        {navigationItems.map(([id, icon, label, shortLabel]) => (
          <button
            type="button"
            key={id}
            ref={(element) => {
              bottomNavButtonRefs.current[id] = element;
            }}
            className={tab === id ? "active" : ""}
            data-nav-preview={
              compactNav && lockedNavIds.has(id) ? "true" : undefined
            }
            aria-current={tab === id ? "page" : undefined}
            aria-label={label}
            title={
              compactNav && lockedNavIds.has(id)
                ? `${label} · locked preview`
                : label
            }
            onClick={() => switchTab(id, id === "build" && selected !== null)}
          >
            <DecorativeGlyph>{icon}</DecorativeGlyph>
            <span className="tab-label">{shortLabel}</span>
            {id === "build" && selectedName ? <small>1 pending</small> : null}
          </button>
        ))}
        <span
          className="bottom-nav-overflow-indicator bottom-nav-overflow-left"
          aria-hidden="true"
        >
          ‹
        </span>
        <span
          className="bottom-nav-overflow-indicator bottom-nav-overflow-right"
          aria-hidden="true"
        >
          ›
        </span>
      </nav>

      {drag?.active ? (
        <div
          className="drag-ghost"
          style={{ left: drag.x, top: drag.y }}
          aria-hidden="true"
        >
          {getModule(drag.moduleId).shortName}
        </div>
      ) : null}
    </div>
  );
}
