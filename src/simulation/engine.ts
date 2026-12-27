import {
  bedroomCareerRoutes,
  findHardware,
  findLocalModelTier,
  findModule,
  findPipelineExpansion,
  findSlot,
  findWorkload,
  getHardware,
  getLocalModelTier,
  getModule,
  getWorkload,
  hardware,
  localModelTiers,
  modules,
  pipelineExpansions,
  slots,
  starterSlots,
  starterModuleIds,
  STARTER_HARDWARE_ID,
  workloads,
} from "./catalog";
import { nextRandom, normalizeSeed } from "./rng";
import { findResearcher, findResearchProject } from "./researchCatalog";
import {
  creatorCoverageFit,
  findCreator,
  findNarrativeTemplate,
  findTool,
  narrativeTemplates,
} from "./hypeFearCatalog";
import {
  appendDoomFeed,
  createInitialHypeFearState,
  createNarrativeInstance,
  hypeFearRecognition,
  isHypeFearStateShapeValid,
  resolveNarrative,
  MAX_ATTENTION,
  MAX_EXPECTATION_DEBT,
  MAX_FEAR,
  MAX_TOOL_SWITCHING_PANIC,
  type HypeFearContext,
} from "./hypeFear";
import {
  createInitialResearchState,
  isResearchStateShapeValid,
  MAX_FIRST_PRINCIPLES_USES,
  researchEstimate,
  researchInspectReveals,
  researchProjectRequirements,
  researchRecognition,
  researchTeamChemistry,
  resolveResearchOutcome,
  type ResearchContext,
} from "./research";
import {
  createInitialLaboratoryState,
  isLaboratoryStateShapeValid,
  laboratoryEntryReadiness,
  laboratoryReproducibilityScore,
  laboratoryRunDuration,
  laboratoryRunOutcome,
  laboratoryScenarioUnlocks,
  laboratoryPipelineReadiness,
  laboratoryPipelineCapacity,
  laboratoryInfrastructureState,
  laboratoryInfrastructureMetrics,
  laboratoryInfrastructureUpgradeCost,
  laboratoryInfrastructureModeLabel,
  laboratoryMachineSpecialization,
  normalizeLaboratoryMachineSpecializations,
  refreshLaboratoryScore,
  chooseLaboratoryEnding,
} from "./laboratory";
import {
  applyLaboratoryMegaprojectChoice,
  applyLaboratoryMegaprojectRunProgress,
  findLaboratoryMegaproject,
  isLaboratoryMegaprojectChoiceId,
  isLaboratoryMegaprojectId,
  laboratoryMegaprojectReadiness,
  normalizeLaboratoryMegaprojectState,
  pauseLaboratoryMegaproject,
  startLaboratoryMegaproject,
} from "./labMegaprojects";
import {
  findLaboratoryCulture,
  findLaboratoryMachine,
  findLaboratoryPipeline,
  findLaboratoryScenario,
} from "./laboratoryCatalog";
import {
  CONTENT_VERSION,
  PREVIOUS_CONTENT_VERSION,
  SAVE_INTEGRITY_ALGORITHM,
  SCHEMA_VERSION,
  type CausalEvidence,
  type CausalEvidenceSnapshot,
  type DiagnosticUnlockId,
  type EvaluationState,
  type FirstSessionProgress,
  type FirstSessionStep,
  isJobSettlementFailureCause,
  JOB_SETTLEMENT_FAILURE_CAUSE_TEXT,
  type JobSettlementFailureCause,
  type LedgerEvent,
  type CareerRoute,
  type CareerState,
  type MetaProgression,
  type MigrationMetadata,
  type PipelineMetrics,
  type PipelineSlotState,
  type BuildSnapshot,
  type PrivateAssessment,
  type PerformanceHistory,
  type QueuedTask,
  type QuantizationProfile,
  type RunEnding,
  type RunEndingId,
  type ResearchState,
  type SaveIntegrity,
  type SaveRecoveryStatus,
  type SimulationCommand,
  type SimulationState,
  type UpgradeNotice,
  type WorkloadDemandState,
  type WorkloadQuote,
  type AutoJobsState,
  type AutoJobsStopReason,
  type AutoRoutingDecision,
  type AutoRoutingPreset,
  type AutoRoutingState,
  type AutoRoutingStrategy,
  type AutoUpgradeFundingEvidence,
  type AutoUpgradePurchaseKind,
  type AutoUpgradePurchaseProvenance,
  type AutoUpgradePurchaseRecord,
  type AutoUpgradesState,
  type OfflineAutomation,
  type OfflineAutomationReport,
  type AutoUpgradesStopReason,
  type LaboratoryPipelineId,
  type LaboratoryPipelineSettlement,
  type LaboratoryState,
  type AudienceId,
  type FearResponseId,
  type HypeFearState,
  type NarrativeInstance,
  type NarrativePrediction,
  type NarrativeResponseId,
  type ToolId,
  type OpportunityOutcome,
} from "./types";
import { formatCurrency, formatExactCurrency } from "./currency";
import { allocateNextLedgerEvent, parseLedgerEventId } from "./ledgerIdentity";
import { findSupportedSaveGeneration } from "./saveSupport";
import {
  careerSpecializationEffects,
  careerSpecializationSpec,
  isCareerSpecializationId,
  type CareerSpecializationId,
} from "./careerSpecializations";
import {
  OPPORTUNITY_IDS,
  chooseOpportunityId,
  createInitialOpportunityState,
  createOpportunityOffer,
  isOpportunityStateShapeValid,
  opportunityOption,
  opportunityProgressMarker,
  resolutionFromOffer,
} from "./opportunities";
import {
  applyRelationshipChoice,
  applyRetainerIncome,
  createInitialRelationshipState,
  isRelationshipFollowupOpportunity,
  isRelationshipStateShapeValid,
  relationshipLockedOpportunityIds,
  relationshipEligible,
  relationshipForOpportunity,
} from "./relationships";
import {
  advanceLongProjectAfterEvening,
  chooseLongProject,
  createInitialLongProjectState,
  finishLongProject,
  findLongProject,
  isLongProjectStateShapeValid,
  longProjectRewardIsModule,
  startLongProject,
} from "./longProjects";
import {
  BREAKTHROUGH_IDS,
  breakthroughActive,
  breakthroughDiscoveryIsProven,
  breakthroughOptimizationLevel,
  breakthroughProgress,
  captureBreakthroughDiscoveryProof,
  createBreakthroughStateAtEvidence,
  createInitialBreakthroughState,
  isBreakthroughEvidenceCompatible,
  isBreakthroughStateValid,
  sanitizeBreakthroughState,
  type BreakthroughId,
} from "./breakthroughs";
import {
  createInitialPrestigeProgress,
  isPrestigeLessonId,
  isPrestigeProgressValid,
  prestigeHasLesson,
  prestigeProgressFor,
  prestigeReadiness,
  refreshPrestigeProgress,
} from "./prestige";
import {
  createInitialPerformanceHistory,
  isPerformanceHistoryValid,
  recordSettlementPerformance,
  resetPerformanceHistoryForRun,
  buildSnapshotFromState,
  isBuildSnapshotShapeValid,
} from "./performanceHistory";
import {
  createInitialOptimizationChallenges,
  isOptimizationChallengeStateValid,
  optimizationRewardMultiplier,
  recordOptimizationChallenge,
  resetOptimizationChallengesForRun,
} from "./optimizationChallenges";

const MAX_LEDGER_EVENTS = 80;
export const AUTO_UPGRADES_UNLOCK_COMPLETED = 6;
export const AUTO_UPGRADES_UNLOCK_REPUTATION = 0.25;
const AUTO_UPGRADE_PURCHASE_PROVENANCE: AutoUpgradePurchaseProvenance =
  "auto-upgrades";
const AUTO_UPGRADES_MAX_RESERVE = 1000;
const AUTO_UPGRADES_MAX_POOL = 100_000;
export const MAX_QUEUED_TASKS = 99;
const FIXED_TICK_SECONDS = 0.5;
export const AUTO_ROUTING_SWITCH_COST = 0.25;
export const AUTO_ROUTING_SETUP_DELAY_SECONDS = 2;
const AUTO_ROUTING_MAX_PRESETS = 6;
const AUTO_ROUTING_SCORE_EPSILON = 0.000_001;
const EVENING_HOURS = 4;
const ELECTRICITY_RATE = 0.24;
const CAREER_HOUR_INCREMENT = 0.25;
const CAREER_ROUTES: readonly CareerRoute[] = [
  "freelance",
  "competition",
  "product",
  "maintenance",
];
const QUANTIZATION_PROFILES: readonly QuantizationProfile[] = ["q4", "q8"];
const MAX_OFFLINE_HOURS = 4;
const MAX_OFFLINE_AUTOMATION_HOURS = 8;
const MAX_OFFLINE_AUTOMATION_SPEND = 100;
const MAX_OFFLINE_AUTOMATION_RETRIES = 3;
export const PRIVATE_EVALUATION_COST = 0.75;
export const BEDROOM_EXIT_SAVINGS_REQUIRED = 24;
const MIN_PRIVATE_EVALUATION_COVERAGE_GAIN = 0.25;
const MAX_PRIVATE_EVALUATION_COVERAGE_GAIN = 0.5;
const MAX_EVALUATION_SPEND = 10_000;
const MAX_EVALUATION_COUNTER = 10_000;
const MAX_META_REPLAYS = 1_000_000;
const LEGACY_CONTENT_VERSION = "evaluation-replay-1";

function autoRoutingSwitchCountForCost(value: unknown): number | null {
  if (!isFiniteNumber(value) || value < 0) return null;
  const switches = Math.round(value / AUTO_ROUTING_SWITCH_COST);
  return Number.isSafeInteger(switches) &&
    Math.abs(value - round(switches * AUTO_ROUTING_SWITCH_COST, 3)) <= 0.000_001
    ? switches
    : null;
}
const EARLIER_CONTENT_VERSION = "research-1";
const PRIVATE_ASSESSMENTS: readonly PrivateAssessment[] = [
  "not-run",
  "inconclusive",
  "credible",
  "at-risk",
  "failed",
];
const DIAGNOSTIC_UNLOCK_IDS: readonly DiagnosticUnlockId[] = [
  "leakage-warning",
  "shift-monitor",
  "bottleneck-map",
  "decision-history",
  "confidence-intervals",
];
const RUN_ENDING_IDS: readonly RunEndingId[] = [
  "public-leaderboard-hero",
  "product-reliability-collapse",
  "hardware-debt-spiral",
  "tutorial-loop",
  "honest-independent-builder",
  "viral-support-catastrophe",
  "maintainer-exhaustion",
  "panic-business",
  "invisible-laboratory",
  "honest-foundation",
];
export const SIMULATION_TIME_SCALE = 70;

export function getSimulationAgeHours(
  state: Pick<SimulationState, "tick">,
): number {
  return (state.tick * SIMULATION_TIME_SCALE) / 3_600_000;
}

function researchContext(state: SimulationState): ResearchContext {
  return {
    seed: state.seed,
    jobsCompleted: state.jobs.completed,
    reputation: state.resources.reputation,
    privateCoverage: state.career.evaluation.coverage,
    competitionSubmissions: state.career.competition.submissions,
    productReleased: state.career.product.released,
  };
}

/**
 * Presentation-safe Research progress rate. The Worker uses this exact
 * calculation at its settlement boundary; exporting it keeps ETA copy from
 * inventing a second clock or silently treating paused Jobs as paused Research.
 */
export function researchProgressHoursForElapsedSeconds(
  state: Pick<SimulationState, "research">,
  elapsedSeconds: number,
): number {
  if (
    !Number.isFinite(elapsedSeconds) ||
    elapsedSeconds <= 0 ||
    state.research.teamMemberIds.length === 0
  )
    return 0;
  const memberIds = state.research.teamMemberIds;
  const chemistry = researchTeamChemistry(memberIds);
  const team = memberIds.flatMap((id) => {
    const researcher = findResearcher(id);
    return researcher ? [researcher] : [];
  });
  const execution =
    team.length === 0
      ? 0
      : team.reduce((sum, researcher) => sum + researcher.traits.execution, 0) /
        team.length;
  const simulatedHours = (elapsedSeconds * SIMULATION_TIME_SCALE) / 3600;
  const multiplier = clamp(
    (0.7 + execution * 0.35 + chemistry * 0.2) *
      (0.65 + (state.research.computeAllocation / 100) * 0.35),
    0.55,
    1.4,
  );
  return simulatedHours * multiplier;
}
const ROLE_ORDER = ["preparation", "model", "evaluation"] as const;
const EVENT_KINDS = ["info", "success", "warning", "failure"] as const;
const FIRST_SESSION_STEPS: readonly FirstSessionStep[] = [
  "queue-starter",
  "observe-settlement",
  "buy-and-install",
  "complete",
];
const BOTTLENECKS = [
  "memory pressure",
  "thermal throttling",
  "compute capacity",
  "module throughput",
  "stage ordering",
] as const;
const EMPTY_INTEGRITY: SaveIntegrity = {
  algorithm: SAVE_INTEGRITY_ALGORITHM,
  digest: "00000000",
};

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));
const round = (value: number, digits = 2): number =>
  Number(value.toFixed(digits));
const isFiniteNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

function createInitialFirstSessionProgress(): FirstSessionProgress {
  return {
    step: "queue-starter",
    starterTaskId: null,
    observedSettlementTaskId: null,
    purchasedModuleId: null,
  };
}

function isFirstSessionProgressValid(
  value: unknown,
): value is FirstSessionProgress {
  if (typeof value !== "object" || value === null) return false;
  const progress = value as FirstSessionProgress;
  const validId = (id: unknown) => id === null || isText(id, 128);
  if (
    !FIRST_SESSION_STEPS.includes(progress.step) ||
    !validId(progress.starterTaskId) ||
    !validId(progress.observedSettlementTaskId) ||
    !validId(progress.purchasedModuleId)
  )
    return false;
  switch (progress.step) {
    case "queue-starter":
      return (
        progress.starterTaskId === null &&
        progress.observedSettlementTaskId === null &&
        progress.purchasedModuleId === null
      );
    case "observe-settlement":
      return (
        progress.starterTaskId !== null &&
        progress.observedSettlementTaskId === null &&
        progress.purchasedModuleId === null
      );
    case "buy-and-install":
      return (
        progress.starterTaskId !== null &&
        progress.observedSettlementTaskId !== null
      );
    case "complete":
      return (
        progress.starterTaskId !== null &&
        progress.observedSettlementTaskId !== null &&
        progress.purchasedModuleId !== null
      );
  }
}

/** Existing saves predate the optional guide, so leave their established run alone. */
function legacyFirstSessionProgress(): FirstSessionProgress {
  return {
    step: "complete",
    starterTaskId: "legacy-session",
    observedSettlementTaskId: "legacy-session",
    purchasedModuleId: "legacy-session",
  };
}

function isLegacyFirstSessionProgress(progress: FirstSessionProgress): boolean {
  return (
    progress.step === "complete" &&
    progress.starterTaskId === "legacy-session" &&
    progress.observedSettlementTaskId === "legacy-session" &&
    progress.purchasedModuleId === "legacy-session"
  );
}

/**
 * A guide is persisted player progress, not an authorization flag. Its IDs
 * must describe reachable simulation facts before a restored state may use
 * them to relax the first-session command boundary.
 */
function hasCoherentFirstSessionProgress(state: SimulationState): boolean {
  const progress = state.firstSession;
  if (!isFirstSessionProgressValid(progress)) return false;
  if (isLegacyFirstSessionProgress(progress)) return true;

  const activeAndWaiting = [
    ...(state.jobs.activeTask ? [state.jobs.activeTask] : []),
    ...(state.jobs.parallelTask ? [state.jobs.parallelTask] : []),
    ...state.jobs.waitingTasks,
  ];
  const starterTask = activeAndWaiting.find(
    (task) => task.id === progress.starterTaskId,
  );
  const hasObservedStarterSettlement =
    progress.starterTaskId !== null &&
    progress.observedSettlementTaskId === progress.starterTaskId &&
    state.jobs.completed + state.jobs.failed > 0;
  const purchasedModule = progress.purchasedModuleId
    ? findModule(progress.purchasedModuleId)
    : undefined;
  const hasMeaningfulOwnedPurchase =
    purchasedModule !== undefined &&
    purchasedModule.purchaseCost > 0 &&
    state.ownedModuleIds.includes(purchasedModule.id);

  switch (progress.step) {
    case "queue-starter":
      return activeAndWaiting.length === 0;
    case "observe-settlement":
      return (
        starterTask !== undefined &&
        starterTask.workloadId === "interactive-chat" &&
        activeAndWaiting.length === 1
      );
    case "buy-and-install":
      return (
        hasObservedStarterSettlement &&
        (progress.purchasedModuleId === null || hasMeaningfulOwnedPurchase)
      );
    case "complete":
      return hasObservedStarterSettlement && hasMeaningfulOwnedPurchase;
  }
}

/**
 * The purchase event is the durable accounting record emitted by BUY_MODULE.
 * Keep its text in one place so structural ledger validation recognizes only
 * the exact engine-authored event, never a free-form lookalike.
 */
function modulePurchaseLedgerMessage(
  moduleId: string,
  formatMoney: (amount: number) => string = formatExactCurrency,
): string | null {
  const item = findModule(moduleId);
  if (!item || item.purchaseCost <= 0) return null;
  return `${item.name} purchased for ${formatMoney(item.purchaseCost)} and is now owned. Add it to a compatible ${item.slotTypes.join("/")} slot in Build; purchase deducted exactly once.`;
}

function isCapitalPurchaseLedgerEvidence(event: LedgerEvent): boolean {
  if (event.kind !== "success") return false;
  if (
    event.capitalPurchaseId === undefined &&
    event.capitalPurchaseType === undefined &&
    event.capitalPurchaseCost === undefined
  )
    return EXACT_CAPITAL_PURCHASE_LEDGER_MESSAGES.has(event.message);
  if (
    event.capitalPurchaseId === undefined ||
    event.capitalPurchaseType === undefined ||
    event.capitalPurchaseCost === undefined
  )
    return false;
  if (
    event.capitalPurchaseType !== "hardware" &&
    event.capitalPurchaseType !== "module" &&
    event.capitalPurchaseType !== "expansion"
  )
    return false;
  const item =
    event.capitalPurchaseType === "hardware"
      ? findHardware(event.capitalPurchaseId)
      : event.capitalPurchaseType === "module"
        ? findModule(event.capitalPurchaseId)
        : findPipelineExpansion(event.capitalPurchaseId);
  if (!item || item.purchaseCost !== event.capitalPurchaseCost) return false;
  const messages =
    event.capitalPurchaseType === "hardware"
      ? [hardwarePurchaseLedgerMessage(item.id)]
      : event.capitalPurchaseType === "module"
        ? [
            modulePurchaseLedgerMessage(item.id),
            modulePurchaseLedgerMessage(item.id, (amount) =>
              formatCurrency(amount, 2),
            ),
          ]
        : [expansionPurchaseLedgerMessage(item.id)];
  return messages.includes(event.message);
}

function isAutoUpgradeCapitalPurchaseLedgerEvidence(
  event: LedgerEvent,
): boolean {
  return (
    event.capitalPurchaseSource === AUTO_UPGRADE_PURCHASE_PROVENANCE &&
    isCapitalPurchaseLedgerEvidence(event)
  );
}

function hardwarePurchaseLedgerMessage(hardwareId: string): string | null {
  const item = findHardware(hardwareId);
  if (!item || item.purchaseCost <= 0) return null;
  return `${item.name} purchased for ${formatExactCurrency(item.purchaseCost)} and is now owned. Equip it to apply its constraints; purchase deducted exactly once.`;
}

function expansionPurchaseLedgerMessage(expansionId: string): string | null {
  const item = findPipelineExpansion(expansionId);
  if (!item || item.purchaseCost <= 0) return null;
  return `${item.name} purchased for ${formatExactCurrency(item.purchaseCost)} and is now owned. Activate it explicitly; its three new positions start empty and no module was bought or filled automatically.`;
}

function expansionActivationLedgerMessage(expansionId: string): string | null {
  const item = findPipelineExpansion(expansionId);
  if (!item || item.purchaseCost <= 0) return null;
  return `${item.name} activated: six usable process positions in one ordered pipeline. Three new positions are empty/bypassed.`;
}

function allExactCapitalPurchaseLedgerMessages(): readonly string[] {
  const messages: string[] = [];
  for (const item of hardware) {
    const message = hardwarePurchaseLedgerMessage(item.id);
    if (message) messages.push(message);
  }
  for (const item of modules) {
    const current = modulePurchaseLedgerMessage(item.id);
    const legacy = modulePurchaseLedgerMessage(item.id, (amount) =>
      formatCurrency(amount, 2),
    );
    if (current) messages.push(current);
    if (legacy) messages.push(legacy);
  }
  for (const item of pipelineExpansions) {
    const message = expansionPurchaseLedgerMessage(item.id);
    if (message) messages.push(message);
  }
  return messages;
}

const EXACT_CAPITAL_PURCHASE_LEDGER_MESSAGES = new Set(
  allExactCapitalPurchaseLedgerMessages(),
);

/**
 * Worker messages are structured-cloned runtime input, not TypeScript values.
 * Keep the discriminator boundary explicit before an exhaustive command switch.
 */
export function isRuntimeSimulationCommand(command: unknown): boolean {
  if (typeof command !== "object" || command === null) return false;
  const input = command as {
    type?: unknown;
    percent?: unknown;
    count?: unknown;
    seed?: unknown;
    label?: unknown;
    active?: unknown;
    amount?: unknown;
    hours?: unknown;
    route?: unknown;
    modelTierId?: unknown;
    profile?: unknown;
    enabled?: unknown;
    maxHours?: unknown;
    maxElectricityCost?: unknown;
    maxOperatingCost?: unknown;
    minReliability?: unknown;
    spendingCap?: unknown;
    maxRetries?: unknown;
    maxRisk?: unknown;
    minEvaluationCoverage?: unknown;
    minMarginPercent?: unknown;
    reserveCash?: unknown;
    preferredWorkloadId?: unknown;
    strategy?: unknown;
    presets?: unknown;
    investmentPercent?: unknown;
    requestedHours?: unknown;
    offerId?: unknown;
    choiceId?: unknown;
    opportunityVariant?: unknown;
    lessonId?: unknown;
    text?: unknown;
    projectId?: unknown;
    researcherId?: unknown;
    researcherIds?: unknown;
    narrativeId?: unknown;
    creatorId?: unknown;
    prediction?: unknown;
    confidence?: unknown;
    response?: unknown;
    toolId?: unknown;
    machineId?: unknown;
    specialization?: unknown;
    pipelineId?: unknown;
    field?: unknown;
    cultureId?: unknown;
    scenarioId?: unknown;
    decision?: unknown;
    specializationId?: unknown;
    id?: unknown;
    build?: unknown;
  };

  switch (input.type) {
    case "SET_COMPUTE_ALLOCATION":
    case "SET_MEMORY_RESERVE":
      return isFiniteNumber(input.percent);
    case "QUEUE_JOBS":
      return isFiniteNumber(input.count);
    case "RESET":
      return (
        (input.seed === undefined || isFiniteNumber(input.seed)) &&
        (input.opportunityVariant === undefined ||
          isFiniteNumber(input.opportunityVariant))
      );
    case "PRESTIGE_RESTART":
      return (
        isPrestigeLessonId(input.lessonId) &&
        (input.seed === undefined || isFiniteNumber(input.seed)) &&
        (input.opportunityVariant === undefined ||
          isFiniteNumber(input.opportunityVariant))
      );
    case "RESOLVE_OPPORTUNITY":
      return (
        typeof input.offerId === "string" &&
        ["primary", "alternative", "defer"].includes(input.choiceId as string)
      );
    case "CAPTURE_BASELINE":
      return typeof input.label === "string";
    case "RESTORE_BUILD":
      return isBuildSnapshotShapeValid(input.build);
    case "SET_EVENING_ALLOCATION":
      return (
        CAREER_ROUTES.includes(input.route as CareerRoute) &&
        isFiniteNumber(input.hours)
      );
    case "SELECT_CAREER_SPECIALIZATION":
      return isCareerSpecializationId(input.specializationId);
    case "START_LONG_PROJECT":
    case "FINISH_LONG_PROJECT":
      return typeof input.projectId === "string";
    case "CHOOSE_LONG_PROJECT":
      return (
        typeof input.projectId === "string" &&
        ["primary", "alternative"].includes(input.choiceId as string)
      );
    case "DEPOSIT_SAVINGS":
    case "WITHDRAW_SAVINGS":
      return isFiniteNumber(input.amount);
    case "SELECT_LOCAL_MODEL_TIER":
      return typeof input.modelTierId === "string";
    case "SET_QUANTIZATION":
      return QUANTIZATION_PROFILES.includes(
        input.profile as QuantizationProfile,
      );
    case "SET_OFFLINE_POLICY":
      return (
        typeof input.enabled === "boolean" &&
        isFiniteNumber(input.maxHours) &&
        isFiniteNumber(input.maxElectricityCost) &&
        isFiniteNumber(input.maxOperatingCost) &&
        isFiniteNumber(input.minReliability)
      );
    case "SET_AUTO_JOBS":
      return (
        typeof input.enabled === "boolean" &&
        (input.minMarginPercent === undefined ||
          isFiniteNumber(input.minMarginPercent)) &&
        (input.reserveCash === undefined ||
          isFiniteNumber(input.reserveCash)) &&
        (input.preferredWorkloadId === undefined ||
          input.preferredWorkloadId === null ||
          typeof input.preferredWorkloadId === "string")
      );
    case "SET_AUTO_ROUTING":
      return (
        typeof input.enabled === "boolean" &&
        (input.strategy === undefined ||
          ["profit-per-hour", "reliability", "resource-use"].includes(
            input.strategy as string,
          )) &&
        (input.presets === undefined || Array.isArray(input.presets))
      );
    case "SET_AUTO_UPGRADES":
      return (
        typeof input.enabled === "boolean" &&
        (input.investmentPercent === undefined ||
          isFiniteNumber(input.investmentPercent)) &&
        (input.reserveCash === undefined ||
          isFiniteNumber(input.reserveCash)) &&
        (input.strategy === undefined ||
          ["performance", "efficiency", "return-on-investment"].includes(
            input.strategy as string,
          ))
      );
    case "SET_BREAKTHROUGH":
      return (
        typeof input.active === "boolean" &&
        BREAKTHROUGH_IDS.includes(input.id as BreakthroughId)
      );
    case "APPLY_OFFLINE_POLICY":
      return isFiniteNumber(input.requestedHours);
    case "SET_OFFLINE_AUTOMATION":
      return (
        typeof input.enabled === "boolean" &&
        isFiniteNumber(input.maxHours) &&
        isFiniteNumber(input.spendingCap) &&
        isFiniteNumber(input.maxRetries) &&
        isFiniteNumber(input.maxRisk) &&
        isFiniteNumber(input.minEvaluationCoverage) &&
        isFiniteNumber(input.reserveCash)
      );
    case "APPLY_OFFLINE_AUTOMATION":
      return isFiniteNumber(input.requestedHours);
    case "SET_RESEARCH_GOAL":
      return typeof input.text === "string";
    case "SET_RESEARCH_COMPUTE_ALLOCATION":
      return isFiniteNumber(input.percent);
    case "INSPECT_RESEARCH_PROJECT":
    case "START_RESEARCH":
      return typeof input.projectId === "string";
    case "RECRUIT_RESEARCHER":
    case "RELEASE_RESEARCHER":
      return typeof input.researcherId === "string";
    case "SET_RESEARCH_TEAM":
      return (
        Array.isArray(input.researcherIds) &&
        input.researcherIds.every((id) => typeof id === "string")
      );
    case "FIRST_PRINCIPLES_RECONSTRUCTION":
      return true;
    case "COVER_NARRATIVE":
      return (
        typeof input.narrativeId === "string" &&
        typeof input.creatorId === "string"
      );
    case "PUBLISH_PREDICTION":
      return (
        typeof input.narrativeId === "string" &&
        ["lands", "partial", "delayed"].includes(input.prediction as string) &&
        isFiniteNumber(input.confidence)
      );
    case "RESPOND_TO_NARRATIVE":
      return [
        "publish-evidence",
        "acknowledge-uncertainty",
        "double-down",
        "go-quiet",
      ].includes(input.response as string);
    case "RESPOND_TO_FEAR":
      return [
        "stabilize",
        "publish-boundaries",
        "pause-and-measure",
        "switch-tool",
      ].includes(input.response as string);
    case "SWITCH_TOOL":
      return [
        "stable-local-stack",
        "fast-new-runtime",
        "evidence-first-stack",
      ].includes(input.toolId as string);
    case "BUY_LAB_MACHINE":
      return typeof input.machineId === "string";
    case "ADD_LAB_PIPELINE":
      return typeof input.pipelineId === "string";
    case "ASSIGN_LAB_MACHINE":
      return (
        typeof input.pipelineId === "string" &&
        typeof input.machineId === "string"
      );
    case "SET_LAB_MACHINE_SPECIALIZATION":
      return (
        typeof input.machineId === "string" &&
        [
          "generalist",
          "reproducibility",
          "research",
          "delivery",
          "continuity",
        ].includes(input.specialization as string)
      );
    case "INVITE_LAB_COLLABORATOR":
      return typeof input.researcherId === "string";
    case "SET_LAB_REPRODUCIBILITY":
      return (
        ["versionedConfigs", "lockedSeeds", "independentEvaluation"].includes(
          input.field as string,
        ) && typeof input.enabled === "boolean"
      );
    case "DOCUMENT_LAB_RUN":
      return true;
    case "SET_LAB_CULTURE":
      return ["evidence-first", "open-methods", "craft-and-care"].includes(
        input.cultureId as string,
      );
    case "SELECT_LAB_SCENARIO":
      return [
        "limited-hardware",
        "academic-collaboration",
        "creator-attention",
        "high-public-fear",
        "weak-economy",
        "expensive-electricity",
      ].includes(input.scenarioId as string);
    case "QUEUE_LAB_RUN":
      return (
        typeof input.pipelineId === "string" &&
        (input.count === undefined || isFiniteNumber(input.count))
      );
    case "FOUND_LAB":
      return [
        "independent-laboratory",
        "open-research-collective",
        "larger-organization-collaboration",
      ].includes(input.decision as string);
    case "UPGRADE_LAB_INFRASTRUCTURE":
      return ["power", "cooling", "space"].includes(
        (input as { upgrade?: unknown }).upgrade as string,
      );
    case "SET_LAB_INFRASTRUCTURE_MODE":
      return ["balanced", "staggered"].includes(
        (input as { mode?: unknown }).mode as string,
      );
    case "START_LAB_MEGAPROJECT": {
      const megaprojectInput = input as {
        projectId?: unknown;
        leadResearcherId?: unknown;
        supportResearcherIds?: unknown;
      };
      return (
        isLaboratoryMegaprojectId(megaprojectInput.projectId) &&
        typeof megaprojectInput.leadResearcherId === "string" &&
        Array.isArray(megaprojectInput.supportResearcherIds) &&
        megaprojectInput.supportResearcherIds.every(
          (id: unknown) => typeof id === "string",
        )
      );
    }
    case "CHOOSE_LAB_MEGAPROJECT":
      return (
        isLaboratoryMegaprojectId(input.projectId) &&
        isLaboratoryMegaprojectChoiceId(input.choiceId)
      );
    case "PAUSE_LAB_MEGAPROJECT":
      return isLaboratoryMegaprojectId(input.projectId);
    case "SET_EXPANSION_ACTIVE":
      return typeof input.active === "boolean";
    case "PLACE_MODULE":
    case "SET_WORKLOAD":
    case "BUY_HARDWARE":
    case "EQUIP_HARDWARE":
    case "BUY_MODULE":
    case "BUY_EXPANSION":
    case "REMOVE_MODULE":
    case "TOGGLE_BRANCH":
    case "CLEAR_WAITING_TASKS":
    case "TOGGLE_PAUSE":
    case "RUN_EVENING":
    case "SUBMIT_COMPETITION":
    case "RELEASE_PRODUCT":
    case "RUN_PUBLIC_EVALUATION":
    case "RUN_PRIVATE_EVALUATION":
    case "CONCLUDE_INDEPENDENT_RUN":
      return true;
    default:
      return false;
  }
}

function integrityDigest(value: Record<string, unknown>): string {
  const payload = { ...value };
  delete payload.integrity;
  const serialized = JSON.stringify(payload) ?? "";
  let hash = 0x811c9dc5;
  for (let index = 0; index < serialized.length; index += 1) {
    hash ^= serialized.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

function stateIntegrityDigest(state: SimulationState): string {
  return integrityDigest(state as unknown as Record<string, unknown>);
}

function cloneEvaluationState(evaluation: EvaluationState): EvaluationState {
  return {
    ...evaluation,
    warnings: { ...evaluation.warnings },
  };
}

function createCausalEvidenceSnapshot(
  state: Pick<SimulationState, "career" | "eventSequence">,
): CausalEvidenceSnapshot {
  return {
    eventSequence: state.eventSequence,
    evaluation: cloneEvaluationState(state.career.evaluation),
  };
}

/** Adds the deterministic corruption check carried by every runtime snapshot. */
export function sealSimulationState(state: SimulationState): SimulationState {
  const snapshotState: SimulationState = {
    ...state,
    causalEvidenceSnapshot: createCausalEvidenceSnapshot(state),
  };
  return {
    ...snapshotState,
    integrity: {
      algorithm: SAVE_INTEGRITY_ALGORITHM,
      digest: stateIntegrityDigest(snapshotState),
    },
  };
}

export function hasValidStateIntegrity(state: SimulationState): boolean {
  return hasValidSaveRecordIntegrity(state);
}

/**
 * Validates the original deterministic seal before a save is interpreted.
 * This intentionally accepts legacy record shapes; migration must not have
 * to coerce a field before the source record has passed this gate.
 */
export function hasValidSaveRecordIntegrity(value: unknown): boolean {
  try {
    if (typeof value !== "object" || value === null) return false;
    const record = value as Record<string, unknown>;
    const integrity = record.integrity;
    const digest =
      typeof integrity === "object" && integrity !== null
        ? (integrity as Record<string, unknown>).digest
        : undefined;
    return (
      typeof integrity === "object" &&
      integrity !== null &&
      (integrity as Record<string, unknown>).algorithm ===
        SAVE_INTEGRITY_ALGORITHM &&
      typeof digest === "string" &&
      /^[0-9a-f]{8}$/.test(digest) &&
      digest === integrityDigest(record)
    );
  } catch {
    return false;
  }
}

/** Adds the current deterministic seal to an audited historical record. */
export function sealSaveRecord<T extends Record<string, unknown>>(
  record: T,
): T & { integrity: SaveIntegrity } {
  return {
    ...record,
    integrity: {
      algorithm: SAVE_INTEGRITY_ALGORITHM,
      digest: integrityDigest(record),
    },
  };
}

function modulesFor(state: Pick<SimulationState, "slots">) {
  return state.slots.flatMap((slot) =>
    slot.moduleId ? [getModule(slot.moduleId)] : [],
  );
}

function calculateOrderWarnings(
  state: Pick<SimulationState, "slots">,
): string[] {
  const processRoles = state.slots
    .flatMap((slot) => (slot.moduleId ? [getModule(slot.moduleId).role] : []))
    .filter((role): role is (typeof ROLE_ORDER)[number] =>
      ROLE_ORDER.includes(role as (typeof ROLE_ORDER)[number]),
    );
  const warnings: string[] = [];
  for (let index = 1; index < processRoles.length; index += 1) {
    const previous = processRoles[index - 1];
    const current = processRoles[index];
    if (
      previous &&
      current &&
      ROLE_ORDER.indexOf(current) < ROLE_ORDER.indexOf(previous)
    ) {
      warnings.push(`${current} runs after ${previous}`);
    }
  }
  if (!processRoles.includes("model")) warnings.push("no model stage");
  if (!processRoles.includes("evaluation"))
    warnings.push("no evaluation stage");
  return warnings;
}

export function calculateMetrics(
  state: Pick<
    SimulationState,
    | "slots"
    | "hardwareId"
    | "workloadId"
    | "computeAllocation"
    | "memoryReserve"
    | "branchEnabled"
    | "rngState"
  > &
    Partial<Pick<SimulationState, "career" | "breakthroughs" | "meta">>,
): PipelineMetrics {
  const selectedSlots = state.slots.flatMap((slot) =>
    slot.moduleId ? [{ slot, module: getModule(slot.moduleId) }] : [],
  );
  const selectedModules = selectedSlots.map((entry) => entry.module);
  const selectedHardware = getHardware(state.hardwareId);
  const workload = getWorkload(state.workloadId);
  const activeTier =
    findLocalModelTier(state.career?.activeModelTierId) ?? localModelTiers[0]!;
  const quantization = state.career?.quantization ?? "q4";
  const quantizationMemoryMultiplier = quantization === "q8" ? 1.28 : 1;
  const quantizationThroughputMultiplier = quantization === "q8" ? 0.86 : 1;
  const quantizationQualityBonus = quantization === "q8" ? 3 : 0;
  const quantizationReliabilityBonus = quantization === "q8" ? 0.003 : 0;
  const tunedMemory = (item: (typeof selectedModules)[number]) =>
    item.memory *
    (item.role === "model"
      ? activeTier.memoryMultiplier * quantizationMemoryMultiplier
      : 1);
  const tunedThroughput = (item: (typeof selectedModules)[number]) =>
    item.throughput *
    (item.role === "model"
      ? activeTier.throughputMultiplier * quantizationThroughputMultiplier
      : 1);
  const allocation = clamp(state.computeAllocation, 25, 100) / 100;
  const usableMemory =
    selectedHardware.memory * (1 - clamp(state.memoryReserve, 0, 30) / 100);
  const memoryUsed =
    workload.memoryDemand +
    selectedModules.reduce((total, item) => total + tunedMemory(item), 0);
  const memoryPressure = memoryUsed / Math.max(usableMemory, 0.1);
  const moduleThroughput = Math.min(
    ...selectedModules.map((item) => tunedThroughput(item)),
  );
  const computeThroughput =
    (selectedHardware.compute * allocation * 10) / workload.computeDemand;
  const branchFactor = state.branchEnabled ? 0.82 : 1;
  const adaptiveCooling = breakthroughActive(state, "adaptive-cooling");
  const overclocking = breakthroughActive(state, "experimental-overclocking");
  const optimizationLevel = breakthroughOptimizationLevel(
    state,
    state.workloadId,
  );
  const challengeMultiplier = optimizationRewardMultiplier(
    state.meta?.challenges,
  );
  const thermalLoad =
    selectedHardware.watts * allocation * (0.7 + workload.computeDemand / 70) +
    selectedModules.length * 1.5;
  const thermalAdjustedLoad =
    thermalLoad * (adaptiveCooling ? 0.88 : 1) * (overclocking ? 1.22 : 1);
  const thermalPressure = thermalAdjustedLoad / selectedHardware.thermalLimit;
  const thermalFactor =
    thermalPressure > 1 ? 1 / (1 + (thermalPressure - 1) * 1.7) : 1;
  const memoryFactor =
    memoryPressure > 1 ? 1 / (1 + (memoryPressure - 1) * 2.6) : 1;
  const orderWarnings = calculateOrderWarnings(state);
  const orderFactor = Math.pow(0.88, orderWarnings.length);
  const throughputPerMinute = Math.max(
    0.05,
    Math.min(moduleThroughput, computeThroughput) *
      branchFactor *
      thermalFactor *
      memoryFactor *
      orderFactor *
      (adaptiveCooling ? 1.03 : 1) *
      (overclocking ? 1.18 : 1) *
      (1 + optimizationLevel * 0.03) *
      challengeMultiplier,
  );
  const baseLatency = selectedModules.reduce(
    (total, item) => total + item.latency,
    0.05,
  );
  const latencySeconds =
    baseLatency *
    (1 + workload.latencySensitivity * 0.3) *
    (computeThroughput < moduleThroughput
      ? moduleThroughput / Math.max(computeThroughput, 0.1)
      : 1) *
    (memoryPressure > 1 ? memoryPressure * 1.5 : 1);
  const moduleQuality = selectedModules.reduce(
    (total, item) => total + item.quality,
    0,
  );
  const modelStageCount = selectedModules.filter(
    (item) => item.role === "model",
  ).length;
  const qualityPenalty =
    Math.max(0, memoryPressure - 1) * 18 + orderWarnings.length * 9;
  const predictedQuality = clamp(
    workload.baseQuality +
      moduleQuality +
      modelStageCount * (activeTier.qualityBonus + quantizationQualityBonus) +
      (state.branchEnabled ? 3 : 0) -
      qualityPenalty,
    0,
    99,
  );
  const jitter =
    ((state.rngState % 997) / 996 - 0.5) *
    (16 - selectedModules.reduce((n, item) => n + item.observability, 0));
  const observedQuality = clamp(predictedQuality + jitter, 0, 99);
  const moduleReliability = selectedModules.reduce(
    (product, item) => product * item.reliability,
    1,
  );
  const hasModelStage = selectedModules.some((item) => item.role === "model");
  const pipelineReliability =
    moduleReliability *
      selectedHardware.reliability *
      orderFactor *
      (memoryPressure > 1 ? 1 / memoryPressure : 1) +
    activeTier.reliabilityBonus +
    quantizationReliabilityBonus -
    (overclocking ? 0.06 : 0);
  const reliability = hasModelStage
    ? clamp(
        pipelineReliability * (workload.deliveryReliabilityMultiplier ?? 1),
        0.01,
        0.999,
      )
    : 0;
  const observability = clamp(
    selectedModules.reduce((total, item) => total + item.observability, 0) /
      selectedModules.length +
      (state.branchEnabled ? 0.08 : 0),
    0,
    1,
  );
  const evaluationModules = selectedModules.filter(
    (item) => item.role === "evaluation",
  );
  const evaluationCoverage = clamp(
    evaluationModules.reduce(
      (best, item) => Math.max(best, item.id === "robust-eval" ? 0.88 : 0.38),
      0,
    ) + (state.branchEnabled ? 0.1 : 0),
    0,
    1,
  );
  const operatingCost =
    selectedModules.reduce((total, item) => total + item.costPerJob, 0) +
    (selectedHardware.watts / 1000) * (latencySeconds / 3600) * 0.24 +
    selectedHardware.maintenance / 100;
  const adjustedOperatingCost = round(
    (operatingCost *
      (adaptiveCooling ? 0.96 : 1) *
      (overclocking ? 1.12 : 1) *
      Math.max(0.82, 1 - optimizationLevel * 0.025)) /
      challengeMultiplier,
    3,
  );
  const candidates = [
    { label: "memory pressure", score: memoryPressure },
    { label: "thermal throttling", score: thermalPressure },
    {
      label: "compute capacity",
      score: moduleThroughput / Math.max(computeThroughput, 0.01),
    },
    {
      label: "module throughput",
      score: computeThroughput / Math.max(moduleThroughput, 0.01),
    },
    { label: "stage ordering", score: orderWarnings.length ? 1.6 : 0 },
  ];
  const dominantCandidate = candidates.reduce((dominant, candidate) =>
    candidate.score > dominant.score ? candidate : dominant,
  );
  const dominantBottleneck = dominantCandidate.label;
  const slowestModuleIndex = selectedModules.reduce(
    (slowest, module, index) =>
      module.throughput < selectedModules[slowest]!.throughput
        ? index
        : slowest,
    0,
  );
  const bottleneckSlotId =
    dominantBottleneck === "module throughput"
      ? (selectedSlots[slowestModuleIndex]?.slot.slotId ?? "runtime")
      : dominantBottleneck === "stage ordering"
        ? "prepare"
        : "runtime";

  return {
    throughputPerMinute: round(throughputPerMinute),
    latencySeconds: round(latencySeconds),
    memoryUsed: round(memoryUsed, 1),
    memoryAvailable: round(usableMemory, 1),
    memoryPressure: round(memoryPressure, 3),
    thermalLoad: round(thermalAdjustedLoad, 1),
    thermalPressure: round(thermalPressure, 3),
    predictedQuality: round(predictedQuality, 1),
    observedQuality: round(observedQuality, 1),
    reliability: round(reliability, 4),
    observability: round(observability, 3),
    evaluationCoverage: round(evaluationCoverage, 3),
    operatingCost: adjustedOperatingCost,
    dominantBottleneck,
    bottleneckSlotId,
    orderWarnings,
  };
}

function appendEvent(
  state: SimulationState,
  event: Omit<LedgerEvent, "id" | "tick">,
): SimulationState {
  const allocation = allocateNextLedgerEvent(state);
  // Callers may already have prepared a candidate state before appending its
  // audit event. Preserve the transactional boundary by making an exhausted
  // allocation structurally invalid, so the outer apply/tick returns its
  // original state instead of committing an unaudited mutation.
  if (!allocation)
    return { ...state, eventSequence: Number.MAX_SAFE_INTEGER + 1 };
  const ledger = [
    ...state.ledger,
    {
      ...event,
      id: allocation.id,
      tick: state.tick,
    },
  ].slice(-MAX_LEDGER_EVENTS);
  return { ...state, eventSequence: allocation.eventSequence, ledger };
}

const OPPORTUNITY_COOLDOWN_TICKS = 180_000;

function opportunityOutcomeSummary(outcome: OpportunityOutcome): string {
  const entries: string[] = [];
  if (outcome.cashDelta)
    entries.push(`${formatExactCurrency(outcome.cashDelta)} cash`);
  if (outcome.reputationDelta)
    entries.push(
      `${outcome.reputationDelta > 0 ? "+" : "−"}${Math.abs(outcome.reputationDelta).toFixed(2)} standing`,
    );
  if (outcome.competitionProgressDelta)
    entries.push(
      `${outcome.competitionProgressDelta > 0 ? "+" : "−"}${Math.abs(outcome.competitionProgressDelta).toFixed(3)} Cup progress`,
    );
  if (outcome.productRevenueDelta)
    entries.push(
      `${formatExactCurrency(outcome.productRevenueDelta)} Deskflow revenue`,
    );
  if (outcome.productServiceDebtDelta)
    entries.push(
      `${outcome.productServiceDebtDelta > 0 ? "+" : "−"}${Math.abs(outcome.productServiceDebtDelta).toFixed(2)} service debt`,
    );
  if (outcome.evaluationCoverageDelta)
    entries.push(
      `${outcome.evaluationCoverageDelta > 0 ? "+" : "−"}${Math.abs(outcome.evaluationCoverageDelta).toFixed(2)} evidence coverage`,
    );
  if (outcome.evaluationWarningDelta)
    entries.push(
      `${outcome.evaluationWarningDelta > 0 ? "+" : "−"}${Math.abs(outcome.evaluationWarningDelta).toFixed(0)} reliability warning${Math.abs(outcome.evaluationWarningDelta) === 1 ? "" : "s"}`,
    );
  if (outcome.researchInstitutionalKnowledgeDelta)
    entries.push(
      `+${outcome.researchInstitutionalKnowledgeDelta.toFixed(2)} institutional knowledge`,
    );
  if (outcome.researchRetainedKnowledgeDelta)
    entries.push(
      `+${outcome.researchRetainedKnowledgeDelta.toFixed(2)} retained knowledge`,
    );
  if (outcome.timeHoursDelta)
    entries.push(
      `${outcome.timeHoursDelta > 0 ? "+" : "−"}${Math.abs(outcome.timeHoursDelta).toFixed(2)}h available time`,
    );
  if (outcome.attentionDelta)
    entries.push(
      `${outcome.attentionDelta > 0 ? "+" : "−"}${Math.abs(outcome.attentionDelta).toFixed(0)} attention`,
    );
  if (outcome.hardwarePurchaseId)
    entries.push(`${getHardware(outcome.hardwarePurchaseId).name} owned`);
  return (
    entries.join(" · ") || "No resource change; the safer route was recorded."
  );
}

function applyOpportunityOutcome(
  state: SimulationState,
  outcome: OpportunityOutcome,
): SimulationState | null {
  const cashDelta = outcome.cashDelta ?? 0;
  const hardwareId = outcome.hardwarePurchaseId;
  const hardwareCost = outcome.hardwarePurchaseCost ?? 0;
  if (
    !Number.isFinite(cashDelta) ||
    state.resources.money + cashDelta < -0.0001
  )
    return null;
  if (hardwareId !== undefined) {
    const hardware = findHardware(hardwareId);
    if (
      !hardware ||
      state.ownedHardwareIds.includes(hardwareId) ||
      hardwareCost <= 0 ||
      Math.abs(hardwareCost + cashDelta) > 0.0001 ||
      hardwareCost !== 9.8
    )
      return null;
  }
  const nextWarnings = {
    ...state.career.evaluation.warnings,
    reliability: Math.max(
      0,
      Math.min(
        10_000,
        state.career.evaluation.warnings.reliability +
          Math.trunc(outcome.evaluationWarningDelta ?? 0),
      ),
    ),
  };
  const next: SimulationState = {
    ...state,
    resources: {
      ...state.resources,
      money: round(state.resources.money + cashDelta, 3),
      timeHours: round(
        Math.max(0, state.resources.timeHours + (outcome.timeHoursDelta ?? 0)),
        3,
      ),
      reputation: round(
        Math.max(
          0,
          state.resources.reputation + (outcome.reputationDelta ?? 0),
        ),
        4,
      ),
    },
    career: {
      ...state.career,
      freelanceHours: round(
        Math.max(
          0,
          state.career.freelanceHours + (outcome.freelanceHoursDelta ?? 0),
        ),
        2,
      ),
      evaluation: {
        ...state.career.evaluation,
        coverage: clamp(
          state.career.evaluation.coverage +
            (outcome.evaluationCoverageDelta ?? 0),
          0,
          1,
        ),
        warnings: nextWarnings,
      },
      competition: {
        ...state.career.competition,
        progress: clamp(
          state.career.competition.progress +
            (outcome.competitionProgressDelta ?? 0),
          0,
          8,
        ),
        overfitRisk: clamp(
          state.career.competition.overfitRisk +
            (outcome.competitionOverfitRiskDelta ?? 0),
          0,
          1,
        ),
      },
      product: {
        ...state.career.product,
        buildProgress: clamp(
          state.career.product.buildProgress +
            (outcome.productBuildProgressDelta ?? 0),
          0,
          8,
        ),
        serviceDebt: clamp(
          state.career.product.serviceDebt +
            (outcome.productServiceDebtDelta ?? 0),
          0,
          20,
        ),
        lifetimeRevenue: round(
          Math.max(
            0,
            state.career.product.lifetimeRevenue +
              (outcome.productRevenueDelta ?? 0),
          ),
          3,
        ),
        maintenanceHours: round(
          Math.max(
            0,
            state.career.product.maintenanceHours +
              (outcome.maintenanceHoursDelta ?? 0),
          ),
          2,
        ),
      },
    },
    research: {
      ...state.research,
      institutionalKnowledge: round(
        Math.max(
          0,
          state.research.institutionalKnowledge +
            (outcome.researchInstitutionalKnowledgeDelta ?? 0),
        ),
        3,
      ),
      retainedKnowledge: round(
        Math.max(
          0,
          state.research.retainedKnowledge +
            (outcome.researchRetainedKnowledgeDelta ?? 0),
        ),
        3,
      ),
    },
    hypeFear: {
      ...state.hypeFear,
      attention: clamp(
        state.hypeFear.attention + (outcome.attentionDelta ?? 0),
        0,
        MAX_ATTENTION,
      ),
      expectationDebt: clamp(
        state.hypeFear.expectationDebt + (outcome.expectationDebtDelta ?? 0),
        0,
        MAX_EXPECTATION_DEBT,
      ),
    },
    ownedHardwareIds:
      hardwareId === undefined
        ? state.ownedHardwareIds
        : [...state.ownedHardwareIds, hardwareId],
  };
  return recalculate(next);
}

function resolveOpportunityCommand(
  state: SimulationState,
  offerId: string,
  choiceId: "primary" | "alternative" | "defer",
): SimulationState {
  const offer = state.opportunities.pending;
  if (!offer || offer.id !== offerId) {
    return withUpgradeNotice(state, {
      kind: "warning",
      message: "Opportunity is no longer available. Nothing was changed.",
    });
  }
  if (choiceId === "defer") {
    if (offer.deferredAtTick !== null) return state;
    return appendEvent(
      {
        ...state,
        opportunities: {
          ...state.opportunities,
          pending: { ...offer, deferredAtTick: state.tick },
        },
      },
      {
        kind: "info",
        message: `${offer.title} held for later. It does not expire and will not resolve while you are away.`,
      },
    );
  }
  const canonicalOffer = createOpportunityOffer(
    { ...state, tick: offer.createdAtTick },
    offer.opportunityId,
  );
  if (
    canonicalOffer.id !== offer.id ||
    canonicalOffer.title !== offer.title ||
    canonicalOffer.kicker !== offer.kicker ||
    canonicalOffer.summary !== offer.summary ||
    canonicalOffer.details !== offer.details ||
    JSON.stringify(canonicalOffer.options) !== JSON.stringify(offer.options)
  ) {
    return withUpgradeNotice(state, {
      kind: "warning",
      message: `${offer.title}: this offer failed its content check. No reward was applied; hold it or continue the run.`,
    });
  }
  const selected = opportunityOption(canonicalOffer, choiceId);
  if (!selected) return state;
  if (
    relationshipLockedOpportunityIds(state.relationships).includes(
      offer.opportunityId,
    ) ||
    (isRelationshipFollowupOpportunity(offer.opportunityId) &&
      !relationshipEligible(state.relationships, offer.opportunityId))
  ) {
    return withUpgradeNotice(state, {
      kind: "warning",
      message:
        offer.title +
        ": this relationship path is no longer available. No reward was applied; the offer remains open.",
    });
  }
  const outcomeState = applyOpportunityOutcome(state, selected.outcome);
  if (!outcomeState) {
    return withUpgradeNotice(state, {
      kind: "warning",
      message: `${offer.title}: ${selected.label} is no longer affordable or valid. The offer remains open; choose the other route or hold it.`,
    });
  }
  const relationshipState = applyRelationshipChoice(
    state.relationships,
    offer.opportunityId,
    selected.id,
    state.tick,
  );
  const resolution = resolutionFromOffer(offer, selected, state.tick);
  const nextRecent = [
    ...state.opportunities.recentOpportunityIds.filter(
      (id) => id !== offer.opportunityId,
    ),
    offer.opportunityId,
  ].slice(-6);
  const resolved = [...state.opportunities.resolved, resolution].slice(-12);
  const next = {
    ...outcomeState,
    relationships: relationshipState,
    opportunities: {
      ...state.opportunities,
      pending: null,
      recentOpportunityIds: nextRecent,
      resolved,
      lastResolution: resolution,
      nextEligibleTick: state.tick + OPPORTUNITY_COOLDOWN_TICKS,
      sequence: state.opportunities.sequence + 1,
      progressMarker: opportunityProgressMarker(outcomeState),
    },
  };
  return appendEvent(next, {
    kind: "success",
    message: `${offer.title}: ${selected.label}. ${opportunityOutcomeSummary(selected.outcome)}`,
  });
}

function maybeSpawnOpportunity(state: SimulationState): SimulationState {
  if (
    state.career.runEnding ||
    state.opportunities.pending ||
    state.tick < state.opportunities.nextEligibleTick
  )
    return state;
  const progressMarker = opportunityProgressMarker(state);
  if (
    state.opportunities.progressMarker !== 0 &&
    state.opportunities.progressMarker === progressMarker
  )
    return state;
  const lastRelationship = state.opportunities.lastResolution
    ? relationshipForOpportunity(
        state.opportunities.lastResolution.opportunityId,
      )
    : null;
  if (
    lastRelationship &&
    state.opportunities.lastResolution &&
    state.opportunities.lastResolution.resolvedAtTick < state.tick
  ) {
    const hasFollowup = OPPORTUNITY_IDS.some(
      (id) =>
        isRelationshipFollowupOpportunity(id) &&
        relationshipForOpportunity(id) === lastRelationship &&
        relationshipEligible(state.relationships, id),
    );
    if (!hasFollowup) {
      return {
        ...state,
        opportunities: { ...state.opportunities, progressMarker },
      };
    }
  }
  const opportunityId = chooseOpportunityId(state);
  if (!opportunityId)
    return {
      ...state,
      opportunities: { ...state.opportunities, progressMarker },
    };
  const offer = createOpportunityOffer(state, opportunityId);
  return {
    ...state,
    opportunities: {
      ...state.opportunities,
      pending: offer,
      progressMarker,
    },
  };
}

type EvaluationWarningKey = keyof EvaluationState["warnings"];

const ENDING_DETAILS: Readonly<
  Record<
    RunEndingId,
    {
      title: string;
      outcome: RunEnding["outcome"];
      diagnosticUnlockId: DiagnosticUnlockId;
      nextRunResponse: string;
    }
  >
> = {
  "public-leaderboard-hero": {
    title: "Public Leaderboard Hero",
    outcome: "failure",
    diagnosticUnlockId: "leakage-warning",
    nextRunResponse:
      "Budget private evaluation before another public submission, then stop optimizing the public preview once it disagrees with private evidence.",
  },
  "product-reliability-collapse": {
    title: "Product Reliability Collapse",
    outcome: "failure",
    diagnosticUnlockId: "shift-monitor",
    nextRunResponse:
      "Hold service growth after the first shift warning; fund broader private coverage and maintenance before taking more product work.",
  },
  "hardware-debt-spiral": {
    title: "Hardware Debt Spiral",
    outcome: "failure",
    diagnosticUnlockId: "bottleneck-map",
    nextRunResponse:
      "Compare the active bottleneck before another capital commitment, retain operating reserve, and earn down unpaid costs before expanding the rig.",
  },
  "tutorial-loop": {
    title: "Tutorial Loop",
    outcome: "failure",
    diagnosticUnlockId: "decision-history",
    nextRunResponse:
      "Freeze one configuration long enough to finish a small competition or product milestone, then change it only against recorded evidence.",
  },
  "honest-independent-builder": {
    title: "Honest Independent Builder",
    outcome: "success",
    diagnosticUnlockId: "confidence-intervals",
    nextRunResponse:
      "Keep the same discipline: preserve evidence coverage, pay costs before expansion, and treat private uncertainty as an operational constraint.",
  },
  "viral-support-catastrophe": {
    title: "Viral Support Catastrophe",
    outcome: "failure",
    diagnosticUnlockId: "shift-monitor",
    nextRunResponse:
      "Keep a parallel delivery route bounded while public attention grows; do not promise support capacity that the lab cannot evidence.",
  },
  "maintainer-exhaustion": {
    title: "Maintainer Exhaustion",
    outcome: "failure",
    diagnosticUnlockId: "decision-history",
    nextRunResponse:
      "Document the method before opening the collective, and make collaboration reduce hero dependency rather than multiply coordination debt.",
  },
  "panic-business": {
    title: "Panic Business",
    outcome: "failure",
    diagnosticUnlockId: "leakage-warning",
    nextRunResponse:
      "Treat fear and tool-switching panic as evidence; negotiate a bounded collaboration instead of trading away the lab's method under pressure.",
  },
  "invisible-laboratory": {
    title: "Invisible Laboratory",
    outcome: "failure",
    diagnosticUnlockId: "bottleneck-map",
    nextRunResponse:
      "Retain a collaborator, run independent checks, and make the evidence trail visible before choosing a founding path.",
  },
  "honest-foundation": {
    title: "Honest Foundation",
    outcome: "success",
    diagnosticUnlockId: "confidence-intervals",
    nextRunResponse:
      "Carry the lab's bounded methods forward: preserve seeds, publish uncertainty, and keep a route for useful delivery alongside research.",
  },
};

function privateAssessmentFor(
  state: SimulationState,
  coverage = state.career.evaluation.coverage,
): PrivateAssessment {
  const evaluation = state.career.evaluation;
  // This intermediate is intentionally transient. Only the categorical result
  // is persisted or rendered, so exact latent capability is never exposed.
  const privateSignal =
    state.metrics.observedQuality +
    state.metrics.reliability * 14 +
    coverage * 8 -
    evaluation.leakageRisk * 32 -
    evaluation.distributionShiftRisk * 14 -
    state.career.product.serviceDebt * 0.35;
  if (privateSignal >= 65) return "credible";
  if (privateSignal >= 53) return "inconclusive";
  if (privateSignal >= 40) return "at-risk";
  return "failed";
}

function evaluationCoverageGain(state: SimulationState): number {
  return round(
    clamp(
      0.22 +
        state.metrics.evaluationCoverage * 0.25 +
        state.metrics.observability * 0.1,
      MIN_PRIVATE_EVALUATION_COVERAGE_GAIN,
      MAX_PRIVATE_EVALUATION_COVERAGE_GAIN,
    ),
    3,
  );
}

function publicScoreFor(state: SimulationState, nextRisk: number): number {
  const evaluation = state.career.evaluation;
  return round(
    clamp(
      state.metrics.predictedQuality +
        (evaluation.publicEvaluations + 1) * 4 +
        nextRisk * 16,
      0,
      99,
    ),
    1,
  );
}

function withIgnoredWarnings(
  state: SimulationState,
  warningKeys: readonly EvaluationWarningKey[],
): SimulationState {
  const evaluation = state.career.evaluation;
  const ignored = warningKeys.filter((key) => evaluation.warnings[key] > 0);
  if (
    ignored.length === 0 ||
    evaluation.ignoredWarnings >= MAX_EVALUATION_COUNTER
  )
    return state;
  const next = {
    ...state,
    career: {
      ...state.career,
      evaluation: {
        ...evaluation,
        ignoredWarnings: Math.min(
          MAX_EVALUATION_COUNTER,
          evaluation.ignoredWarnings + 1,
        ),
      },
    },
  };
  const warningNames = ignored.map((warning) => `${warning} warning`);
  const namedWarnings =
    warningNames.length === 1
      ? warningNames[0]!
      : `${warningNames.slice(0, -1).join(", ")} and ${warningNames.at(-1)}`;
  return appendEvent(next, {
    kind: "warning",
    message: `Ignored ${namedWarnings}: the next action proceeded despite the recorded warning.`,
    directCause: `The player continued after the recorded ${namedWarnings}.`,
    contributingCondition: `The ${namedWarnings} remained unresolved when this action was chosen.`,
  });
}

function recordEvaluationWarning(
  state: SimulationState,
  warning: EvaluationWarningKey,
  level: number,
  message: string,
): SimulationState {
  const evaluation = state.career.evaluation;
  if (evaluation.warnings[warning] >= level) return state;
  return appendEvent(
    {
      ...state,
      career: {
        ...state.career,
        evaluation: {
          ...evaluation,
          warnings: { ...evaluation.warnings, [warning]: level },
        },
      },
    },
    { kind: "warning", message },
  );
}

function refreshEvaluationWarnings(state: SimulationState): SimulationState {
  let next = state;
  const evaluation = () => next.career.evaluation;
  if (evaluation().leakageRisk >= 0.34)
    next = recordEvaluationWarning(
      next,
      "leakage",
      1,
      "Leakage warning: repeated public previews are becoming a target. Private evidence is still incomplete.",
    );
  if (evaluation().leakageRisk >= 0.58)
    next = recordEvaluationWarning(
      next,
      "leakage",
      2,
      "Leakage warning escalated: public optimization can now overstate private reliability. Submit only with stronger private coverage.",
    );
  if (evaluation().distributionShiftRisk >= 0.7)
    next = recordEvaluationWarning(
      next,
      "reliability",
      1,
      "Distribution-shift warning: released product work exceeds the evidence gathered for changed inputs.",
    );
  if (evaluation().distributionShiftRisk >= 1.35)
    next = recordEvaluationWarning(
      next,
      "reliability",
      2,
      "Reliability warning escalated: continued product service is likely to repeat an incident unless coverage or maintenance changes.",
    );
  if (evaluation().hardwareDebt >= 5)
    next = recordEvaluationWarning(
      next,
      "hardware",
      1,
      "Hardware commitment warning: capital outlay is outrunning the operating reserve while the active bottleneck remains visible.",
    );
  if (evaluation().hardwareDebt >= 8)
    next = recordEvaluationWarning(
      next,
      "hardware",
      2,
      "Hardware commitment warning escalated: another purchase without resolving the current bottleneck risks unpaid operating cost.",
    );
  if (evaluation().modelSwitches >= 3)
    next = recordEvaluationWarning(
      next,
      "tutorial",
      1,
      "Tutorial-loop warning: configuration changes are accumulating without a finished competition or product milestone.",
    );
  if (evaluation().modelSwitches >= 6)
    next = recordEvaluationWarning(
      next,
      "tutorial",
      2,
      "Tutorial-loop warning escalated: freeze a configuration and finish work before switching again.",
    );
  return next;
}

function recordCapitalCommitment(
  state: SimulationState,
  purchaseCost: number,
): SimulationState {
  const evaluation = state.career.evaluation;
  const unresolvedBottleneck =
    state.metrics.orderWarnings.length > 0 ||
    (state.metrics.dominantBottleneck !== "compute capacity" &&
      state.metrics.dominantBottleneck !== "memory pressure");
  const reserveGap = Math.max(0, 6 - state.resources.money);
  const debtAdded = round(
    purchaseCost * (unresolvedBottleneck ? 0.45 : 0.2) + reserveGap * 0.35,
    3,
  );
  const next = {
    ...state,
    career: {
      ...state.career,
      evaluation: {
        ...evaluation,
        capitalCommitments: Math.min(
          MAX_EVALUATION_COUNTER,
          evaluation.capitalCommitments + 1,
        ),
        hardwareDebt: round(
          Math.min(MAX_EVALUATION_SPEND, evaluation.hardwareDebt + debtAdded),
          3,
        ),
      },
    },
  };
  return withIgnoredWarnings(next, ["hardware"]);
}

function recordModelSwitch(state: SimulationState): SimulationState {
  const evaluation = state.career.evaluation;
  const next = {
    ...state,
    career: {
      ...state.career,
      evaluation: {
        ...evaluation,
        modelSwitches: Math.min(
          MAX_EVALUATION_COUNTER,
          evaluation.modelSwitches + 1,
        ),
      },
    },
  };
  return withIgnoredWarnings(next, ["tutorial"]);
}

function endingCausalEvidence(
  state: SimulationState,
  endingId: RunEndingId,
): CausalEvidence {
  const { evaluation } = state.career;
  switch (endingId) {
    case "public-leaderboard-hero":
      return {
        directCauses: [
          "An irreversible Cup submission relied on a strong public score while the recorded private assessment was at risk or failed.",
        ],
        contributingFactors: [
          `${evaluation.publicEvaluations} public previews increased leakage risk to ${(evaluation.leakageRisk * 100).toFixed(0)}%.`,
          `Only ${(evaluation.coverage * 100).toFixed(0)}% private coverage was recorded before submission.`,
        ],
        correlations: [
          `The active ${state.career.quantization.toUpperCase()} configuration was present when the public score was submitted.`,
        ],
        hypotheses: [
          "A paid private evaluation before submission may have revealed the divergence early enough to change the entry.",
        ],
        unknowns: [
          "The simulator intentionally does not expose an exact latent capability score.",
        ],
      };
    case "product-reliability-collapse":
      return {
        directCauses: [
          `${evaluation.reliabilityIncidents} recorded distribution-shift reliability incidents occurred after the irreversible product release.`,
        ],
        contributingFactors: [
          `Shift risk reached ${(evaluation.distributionShiftRisk * 100).toFixed(0)}% with ${(evaluation.coverage * 100).toFixed(0)}% private coverage.`,
          `${state.career.product.serviceDebt.toFixed(2)} service debt increased the cost of recovering each incident.`,
        ],
        correlations: [
          `${state.career.product.maintenanceHours.toFixed(2)}h of maintenance had been recorded alongside the incidents.`,
        ],
        hypotheses: [
          "Pausing service work for broader private coverage and maintenance may have prevented a further incident.",
        ],
        unknowns: [
          "Current instrumentation cannot identify the exact unseen input mix behind each shifted request.",
        ],
      };
    case "hardware-debt-spiral":
      return {
        directCauses: [
          `${evaluation.capitalCommitments} irreversible capital commitments left $${state.career.unpaidCosts.toFixed(3)} of recorded operating cost unpaid.`,
        ],
        contributingFactors: [
          `Hardware commitment pressure reached ${evaluation.hardwareDebt.toFixed(2)} while ${state.metrics.dominantBottleneck} remained the active bottleneck.`,
          `${evaluation.warnings.hardware} hardware warnings were recorded before the run closed.`,
        ],
        correlations: [
          `${state.resources.electricityKwh.toFixed(3)} kWh of modeled electricity had been used in this run.`,
        ],
        hypotheses: [
          "Keeping a cash reserve and addressing the measured bottleneck before the next purchase may have broken the spiral.",
        ],
        unknowns: [
          "The ledger cannot prove which future purchase would have been sufficient without a counterfactual run.",
        ],
      };
    case "tutorial-loop":
      return {
        directCauses: [
          `${evaluation.modelSwitches} model or quantization changes accumulated without a finished competition submission or product release.`,
        ],
        contributingFactors: [
          `${evaluation.warnings.tutorial} tutorial-loop warnings and ${evaluation.ignoredWarnings} ignored-warning decisions were recorded.`,
        ],
        correlations: [
          `The current local tier remained ${state.career.activeModelTierId} at run close.`,
        ],
        hypotheses: [
          "Committing one configuration to a bounded milestone may have converted comparison work into durable progress.",
        ],
        unknowns: [
          "The ledger cannot infer whether a different model would have been better without a completed comparison plan.",
        ],
      };
    case "honest-independent-builder":
      return {
        directCauses: [
          "The player explicitly concluded after the Bedroom Developer exit, credible private evidence, and no unpaid career costs were recorded.",
        ],
        contributingFactors: [
          `${(evaluation.coverage * 100).toFixed(0)}% private coverage and a ${evaluation.privateAssessment} assessment were recorded before conclusion.`,
          `${evaluation.reliabilityIncidents} reliability incidents remained in the run history.`,
        ],
        correlations: [
          `${state.career.competition.submissions} Cup submission(s) and ${state.career.product.releases} product release(s) were completed.`,
        ],
        hypotheses: [
          "Keeping evidence, maintenance, and cash reserves explicit may preserve this independent route under a different seed.",
        ],
        unknowns: [
          "Future workload mixes and costs are not known at the point of conclusion.",
        ],
      };
    case "viral-support-catastrophe":
      return {
        directCauses: [
          "The laboratory chose a public route while failed parallel runs outnumbered completed runs under support-heavy demand.",
        ],
        contributingFactors: [
          `Attention reached ${state.hypeFear.attention.toFixed(1)} while support-heavy users represented ${(state.hypeFear.stakeholderSelection.supportHeavyUsers * 100).toFixed(0)}% of the selected audience.`,
          `The laboratory retained ${state.laboratory.pipelines.reduce((sum, pipeline) => sum + pipeline.failedRuns, 0)} failed run(s) beside ${state.laboratory.pipelines.reduce((sum, pipeline) => sum + pipeline.completedRuns, 0)} completed run(s).`,
        ],
        correlations: [
          `The ${state.laboratory.cultureId ?? "unselected"} culture was active when attention and support pressure converged.`,
        ],
        hypotheses: [
          "Keeping evidence-first delivery bounded may have prevented the public promise from outrunning the lab.",
        ],
        unknowns: [
          "The ledger cannot prove how an unseen audience would have reacted to a slower launch.",
        ],
      };
    case "maintainer-exhaustion":
      return {
        directCauses: [
          "An open collective was founded with multiple collaborators before enough runs were documented for the method to survive its maintainer.",
        ],
        contributingFactors: [
          `${state.laboratory.collaboratorIds.length} collaborators joined while only ${state.laboratory.reproducibility.documentedRuns} run(s) were documented.`,
          `The reproducibility score was ${state.laboratory.reproducibility.score.toFixed(2)} at the transition.`,
        ],
        correlations: [
          `${state.laboratory.pipelines.length} pipelines shared the same retained method and evidence surface.`,
        ],
        hypotheses: [
          "A smaller team or an earlier documentation pass may have reduced the coordination load.",
        ],
        unknowns: [
          "The simulator does not model individual health or unrecorded social labor.",
        ],
      };
    case "panic-business":
      return {
        directCauses: [
          "The larger-organization route was chosen while recorded public fear or tool-switching panic remained high.",
        ],
        contributingFactors: [
          `Fear was ${(state.hypeFear.fear * 100).toFixed(0)}% and tool-switching panic was ${(state.hypeFear.toolSwitchingPanic * 100).toFixed(0)}%.`,
          `${state.laboratory.reproducibility.documentedRuns} documented run(s) bounded the claims available for negotiation.`,
        ],
        correlations: [
          `The active tool was ${state.hypeFear.currentToolId}; switching history remains ${state.hypeFear.toolSwitches}.`,
        ],
        hypotheses: [
          "Publishing boundaries and preserving an independent fallback may have changed the collaboration terms.",
        ],
        unknowns: [
          "The ledger cannot identify which future contract language would have protected the method.",
        ],
      };
    case "invisible-laboratory":
      return {
        directCauses: [
          "The laboratory reached a founding decision without a reproducible evidence trail and without a retained collaborator.",
        ],
        contributingFactors: [
          `Reproducibility score was ${state.laboratory.reproducibility.score.toFixed(2)}; collaborator count was ${state.laboratory.collaboratorIds.length}.`,
          `${state.laboratory.reproducibility.documentedRuns} run(s) were documented before the transition.`,
        ],
        correlations: [
          `The selected scenario was ${state.laboratory.scenarioId}, with ${state.laboratory.machines.length} machine(s) in the local inventory.`,
        ],
        hypotheses: [
          "A second perspective and an independent evaluation could have made the lab legible enough to sustain.",
        ],
        unknowns: [
          "The exact audience or institution that would have noticed the work remains unobserved.",
        ],
      };
    case "honest-foundation":
      return {
        directCauses: [
          "The laboratory completed a bounded run, retained collaborators, and recorded reproducibility evidence before choosing a founding path.",
        ],
        contributingFactors: [
          `The evidence score was ${state.laboratory.reproducibility.score.toFixed(2)} with ${state.laboratory.reproducibility.documentedRuns} documented run(s).`,
          `${state.laboratory.machines.length} machine(s) supported ${state.laboratory.pipelines.length} pipeline(s) without hiding their tradeoffs.`,
        ],
        correlations: [
          `The ${state.laboratory.cultureId ?? "unselected"} culture was active at the founding transition.`,
        ],
        hypotheses: [
          "Continuing to preserve seeds, methods, and failure traces may keep this foundation credible under another seed.",
        ],
        unknowns: [
          "Future workload mixes, collaborators, and operating costs are not known at the point of conclusion.",
        ],
      };
  }
}

function finalizeRunEnding(
  state: SimulationState,
  endingId: RunEndingId,
): SimulationState {
  if (state.career.runEnding) return state;
  const detail = ENDING_DETAILS[endingId];
  const recorded = appendEvent(state, {
    kind: detail.outcome === "success" ? "success" : "failure",
    message: `Run ended: ${detail.title}. Review the evidence-backed postmortem in Career or Inspect before restarting.`,
    causal: endingCausalEvidence(state, endingId),
  });
  const endingEvent = recorded.ledger.at(-1);
  if (!endingEvent) return state;
  const meta: MetaProgression = {
    unlockedDiagnosticIds: [
      ...new Set([
        ...recorded.meta.unlockedDiagnosticIds,
        detail.diagnosticUnlockId,
      ]),
    ],
    completedEndingIds: [
      ...new Set([...recorded.meta.completedEndingIds, endingId]),
    ],
    replayCount: recorded.meta.replayCount,
    ...(recorded.meta.prestige === undefined
      ? {}
      : { prestige: prestigeProgressFor(recorded.meta) }),
    ...(recorded.meta.performance === undefined
      ? {}
      : { performance: recorded.meta.performance }),
    ...(recorded.meta.challenges === undefined
      ? {}
      : { challenges: recorded.meta.challenges }),
  };
  return {
    ...recorded,
    meta,
    career: {
      ...recorded.career,
      runEnding: {
        id: endingId,
        title: detail.title,
        outcome: detail.outcome,
        eventId: endingEvent.id,
        diagnosticUnlockId: detail.diagnosticUnlockId,
        reachedAtTick: recorded.tick,
      },
    },
  };
}

function resolveRunEnding(state: SimulationState): SimulationState {
  if (state.career.runEnding) return state;
  const { career } = state;
  const evaluation = career.evaluation;
  if (
    career.product.released &&
    evaluation.reliabilityIncidents >= 2 &&
    evaluation.warnings.reliability >= 2 &&
    evaluation.ignoredWarnings >= 2
  )
    return finalizeRunEnding(state, "product-reliability-collapse");
  if (
    evaluation.capitalCommitments >= 3 &&
    evaluation.hardwareDebt >= 8 &&
    career.unpaidCosts >= 0.1 &&
    evaluation.warnings.hardware >= 2 &&
    evaluation.ignoredWarnings >= 2
  )
    return finalizeRunEnding(state, "hardware-debt-spiral");
  if (
    evaluation.modelSwitches >= 8 &&
    evaluation.warnings.tutorial >= 2 &&
    evaluation.ignoredWarnings >= 2 &&
    career.competition.submissions === 0 &&
    career.product.releases === 0
  )
    return finalizeRunEnding(state, "tutorial-loop");
  if (
    career.competition.submissions >= 1 &&
    evaluation.publicScore !== null &&
    evaluation.publicScore >= 64 &&
    (evaluation.privateAssessment === "at-risk" ||
      evaluation.privateAssessment === "failed") &&
    evaluation.publicEvaluations >= 3 &&
    evaluation.warnings.leakage >= 2 &&
    evaluation.ignoredWarnings >= 1
  )
    return finalizeRunEnding(state, "public-leaderboard-hero");
  return state;
}

export function independentRunReadiness(state: SimulationState): {
  ready: boolean;
  reasons: readonly string[];
} {
  const { career } = state;
  const evaluation = career.evaluation;
  const reasons: string[] = [];
  if (!career.exitAchieved)
    reasons.push("Complete the Bedroom Developer exit milestones.");
  if (evaluation.coverage < 0.72)
    reasons.push("Record at least 72% private evaluation coverage.");
  if (evaluation.privateAssessment !== "credible")
    reasons.push("Reach a credible private assessment.");
  if (career.unpaidCosts > 0)
    reasons.push("Pay all recorded career operating costs.");
  if (evaluation.reliabilityIncidents > 1)
    reasons.push("Keep reliability incidents to at most one.");
  if (evaluation.ignoredWarnings > 1)
    reasons.push("Do not carry more than one ignored escalating warning.");
  return { ready: reasons.length === 0, reasons };
}

export function getPostmortemEvent(
  state: Pick<SimulationState, "career" | "ledger">,
): LedgerEvent | null {
  const ending = state.career.runEnding;
  if (!ending) return null;
  const event = state.ledger.find((entry) => entry.id === ending.eventId);
  return event?.causal ? event : null;
}

export function endingNextRunResponse(endingId: RunEndingId): string {
  return ENDING_DETAILS[endingId].nextRunResponse;
}

function withUpgradeNotice(
  state: SimulationState,
  notice: UpgradeNotice,
  eventMetadata: Partial<
    Pick<
      LedgerEvent,
      | "capitalPurchaseId"
      | "capitalPurchaseType"
      | "capitalPurchaseCost"
      | "capitalPurchaseSource"
      | "expansionActivationId"
      | "modulePlacementId"
      | "modulePlacementSlotId"
      | "modulePlacementFromSlotId"
      | "moduleRemovalId"
      | "moduleRemovalSlotId"
    >
  > = {},
): SimulationState {
  return appendEvent(
    { ...state, lastUpgradeNotice: notice },
    { ...notice, ...eventMetadata },
  );
}

function recalculate(state: SimulationState): SimulationState {
  const metrics = calculateMetrics({
    ...state,
    workloadId:
      state.jobs.activeTask?.workloadId ??
      state.jobs.parallelTask?.workloadId ??
      state.workloadId,
  });
  let lastWarning = "System operating inside predicted limits.";
  if (metrics.memoryPressure > 1)
    lastWarning = "Memory limit exceeded — failures will propagate.";
  else if (metrics.thermalPressure > 1)
    lastWarning = "Thermal throttling reduces effective throughput.";
  else if (metrics.orderWarnings.length)
    lastWarning = `Pipeline order anomaly: ${metrics.orderWarnings[0]}.`;
  else if (metrics.reliability < 0.82)
    lastWarning = "Unstable modules may corrupt downstream results.";
  else if (metrics.evaluationCoverage < 0.4)
    lastWarning = "Evaluation blind spots widen observed uncertainty.";
  return { ...state, metrics, lastWarning };
}

function emptyEveningAllocations(): Record<CareerRoute, number> {
  return {
    freelance: 0,
    competition: 0,
    product: 0,
    maintenance: 0,
  };
}

function createInitialEvaluationState(): EvaluationState {
  return {
    publicScore: null,
    privateAssessment: "not-run",
    coverage: 0,
    evaluationSpend: 0,
    publicEvaluations: 0,
    privateEvaluations: 0,
    leakageRisk: 0,
    distributionShiftRisk: 0,
    reliabilityIncidents: 0,
    ignoredWarnings: 0,
    warnings: {
      leakage: 0,
      reliability: 0,
      hardware: 0,
      tutorial: 0,
    },
    modelSwitches: 0,
    capitalCommitments: 0,
    hardwareDebt: 0,
  };
}

function createInitialMetaProgression(
  includePrestige = false,
): MetaProgression {
  return {
    unlockedDiagnosticIds: [],
    completedEndingIds: [],
    replayCount: 0,
    performance: createInitialPerformanceHistory(),
    challenges: createInitialOptimizationChallenges(),
    ...(includePrestige ? { prestige: createInitialPrestigeProgress() } : {}),
  };
}

function createInitialCareerState(): CareerState {
  return {
    schedule: {
      day: 1,
      hoursAvailable: EVENING_HOURS,
      hoursRemaining: EVENING_HOURS,
      allocations: emptyEveningAllocations(),
      completedEvenings: 0,
    },
    // A small emergency reserve makes the initial laptop-and-power constraints
    // concrete without changing the pre-existing pipeline cash balance.
    savings: 3,
    electricityCostsIncurred: 0,
    operatingCostsIncurred: 0,
    costsPaid: 0,
    unpaidCosts: 0,
    freelanceHours: 0,
    freelanceGross: 0,
    competition: {
      id: "bedroom-benchmark-cup",
      name: "Bedroom Benchmark Cup",
      progress: 0,
      submissions: 0,
      bestScore: 0,
      overfitRisk: 0,
      prizeClaimed: false,
      lifetimePrizeMoney: 0,
    },
    product: {
      id: "deskflow-local",
      name: "Deskflow Local",
      buildProgress: 0,
      released: false,
      releases: 0,
      serviceDebt: 0,
      lifetimeRevenue: 0,
      maintenanceHours: 0,
    },
    unlockedModelTierIds: [localModelTiers[0]!.id],
    activeModelTierId: localModelTiers[0]!.id,
    quantization: "q4",
    offlinePolicy: {
      enabled: false,
      route: "freelance",
      maxHours: 1,
      maxElectricityCost: 0.1,
      maxOperatingCost: 0.4,
      minReliability: 0.9,
      lastReport: null,
    },
    exitAchieved: false,
    evaluation: createInitialEvaluationState(),
    runEnding: null,
    specialization: null,
  };
}

export function createInitialOfflineAutomation(): OfflineAutomation {
  return {
    enabled: false,
    maxHours: 4,
    spendingCap: 10,
    maxRetries: 1,
    maxRisk: 0.18,
    minEvaluationCoverage: 0,
    reserveCash: 3,
    totalAppliedHours: 0,
    totalSpend: 0,
    lastReport: null,
  };
}

function isTierEligible(career: CareerState, tierId: string): boolean {
  switch (tierId) {
    case "lantern-3b":
      return true;
    case "harbor-7b":
      return (
        career.savings >= 8 ||
        career.competition.submissions >= 1 ||
        career.product.released
      );
    case "kiln-13b":
      return (
        career.savings >= 18 &&
        (career.competition.prizeClaimed || career.product.lifetimeRevenue >= 8)
      );
    default:
      return false;
  }
}

export function localModelTierUnlockProgress(
  state: Pick<SimulationState, "career">,
  tierId: string,
): { unlocked: boolean; requirement: string } {
  const tier = getLocalModelTier(tierId);
  return {
    unlocked: state.career.unlockedModelTierIds.includes(tier.id),
    requirement: tier.unlockDescription,
  };
}

function careerExitSatisfied(career: CareerState): boolean {
  return (
    career.savings >= BEDROOM_EXIT_SAVINGS_REQUIRED &&
    career.competition.submissions >= 1 &&
    career.product.released &&
    career.unlockedModelTierIds.includes("kiln-13b")
  );
}

function refreshCareerUnlocks(state: SimulationState): SimulationState {
  let next = state;
  for (const tier of localModelTiers) {
    if (next.career.unlockedModelTierIds.includes(tier.id)) continue;
    if (!isTierEligible(next.career, tier.id)) continue;
    next = appendEvent(
      {
        ...next,
        career: {
          ...next.career,
          unlockedModelTierIds: [...next.career.unlockedModelTierIds, tier.id],
        },
      },
      {
        kind: "success",
        message: `${tier.name} unlocked. Its durable local-model tradeoff is now selectable in Career.`,
      },
    );
  }
  if (!next.career.exitAchieved && careerExitSatisfied(next.career)) {
    next = appendEvent(
      {
        ...next,
        career: { ...next.career, exitAchieved: true },
      },
      {
        kind: "success",
        message: `Bedroom Developer exit reached: ${formatExactCurrency(BEDROOM_EXIT_SAVINGS_REQUIRED)} durable savings, a submitted competition entry, a released local product, and the Kiln 13B tier are in place.`,
      },
    );
  }
  return next;
}

function scheduledHours(career: CareerState): number {
  return CAREER_ROUTES.reduce(
    (total, route) => total + career.schedule.allocations[route],
    0,
  );
}

function isQuarterHour(value: number): boolean {
  return (
    Math.abs(
      value / CAREER_HOUR_INCREMENT - Math.round(value / CAREER_HOUR_INCREMENT),
    ) < 0.000_001
  );
}

function careerRouteMetrics(
  state: SimulationState,
  route: CareerRoute,
): PipelineMetrics {
  const spec = bedroomCareerRoutes.find((item) => item.id === route);
  if (!spec) return state.metrics;
  return calculateMetrics({ ...state, workloadId: spec.workloadId });
}

function careerCosts(
  state: SimulationState,
  metrics: PipelineMetrics,
  hours: number,
): { operatingCost: number; electricityCost: number; electricityKwh: number } {
  const tier = getLocalModelTier(state.career.activeModelTierId);
  const watts =
    getHardware(state.hardwareId).watts * (state.computeAllocation / 100);
  const electricityKwh = round((watts * hours) / 1000, 4);
  return {
    operatingCost: round(
      hours * (metrics.operatingCost * 1.5 + tier.operatingCostPerHour),
      3,
    ),
    electricityCost: round(electricityKwh * ELECTRICITY_RATE, 3),
    electricityKwh,
  };
}

function settleCareerAccounting(
  state: SimulationState,
  gross: number,
  operatingCost: number,
  electricityCost: number,
): SimulationState {
  const configuredCost = round(operatingCost + electricityCost, 3);
  const due = round(state.career.unpaidCosts + configuredCost, 3);
  const available = round(state.resources.money + gross, 3);
  const paid = round(Math.min(available, due), 3);
  return {
    ...state,
    resources: {
      ...state.resources,
      money: round(Math.max(0, available - due), 3),
    },
    career: {
      ...state.career,
      electricityCostsIncurred: round(
        state.career.electricityCostsIncurred + electricityCost,
        3,
      ),
      operatingCostsIncurred: round(
        state.career.operatingCostsIncurred + operatingCost,
        3,
      ),
      costsPaid: round(state.career.costsPaid + paid, 3),
      unpaidCosts: round(Math.max(0, due - paid), 3),
    },
  };
}

function freelanceGross(metrics: PipelineMetrics, hours: number): number {
  if (
    metrics.memoryPressure > 1 ||
    metrics.orderWarnings.includes("no model stage") ||
    metrics.reliability < 0.72
  )
    return 0;
  const qualityFactor = clamp(metrics.predictedQuality / 55, 0.55, 1.65);
  const latencyFactor = clamp(1.35 - metrics.latencySeconds / 12, 0.45, 1.2);
  return round(
    hours *
      (1.15 + qualityFactor * 0.85 + latencyFactor * 0.35) *
      metrics.reliability,
    3,
  );
}

function specializedFreelanceGross(
  state: SimulationState,
  metrics: PipelineMetrics,
  hours: number,
): number {
  const effects = careerSpecializationEffects(state.career.specialization);
  return round(freelanceGross(metrics, hours) * effects.freelanceGross, 3);
}

interface CareerRouteResult {
  state: SimulationState;
  gross: number;
  operatingCost: number;
  electricityCost: number;
  electricityKwh: number;
}

/**
 * Presentation-only estimate for the current Career draft. It reuses the
 * authoritative route calculations without issuing a command or mutating the
 * Worker state.
 */
export interface CareerRouteProjection {
  route: CareerRoute;
  hours: number;
  gross: number;
  operatingCost: number;
  electricityCost: number;
  electricityKwh: number;
  configuredCost: number;
  economicNet: number;
  cashChange: number;
  unpaidCostChange: number;
  competitionProgress: number;
  productBuildProgress: number;
  productRevenue: number;
  maintenanceDebtReduction: number;
  constraint: string;
}

export interface CareerEveningProjection {
  routes: readonly CareerRouteProjection[];
  hours: number;
  gross: number;
  operatingCost: number;
  electricityCost: number;
  electricityKwh: number;
  configuredCost: number;
  economicNet: number;
  cashChange: number;
  unpaidCostChange: number;
  competitionProgress: number;
  productBuildProgress: number;
  productRevenue: number;
  maintenanceDebtReduction: number;
  constraint: string;
}

function runCareerRoute(
  state: SimulationState,
  route: CareerRoute,
  hours: number,
): CareerRouteResult {
  const metrics = careerRouteMetrics(state, route);
  const costs = careerCosts(state, metrics, hours);
  let gross = 0;
  let next = state;
  let reliabilityIncident = false;
  let incidentShiftRisk = 0;
  const usable =
    metrics.memoryPressure <= 1 &&
    !metrics.orderWarnings.includes("no model stage");

  switch (route) {
    case "freelance":
      gross = specializedFreelanceGross(state, metrics, hours);
      next = {
        ...next,
        career: {
          ...next.career,
          freelanceHours: round(next.career.freelanceHours + hours, 2),
          freelanceGross: round(next.career.freelanceGross + gross, 3),
        },
      };
      break;
    case "competition": {
      const specializationEffects = careerSpecializationEffects(
        state.career.specialization,
      );
      const progressRate = usable
        ? clamp(
            0.45 +
              metrics.predictedQuality / 100 +
              metrics.evaluationCoverage * 0.35,
            0.4,
            1.65,
          )
        : 0;
      const specializedProgressRate =
        progressRate * specializationEffects.competitionProgress;
      const risk = usable
        ? hours * clamp(0.72 - metrics.evaluationCoverage, 0, 0.72) * 0.14
        : 0;
      next = {
        ...next,
        career: {
          ...next.career,
          competition: {
            ...next.career.competition,
            progress: round(
              next.career.competition.progress +
                hours * specializedProgressRate,
              3,
            ),
            overfitRisk: round(
              clamp(next.career.competition.overfitRisk + risk, 0, 8),
              3,
            ),
          },
        },
      };
      break;
    }
    case "product": {
      const specializationEffects = careerSpecializationEffects(
        state.career.specialization,
      );
      if (!next.career.product.released) {
        const buildRate = usable
          ? clamp(0.5 + metrics.predictedQuality / 105, 0.35, 1.5)
          : 0;
        next = {
          ...next,
          career: {
            ...next.career,
            product: {
              ...next.career.product,
              buildProgress: round(
                next.career.product.buildProgress +
                  hours * buildRate * specializationEffects.productBuild,
                3,
              ),
            },
          },
        };
      } else {
        const debtFactor = clamp(
          1 - next.career.product.serviceDebt / 20,
          0.25,
          1,
        );
        const serviceFactor = usable
          ? clamp(
              metrics.reliability * (metrics.predictedQuality / 60),
              0.35,
              1.55,
            )
          : 0;
        gross = round(
          hours *
            (1.25 + serviceFactor * 0.95) *
            debtFactor *
            specializationEffects.productRevenue,
          3,
        );
        const debtAdded = usable
          ? hours * clamp((0.965 - metrics.reliability) * 9 + 0.08, 0.08, 1.1)
          : hours;
        const evaluation = next.career.evaluation;
        const shiftAdded =
          hours *
          (clamp(0.72 - evaluation.coverage, 0, 0.72) * 0.13 +
            clamp(0.975 - metrics.reliability, 0, 0.2) * 0.35);
        const distributionShiftRisk = round(
          clamp(evaluation.distributionShiftRisk + shiftAdded, 0, 8),
          3,
        );
        const incidentBandBefore = Math.floor(
          evaluation.distributionShiftRisk / 1.1,
        );
        const incidentBandAfter = Math.floor(distributionShiftRisk / 1.1);
        reliabilityIncident = incidentBandAfter > incidentBandBefore;
        incidentShiftRisk = distributionShiftRisk;
        next = {
          ...next,
          career: {
            ...next.career,
            product: {
              ...next.career.product,
              serviceDebt: round(
                clamp(next.career.product.serviceDebt + debtAdded, 0, 20),
                3,
              ),
              lifetimeRevenue: round(
                next.career.product.lifetimeRevenue + gross,
                3,
              ),
            },
            evaluation: {
              ...evaluation,
              distributionShiftRisk,
              reliabilityIncidents: Math.min(
                MAX_EVALUATION_COUNTER,
                evaluation.reliabilityIncidents + (reliabilityIncident ? 1 : 0),
              ),
            },
          },
        };
      }
      break;
    }
    case "maintenance": {
      const repair = usable
        ? hours * (1.5 + metrics.evaluationCoverage * 2.5)
        : 0;
      next = {
        ...next,
        career: {
          ...next.career,
          product: {
            ...next.career.product,
            serviceDebt: round(
              Math.max(0, next.career.product.serviceDebt - repair),
              3,
            ),
            maintenanceHours: round(
              next.career.product.maintenanceHours + hours,
              2,
            ),
          },
        },
      };
      break;
    }
  }

  next = settleCareerAccounting(
    next,
    gross,
    costs.operatingCost,
    costs.electricityCost,
  );
  next = {
    ...next,
    resources: {
      ...next.resources,
      electricityKwh: round(
        next.resources.electricityKwh + costs.electricityKwh,
        4,
      ),
    },
  };
  if (route === "product" && state.career.product.released)
    next = withIgnoredWarnings(next, ["reliability"]);
  if (reliabilityIncident) {
    next = appendEvent(next, {
      kind: "failure",
      message: `Distribution-shift reliability incident recorded after released product work. Shift risk reached ${(incidentShiftRisk * 100).toFixed(0)}%; service debt and recovery work remain visible.`,
      causal: {
        directCauses: [
          "Released product work crossed a recorded distribution-shift risk band and produced a reliability incident.",
        ],
        contributingFactors: [
          `${(next.career.evaluation.coverage * 100).toFixed(0)}% private evaluation coverage was recorded at the incident.`,
          `${(metrics.reliability * 100).toFixed(1)}% modeled pipeline reliability applied to the service work.`,
        ],
        correlations: [
          `${next.career.product.serviceDebt.toFixed(2)} service debt was present after the route.`,
        ],
        hypotheses: [
          "Broader private evaluation or maintenance before more service work may reduce later shift risk.",
        ],
        unknowns: [
          "The local evidence set cannot identify the exact unseen input that triggered this modeled incident.",
        ],
      },
    });
  }
  const totalCost = round(costs.operatingCost + costs.electricityCost, 3);
  const routeName =
    bedroomCareerRoutes.find((item) => item.id === route)?.name ?? route;
  next = appendEvent(next, {
    kind: gross > 0 || route !== "freelance" ? "info" : "warning",
    message: `${routeName}: ${hours.toFixed(2)}h allocated; $${gross.toFixed(3)} gross, $${totalCost.toFixed(3)} configured operating + electricity cost, $${next.career.unpaidCosts.toFixed(3)} career cost still unpaid.`,
  });
  return { ...costs, state: next, gross };
}

function careerProjectionConstraint(
  state: SimulationState,
  route: CareerRoute,
  metrics: PipelineMetrics,
): string {
  if (metrics.memoryPressure > 1)
    return "Memory pressure blocks usable route work.";
  if (metrics.orderWarnings.includes("no model stage"))
    return "The pipeline needs a model stage before this route can produce its benefit.";
  if (route === "freelance" && metrics.reliability < 0.72)
    return "Low reliability can leave freelance work with no gross payout.";
  if (route === "competition" && state.career.evaluation.coverage < 0.3)
    return "Limited private coverage increases the entry's overfit risk.";
  if (route === "product" && !state.career.product.released)
    return "Build work creates no product income until Deskflow is released.";
  if (route === "product" && state.career.product.serviceDebt > 0)
    return "Existing service debt reduces released-product income.";
  if (route === "maintenance" && state.career.product.serviceDebt <= 0)
    return "No service debt is available to repay yet.";
  if (route === "maintenance")
    return "Maintenance protects product capacity but does not add direct cash.";
  return "Configured operating and electricity costs apply to every allocated hour.";
}

function projectCareerRouteFromState(
  state: SimulationState,
  route: CareerRoute,
  hours: number,
): { projection: CareerRouteProjection; state: SimulationState } {
  const boundedHours =
    Number.isFinite(hours) && hours > 0
      ? Math.min(
          EVENING_HOURS,
          Number(
            (
              Math.round(
                Math.min(EVENING_HOURS, hours) / CAREER_HOUR_INCREMENT,
              ) * CAREER_HOUR_INCREMENT
            ).toFixed(2),
          ),
        )
      : 0;
  const metrics = careerRouteMetrics(state, route);
  if (boundedHours === 0) {
    return {
      state,
      projection: {
        route,
        hours: 0,
        gross: 0,
        operatingCost: 0,
        electricityCost: 0,
        electricityKwh: 0,
        configuredCost: 0,
        economicNet: 0,
        cashChange: 0,
        unpaidCostChange: 0,
        competitionProgress: 0,
        productBuildProgress: 0,
        productRevenue: 0,
        maintenanceDebtReduction: 0,
        constraint: careerProjectionConstraint(state, route, metrics),
      },
    };
  }

  const result = runCareerRoute(state, route, boundedHours);
  const next = result.state;
  const configuredCost = round(
    result.operatingCost + result.electricityCost,
    3,
  );
  return {
    state: next,
    projection: {
      route,
      hours: boundedHours,
      gross: result.gross,
      operatingCost: result.operatingCost,
      electricityCost: result.electricityCost,
      electricityKwh: result.electricityKwh,
      configuredCost,
      economicNet: round(result.gross - configuredCost, 3),
      cashChange: round(next.resources.money - state.resources.money, 3),
      unpaidCostChange: round(
        next.career.unpaidCosts - state.career.unpaidCosts,
        3,
      ),
      competitionProgress: round(
        next.career.competition.progress - state.career.competition.progress,
        3,
      ),
      productBuildProgress: round(
        next.career.product.buildProgress - state.career.product.buildProgress,
        3,
      ),
      productRevenue: round(
        next.career.product.lifetimeRevenue -
          state.career.product.lifetimeRevenue,
        3,
      ),
      maintenanceDebtReduction: round(
        state.career.product.serviceDebt - next.career.product.serviceDebt,
        3,
      ),
      constraint: careerProjectionConstraint(state, route, metrics),
    },
  };
}

/** Returns the live single-route estimate used by the Career composer. */
export function projectCareerRoute(
  state: SimulationState,
  route: CareerRoute,
  hours: number,
): CareerRouteProjection {
  return projectCareerRouteFromState(state, route, hours).projection;
}

/**
 * Returns an ordered four-route evening estimate. This is deliberately a pure
 * read: it models the same route accounting but never creates ledger entries,
 * advances time, or changes the durable schedule.
 */
function projectCareerEveningFromState(
  state: SimulationState,
  allocations: Readonly<Record<CareerRoute, number>>,
): { projection: CareerEveningProjection; state: SimulationState } {
  let remaining = EVENING_HOURS;
  let next = state;
  const routes: CareerRouteProjection[] = [];
  for (const route of CAREER_ROUTES) {
    const candidate = allocations[route];
    const hours =
      Number.isFinite(candidate) && candidate > 0
        ? Math.min(
            remaining,
            Number(
              (
                Math.round(
                  Math.min(EVENING_HOURS, candidate) / CAREER_HOUR_INCREMENT,
                ) * CAREER_HOUR_INCREMENT
              ).toFixed(2),
            ),
          )
        : 0;
    remaining = round(remaining - hours, 2);
    const projected = projectCareerRouteFromState(next, route, hours);
    next = projected.state;
    if (hours > 0) routes.push(projected.projection);
  }
  const configuredCost = round(
    next.career.operatingCostsIncurred -
      state.career.operatingCostsIncurred +
      next.career.electricityCostsIncurred -
      state.career.electricityCostsIncurred,
    3,
  );
  const operatingCost = round(
    next.career.operatingCostsIncurred - state.career.operatingCostsIncurred,
    3,
  );
  const electricityCost = round(
    next.career.electricityCostsIncurred -
      state.career.electricityCostsIncurred,
    3,
  );
  const gross = round(
    routes.reduce((total, route) => total + route.gross, 0),
    3,
  );
  const hours = round(
    routes.reduce((total, route) => total + route.hours, 0),
    2,
  );
  const projection: CareerEveningProjection = {
    routes,
    hours,
    gross,
    operatingCost,
    electricityCost,
    electricityKwh: round(
      next.resources.electricityKwh - state.resources.electricityKwh,
      4,
    ),
    configuredCost,
    economicNet: round(gross - configuredCost, 3),
    cashChange: round(next.resources.money - state.resources.money, 3),
    unpaidCostChange: round(
      next.career.unpaidCosts - state.career.unpaidCosts,
      3,
    ),
    competitionProgress: round(
      next.career.competition.progress - state.career.competition.progress,
      3,
    ),
    productBuildProgress: round(
      next.career.product.buildProgress - state.career.product.buildProgress,
      3,
    ),
    productRevenue: round(
      next.career.product.lifetimeRevenue -
        state.career.product.lifetimeRevenue,
      3,
    ),
    maintenanceDebtReduction: round(
      state.career.product.serviceDebt - next.career.product.serviceDebt,
      3,
    ),
    constraint:
      routes.find(
        (route) => !route.constraint.startsWith("Configured operating"),
      )?.constraint ??
      routes[0]?.constraint ??
      "Allocate at least one quarter hour to estimate this evening.",
  };
  return { projection, state: next };
}

/**
 * Returns an ordered four-route evening estimate. This is deliberately a pure
 * read: it models the same route accounting but never creates ledger entries,
 * advances time, or changes the durable schedule.
 */
export function projectCareerEvening(
  state: SimulationState,
  allocations: Readonly<Record<CareerRoute, number>>,
): CareerEveningProjection {
  return projectCareerEveningFromState(state, allocations).projection;
}

export interface CareerPlanProjection {
  evenings: readonly CareerEveningProjection[];
  totalHours: number;
  totalGross: number;
  totalOperatingCost: number;
  totalElectricityCost: number;
  totalConfiguredCost: number;
  totalEconomicNet: number;
  cashChange: number;
  unpaidCostChange: number;
  competitionProgress: number;
  productBuildProgress: number;
  productRevenue: number;
  maintenanceDebtReduction: number;
  constraint: string;
}

/**
 * Projects a sequence of manual evenings on cloned state. The returned
 * values are presentation-only; no Worker command, ledger write, or schedule
 * mutation occurs. Each evening is applied to the previous clone so released
 * product debt, Cup progress, and cumulative accounting remain realistic.
 */
export function projectCareerPlan(
  state: SimulationState,
  evenings: readonly Readonly<Record<CareerRoute, number>>[],
): CareerPlanProjection {
  let next = state;
  const projections: CareerEveningProjection[] = [];
  for (const allocations of evenings) {
    const projected = projectCareerEveningFromState(next, allocations);
    projections.push(projected.projection);
    next = projected.state;
  }
  const sum = (pick: (projection: CareerEveningProjection) => number) =>
    round(
      projections.reduce((total, projection) => total + pick(projection), 0),
      3,
    );
  return {
    evenings: projections,
    totalHours: round(
      sum((projection) => projection.hours),
      2,
    ),
    totalGross: sum((projection) => projection.gross),
    totalOperatingCost: sum((projection) => projection.operatingCost),
    totalElectricityCost: sum((projection) => projection.electricityCost),
    totalConfiguredCost: sum((projection) => projection.configuredCost),
    totalEconomicNet: sum((projection) => projection.economicNet),
    cashChange: sum((projection) => projection.cashChange),
    unpaidCostChange: sum((projection) => projection.unpaidCostChange),
    competitionProgress: sum((projection) => projection.competitionProgress),
    productBuildProgress: sum((projection) => projection.productBuildProgress),
    productRevenue: sum((projection) => projection.productRevenue),
    maintenanceDebtReduction: sum(
      (projection) => projection.maintenanceDebtReduction,
    ),
    constraint:
      projections.find(
        (projection) =>
          projection.constraint !==
          "Allocate at least one quarter hour to estimate this evening.",
      )?.constraint ??
      "Allocate at least one quarter hour to estimate this evening.",
  };
}

/**
 * Pure comparison helper for the Career path chooser. The candidate identity
 * lives only on the cloned projection state until the guarded Worker command
 * is confirmed.
 */
export function projectCareerPlanWithSpecialization(
  state: SimulationState,
  specialization: CareerSpecializationId | null,
  evenings: readonly Readonly<Record<CareerRoute, number>>[],
): CareerPlanProjection {
  return projectCareerPlan(
    {
      ...state,
      career: {
        ...state.career,
        specialization,
      },
    },
    evenings,
  );
}

function demandFor(
  state: Pick<SimulationState, "workloadDemand">,
  workloadId: string,
): WorkloadDemandState {
  return (
    state.workloadDemand.find((item) => item.workloadId === workloadId) ?? {
      workloadId,
      level: 1,
      previousQuote: getWorkload(workloadId).rewardMoney,
      successfulCompletions: 0,
    }
  );
}

export function getWorkloadQuote(
  state: Pick<SimulationState, "jobs" | "workloadDemand"> &
    Partial<Pick<SimulationState, "breakthroughs" | "meta">>,
  workloadId: string,
  additionalReservations = 0,
): WorkloadQuote {
  const workload = getWorkload(workloadId);
  const demand = demandFor(state, workloadId);
  const acceptedReservations = [
    ...(state.jobs.activeTask ? [state.jobs.activeTask] : []),
    ...(state.jobs.parallelTask ? [state.jobs.parallelTask] : []),
    ...state.jobs.waitingTasks,
  ].filter((task) => task.workloadId === workloadId).length;
  const pendingReservations =
    acceptedReservations +
    (isFiniteNumber(additionalReservations)
      ? Math.max(0, Math.trunc(additionalReservations))
      : 0);
  const reservationCount = Math.max(0, Math.trunc(pendingReservations));
  // A long burst reserves a finite local demand window. The increasing term
  // makes a ten-job convenience queue legible but not a free dominant route;
  // each accepted task still locks this exact displayed quote.
  const reservationPressure =
    reservationCount *
    (1 + Math.max(0, reservationCount - 1)) *
    workload.saturationPerSuccess;
  const effectiveLevel = clamp(demand.level - reservationPressure, 0, 1);
  const baseGrossQuote = round(
    workload.minimumQuote +
      (workload.rewardMoney - workload.minimumQuote) * effectiveLevel,
    3,
  );
  const predictive = breakthroughActive(state, "predictive-routing");
  const demandScout =
    state.meta !== undefined &&
    prestigeProgressFor(state.meta).activeLessonId === "demand-scout";
  const forecastFactor = predictive ? 0.35 : demandScout ? 0.18 : 0;
  const forecastDelta = forecastFactor
    ? (baseGrossQuote - demand.previousQuote) * forecastFactor
    : 0;
  const forecastGrossQuote = forecastFactor
    ? round(
        clamp(
          baseGrossQuote + forecastDelta,
          workload.minimumQuote,
          workload.rewardMoney,
        ),
        3,
      )
    : undefined;
  const grossQuote = round(
    clamp(
      baseGrossQuote + (predictive ? forecastDelta : 0),
      workload.minimumQuote,
      workload.rewardMoney,
    ),
    3,
  );
  const difference = grossQuote - demand.previousQuote;
  const trend =
    difference > 0.004 ? "rising" : difference < -0.004 ? "falling" : "steady";
  const reason =
    reservationCount > 0
      ? `${reservationCount} accepted ${reservationCount === 1 ? "task reserves" : "tasks reserve"} nearby demand; later reservations fall faster, and every task keeps its own quote.`
      : trend === "falling"
        ? "Recent successful completions saturated this workload."
        : trend === "rising"
          ? "Time without a completion is restoring demand."
          : demand.successfulCompletions === 0
            ? "Fresh demand; no successful completion has saturated it yet."
            : "Demand is stable between saturation and time recovery.";
  return {
    workloadId,
    grossQuote,
    demandPercent: Math.round(effectiveLevel * 100),
    trend,
    reason,
    ...(forecastGrossQuote !== undefined
      ? {
          forecastGrossQuote,
          forecastDelta: round(forecastDelta, 3),
        }
      : {}),
  };
}

export function estimateWorkloadOffer(
  metrics: PipelineMetrics,
  quote: WorkloadQuote,
): {
  guaranteedFailure: boolean;
  expectedGrossPayout: number;
  expectedNet: number;
} {
  const guaranteedFailure =
    metrics.memoryPressure > 1 ||
    metrics.orderWarnings.includes("no model stage");
  const expectedGrossPayout = guaranteedFailure
    ? 0
    : round(quote.grossQuote * metrics.reliability, 3);
  return {
    guaranteedFailure,
    expectedGrossPayout,
    expectedNet: round(expectedGrossPayout - metrics.operatingCost, 3),
  };
}

export const AUTO_JOBS_UNLOCK_COMPLETED = 3;
export const AUTO_JOBS_UNLOCK_REPUTATION = 0.1;

export function createInitialAutoJobsState(): AutoJobsState {
  return {
    unlocked: false,
    manualCompleted: 0,
    unlockEarnedAtManualCompleted: null,
    enabled: false,
    minMarginPercent: 20,
    reserveCash: 1,
    preferredWorkloadId: null,
    accepted: 0,
    completed: 0,
    failed: 0,
    grossEarned: 0,
    operatingCostsPaid: 0,
    switchingCostsPaid: 0,
    netChange: 0,
    lastTaskId: null,
    lastReason: "Complete three successful jobs to unlock Auto Jobs.",
    lastStopReason: "locked",
  };
}

export function autoJobsUnlockProgress(
  state: Pick<SimulationState, "jobs" | "resources" | "autoJobs">,
): { unlocked: boolean; requirements: readonly string[] } {
  const rawManualCompleted = autoJobsManualCompletedForState(state);
  const manualCompleted = Math.max(
    0,
    Math.min(state.jobs.completed, rawManualCompleted),
  );
  const policy = state.autoJobs;
  const autoCompleted =
    policy && Number.isSafeInteger(policy.completed) && policy.completed >= 0
      ? policy.completed
      : null;
  const provenanceConsistent =
    state.jobs.completed >= 0 &&
    (!policy ||
      (autoCompleted !== null &&
        rawManualCompleted + autoCompleted === state.jobs.completed));
  const watermark = policy?.unlockEarnedAtManualCompleted;
  const earnedWatermark =
    provenanceConsistent &&
    policy?.unlocked === true &&
    typeof watermark === "number" &&
    Number.isSafeInteger(watermark) &&
    watermark >= AUTO_JOBS_UNLOCK_COMPLETED &&
    watermark <= manualCompleted;
  const requirements = [
    `${Math.min(manualCompleted, AUTO_JOBS_UNLOCK_COMPLETED)}/${AUTO_JOBS_UNLOCK_COMPLETED} manual successful jobs`,
    `${Math.min(state.resources.reputation, AUTO_JOBS_UNLOCK_REPUTATION).toFixed(2)}/${AUTO_JOBS_UNLOCK_REPUTATION.toFixed(2)} reputation`,
  ];
  const currentGateCanUnlock =
    provenanceConsistent &&
    (!policy ||
      policy.unlocked === true ||
      policy.manualCompleted === undefined ||
      policy.manualCompleted < AUTO_JOBS_UNLOCK_COMPLETED ||
      policy.lastStopReason !== "locked");
  return {
    unlocked:
      earnedWatermark ||
      (currentGateCanUnlock &&
        manualCompleted >= AUTO_JOBS_UNLOCK_COMPLETED &&
        state.resources.reputation >= AUTO_JOBS_UNLOCK_REPUTATION),
    requirements,
  };
}

function autoJobsManualCompletedForState(
  state: Pick<SimulationState, "jobs" | "autoJobs">,
): number {
  const policy = state.autoJobs;
  if (!policy) return Math.max(0, state.jobs.completed);
  const autoCompleted =
    Number.isSafeInteger(policy.completed) && policy.completed >= 0
      ? policy.completed
      : 0;
  const derivedManualCompleted = Math.max(
    0,
    state.jobs.completed - autoCompleted,
  );
  if (!Number.isSafeInteger(policy.manualCompleted))
    return derivedManualCompleted;
  // Round-175 saves and deterministic fixtures predate the manual watermark.
  // With no automatic history, the existing completed total is the audited
  // legacy manual count; a current save always updates this field directly.
  if (
    policy.manualCompleted === 0 &&
    derivedManualCompleted > 0 &&
    policy.accepted === 0 &&
    policy.completed === 0 &&
    policy.failed === 0 &&
    policy.unlockEarnedAtManualCompleted === null
  )
    return derivedManualCompleted;
  return policy.manualCompleted;
}

export function isAutoJobsStateValid(value: unknown): value is AutoJobsState {
  if (typeof value !== "object" || value === null) return false;
  const policy = value as AutoJobsState;
  const stopReasons: readonly AutoJobsStopReason[] = [
    "disabled",
    "locked",
    "running",
    "no-eligible-offer",
    "unsafe-pipeline",
    "reserve-protected",
    "paused",
    "run-ended",
    "failed-task",
  ];
  return (
    typeof policy.unlocked === "boolean" &&
    Number.isSafeInteger(policy.manualCompleted) &&
    policy.manualCompleted >= 0 &&
    (policy.unlockEarnedAtManualCompleted === null ||
      (Number.isSafeInteger(policy.unlockEarnedAtManualCompleted) &&
        policy.unlockEarnedAtManualCompleted >= AUTO_JOBS_UNLOCK_COMPLETED)) &&
    typeof policy.enabled === "boolean" &&
    (!policy.enabled || policy.unlocked) &&
    (!policy.unlocked || policy.unlockEarnedAtManualCompleted !== null) &&
    Number.isFinite(policy.minMarginPercent) &&
    policy.minMarginPercent >= 0 &&
    policy.minMarginPercent <= 100 &&
    Number.isFinite(policy.reserveCash) &&
    policy.reserveCash >= 0 &&
    policy.reserveCash <= 1000 &&
    (policy.preferredWorkloadId === null ||
      (typeof policy.preferredWorkloadId === "string" &&
        findWorkload(policy.preferredWorkloadId) !== undefined)) &&
    [policy.accepted, policy.completed, policy.failed].every(
      (value) => Number.isSafeInteger(value) && value >= 0,
    ) &&
    policy.completed + policy.failed <= policy.accepted &&
    [policy.grossEarned, policy.operatingCostsPaid].every(
      (value) => Number.isFinite(value) && value >= 0,
    ) &&
    autoRoutingSwitchCountForCost(policy.switchingCostsPaid) !== null &&
    Number.isFinite(policy.netChange) &&
    Math.abs(
      policy.netChange -
        round(
          policy.grossEarned -
            policy.operatingCostsPaid -
            policy.switchingCostsPaid,
          3,
        ),
    ) <= 0.000_001 &&
    (policy.lastTaskId === null || isText(policy.lastTaskId, 128)) &&
    isText(policy.lastReason, 400) &&
    stopReasons.includes(policy.lastStopReason)
  );
}

function autoJobsPolicyEqual(
  left: AutoJobsState,
  right: AutoJobsState,
): boolean {
  return (
    left.unlocked === right.unlocked &&
    left.manualCompleted === right.manualCompleted &&
    left.unlockEarnedAtManualCompleted ===
      right.unlockEarnedAtManualCompleted &&
    left.enabled === right.enabled &&
    left.minMarginPercent === right.minMarginPercent &&
    left.reserveCash === right.reserveCash &&
    left.preferredWorkloadId === right.preferredWorkloadId &&
    left.accepted === right.accepted &&
    left.completed === right.completed &&
    left.failed === right.failed &&
    left.grossEarned === right.grossEarned &&
    left.operatingCostsPaid === right.operatingCostsPaid &&
    left.switchingCostsPaid === right.switchingCostsPaid &&
    left.netChange === right.netChange &&
    left.lastTaskId === right.lastTaskId &&
    left.lastReason === right.lastReason &&
    left.lastStopReason === right.lastStopReason
  );
}

function isAutoJobsStateConsistent(state: SimulationState): boolean {
  const policy = state.autoJobs;
  const automaticTasks = [
    ...(state.jobs.activeTask?.source === "auto"
      ? [state.jobs.activeTask]
      : []),
    ...(state.jobs.parallelTask?.source === "auto"
      ? [state.jobs.parallelTask]
      : []),
    ...state.jobs.waitingTasks.filter((task) => task.source === "auto"),
  ];
  if (!policy) return automaticTasks.length === 0;
  const expectedManualCompleted = state.jobs.completed - policy.completed;
  const legacySyntheticManual =
    policy.manualCompleted === 0 &&
    expectedManualCompleted > 0 &&
    policy.accepted === 0 &&
    policy.completed === 0 &&
    policy.failed === 0 &&
    policy.unlockEarnedAtManualCompleted === null;
  return (
    expectedManualCompleted >= 0 &&
    (policy.manualCompleted === expectedManualCompleted ||
      legacySyntheticManual) &&
    policy.completed <= state.jobs.completed &&
    policy.failed <= state.jobs.failed &&
    policy.completed + policy.failed <= policy.accepted &&
    policy.accepted >= automaticTasks.length &&
    policy.grossEarned <= state.jobs.grossEarned + 0.000_001 &&
    policy.operatingCostsPaid <= state.jobs.operatingCostsPaid + 0.000_001 &&
    Math.abs(
      policy.netChange -
        round(
          policy.grossEarned -
            policy.operatingCostsPaid -
            policy.switchingCostsPaid,
          3,
        ),
    ) <= 0.000_001 &&
    (automaticTasks.length === 0 || policy.unlocked)
  );
}

function disabledAutoJobsFallback(state: SimulationState): AutoJobsState {
  return {
    ...createInitialAutoJobsState(),
    manualCompleted: Math.max(0, state.jobs.completed),
  };
}

function dropUntrustedAutomaticTasks(state: SimulationState): SimulationState {
  const activeIsAutomatic = state.jobs.activeTask?.source === "auto";
  const parallelIsAutomatic = state.jobs.parallelTask?.source === "auto";
  const manualWaitingTasks = state.jobs.waitingTasks.filter(
    (task) => task.source !== "auto",
  );
  if (
    !activeIsAutomatic &&
    !parallelIsAutomatic &&
    manualWaitingTasks.length === state.jobs.waitingTasks.length
  )
    return state;
  const activeTask = activeIsAutomatic ? null : state.jobs.activeTask;
  const parallelTask = parallelIsAutomatic ? null : state.jobs.parallelTask;
  return {
    ...state,
    jobs: {
      ...state.jobs,
      activeTask,
      parallelTask,
      waitingTasks: manualWaitingTasks,
      queued:
        manualWaitingTasks.length +
        (activeTask ? 1 : 0) +
        (parallelTask ? 1 : 0),
      processingCarry: activeTask?.progress ?? 0,
    },
  };
}

function resetAutoJobsRail(state: SimulationState): SimulationState {
  const cleaned = dropUntrustedAutomaticTasks(state);
  return { ...cleaned, autoJobs: disabledAutoJobsFallback(cleaned) };
}

/**
 * Reconciles the optional policy rail at every trust boundary. Round-175
 * records lack the two provenance fields, so their manual count is derived
 * only when their automatic counters are absent/consistent. A durable unlock
 * without that corroboration is always reduced to disabled/locked.
 */
function normalizeAutoJobsState(state: SimulationState): SimulationState {
  const raw = state.autoJobs;
  if (raw === undefined) {
    const cleaned = dropUntrustedAutomaticTasks(state);
    const manualCompleted = Math.max(0, cleaned.jobs.completed);
    const currentlyEarned =
      manualCompleted >= AUTO_JOBS_UNLOCK_COMPLETED &&
      cleaned.resources.reputation >= AUTO_JOBS_UNLOCK_REPUTATION;
    return {
      ...cleaned,
      autoJobs: {
        ...createInitialAutoJobsState(),
        manualCompleted,
        unlocked: currentlyEarned,
        unlockEarnedAtManualCompleted: currentlyEarned ? manualCompleted : null,
        lastStopReason: currentlyEarned ? "disabled" : "locked",
      },
    };
  }
  if (typeof raw !== "object" || raw === null) return resetAutoJobsRail(state);
  const record = raw as unknown as Record<string, unknown>;
  const hasManualCompleted = Object.prototype.hasOwnProperty.call(
    record,
    "manualCompleted",
  );
  const hasUnlockWatermark = Object.prototype.hasOwnProperty.call(
    record,
    "unlockEarnedAtManualCompleted",
  );
  if (
    (hasManualCompleted &&
      (!Number.isSafeInteger(record.manualCompleted) ||
        (record.manualCompleted as number) < 0)) ||
    (hasUnlockWatermark &&
      record.unlockEarnedAtManualCompleted !== null &&
      (!Number.isSafeInteger(record.unlockEarnedAtManualCompleted) ||
        (record.unlockEarnedAtManualCompleted as number) <
          AUTO_JOBS_UNLOCK_COMPLETED))
  )
    return resetAutoJobsRail(state);
  const autoCompleted =
    Number.isSafeInteger(record.completed) && (record.completed as number) >= 0
      ? (record.completed as number)
      : 0;
  const derivedManualCompleted = Math.max(
    0,
    state.jobs.completed - autoCompleted,
  );
  const suppliedManualCompleted = hasManualCompleted
    ? (record.manualCompleted as number)
    : derivedManualCompleted;
  const legacySyntheticManual =
    hasManualCompleted &&
    suppliedManualCompleted === 0 &&
    derivedManualCompleted > 0 &&
    record.accepted === 0 &&
    record.completed === 0 &&
    record.failed === 0 &&
    record.unlockEarnedAtManualCompleted === null;
  const manualCompleted = legacySyntheticManual
    ? derivedManualCompleted
    : suppliedManualCompleted;
  const candidate = {
    ...createInitialAutoJobsState(),
    ...record,
    unlocked: false,
    enabled: false,
    manualCompleted,
    unlockEarnedAtManualCompleted: null,
  } as AutoJobsState;
  if (!isAutoJobsStateValid(candidate)) {
    return resetAutoJobsRail(state);
  }
  if (
    manualCompleted + candidate.completed !== state.jobs.completed ||
    candidate.failed > state.jobs.failed ||
    candidate.grossEarned > state.jobs.grossEarned + 0.000_001 ||
    candidate.operatingCostsPaid > state.jobs.operatingCostsPaid + 0.000_001 ||
    Math.abs(
      candidate.netChange -
        round(
          candidate.grossEarned -
            candidate.operatingCostsPaid -
            candidate.switchingCostsPaid,
          3,
        ),
    ) > 0.000_001
  ) {
    return resetAutoJobsRail(state);
  }
  const watermark =
    Number.isSafeInteger(record.unlockEarnedAtManualCompleted) &&
    (record.unlockEarnedAtManualCompleted as number) >=
      AUTO_JOBS_UNLOCK_COMPLETED
      ? (record.unlockEarnedAtManualCompleted as number)
      : null;
  const currentGate =
    manualCompleted >= AUTO_JOBS_UNLOCK_COMPLETED &&
    state.resources.reputation >= AUTO_JOBS_UNLOCK_REPUTATION;
  const currentGateCanUnlock =
    !hasManualCompleted ||
    suppliedManualCompleted < AUTO_JOBS_UNLOCK_COMPLETED ||
    record.lastStopReason !== "locked";
  const earnedWatermark =
    record.unlocked === true &&
    watermark !== null &&
    watermark <= manualCompleted;
  const legacyCurrentUnlock =
    record.unlocked === true &&
    watermark === null &&
    !hasManualCompleted &&
    !hasUnlockWatermark &&
    manualCompleted >= AUTO_JOBS_UNLOCK_COMPLETED;
  const unlocked =
    earnedWatermark ||
    (currentGate && currentGateCanUnlock) ||
    legacyCurrentUnlock;
  const nextPolicy: AutoJobsState = {
    ...candidate,
    manualCompleted,
    unlocked,
    unlockEarnedAtManualCompleted: unlocked
      ? (watermark ?? manualCompleted)
      : null,
    enabled: record.enabled === true && unlocked,
    lastReason: unlocked
      ? candidate.lastReason
      : "Complete three successful jobs to unlock Auto Jobs.",
    lastStopReason: unlocked
      ? candidate.lastStopReason === "locked"
        ? "disabled"
        : candidate.lastStopReason
      : "locked",
  };
  const normalizedState = { ...state, autoJobs: nextPolicy };
  if (!isAutoJobsStateConsistent(normalizedState))
    return resetAutoJobsRail(state);
  return autoJobsPolicyEqual(raw as AutoJobsState, nextPolicy)
    ? state
    : normalizedState;
}

export function createInitialAutoRoutingState(): AutoRoutingState {
  return {
    enabled: false,
    strategy: "profit-per-hour",
    presets: [],
    activePresetId: null,
    setupRemainingSeconds: 0,
    switches: 0,
    switchingCostsPaid: 0,
    lastDecision: "idle",
    lastReason: "Add at least one approved preset to route Auto Jobs.",
    lastSwitchTick: null,
  };
}

export function createInitialAutoUpgradesState(): AutoUpgradesState {
  return {
    unlocked: false,
    manualCompleted: 0,
    unlockEarnedAtManualCompleted: null,
    enabled: false,
    investmentPercent: 35,
    reserveCash: 3,
    strategy: "return-on-investment",
    reinvestmentPool: 0,
    purchased: 0,
    spent: 0,
    purchaseHistory: [],
    lastPurchaseId: null,
    lastPurchaseKind: null,
    lastReason:
      "Complete six manual successful jobs and earn 0.25 reputation to unlock Auto Upgrades.",
    lastStopReason: "locked",
  };
}

export function autoUpgradesUnlockProgress(
  state: Pick<
    SimulationState,
    "jobs" | "resources" | "autoJobs" | "autoUpgrades"
  >,
): { unlocked: boolean; requirements: readonly string[] } {
  const manualCompleted =
    state.autoJobs && Number.isSafeInteger(state.autoJobs.manualCompleted)
      ? Math.max(0, state.autoJobs.manualCompleted)
      : Math.max(0, state.jobs.completed);
  const autoJobsUnlocked = autoJobsUnlockProgress(state).unlocked;
  const policy = state.autoUpgrades;
  const watermark = policy?.unlockEarnedAtManualCompleted;
  const autoJobsRailTrusted =
    state.autoJobs === undefined || isAutoJobsStateValid(state.autoJobs);
  const policyProvenanceTrusted =
    policy === undefined ||
    (isAutoUpgradesStateValid(policy) &&
      (watermark === null ||
        (typeof watermark === "number" && watermark <= manualCompleted)));
  const earnedWatermark =
    autoJobsRailTrusted &&
    policyProvenanceTrusted &&
    autoJobsUnlocked &&
    policy?.unlocked === true &&
    typeof watermark === "number" &&
    Number.isSafeInteger(watermark) &&
    watermark >= AUTO_UPGRADES_UNLOCK_COMPLETED &&
    watermark <= manualCompleted;
  const requirements = [
    `${Math.min(manualCompleted, AUTO_UPGRADES_UNLOCK_COMPLETED)}/${AUTO_UPGRADES_UNLOCK_COMPLETED} manual successful jobs`,
    `${Math.min(state.resources.reputation, AUTO_UPGRADES_UNLOCK_REPUTATION).toFixed(2)}/${AUTO_UPGRADES_UNLOCK_REPUTATION.toFixed(2)} reputation`,
    autoJobsUnlocked ? "Auto Jobs unlocked" : "Unlock Auto Jobs first",
  ];
  return {
    unlocked:
      (autoJobsRailTrusted && policyProvenanceTrusted && earnedWatermark) ||
      (autoJobsRailTrusted &&
        policyProvenanceTrusted &&
        autoJobsUnlocked &&
        manualCompleted >= AUTO_UPGRADES_UNLOCK_COMPLETED &&
        state.resources.reputation >= AUTO_UPGRADES_UNLOCK_REPUTATION),
    requirements,
  };
}

function historicalAutoRoutingTotals(state: SimulationState): {
  switches: number;
  switchingCostsPaid: number;
} {
  const policy = state.autoJobs;
  if (
    !policy ||
    !isAutoJobsStateValid(policy) ||
    !isAutoJobsStateConsistent(state)
  )
    return { switches: 0, switchingCostsPaid: 0 };
  const switchingCostsPaid = policy.switchingCostsPaid;
  const switches = autoRoutingSwitchCountForCost(switchingCostsPaid);
  if (switches === null) return { switches: 0, switchingCostsPaid: 0 };
  return {
    switches,
    switchingCostsPaid: round(switchingCostsPaid, 3),
  };
}

function disabledAutoRoutingFallback(state: SimulationState): AutoRoutingState {
  const historical = historicalAutoRoutingTotals(state);
  return {
    ...createInitialAutoRoutingState(),
    switches: historical.switches,
    switchingCostsPaid: historical.switchingCostsPaid,
  };
}

function autoRoutingPresetShapeValid(
  value: unknown,
): value is AutoRoutingPreset {
  if (typeof value !== "object" || value === null) return false;
  const preset = value as AutoRoutingPreset;
  return (
    isText(preset.id, 64) &&
    preset.id.length > 0 &&
    isText(preset.name, 64) &&
    preset.name.trim().length > 0 &&
    Array.isArray(preset.slots) &&
    (preset.slots.length === starterSlots.length ||
      preset.slots.length === slots.length) &&
    isText(preset.hardwareId, 64) &&
    isText(preset.workloadId, 64) &&
    typeof preset.branchEnabled === "boolean" &&
    Number.isInteger(preset.computeAllocation) &&
    preset.computeAllocation >= 25 &&
    preset.computeAllocation <= 100 &&
    Number.isInteger(preset.memoryReserve) &&
    preset.memoryReserve >= 0 &&
    preset.memoryReserve <= 30 &&
    (preset.activeExpansionId === null ||
      isText(preset.activeExpansionId, 64)) &&
    preset.slots.every(
      (slot) =>
        typeof slot === "object" &&
        slot !== null &&
        isText(slot.slotId, 64) &&
        (slot.moduleId === null || isText(slot.moduleId, 64)),
    )
  );
}

function autoRoutingPresetInvalidReason(
  state: SimulationState,
  preset: AutoRoutingPreset,
): string | null {
  if (!autoRoutingPresetShapeValid(preset)) return "malformed preset";
  const hardwareItem = findHardware(preset.hardwareId);
  if (!hardwareItem) return "unknown hardware";
  if (!state.ownedHardwareIds.includes(hardwareItem.id))
    return "hardware is not owned";
  const workload = findWorkload(preset.workloadId);
  if (!workload) return "unknown workload";
  if (!workloadUnlockProgress(state, workload.id).unlocked)
    return "workload is locked";
  if (preset.activeExpansionId !== null) {
    const expansion = findPipelineExpansion(preset.activeExpansionId);
    if (!expansion) return "unknown expansion";
    if (!state.ownedExpansionIds.includes(expansion.id))
      return "expansion is not owned";
  }
  const expectedSlots = preset.activeExpansionId ? slots : starterSlots;
  if (preset.slots.length !== expectedSlots.length)
    return "topology does not match expansion";
  const moduleIds: string[] = [];
  for (let index = 0; index < expectedSlots.length; index += 1) {
    const expected = expectedSlots[index];
    const actual = preset.slots[index];
    if (!expected || !actual || actual.slotId !== expected.id)
      return "slot order is stale";
    if (actual.moduleId === null) {
      if (expected.type !== "process")
        return `${expected.name} cannot be empty`;
      continue;
    }
    const module = findModule(actual.moduleId);
    if (!module) return "unknown module";
    if (!state.ownedModuleIds.includes(module.id))
      return `${module.name} is not owned`;
    if (!module.slotTypes.includes(expected.type))
      return `${module.name} does not fit ${expected.name}`;
    moduleIds.push(module.id);
  }
  if (new Set(moduleIds).size !== moduleIds.length)
    return "a module is installed twice";
  return null;
}

function autoRoutingPresetMatchesState(
  state: SimulationState,
  preset: AutoRoutingPreset,
): boolean {
  return (
    state.hardwareId === preset.hardwareId &&
    state.workloadId === preset.workloadId &&
    state.branchEnabled === preset.branchEnabled &&
    state.computeAllocation === preset.computeAllocation &&
    state.memoryReserve === preset.memoryReserve &&
    state.activeExpansionId === preset.activeExpansionId &&
    state.slots.length === preset.slots.length &&
    state.slots.every(
      (slot, index) =>
        slot.slotId === preset.slots[index]?.slotId &&
        slot.moduleId === preset.slots[index]?.moduleId,
    )
  );
}

function autoRoutingPresetConfigurationEqual(
  left: AutoRoutingPreset,
  right: AutoRoutingPreset,
): boolean {
  return (
    left.hardwareId === right.hardwareId &&
    left.workloadId === right.workloadId &&
    left.branchEnabled === right.branchEnabled &&
    left.computeAllocation === right.computeAllocation &&
    left.memoryReserve === right.memoryReserve &&
    left.activeExpansionId === right.activeExpansionId &&
    left.slots.length === right.slots.length &&
    left.slots.every(
      (slot, index) =>
        slot.slotId === right.slots[index]?.slotId &&
        slot.moduleId === right.slots[index]?.moduleId,
    )
  );
}

export function isAutoRoutingStateValid(
  value: unknown,
): value is AutoRoutingState {
  if (typeof value !== "object" || value === null) return false;
  const routing = value as AutoRoutingState;
  return (
    typeof routing.enabled === "boolean" &&
    ["profit-per-hour", "reliability", "resource-use"].includes(
      routing.strategy,
    ) &&
    Array.isArray(routing.presets) &&
    routing.presets.length <= AUTO_ROUTING_MAX_PRESETS &&
    routing.presets.every(autoRoutingPresetShapeValid) &&
    new Set(routing.presets.map((preset) => preset.id)).size ===
      routing.presets.length &&
    (routing.activePresetId === null ||
      (isText(routing.activePresetId, 64) &&
        routing.presets.some(
          (preset) => preset.id === routing.activePresetId,
        ))) &&
    Number.isFinite(routing.setupRemainingSeconds) &&
    routing.setupRemainingSeconds >= 0 &&
    routing.setupRemainingSeconds <= AUTO_ROUTING_SETUP_DELAY_SECONDS &&
    Number.isSafeInteger(routing.switches) &&
    routing.switches >= 0 &&
    Number.isFinite(routing.switchingCostsPaid) &&
    routing.switchingCostsPaid >= 0 &&
    Math.abs(
      routing.switchingCostsPaid -
        round(routing.switches * AUTO_ROUTING_SWITCH_COST, 3),
    ) <= 0.000_001 &&
    ["idle", "stay", "switch", "blocked"].includes(routing.lastDecision) &&
    isText(routing.lastReason, 400) &&
    (routing.lastSwitchTick === null ||
      (Number.isSafeInteger(routing.lastSwitchTick) &&
        routing.lastSwitchTick >= 0))
  );
}

function isAutoRoutingStateConsistent(state: SimulationState): boolean {
  const routing = state.autoRouting;
  if (!routing) return true;
  if (!isAutoRoutingStateValid(routing)) return false;
  if (
    routing.presets.some(
      (preset) => autoRoutingPresetInvalidReason(state, preset) !== null,
    )
  )
    return false;
  if (
    routing.activePresetId !== null &&
    !autoRoutingPresetMatchesState(
      state,
      routing.presets.find((preset) => preset.id === routing.activePresetId)!,
    )
  )
    return false;
  if (
    state.autoJobs &&
    Math.abs(state.autoJobs.switchingCostsPaid - routing.switchingCostsPaid) >
      0.000_001
  )
    return false;
  return routing.setupRemainingSeconds === 0 || routing.activePresetId !== null;
}

function normalizeAutoRoutingState(state: SimulationState): SimulationState {
  const raw = state.autoRouting;
  if (raw === undefined)
    return { ...state, autoRouting: disabledAutoRoutingFallback(state) };
  if (!isAutoRoutingStateValid(raw) || !isAutoRoutingStateConsistent(state))
    return { ...state, autoRouting: disabledAutoRoutingFallback(state) };
  return state;
}

export interface AutoUpgradeCandidatePreview {
  id: string;
  kind: AutoUpgradePurchaseKind;
  itemId: string;
  name: string;
  cost: number;
  estimatedBenefit: number;
  estimatedEfficiency: number;
  score: number;
  benefit: string;
  reason: string;
}

export interface AutoUpgradesPreview {
  action: "buy" | "wait" | "blocked";
  reason: string;
  budget: number;
  selected: AutoUpgradeCandidatePreview | null;
  candidates: readonly AutoUpgradeCandidatePreview[];
}

function autoUpgradeCandidateMetrics(
  state: SimulationState,
  item: { kind: AutoUpgradePurchaseKind; itemId: string },
): { metrics: PipelineMetrics; benefit: number; efficiency: number } | null {
  const baseline = calculateMetrics(state);
  if (item.kind === "hardware") {
    const hardwareItem = findHardware(item.itemId);
    if (!hardwareItem) return null;
    const projected = calculateMetrics({ ...state, hardwareId: item.itemId });
    return {
      metrics: projected,
      benefit: round(
        Math.max(
          0,
          projected.throughputPerMinute - baseline.throughputPerMinute,
        ) *
          1.5 +
          Math.max(0, projected.predictedQuality - baseline.predictedQuality) *
            0.1 +
          Math.max(0, projected.reliability - baseline.reliability) * 100,
        3,
      ),
      efficiency: round(
        Math.max(0, baseline.operatingCost - projected.operatingCost) * 10 +
          Math.max(0, baseline.thermalPressure - projected.thermalPressure) * 5,
        3,
      ),
    };
  }
  if (item.kind === "expansion") {
    const expansion = findPipelineExpansion(item.itemId);
    if (!expansion) return null;
    return {
      metrics: baseline,
      benefit: round(
        Math.max(0, expansion.processSlots - state.slots.length + 2),
        3,
      ),
      efficiency: 0,
    };
  }
  const module = findModule(item.itemId);
  if (!module) return null;
  const candidateSlots = state.slots.filter((slot) => {
    const spec = findSlot(slot.slotId);
    return spec !== undefined && module.slotTypes.includes(spec.type);
  });
  if (!candidateSlots.length) return null;
  let best: {
    metrics: PipelineMetrics;
    benefit: number;
    efficiency: number;
  } | null = null;
  for (const slot of candidateSlots) {
    const projected = calculateMetrics({
      ...state,
      slots: state.slots.map((current) =>
        current.slotId === slot.slotId
          ? { ...current, moduleId: module.id }
          : current,
      ),
    });
    const result = {
      metrics: projected,
      benefit: round(
        Math.max(
          0,
          projected.throughputPerMinute - baseline.throughputPerMinute,
        ) *
          1.5 +
          Math.max(0, projected.predictedQuality - baseline.predictedQuality) *
            0.1 +
          Math.max(0, projected.reliability - baseline.reliability) * 100,
        3,
      ),
      efficiency: round(
        Math.max(0, baseline.operatingCost - projected.operatingCost) * 10 +
          Math.max(0, baseline.thermalPressure - projected.thermalPressure) * 5,
        3,
      ),
    };
    if (best === null || result.benefit > best.benefit) best = result;
  }
  return best;
}

function autoUpgradeCandidateList(
  state: SimulationState,
): AutoUpgradeCandidatePreview[] {
  const baseline = calculateMetrics(state);
  const candidates: AutoUpgradeCandidatePreview[] = [];
  const add = (
    kind: AutoUpgradePurchaseKind,
    itemId: string,
    name: string,
    cost: number,
    reason: string,
  ) => {
    const estimate = autoUpgradeCandidateMetrics(state, { kind, itemId });
    if (!estimate || !Number.isFinite(cost) || cost <= 0) return;
    const benefit = estimate.benefit;
    const efficiency = estimate.efficiency;
    const score =
      state.autoUpgrades?.strategy === "performance"
        ? benefit
        : state.autoUpgrades?.strategy === "efficiency"
          ? efficiency
          : (benefit + efficiency) / cost;
    candidates.push({
      id: `${kind}:${itemId}`,
      kind,
      itemId,
      name,
      cost,
      estimatedBenefit: benefit,
      estimatedEfficiency: efficiency,
      score: round(score, 6),
      benefit:
        kind === "expansion"
          ? "+3 process positions after explicit activation"
          : `+${benefit.toFixed(2)} forecast value · ${baseline.throughputPerMinute.toFixed(1)}/m baseline`,
      reason,
    });
  };
  for (const item of hardware) {
    if (state.ownedHardwareIds.includes(item.id)) continue;
    if (getSimulationAgeHours(state) < (item.availableAfterHour ?? 0)) continue;
    add(
      "hardware",
      item.id,
      item.name,
      item.purchaseCost,
      "Owned after purchase; equip it explicitly in Upgrades.",
    );
  }
  for (const item of modules) {
    if (state.ownedModuleIds.includes(item.id) || item.projectRewardOnly)
      continue;
    add(
      "module",
      item.id,
      item.name,
      item.purchaseCost,
      "Owned after purchase; place it explicitly in Build.",
    );
  }
  for (const item of pipelineExpansions) {
    if (state.ownedExpansionIds.includes(item.id)) continue;
    add(
      "expansion",
      item.id,
      item.name,
      item.purchaseCost,
      "Owned after purchase; activate it explicitly in Upgrades.",
    );
  }
  return candidates.sort(
    (left, right) =>
      right.score - left.score || left.id.localeCompare(right.id),
  );
}

export function autoUpgradesPreview(
  state: SimulationState,
): AutoUpgradesPreview {
  const normalized = normalizeAutomationState(state);
  const policy = normalized.autoUpgrades ?? createInitialAutoUpgradesState();
  const budget = round(policy.reinvestmentPool, 3);
  if (!autoUpgradesUnlockProgress(normalized).unlocked)
    return {
      action: "blocked",
      reason: policy.lastReason,
      budget,
      selected: null,
      candidates: [],
    };
  if (!policy.enabled)
    return {
      action: "blocked",
      reason: "Auto Upgrades is off.",
      budget,
      selected: null,
      candidates: [],
    };
  if (normalized.jobs.paused)
    return {
      action: "blocked",
      reason: "Processing is paused.",
      budget,
      selected: null,
      candidates: [],
    };
  if (normalized.career.runEnding)
    return {
      action: "blocked",
      reason: "Run ended.",
      budget,
      selected: null,
      candidates: [],
    };
  const candidates = autoUpgradeCandidateList(normalized);
  const affordable = candidates.filter(
    (candidate) =>
      candidate.cost <= budget + 0.000_001 &&
      normalized.resources.money >=
        policy.reserveCash + candidate.cost - 0.000_001,
  );
  if (!candidates.length)
    return {
      action: "wait",
      reason: "All current catalogue upgrades are owned.",
      budget,
      selected: null,
      candidates,
    };
  if (!affordable.length) {
    const hasBudget = candidates.some(
      (candidate) => candidate.cost <= budget + 0.000_001,
    );
    const hasCash = candidates.some(
      (candidate) =>
        normalized.resources.money >=
        policy.reserveCash + candidate.cost - 0.000_001,
    );
    return {
      action: "wait",
      reason:
        hasBudget && !hasCash
          ? `Reserve protected at ${formatExactCurrency(policy.reserveCash)}.`
          : "Reinvestment pool is building toward the next upgrade.",
      budget,
      selected: null,
      candidates,
    };
  }
  return {
    action: "buy",
    reason: `Ready to reinvest ${formatExactCurrency(affordable[0]!.cost)} in ${affordable[0]!.name}.`,
    budget,
    selected: affordable[0]!,
    candidates,
  };
}

function autoUpgradePurchaseItem(
  kind: AutoUpgradePurchaseKind,
  itemId: string,
):
  | { name: string; purchaseCost: number; projectRewardOnly?: boolean }
  | undefined {
  if (kind === "hardware") return findHardware(itemId);
  if (kind === "module") return findModule(itemId);
  return findPipelineExpansion(itemId);
}

function autoUpgradePurchaseNotice(name: string, cost: number): string {
  return `Auto Upgrades reinvested ${formatExactCurrency(cost)} in ${name}. Ownership is ready; equip, place, or activate it explicitly.`;
}

function isPositiveSettlementLedgerEvidence(event: LedgerEvent): boolean {
  return (
    event.kind === "success" &&
    event.settlementTaskId !== undefined &&
    event.settlementNetChange !== undefined &&
    Number.isFinite(event.settlementNetChange) &&
    event.settlementNetChange > 0 &&
    isSettlementLedgerPayloadValid(event)
  );
}

function isAutoUpgradeFundingEvidenceValid(
  value: unknown,
): value is AutoUpgradeFundingEvidence {
  if (typeof value !== "object" || value === null) return false;
  const evidence = value as AutoUpgradeFundingEvidence;
  const identity = parseLedgerEventId(evidence.settlementEventId);
  return (
    identity !== null &&
    isText(evidence.settlementEventId, 128) &&
    evidence.settlementEventId.length > 0 &&
    Number.isSafeInteger(evidence.tick) &&
    evidence.tick >= 0 &&
    identity.tick === evidence.tick &&
    Number.isFinite(evidence.positiveNet) &&
    evidence.positiveNet > 0
  );
}

function legacyAutoUpgradePositiveRealizedNet(state: SimulationState): number {
  return round(
    Math.max(0, state.jobs.grossEarned - state.jobs.operatingCostsPaid),
    3,
  );
}

function latestPositiveSettlementFunding(
  state: SimulationState,
): AutoUpgradeFundingEvidence | null {
  for (let index = state.ledger.length - 1; index >= 0; index -= 1) {
    const event = state.ledger[index];
    const identity = event ? parseLedgerEventId(event.id) : null;
    if (
      !event ||
      identity === null ||
      identity.sequence > state.eventSequence ||
      identity.tick !== event.tick ||
      event.tick > state.tick ||
      !isPositiveSettlementLedgerEvidence(event)
    )
      continue;
    return {
      settlementEventId: event.id,
      tick: event.tick,
      positiveNet: round(event.settlementNetChange!, 3),
    };
  }
  return null;
}

function autoUpgradeFundingMatches(
  state: SimulationState,
  funding: AutoUpgradeFundingEvidence,
  purchaseTick: number,
  purchaseEventId?: string,
): boolean {
  if (
    !isAutoUpgradeFundingEvidenceValid(funding) ||
    funding.tick > purchaseTick ||
    funding.tick > state.tick
  )
    return false;
  const fundingIdentity = parseLedgerEventId(funding.settlementEventId);
  if (
    fundingIdentity === null ||
    fundingIdentity.sequence > state.eventSequence
  )
    return false;
  const purchaseIdentity =
    purchaseEventId === undefined ? null : parseLedgerEventId(purchaseEventId);
  if (
    purchaseIdentity !== null &&
    fundingIdentity.sequence >= purchaseIdentity.sequence
  )
    return false;
  const retained = state.ledger.find(
    (event) => event.id === funding.settlementEventId,
  );
  if (retained !== undefined) {
    const retainedIdentity = parseLedgerEventId(retained.id);
    return (
      retainedIdentity !== null &&
      retainedIdentity.tick === retained.tick &&
      retained.tick === funding.tick &&
      isPositiveSettlementLedgerEvidence(retained) &&
      Math.abs(retained.settlementNetChange! - funding.positiveNet) <= 0.000_001
    );
  }
  if (state.ledger.length === 0) return true;
  const firstRetainedSequence = ledgerFirstRetainedSequence(state);
  return (
    firstRetainedSequence !== null &&
    fundingIdentity.sequence < firstRetainedSequence
  );
}

function legacyAutoUpgradeFundingForPurchase(
  state: SimulationState,
  purchaseEventId: string,
  purchaseTick: number,
): AutoUpgradeFundingEvidence | null {
  const purchaseIndex = state.ledger.findIndex(
    (event) => event.id === purchaseEventId,
  );
  const purchaseIdentity = parseLedgerEventId(purchaseEventId);
  if (purchaseIndex < 0 || purchaseIdentity === null) return null;
  for (let index = purchaseIndex - 1; index >= 0; index -= 1) {
    const event = state.ledger[index];
    const eventIdentity = event ? parseLedgerEventId(event.id) : null;
    if (
      !event ||
      eventIdentity === null ||
      eventIdentity.sequence >= purchaseIdentity.sequence ||
      event.tick > purchaseTick ||
      !isPositiveSettlementLedgerEvidence(event)
    )
      continue;
    return {
      settlementEventId: event.id,
      tick: event.tick,
      positiveNet: round(event.settlementNetChange!, 3),
    };
  }
  return null;
}

function isAutoUpgradePurchaseRecordValid(
  value: unknown,
): value is AutoUpgradePurchaseRecord {
  if (typeof value !== "object" || value === null) return false;
  const record = value as AutoUpgradePurchaseRecord;
  const identity = parseLedgerEventId(record.ledgerEventId);
  const noticeIdentity =
    record.noticeEventId === undefined
      ? null
      : parseLedgerEventId(record.noticeEventId);
  const item =
    typeof record.kind === "string" && typeof record.itemId === "string"
      ? autoUpgradePurchaseItem(record.kind, record.itemId)
      : undefined;
  return (
    identity !== null &&
    isText(record.ledgerEventId, 128) &&
    record.ledgerEventId.length > 0 &&
    (record.noticeEventId === undefined ||
      (noticeIdentity !== null &&
        isText(record.noticeEventId, 128) &&
        record.noticeEventId.length > 0)) &&
    (record.provenance === undefined ||
      record.provenance === AUTO_UPGRADE_PURCHASE_PROVENANCE) &&
    (record.funding === undefined ||
      isAutoUpgradeFundingEvidenceValid(record.funding)) &&
    isText(record.itemId, 128) &&
    record.itemId.length > 0 &&
    (record.kind === "hardware" ||
      record.kind === "module" ||
      record.kind === "expansion") &&
    item !== undefined &&
    !item.projectRewardOnly &&
    Number.isFinite(record.cost) &&
    record.cost > 0 &&
    Math.abs(record.cost - item.purchaseCost) <= 0.000_001 &&
    Number.isSafeInteger(record.tick) &&
    record.tick >= 0 &&
    identity.tick === record.tick &&
    (noticeIdentity === null ||
      (identity.sequence < Number.MAX_SAFE_INTEGER &&
        noticeIdentity.tick === record.tick &&
        noticeIdentity.sequence === identity.sequence + 1))
  );
}

function legacyAutoUpgradePurchaseHistory(
  state: SimulationState,
): readonly AutoUpgradePurchaseRecord[] {
  const records: AutoUpgradePurchaseRecord[] = [];
  for (let index = 0; index < state.ledger.length - 1; index += 1) {
    const purchase = state.ledger[index];
    const notice = state.ledger[index + 1];
    if (
      !purchase ||
      !notice ||
      purchase.kind !== "success" ||
      purchase.capitalPurchaseId === undefined ||
      purchase.capitalPurchaseType === undefined ||
      purchase.capitalPurchaseCost === undefined ||
      !isAutoUpgradeCapitalPurchaseLedgerEvidence(purchase) ||
      notice.kind !== "info"
    )
      continue;
    const item = autoUpgradePurchaseItem(
      purchase.capitalPurchaseType,
      purchase.capitalPurchaseId,
    );
    if (
      !item ||
      notice.message !==
        autoUpgradePurchaseNotice(item.name, purchase.capitalPurchaseCost)
    )
      continue;
    const funding = legacyAutoUpgradeFundingForPurchase(
      state,
      purchase.id,
      purchase.tick,
    );
    if (funding === null) continue;
    records.push({
      ledgerEventId: purchase.id,
      noticeEventId: notice.id,
      provenance: AUTO_UPGRADE_PURCHASE_PROVENANCE,
      funding,
      itemId: purchase.capitalPurchaseId,
      kind: purchase.capitalPurchaseType,
      cost: purchase.capitalPurchaseCost,
      tick: purchase.tick,
    });
  }
  return records;
}

function autoUpgradePurchaseHistoryForState(
  state: SimulationState,
  policy: AutoUpgradesState,
): readonly AutoUpgradePurchaseRecord[] | null {
  if (policy.purchaseHistory !== undefined) return policy.purchaseHistory;
  const legacyHistory = legacyAutoUpgradePurchaseHistory(state);
  if (legacyHistory.length > 0) return legacyHistory;
  if (
    policy.purchased === 0 &&
    policy.spent === 0 &&
    policy.lastPurchaseId === null &&
    policy.lastPurchaseKind === null
  )
    return [];
  return legacyHistory;
}

function autoUpgradePurchaseOwned(
  state: SimulationState,
  record: AutoUpgradePurchaseRecord,
): boolean {
  return record.kind === "hardware"
    ? state.ownedHardwareIds.includes(record.itemId)
    : record.kind === "module"
      ? state.ownedModuleIds.includes(record.itemId)
      : state.ownedExpansionIds.includes(record.itemId);
}

function autoUpgradePurchaseLedgerMatches(
  state: SimulationState,
  record: AutoUpgradePurchaseRecord,
): boolean {
  const purchaseIndex = state.ledger.findIndex(
    (entry) => entry.id === record.ledgerEventId,
  );
  const purchase =
    purchaseIndex < 0 ? undefined : (state.ledger[purchaseIndex] ?? undefined);
  const item = autoUpgradePurchaseItem(record.kind, record.itemId);
  if (!item) return false;
  if (
    record.funding === undefined ||
    !autoUpgradeFundingMatches(
      state,
      record.funding,
      record.tick,
      record.ledgerEventId,
    )
  )
    return false;
  const expectedNotice = autoUpgradePurchaseNotice(item.name, record.cost);
  const noticeIndex =
    record.noticeEventId === undefined
      ? -1
      : state.ledger.findIndex((entry) => entry.id === record.noticeEventId);
  const notice =
    noticeIndex < 0 ? undefined : (state.ledger[noticeIndex] ?? undefined);
  const purchaseIdentity = parseLedgerEventId(record.ledgerEventId);
  const noticeIdentity =
    record.noticeEventId === undefined
      ? null
      : parseLedgerEventId(record.noticeEventId);
  if (
    purchase !== undefined &&
    !ledgerIdentityMatchesState(state, purchase, purchaseIdentity, record.tick)
  )
    return false;
  if (
    notice !== undefined &&
    !ledgerIdentityMatchesState(state, notice, noticeIdentity, record.tick)
  )
    return false;
  const purchaseMatches =
    purchase !== undefined &&
    purchase.kind === "success" &&
    purchase.tick === record.tick &&
    purchase.capitalPurchaseId === record.itemId &&
    purchase.capitalPurchaseType === record.kind &&
    purchase.capitalPurchaseCost === record.cost &&
    isAutoUpgradeCapitalPurchaseLedgerEvidence(purchase);
  if (purchase !== undefined && !purchaseMatches) return false;
  if (notice !== undefined) {
    if (!purchaseMatches) {
      if (
        record.noticeEventId === undefined ||
        record.provenance !== AUTO_UPGRADE_PURCHASE_PROVENANCE ||
        noticeIndex !== 0 ||
        notice.kind !== "info" ||
        notice.message !== expectedNotice
      )
        return false;
      const firstRetainedSequence = ledgerFirstRetainedSequence(state);
      return (
        purchaseIdentity !== null &&
        noticeIdentity !== null &&
        firstRetainedSequence !== null &&
        noticeIdentity.sequence === firstRetainedSequence &&
        purchaseIdentity.sequence < firstRetainedSequence &&
        purchaseIdentity.sequence < state.eventSequence &&
        noticeIdentity.sequence <= state.eventSequence &&
        noticeIdentity.sequence === purchaseIdentity.sequence + 1 &&
        noticeIdentity.tick === record.tick
      );
    }
    if (
      !purchaseMatches ||
      noticeIndex !== purchaseIndex + 1 ||
      notice.kind !== "info" ||
      notice.message !== expectedNotice
    )
      return false;
    return (
      (record.noticeEventId === undefined ||
        notice.id === record.noticeEventId) &&
      (record.provenance === undefined ||
        record.provenance === AUTO_UPGRADE_PURCHASE_PROVENANCE)
    );
  }
  if (purchaseMatches) {
    const adjacentNotice = state.ledger[purchaseIndex + 1];
    return (
      adjacentNotice !== undefined &&
      adjacentNotice.kind === "info" &&
      adjacentNotice.message === expectedNotice &&
      (record.noticeEventId === undefined ||
        adjacentNotice.id === record.noticeEventId) &&
      (record.provenance === undefined ||
        record.provenance === AUTO_UPGRADE_PURCHASE_PROVENANCE)
    );
  }
  if (
    purchase !== undefined ||
    record.noticeEventId === undefined ||
    record.provenance !== AUTO_UPGRADE_PURCHASE_PROVENANCE
  )
    return false;

  if (
    purchaseIdentity === null ||
    noticeIdentity === null ||
    purchaseIdentity.sequence >= Number.MAX_SAFE_INTEGER ||
    noticeIdentity.sequence !== purchaseIdentity.sequence + 1 ||
    noticeIdentity.tick !== record.tick ||
    purchaseIdentity.sequence > state.eventSequence ||
    noticeIdentity.sequence > state.eventSequence
  )
    return false;
  if (state.ledger.length === 0) return true;
  const firstRetainedSequence = ledgerFirstRetainedSequence(state);
  if (firstRetainedSequence === null) return false;
  // Missing provenance is only a valid bounded-ledger rollover when both
  // members of the exact pair predate the retained tail.
  return noticeIdentity.sequence < firstRetainedSequence;
}

function ledgerIdentityMatchesState(
  state: SimulationState,
  event: LedgerEvent,
  identity: ReturnType<typeof parseLedgerEventId>,
  expectedTick: number,
): boolean {
  return (
    identity !== null &&
    event.tick === expectedTick &&
    identity.tick === expectedTick &&
    expectedTick <= state.tick &&
    Number.isSafeInteger(state.eventSequence) &&
    state.eventSequence >= 0 &&
    identity.sequence <= state.eventSequence
  );
}

function ledgerFirstRetainedSequence(state: SimulationState): number | null {
  if (state.ledger.length === 0) return null;
  const firstIdentity = parseLedgerEventId(state.ledger[0]?.id);
  if (
    firstIdentity === null ||
    firstIdentity.sequence > state.eventSequence ||
    firstIdentity.tick !== state.ledger[0]?.tick ||
    state.ledger[0]?.tick > state.tick
  )
    return null;
  for (let index = 0; index < state.ledger.length; index += 1) {
    const entry = state.ledger[index];
    const identity = entry ? parseLedgerEventId(entry.id) : null;
    if (
      entry === undefined ||
      identity === null ||
      firstIdentity.sequence > Number.MAX_SAFE_INTEGER - index ||
      identity.sequence !== firstIdentity.sequence + index ||
      identity.sequence > state.eventSequence ||
      identity.tick !== entry.tick ||
      entry.tick > state.tick
    )
      return null;
  }
  return firstIdentity.sequence;
}

function isAutoUpgradesStateValid(value: unknown): value is AutoUpgradesState {
  if (typeof value !== "object" || value === null) return false;
  const policy = value as AutoUpgradesState;
  return (
    typeof policy.unlocked === "boolean" &&
    Number.isSafeInteger(policy.manualCompleted) &&
    policy.manualCompleted >= 0 &&
    (policy.unlockEarnedAtManualCompleted === null ||
      (Number.isSafeInteger(policy.unlockEarnedAtManualCompleted) &&
        policy.unlockEarnedAtManualCompleted >=
          AUTO_UPGRADES_UNLOCK_COMPLETED)) &&
    typeof policy.enabled === "boolean" &&
    (!policy.enabled || policy.unlocked) &&
    (!policy.unlocked || policy.unlockEarnedAtManualCompleted !== null) &&
    Number.isFinite(policy.investmentPercent) &&
    policy.investmentPercent >= 0 &&
    policy.investmentPercent <= 100 &&
    Number.isFinite(policy.reserveCash) &&
    policy.reserveCash >= 0 &&
    policy.reserveCash <= AUTO_UPGRADES_MAX_RESERVE &&
    ["performance", "efficiency", "return-on-investment"].includes(
      policy.strategy,
    ) &&
    Number.isFinite(policy.reinvestmentPool) &&
    policy.reinvestmentPool >= 0 &&
    policy.reinvestmentPool <= AUTO_UPGRADES_MAX_POOL &&
    (policy.positiveRealizedNet === undefined ||
      (Number.isFinite(policy.positiveRealizedNet) &&
        policy.positiveRealizedNet >= 0)) &&
    (policy.lastFunding === undefined ||
      isAutoUpgradeFundingEvidenceValid(policy.lastFunding)) &&
    Number.isSafeInteger(policy.purchased) &&
    policy.purchased >= 0 &&
    Number.isFinite(policy.spent) &&
    policy.spent >= 0 &&
    (policy.purchaseHistory === undefined ||
      (Array.isArray(policy.purchaseHistory) &&
        policy.purchaseHistory.length <=
          hardware.length + modules.length + pipelineExpansions.length &&
        policy.purchaseHistory.every(isAutoUpgradePurchaseRecordValid) &&
        new Set(policy.purchaseHistory.map((record) => record.itemId)).size ===
          policy.purchaseHistory.length &&
        new Set(policy.purchaseHistory.map((record) => record.ledgerEventId))
          .size === policy.purchaseHistory.length &&
        new Set(
          policy.purchaseHistory.flatMap((record) =>
            record.noticeEventId === undefined ? [] : [record.noticeEventId],
          ),
        ).size ===
          policy.purchaseHistory.filter(
            (record) => record.noticeEventId !== undefined,
          ).length)) &&
    (policy.lastPurchaseId === null || isText(policy.lastPurchaseId, 128)) &&
    (policy.lastPurchaseKind === null ||
      ["hardware", "module", "expansion"].includes(policy.lastPurchaseKind)) &&
    isText(policy.lastReason, 400) &&
    [
      "disabled",
      "locked",
      "running",
      "no-eligible-upgrade",
      "reserve-protected",
      "budget-building",
      "paused",
      "run-ended",
    ].includes(policy.lastStopReason)
  );
}

function isAutoUpgradesStateConsistent(state: SimulationState): boolean {
  const policy = state.autoUpgrades;
  if (!policy) return true;
  const manualCompleted =
    state.autoJobs?.manualCompleted ?? state.jobs.completed;
  const watermarkConsistent =
    policy.unlockEarnedAtManualCompleted === null ||
    policy.unlockEarnedAtManualCompleted <= manualCompleted;
  const purchaseHistory = autoUpgradePurchaseHistoryForState(state, policy);
  const historySpent =
    purchaseHistory === null
      ? Number.NaN
      : round(
          purchaseHistory.reduce((total, record) => total + record.cost, 0),
          3,
        );
  const lastPurchase = purchaseHistory?.at(-1);
  const positiveRealizedNet =
    policy.positiveRealizedNet ?? legacyAutoUpgradePositiveRealizedNet(state);
  const fundingAnchorConsistent =
    policy.lastFunding === undefined ||
    autoUpgradeFundingMatches(state, policy.lastFunding, state.tick);
  const purchaseHistoryOrdered =
    purchaseHistory !== null &&
    purchaseHistory.every((record, index) => {
      if (index === 0) return true;
      const previous = purchaseHistory[index - 1];
      const currentIdentity = parseLedgerEventId(record.ledgerEventId);
      const previousIdentity = previous
        ? parseLedgerEventId(previous.ledgerEventId)
        : null;
      return (
        currentIdentity !== null &&
        previousIdentity !== null &&
        currentIdentity.sequence > previousIdentity.sequence
      );
    });
  const purchaseHistoryConsistent =
    purchaseHistory !== null &&
    purchaseHistoryOrdered &&
    purchaseHistory.every(
      (record) =>
        isAutoUpgradePurchaseRecordValid(record) &&
        record.tick <= state.tick &&
        autoUpgradePurchaseOwned(state, record) &&
        autoUpgradePurchaseLedgerMatches(state, record),
    ) &&
    new Set(purchaseHistory.map((record) => record.itemId)).size ===
      purchaseHistory.length &&
    policy.purchased === purchaseHistory.length &&
    Math.abs(policy.spent - historySpent) <= 0.000_001 &&
    (lastPurchase === undefined
      ? policy.lastPurchaseId === null && policy.lastPurchaseKind === null
      : policy.lastPurchaseId === lastPurchase.itemId &&
        policy.lastPurchaseKind === lastPurchase.kind);
  return (
    isAutoUpgradesStateValid(policy) &&
    policy.manualCompleted <= manualCompleted &&
    watermarkConsistent &&
    (!policy.unlocked || autoUpgradesUnlockProgress(state).unlocked) &&
    fundingAnchorConsistent &&
    purchaseHistoryConsistent &&
    policy.purchased <= state.jobs.completed + 1 &&
    policy.spent <= state.jobs.grossEarned + 0.000_001 &&
    positiveRealizedNet <= state.jobs.grossEarned + 0.000_001 &&
    policy.spent + policy.reinvestmentPool <= positiveRealizedNet + 0.000_001
  );
}

function disabledAutoUpgradesFallback(
  state: SimulationState,
): AutoUpgradesState {
  const manualCompleted =
    state.autoJobs?.manualCompleted ?? state.jobs.completed;
  return {
    ...createInitialAutoUpgradesState(),
    manualCompleted: Math.max(0, manualCompleted),
    lastReason:
      "Complete six manual successful jobs and earn 0.25 reputation to unlock Auto Upgrades.",
  };
}

function normalizeAutoUpgradesState(state: SimulationState): SimulationState {
  const raw = state.autoUpgrades;
  const manualCompleted =
    state.autoJobs?.manualCompleted ?? state.jobs.completed;
  const gate = autoUpgradesUnlockProgress({
    ...state,
    autoUpgrades: raw,
  }).unlocked;
  if (raw === undefined) {
    return {
      ...state,
      autoUpgrades: {
        ...createInitialAutoUpgradesState(),
        manualCompleted,
        unlocked: gate,
        unlockEarnedAtManualCompleted: gate ? manualCompleted : null,
        lastStopReason: gate ? "disabled" : "locked",
        lastReason: gate
          ? "Auto Upgrades unlocked; choose an investment rule."
          : createInitialAutoUpgradesState().lastReason,
      },
    };
  }
  if (!isAutoUpgradesStateValid(raw) || !isAutoUpgradesStateConsistent(state))
    return { ...state, autoUpgrades: disabledAutoUpgradesFallback(state) };
  const purchaseHistory = autoUpgradePurchaseHistoryForState(state, raw);
  if (purchaseHistory === null)
    return { ...state, autoUpgrades: disabledAutoUpgradesFallback(state) };
  const normalizedPurchaseHistory = purchaseHistory.map((record) => {
    const purchaseIndex = state.ledger.findIndex(
      (entry) => entry.id === record.ledgerEventId,
    );
    const purchase =
      purchaseIndex < 0
        ? undefined
        : (state.ledger[purchaseIndex] ?? undefined);
    const notice = state.ledger[purchaseIndex + 1];
    const item = autoUpgradePurchaseItem(record.kind, record.itemId);
    return purchase &&
      notice &&
      item &&
      isAutoUpgradeCapitalPurchaseLedgerEvidence(purchase) &&
      notice.kind === "info" &&
      notice.message === autoUpgradePurchaseNotice(item.name, record.cost)
      ? {
          ...record,
          noticeEventId: notice.id,
          provenance: AUTO_UPGRADE_PURCHASE_PROVENANCE,
        }
      : record;
  });
  const unlocked = gate;
  const next: AutoUpgradesState = {
    ...raw,
    purchaseHistory: normalizedPurchaseHistory,
    manualCompleted,
    unlocked,
    unlockEarnedAtManualCompleted: unlocked
      ? (raw.unlockEarnedAtManualCompleted ?? manualCompleted)
      : null,
    enabled: raw.enabled && unlocked,
    lastReason: unlocked
      ? raw.lastReason
      : "Complete six manual successful jobs and earn 0.25 reputation to unlock Auto Upgrades.",
    lastStopReason: unlocked
      ? raw.lastStopReason === "locked"
        ? "disabled"
        : raw.lastStopReason
      : "locked",
  };
  return JSON.stringify(raw) === JSON.stringify(next)
    ? state
    : { ...state, autoUpgrades: next };
}

function normalizedBreakthroughState(state: SimulationState) {
  return state.breakthroughs ?? createInitialBreakthroughState();
}

const MAX_RECOVERED_TASK_PROGRESS = 0.999_999;

function recoverSecondaryTask(
  value: unknown,
  tick: number,
  occupiedTaskIds: ReadonlySet<string>,
): QueuedTask | null {
  if (typeof value !== "object" || value === null) return null;
  const task = value as Partial<QueuedTask>;
  if (
    typeof task.id !== "string" ||
    task.id.length === 0 ||
    task.id.length > 128 ||
    occupiedTaskIds.has(task.id) ||
    typeof task.workloadId !== "string"
  )
    return null;
  const workload = findWorkload(task.workloadId);
  if (!workload) return null;
  const safeTick = Number.isSafeInteger(tick) && tick >= 0 ? tick : 0;
  const progress =
    typeof task.progress === "number" && Number.isFinite(task.progress)
      ? clamp(task.progress, 0, MAX_RECOVERED_TASK_PROGRESS)
      : 0;
  const lockedGrossQuote =
    typeof task.lockedGrossQuote === "number" &&
    Number.isFinite(task.lockedGrossQuote)
      ? clamp(task.lockedGrossQuote, 0, workload.rewardMoney)
      : 0;
  const acceptedAtTick =
    typeof task.acceptedAtTick === "number" &&
    Number.isSafeInteger(task.acceptedAtTick)
      ? clamp(task.acceptedAtTick, 0, safeTick)
      : safeTick;
  return {
    id: task.id,
    workloadId: workload.id,
    lockedGrossQuote,
    acceptedAtTick,
    progress,
    ...(task.source === "manual" || task.source === "auto"
      ? { source: task.source }
      : {}),
  };
}

function occupiedTaskIds(state: SimulationState): Set<string> {
  const ids = new Set<string>();
  if (typeof state.jobs.activeTask?.id === "string")
    ids.add(state.jobs.activeTask.id);
  for (const task of state.jobs.waitingTasks) {
    if (typeof task?.id === "string") ids.add(task.id);
  }
  return ids;
}

function collapseParallelLane(state: SimulationState): SimulationState {
  const parallelTask = state.jobs.parallelTask;
  if (parallelTask === undefined || parallelTask === null) return state;
  const occupiedIds = occupiedTaskIds(state);
  const recoveredTask = recoverSecondaryTask(
    parallelTask,
    state.tick,
    occupiedIds,
  );
  const waitingTasks = recoveredTask
    ? [recoveredTask, ...state.jobs.waitingTasks]
    : state.jobs.waitingTasks;
  return {
    ...state,
    jobs: {
      ...state.jobs,
      parallelTask: null,
      waitingTasks,
      queued: (state.jobs.activeTask ? 1 : 0) + waitingTasks.length,
    },
  };
}

function normalizeBreakthroughState(
  state: SimulationState,
  options: { discoverEligible?: boolean } = { discoverEligible: true },
): SimulationState {
  const raw = state.breakthroughs;
  const sanitized =
    raw === undefined
      ? createBreakthroughStateAtEvidence(state)
      : sanitizeBreakthroughState(raw, state);
  if (
    !isBreakthroughEvidenceCompatible({ ...state, breakthroughs: sanitized })
  ) {
    return collapseParallelLane({
      ...state,
      breakthroughs: createBreakthroughStateAtEvidence(state),
    });
  }
  const provenDiscoveredIds = sanitized.discoveredIds.filter((id) =>
    breakthroughDiscoveryIsProven({ ...state, breakthroughs: sanitized }, id),
  );
  const provenSet = new Set(provenDiscoveredIds);
  const normalizedProof = Object.fromEntries(
    Object.entries(sanitized.discoveryProof ?? {}).filter(([id]) =>
      provenSet.has(id as (typeof BREAKTHROUGH_IDS)[number]),
    ),
  );
  const hasDiscoveryProof = Object.prototype.hasOwnProperty.call(
    sanitized,
    "discoveryProof",
  );
  let normalized: SimulationState = {
    ...state,
    breakthroughs: {
      ...sanitized,
      discoveredIds: provenDiscoveredIds,
      activeIds: sanitized.activeIds.filter((id) => provenSet.has(id)),
      ...(hasDiscoveryProof ? { discoveryProof: normalizedProof } : {}),
    },
  };
  const newlyEligible = options.discoverEligible
    ? breakthroughProgress(normalized).filter(
        (item) => item.unlocked && !provenSet.has(item.id),
      )
    : [];
  if (newlyEligible.length > 0) {
    const discoveryProof = {
      ...normalized.breakthroughs?.discoveryProof,
    };
    for (const item of newlyEligible)
      discoveryProof[item.id] = captureBreakthroughDiscoveryProof(normalized);
    normalized = {
      ...normalized,
      breakthroughs: {
        ...normalized.breakthroughs!,
        discoveredIds: [
          ...provenDiscoveredIds,
          ...newlyEligible.map((item) => item.id),
        ],
        discoveryProof,
        lastEvent: `${newlyEligible.map((item) => item.name).join(", ")} revealed. Choose which evidence to activate.`,
        lastEventTick: state.tick,
      },
    };
  }
  const parallelTask = normalized.jobs.parallelTask;
  const malformedParallelTask =
    parallelTask !== undefined &&
    parallelTask !== null &&
    (!isQueuedTaskValid(parallelTask, normalized.tick) ||
      (typeof parallelTask.id === "string" &&
        occupiedTaskIds(normalized).has(parallelTask.id)));
  const collapsed =
    breakthroughActive(normalized, "parallel-processing") &&
    !malformedParallelTask
      ? normalized
      : collapseParallelLane(normalized);
  if (
    raw !== undefined &&
    collapsed.jobs === state.jobs &&
    JSON.stringify(collapsed.breakthroughs) === JSON.stringify(raw)
  )
    return state;
  return collapsed;
}

function normalizeAutomationState(
  state: SimulationState,
  options: { discoverEligible?: boolean } = { discoverEligible: true },
): SimulationState {
  const normalizedRails = normalizeAutoUpgradesState(
    normalizeAutoRoutingState(normalizeAutoJobsState(state)),
  );
  const storedOffline = normalizedRails.career.offlineAutomation;
  // Keep the new rail genuinely optional in legacy/current saves. A missing
  // field means the disabled default; only malformed present data is replaced
  // with an explicit disabled rail so recovery stays rail-local.
  const withOffline =
    storedOffline === undefined ||
    isOfflineAutomationValid(storedOffline, normalizedRails)
      ? normalizedRails
      : {
          ...normalizedRails,
          career: {
            ...normalizedRails.career,
            offlineAutomation: createInitialOfflineAutomation(),
          },
        };
  return normalizeBreakthroughState(withOffline, options);
}

function isManualRigConfigurationCommand(command: SimulationCommand): boolean {
  return (
    command.type === "PLACE_MODULE" ||
    command.type === "REMOVE_MODULE" ||
    command.type === "EQUIP_HARDWARE" ||
    command.type === "SET_WORKLOAD" ||
    command.type === "SET_EXPANSION_ACTIVE" ||
    command.type === "SET_COMPUTE_ALLOCATION" ||
    command.type === "SET_MEMORY_RESERVE" ||
    command.type === "TOGGLE_BRANCH"
  );
}

function detachManualRigFromAutoRouting(
  state: SimulationState,
): SimulationState {
  const routing = state.autoRouting;
  if (!routing || routing.activePresetId === null) return state;
  return {
    ...state,
    autoRouting: {
      ...routing,
      activePresetId: null,
      setupRemainingSeconds: 0,
      lastDecision: "idle",
      lastReason:
        "Manual rig change detected; route comparison will resume before the next Auto Job.",
    },
  };
}

function restoreBuildInvalidReason(
  state: SimulationState,
  build: BuildSnapshot,
): string | null {
  if (!isBuildSnapshotShapeValid(build)) return "The saved build is malformed.";
  if (
    state.jobs.activeTask ||
    state.jobs.parallelTask ||
    state.jobs.waitingTasks.length
  )
    return "Finish or clear queued work before restoring a build.";
  const hardwareItem = findHardware(build.hardwareId);
  if (!hardwareItem || !state.ownedHardwareIds.includes(build.hardwareId))
    return "The build's rig is not owned in this run.";
  if (!findWorkload(build.workloadId))
    return "The build references an unknown workload.";
  if (
    build.activeExpansionId !== null &&
    (!findPipelineExpansion(build.activeExpansionId) ||
      !state.ownedExpansionIds.includes(build.activeExpansionId))
  )
    return "The build's expansion is not owned in this run.";
  if (!state.unlockedWorkloadIds.includes(build.workloadId))
    return "The build's workload is locked in this run.";
  if (!findLocalModelTier(build.modelTierId))
    return "The build references an unknown model tier.";
  if (!state.career.unlockedModelTierIds.includes(build.modelTierId))
    return "The build's model tier is locked in this run.";
  if (
    build.careerSpecialization !== null &&
    !isCareerSpecializationId(build.careerSpecialization)
  )
    return "The build references an unknown career specialization.";
  if (build.careerSpecialization !== state.career.specialization)
    return "The build uses a different career specialization.";
  const expectedSlotIds = build.activeExpansionId
    ? [
        "source",
        "prepare",
        "runtime",
        "verify",
        "process-4",
        "process-5",
        "process-6",
        "sink",
      ]
    : ["source", "prepare", "runtime", "verify", "sink"];
  if (
    build.slots.length !== expectedSlotIds.length ||
    build.slots.some((slot, index) => slot.slotId !== expectedSlotIds[index])
  )
    return "The build topology does not match its expansion.";
  const moduleIds: string[] = [];
  for (const slotState of build.slots) {
    const slot = findSlot(slotState.slotId);
    if (!slot) return "The build references an unknown slot.";
    if (!slotState.moduleId) continue;
    const module = findModule(slotState.moduleId);
    if (!module || !state.ownedModuleIds.includes(module.id))
      return `${slotState.moduleId} is not owned in this run.`;
    if (!module.slotTypes.includes(slot.type))
      return `${module.name} cannot occupy ${slot.name}.`;
    moduleIds.push(module.id);
  }
  if (new Set(moduleIds).size !== moduleIds.length)
    return "The build installs a module twice.";
  return null;
}

export interface AutoRoutingCandidatePreview {
  presetId: string;
  presetName: string;
  workloadId: string;
  eligible: boolean;
  reason: string;
  fallback: boolean;
  switchCost: number;
  setupDelaySeconds: number;
  expectedGross: number;
  expectedNet: number;
  marginPercent: number;
  netPerHour: number;
  reliability: number;
  resourceUse: number;
  metrics: PipelineMetrics | null;
}

export interface AutoRoutingPreview {
  action: "stay" | "switch" | "blocked";
  reason: string;
  currentPresetId: string | null;
  selected: AutoRoutingCandidatePreview | null;
  candidates: readonly AutoRoutingCandidatePreview[];
}

function autoRoutingProjectedState(
  state: SimulationState,
  preset: AutoRoutingPreset,
): SimulationState {
  return {
    ...state,
    hardwareId: preset.hardwareId,
    workloadId: preset.workloadId,
    slots: preset.slots.map((slot) => ({ ...slot })),
    activeExpansionId: preset.activeExpansionId,
    branchEnabled: preset.branchEnabled,
    computeAllocation: preset.computeAllocation,
    memoryReserve: preset.memoryReserve,
  };
}

function autoRoutingScore(
  candidate: AutoRoutingCandidatePreview,
  strategy: AutoRoutingStrategy,
): number {
  if (strategy === "reliability") return candidate.reliability;
  if (strategy === "resource-use") return -candidate.resourceUse;
  return candidate.netPerHour;
}

function autoRoutingCurrentCandidate(
  state: SimulationState,
  policy: AutoJobsState,
): AutoRoutingCandidatePreview {
  const metrics = calculateMetrics(state);
  const quote = getWorkloadQuote(state, state.workloadId);
  const estimate = estimateWorkloadOffer(metrics, quote);
  const expectedNet = estimate.expectedNet;
  const marginPercent =
    estimate.expectedGrossPayout > 0
      ? (expectedNet / estimate.expectedGrossPayout) * 100
      : -Infinity;
  const processingSeconds = 60 / Math.max(metrics.throughputPerMinute, 0.05);
  const unsafe = estimate.guaranteedFailure || metrics.reliability < 0.7;
  const enoughCash =
    state.resources.money >= policy.reserveCash + metrics.operatingCost;
  const eligible =
    !unsafe &&
    enoughCash &&
    expectedNet > 0 &&
    marginPercent + AUTO_ROUTING_SCORE_EPSILON >= policy.minMarginPercent;
  return {
    presetId: "__current__",
    presetName: "current rig",
    workloadId: state.workloadId,
    eligible,
    reason: unsafe
      ? "unsafe pipeline"
      : !enoughCash
        ? "reserve protected"
        : expectedNet <= 0
          ? "nonpositive net"
          : marginPercent + AUTO_ROUTING_SCORE_EPSILON < policy.minMarginPercent
            ? `below ${policy.minMarginPercent.toFixed(0)}% margin`
            : "current route",
    fallback: false,
    switchCost: 0,
    setupDelaySeconds: 0,
    expectedGross: estimate.expectedGrossPayout,
    expectedNet,
    marginPercent,
    netPerHour: round(
      (expectedNet * 3600) / Math.max(0.1, processingSeconds),
      3,
    ),
    reliability: metrics.reliability,
    resourceUse: metrics.operatingCost,
    metrics,
  };
}

function compareAutoRoutingCandidates(
  left: AutoRoutingCandidatePreview,
  right: AutoRoutingCandidatePreview,
  strategy: AutoRoutingStrategy,
  currentPresetId: string | null,
): number {
  const difference =
    autoRoutingScore(left, strategy) - autoRoutingScore(right, strategy);
  if (Math.abs(difference) > AUTO_ROUTING_SCORE_EPSILON)
    return difference > 0 ? -1 : 1;
  if (left.presetId === currentPresetId && right.presetId !== currentPresetId)
    return -1;
  if (right.presetId === currentPresetId && left.presetId !== currentPresetId)
    return 1;
  return left.presetId.localeCompare(right.presetId);
}

function autoRoutingBlockedPreview(
  reason: string,
  currentPresetId: string | null = null,
): AutoRoutingPreview {
  return {
    action: "blocked",
    reason,
    currentPresetId,
    selected: null,
    candidates: [],
  };
}

/** Pure Worker preview shared by the Jobs panel and the online route decision. */
export function autoRoutingPreview(state: SimulationState): AutoRoutingPreview {
  const normalized = normalizeAutomationState(state);
  const routing = normalized.autoRouting ?? createInitialAutoRoutingState();
  const policy = normalized.autoJobs ?? createInitialAutoJobsState();
  const currentPresetId =
    routing.activePresetId ??
    routing.presets.find((preset) =>
      autoRoutingPresetMatchesState(normalized, preset),
    )?.id ??
    null;
  if (!routing.enabled)
    return autoRoutingBlockedPreview("Auto Routing is off.", currentPresetId);
  if (!autoJobsUnlockProgress(normalized).unlocked)
    return autoRoutingBlockedPreview(
      "Unlock Auto Jobs first.",
      currentPresetId,
    );
  if (!policy.enabled)
    return autoRoutingBlockedPreview(
      "Turn on Auto Jobs before routing.",
      currentPresetId,
    );
  if (normalized.jobs.paused)
    return autoRoutingBlockedPreview("Processing is paused.", currentPresetId);
  if (normalized.career.runEnding)
    return autoRoutingBlockedPreview("Run ended.", currentPresetId);
  if (
    normalized.jobs.activeTask &&
    normalized.jobs.activeTask.source !== "auto"
  )
    return autoRoutingBlockedPreview(
      "Manual task has priority.",
      currentPresetId,
    );
  if (
    normalized.jobs.parallelTask &&
    normalized.jobs.parallelTask.source !== "auto"
  )
    return autoRoutingBlockedPreview(
      "Manual task has priority.",
      currentPresetId,
    );
  if (normalized.jobs.waitingTasks.some((task) => task.source !== "auto"))
    return autoRoutingBlockedPreview(
      "Manual queue has priority.",
      currentPresetId,
    );
  if (
    normalized.jobs.activeTask?.source === "auto" ||
    normalized.jobs.parallelTask?.source === "auto" ||
    normalized.jobs.waitingTasks.some((task) => task.source === "auto")
  )
    return autoRoutingBlockedPreview("Auto task in progress.", currentPresetId);
  if (routing.setupRemainingSeconds > 0)
    return autoRoutingBlockedPreview(
      `Setting up ${routing.presets.find((preset) => preset.id === currentPresetId)?.name ?? "route"} · ${routing.setupRemainingSeconds.toFixed(1)}s left.`,
      currentPresetId,
    );
  if (routing.presets.length === 0)
    return autoRoutingBlockedPreview(
      "Add an approved preset to route Auto Jobs.",
      currentPresetId,
    );

  const preferredId = policy.preferredWorkloadId;
  const candidates = routing.presets.map((preset) => {
    const invalidReason = autoRoutingPresetInvalidReason(normalized, preset);
    if (invalidReason)
      return {
        presetId: preset.id,
        presetName: preset.name,
        workloadId: preset.workloadId,
        eligible: false,
        reason: invalidReason,
        fallback: false,
        switchCost: 0,
        setupDelaySeconds: 0,
        expectedGross: 0,
        expectedNet: 0,
        marginPercent: 0,
        netPerHour: 0,
        reliability: 0,
        resourceUse: 0,
        metrics: null,
      } satisfies AutoRoutingCandidatePreview;
    const projected = autoRoutingProjectedState(normalized, preset);
    const metrics = calculateMetrics(projected);
    const quote = getWorkloadQuote(projected, preset.workloadId);
    const estimate = estimateWorkloadOffer(metrics, quote);
    const sameConfig = autoRoutingPresetMatchesState(normalized, preset);
    const switchCost =
      sameConfig || currentPresetId === preset.id
        ? 0
        : AUTO_ROUTING_SWITCH_COST;
    const setupDelaySeconds =
      switchCost > 0 ? AUTO_ROUTING_SETUP_DELAY_SECONDS : 0;
    const expectedNet = round(estimate.expectedNet - switchCost, 3);
    const marginPercent =
      estimate.expectedGrossPayout > 0
        ? (expectedNet / estimate.expectedGrossPayout) * 100
        : -Infinity;
    const processingSeconds = 60 / Math.max(metrics.throughputPerMinute, 0.05);
    const netPerHour = round(
      (expectedNet * 3600) /
        Math.max(0.1, processingSeconds + setupDelaySeconds),
      3,
    );
    const unsafe = estimate.guaranteedFailure || metrics.reliability < 0.7;
    const enoughCash =
      normalized.resources.money >=
      policy.reserveCash + metrics.operatingCost + switchCost;
    const meetsRule =
      !unsafe &&
      enoughCash &&
      expectedNet > 0 &&
      marginPercent + AUTO_ROUTING_SCORE_EPSILON >= policy.minMarginPercent;
    return {
      presetId: preset.id,
      presetName: preset.name,
      workloadId: preset.workloadId,
      eligible: meetsRule,
      reason: unsafe
        ? "unsafe pipeline"
        : !enoughCash
          ? "reserve or switch cost protected"
          : expectedNet <= 0
            ? "nonpositive net"
            : marginPercent + AUTO_ROUTING_SCORE_EPSILON <
                policy.minMarginPercent
              ? `below ${policy.minMarginPercent.toFixed(0)}% margin`
              : sameConfig
                ? "current route"
                : "eligible",
      fallback: false,
      switchCost,
      setupDelaySeconds,
      expectedGross: estimate.expectedGrossPayout,
      expectedNet,
      marginPercent,
      netPerHour,
      reliability: metrics.reliability,
      resourceUse: metrics.operatingCost,
      metrics,
    } satisfies AutoRoutingCandidatePreview;
  });
  const eligible = candidates.filter((candidate) => candidate.eligible);
  const preferredEligible = preferredId
    ? eligible.filter((candidate) => candidate.workloadId === preferredId)
    : [];
  const pool = preferredEligible.length > 0 ? preferredEligible : eligible;
  const fallback = preferredId !== null && preferredEligible.length === 0;
  const ranked = pool
    .map((candidate) => ({ ...candidate, fallback }))
    .sort((left, right) =>
      compareAutoRoutingCandidates(
        left,
        right,
        routing.strategy,
        currentPresetId,
      ),
    );
  const selected = ranked[0] ?? null;
  if (!selected)
    return {
      action: "blocked",
      reason: "No approved preset meets the safety, reserve, and margin rules.",
      currentPresetId,
      selected: null,
      candidates,
    };
  const current = candidates.find(
    (candidate) => candidate.presetId === currentPresetId,
  );
  const incumbent = current ?? autoRoutingCurrentCandidate(normalized, policy);
  const currentScore = incumbent.eligible
    ? autoRoutingScore(incumbent, routing.strategy)
    : -Infinity;
  const selectedScore = autoRoutingScore(selected, routing.strategy);
  const incumbentServesPreferred =
    preferredId !== null && incumbent.workloadId === preferredId;
  const shouldSwitch =
    selected.presetId !== currentPresetId &&
    ((!incumbentServesPreferred && preferredEligible.length > 0) ||
      !incumbent.eligible ||
      selectedScore > currentScore + AUTO_ROUTING_SCORE_EPSILON);
  if (!shouldSwitch) {
    const stayReason =
      Math.abs(selectedScore - currentScore) <= AUTO_ROUTING_SCORE_EPSILON
        ? `Stay on ${incumbent.presetName}: it wins the ${routing.strategy} tie-break.`
        : `Stay on ${incumbent.presetName}: it leads the ${routing.strategy} ranking for this workload.`;
    return {
      action: "stay",
      reason: stayReason,
      currentPresetId,
      selected: incumbent,
      candidates,
    };
  }
  return {
    action: "switch",
    reason: `Switch to ${selected.presetName}: ${selected.fallback ? "preferred route failed, so this is the safe fallback" : `${routing.strategy} leads`} after ${formatExactCurrency(selected.switchCost)} and ${selected.setupDelaySeconds.toFixed(1)}s setup.`,
    currentPresetId,
    selected,
    candidates,
  };
}

function setAutoRoutingStatus(
  state: SimulationState,
  lastDecision: AutoRoutingDecision,
  lastReason: string,
): SimulationState {
  const routing = state.autoRouting ?? createInitialAutoRoutingState();
  if (
    routing.lastDecision === lastDecision &&
    routing.lastReason === lastReason
  )
    return state;
  return {
    ...state,
    autoRouting: { ...routing, lastDecision, lastReason },
  };
}

function maybeApplyAutoRouting(
  state: SimulationState,
  elapsed: number,
): { state: SimulationState; heldForSetup: boolean } {
  const normalized = normalizeAutomationState(state);
  const routing = normalized.autoRouting ?? createInitialAutoRoutingState();
  const manualWorkPresent =
    (normalized.jobs.activeTask !== null &&
      normalized.jobs.activeTask.source !== "auto") ||
    (normalized.jobs.parallelTask !== null &&
      normalized.jobs.parallelTask?.source !== "auto") ||
    normalized.jobs.waitingTasks.some((task) => task.source !== "auto");
  if (!routing.enabled)
    return {
      state: normalized,
      heldForSetup: routing.setupRemainingSeconds > 0 && !manualWorkPresent,
    };
  const policy = normalized.autoJobs ?? createInitialAutoJobsState();
  if (!autoJobsUnlockProgress(normalized).unlocked)
    return {
      state: setAutoRoutingStatus(
        normalized,
        "blocked",
        "Unlock Auto Jobs before enabling a route.",
      ),
      heldForSetup: false,
    };
  if (!policy.enabled)
    return {
      state: setAutoRoutingStatus(
        normalized,
        "blocked",
        "Waiting for Auto Jobs to be turned on.",
      ),
      heldForSetup: routing.setupRemainingSeconds > 0 && !manualWorkPresent,
    };
  if (normalized.jobs.paused)
    return {
      state: setAutoRoutingStatus(
        normalized,
        "blocked",
        "Processing is paused.",
      ),
      heldForSetup: routing.setupRemainingSeconds > 0,
    };
  if (normalized.career.runEnding)
    return {
      state: setAutoRoutingStatus(normalized, "blocked", "Run ended."),
      heldForSetup: false,
    };
  if (
    (normalized.jobs.activeTask &&
      normalized.jobs.activeTask.source !== "auto") ||
    (normalized.jobs.parallelTask &&
      normalized.jobs.parallelTask.source !== "auto") ||
    normalized.jobs.waitingTasks.some((task) => task.source !== "auto")
  )
    return {
      state: setAutoRoutingStatus(
        normalized,
        "blocked",
        normalized.jobs.activeTask
          ? "Manual task has priority."
          : "Manual queue has priority.",
      ),
      heldForSetup: false,
    };
  if (
    normalized.jobs.activeTask?.source === "auto" ||
    normalized.jobs.parallelTask?.source === "auto" ||
    normalized.jobs.waitingTasks.some((task) => task.source === "auto")
  )
    return {
      state: setAutoRoutingStatus(
        normalized,
        "blocked",
        "Auto task in progress.",
      ),
      heldForSetup: false,
    };
  if (routing.setupRemainingSeconds > 0) {
    const remaining = round(
      Math.max(0, routing.setupRemainingSeconds - elapsed),
      3,
    );
    const next = recalculate({
      ...normalized,
      autoRouting: {
        ...routing,
        setupRemainingSeconds: remaining,
        lastDecision: "switch",
        lastReason:
          remaining > 0
            ? `Setting up ${routing.presets.find((preset) => preset.id === routing.activePresetId)?.name ?? "route"} · ${remaining.toFixed(1)}s left.`
            : "Setup complete; the next contract may process.",
      },
    });
    return { state: next, heldForSetup: true };
  }
  const preview = autoRoutingPreview(normalized);
  if (preview.action === "blocked" || !preview.selected)
    return {
      state: setAutoRoutingStatus(normalized, "blocked", preview.reason),
      heldForSetup:
        preview.reason.startsWith("No approved preset") ||
        preview.reason.startsWith("Add an approved preset") ||
        preview.reason.startsWith("Switch blocked"),
    };
  if (preview.action === "stay") {
    const activePresetId =
      routing.activePresetId ??
      (preview.selected.presetId === "__current__"
        ? null
        : preview.selected.presetId);
    const nextRouting = {
      ...routing,
      activePresetId,
      lastDecision: "stay" as const,
      lastReason: preview.reason,
    };
    return {
      state:
        JSON.stringify(nextRouting) === JSON.stringify(routing)
          ? normalized
          : { ...normalized, autoRouting: nextRouting },
      heldForSetup: false,
    };
  }
  const preset = routing.presets.find(
    (candidate) => candidate.id === preview.selected?.presetId,
  );
  if (!preset)
    return {
      state: setAutoRoutingStatus(
        normalized,
        "blocked",
        "The selected preset disappeared; routing is waiting for a new approval.",
      ),
      heldForSetup: false,
    };
  const switchCost = preview.selected.switchCost;
  const setupDelaySeconds = preview.selected.setupDelaySeconds;
  if (
    switchCost <= 0 ||
    normalized.resources.money < policy.reserveCash + switchCost
  )
    return {
      state: setAutoRoutingStatus(
        normalized,
        "blocked",
        "Switch blocked by the protected reserve.",
      ),
      heldForSetup: false,
    };
  const paid = round(
    (normalized.autoJobs?.switchingCostsPaid ?? 0) + switchCost,
    3,
  );
  const next = recalculate({
    ...autoRoutingProjectedState(normalized, preset),
    resources: {
      ...normalized.resources,
      money: round(normalized.resources.money - switchCost, 3),
    },
    autoJobs: {
      ...policy,
      switchingCostsPaid: paid,
      netChange: round(
        policy.grossEarned - policy.operatingCostsPaid - paid,
        3,
      ),
    },
    autoRouting: {
      ...routing,
      activePresetId: preset.id,
      setupRemainingSeconds: setupDelaySeconds,
      switches: routing.switches + 1,
      switchingCostsPaid: paid,
      lastDecision: "switch",
      lastReason: preview.reason,
      lastSwitchTick: normalized.tick,
    },
  });
  return {
    state: appendEvent(next, {
      kind: "info",
      message: `Auto Routing switched to ${preset.name}. Paid ${formatExactCurrency(switchCost)} setup cost; processing begins after ${setupDelaySeconds.toFixed(1)}s setup. ${preview.selected.reason}.`,
      routingPresetId: preset.id,
      routingAction: "switch",
      routingStrategy: routing.strategy,
      routingSwitchCost: switchCost,
      routingSetupDelaySeconds: setupDelaySeconds,
    }),
    heldForSetup: true,
  };
}

type AutoOffer = {
  workloadId: string;
  quote: WorkloadQuote;
  metrics: PipelineMetrics;
  expectedGross: number;
  expectedNet: number;
  marginPercent: number;
  fallback: boolean;
};

function normalizedAutoRoutingPreset(
  state: SimulationState,
): AutoRoutingPreset | null {
  const routing = state.autoRouting;
  if (!routing?.enabled || routing.activePresetId === null) return null;
  return (
    routing.presets.find((preset) => preset.id === routing.activePresetId) ??
    null
  );
}

export function autoJobsOfferPreview(state: SimulationState): {
  offer: AutoOffer | null;
  reason: string;
} {
  const policy = state.autoJobs ?? createInitialAutoJobsState();
  const unlock = autoJobsUnlockProgress(state);
  if (!unlock.unlocked)
    return { offer: null, reason: unlock.requirements.join(" · ") };
  if (state.jobs.paused)
    return { offer: null, reason: "Processing is paused." };
  if (state.career.runEnding) return { offer: null, reason: "Run ended." };
  if (state.jobs.activeTask && state.jobs.activeTask.source !== "auto")
    return { offer: null, reason: "Manual task has priority." };
  if (state.jobs.parallelTask && state.jobs.parallelTask.source !== "auto")
    return { offer: null, reason: "Manual task has priority." };
  if (state.jobs.waitingTasks.some((task) => task.source !== "auto"))
    return { offer: null, reason: "Manual queue has priority." };
  if (
    state.jobs.activeTask?.source === "auto" ||
    state.jobs.parallelTask?.source === "auto" ||
    state.jobs.waitingTasks.some((task) => task.source === "auto")
  )
    return { offer: null, reason: "Auto task in progress." };
  const activeRoutingPreset = normalizedAutoRoutingPreset(state);
  const routeWorkloadId = activeRoutingPreset?.workloadId ?? null;
  const ids = [
    ...(routeWorkloadId ? [routeWorkloadId] : []),
    ...(policy.preferredWorkloadId ? [policy.preferredWorkloadId] : []),
    state.workloadId,
    ...workloads.map((workload) => workload.id),
  ];
  let unsafe = false;
  let reserve = false;
  let bestOffer: AutoOffer | null = null;
  const priorityWorkloadId =
    routeWorkloadId ?? policy.preferredWorkloadId ?? state.workloadId;
  for (const workloadId of [...new Set(ids)]) {
    const unlockState = workloadUnlockProgress(state, workloadId);
    if (!unlockState.unlocked) continue;
    const metrics = calculateMetrics({ ...state, workloadId });
    const quote = getWorkloadQuote(state, workloadId);
    const estimate = estimateWorkloadOffer(metrics, quote);
    const marginPercent =
      estimate.expectedGrossPayout > 0
        ? (estimate.expectedNet / estimate.expectedGrossPayout) * 100
        : -Infinity;
    if (estimate.guaranteedFailure || metrics.reliability < 0.7) {
      unsafe = true;
      continue;
    }
    if (state.resources.money < policy.reserveCash + metrics.operatingCost) {
      reserve = true;
      continue;
    }
    if (
      estimate.expectedNet <= 0 ||
      marginPercent + 0.000_001 < policy.minMarginPercent
    )
      continue;
    const candidate: AutoOffer = {
      workloadId,
      quote,
      metrics,
      expectedGross: estimate.expectedGrossPayout,
      expectedNet: estimate.expectedNet,
      marginPercent,
      fallback: workloadId !== priorityWorkloadId,
    };
    if (workloadId === priorityWorkloadId) {
      return {
        offer: candidate,
        reason: `${getWorkload(workloadId).name} meets the ${policy.minMarginPercent.toFixed(0)}% margin rule.`,
      };
    }
    if (bestOffer === null || candidate.expectedNet > bestOffer.expectedNet)
      bestOffer = candidate;
  }
  if (bestOffer)
    return {
      offer: bestOffer,
      reason: `${getWorkload(bestOffer.workloadId).name} is the best eligible net offer at the ${policy.minMarginPercent.toFixed(0)}% margin rule.`,
    };
  return {
    offer: null,
    reason: reserve
      ? `Cash reserve protected at ${formatExactCurrency(policy.reserveCash)}.`
      : unsafe
        ? "No safe workload matches the current rig."
        : `No eligible quote meets the ${policy.minMarginPercent.toFixed(0)}% margin rule.`,
  };
}

function autoJobsStopReasonFor(reason: string): AutoJobsStopReason {
  if (reason === "Processing is paused.") return "paused";
  if (reason === "Run ended.") return "run-ended";
  if (reason.startsWith("Cash reserve protected")) return "reserve-protected";
  if (reason.startsWith("No safe workload")) return "unsafe-pipeline";
  return "no-eligible-offer";
}

function maybeApplyAutoUpgrade(
  state: SimulationState,
  realizedNet: number,
): SimulationState {
  const normalized = normalizeAutomationState(state);
  const current = normalized.autoUpgrades ?? createInitialAutoUpgradesState();
  const unlock = autoUpgradesUnlockProgress(normalized);
  const manualCompleted =
    normalized.autoJobs?.manualCompleted ?? normalized.jobs.completed;
  if (!unlock.unlocked) {
    return {
      ...normalized,
      autoUpgrades: {
        ...current,
        unlocked: false,
        enabled: false,
        manualCompleted,
        unlockEarnedAtManualCompleted: null,
        lastReason:
          "Complete six manual successful jobs and earn 0.25 reputation to unlock Auto Upgrades.",
        lastStopReason: "locked",
      },
    };
  }
  const earned =
    current.enabled && Number.isFinite(realizedNet) && realizedNet > 0
      ? round((realizedNet * current.investmentPercent) / 100, 3)
      : 0;
  const positiveRealizedNet = current.enabled
    ? current.positiveRealizedNet === undefined
      ? legacyAutoUpgradePositiveRealizedNet(normalized)
      : round(current.positiveRealizedNet + Math.max(0, realizedNet), 3)
    : current.positiveRealizedNet;
  const latestFunding =
    current.enabled && realizedNet > 0
      ? latestPositiveSettlementFunding(normalized)
      : null;
  const staged: SimulationState = {
    ...normalized,
    autoUpgrades: {
      ...current,
      unlocked: true,
      manualCompleted,
      unlockEarnedAtManualCompleted:
        current.unlockEarnedAtManualCompleted ?? manualCompleted,
      reinvestmentPool: round(
        Math.min(AUTO_UPGRADES_MAX_POOL, current.reinvestmentPool + earned),
        3,
      ),
      positiveRealizedNet,
      lastFunding: latestFunding ?? current.lastFunding,
    },
  };
  if (!current.enabled)
    return {
      ...staged,
      autoUpgrades: {
        ...staged.autoUpgrades!,
        lastReason: "Auto Upgrades is off.",
        lastStopReason: "disabled",
      },
    };
  if (staged.jobs.paused)
    return {
      ...staged,
      autoUpgrades: {
        ...staged.autoUpgrades!,
        lastReason: "Processing is paused.",
        lastStopReason: "paused",
      },
    };
  if (staged.career.runEnding)
    return {
      ...staged,
      autoUpgrades: {
        ...staged.autoUpgrades!,
        lastReason: "Run ended.",
        lastStopReason: "run-ended",
      },
    };
  const preview = autoUpgradesPreview(staged);
  if (preview.action !== "buy" || preview.selected === null) {
    const stopReason: AutoUpgradesStopReason = preview.reason.startsWith(
      "Reserve protected",
    )
      ? "reserve-protected"
      : preview.reason.startsWith("Reinvestment pool")
        ? "budget-building"
        : "no-eligible-upgrade";
    return {
      ...staged,
      autoUpgrades: {
        ...staged.autoUpgrades!,
        lastReason: preview.reason,
        lastStopReason: stopReason,
      },
    };
  }
  const selected = preview.selected;
  const cost = selected.cost;
  const funding = staged.autoUpgrades!.lastFunding;
  if (
    funding === undefined ||
    !autoUpgradeFundingMatches(staged, funding, staged.tick)
  )
    return {
      ...staged,
      autoUpgrades: {
        ...staged.autoUpgrades!,
        lastReason:
          "Waiting for a positive realized settlement to fund the next purchase.",
        lastStopReason: "budget-building",
      },
    };
  if (
    staged.resources.money <
      staged.autoUpgrades!.reserveCash + cost - 0.000_001 ||
    staged.autoUpgrades!.reinvestmentPool < cost - 0.000_001
  )
    return staged;
  const currentPolicy = staged.autoUpgrades!;
  let purchased = staged;
  if (selected.kind === "hardware") {
    const item = findHardware(selected.itemId);
    if (!item || staged.ownedHardwareIds.includes(item.id)) return staged;
    purchased = {
      ...staged,
      ownedHardwareIds: [...staged.ownedHardwareIds, item.id],
      resources: {
        ...staged.resources,
        money: round(staged.resources.money - cost, 3),
      },
    };
  } else if (selected.kind === "module") {
    const item = findModule(selected.itemId);
    if (
      !item ||
      item.projectRewardOnly ||
      staged.ownedModuleIds.includes(item.id)
    )
      return staged;
    purchased = {
      ...staged,
      ownedModuleIds: [...staged.ownedModuleIds, item.id],
      resources: {
        ...staged.resources,
        money: round(staged.resources.money - cost, 3),
      },
    };
  } else {
    const item = findPipelineExpansion(selected.itemId);
    if (!item || staged.ownedExpansionIds.includes(item.id)) return staged;
    purchased = {
      ...staged,
      ownedExpansionIds: [...staged.ownedExpansionIds, item.id],
      resources: {
        ...staged.resources,
        money: round(staged.resources.money - cost, 3),
      },
    };
  }
  const purchasedPolicy: AutoUpgradesState = {
    ...currentPolicy,
    reinvestmentPool: round(
      Math.max(0, currentPolicy.reinvestmentPool - cost),
      3,
    ),
    purchased: currentPolicy.purchased + 1,
    spent: round(currentPolicy.spent + cost, 3),
    lastPurchaseId: selected.itemId,
    lastPurchaseKind: selected.kind,
    lastReason: `Bought ${selected.name} for ${formatExactCurrency(cost)} from the reinvestment pool. ${selected.reason}`,
    lastStopReason: "running",
  };
  const committed = recordCapitalCommitment(
    withUpgradeNotice(
      { ...purchased, autoUpgrades: purchasedPolicy },
      {
        kind: "success",
        message:
          selected.kind === "hardware"
            ? hardwarePurchaseLedgerMessage(selected.itemId)!
            : selected.kind === "module"
              ? modulePurchaseLedgerMessage(selected.itemId)!
              : expansionPurchaseLedgerMessage(selected.itemId)!,
      },
      {
        capitalPurchaseId: selected.itemId,
        capitalPurchaseType: selected.kind,
        capitalPurchaseCost: cost,
        capitalPurchaseSource: AUTO_UPGRADE_PURCHASE_PROVENANCE,
      },
    ),
    cost,
  );
  const purchaseEvent = committed.ledger.at(-1);
  if (
    !purchaseEvent ||
    purchaseEvent.capitalPurchaseId !== selected.itemId ||
    purchaseEvent.capitalPurchaseType !== selected.kind ||
    purchaseEvent.capitalPurchaseCost !== cost ||
    !isAutoUpgradeCapitalPurchaseLedgerEvidence(purchaseEvent)
  )
    return staged;
  const committedWithHistory = {
    ...committed,
    autoUpgrades: {
      ...purchasedPolicy,
      purchaseHistory: [
        ...(currentPolicy.purchaseHistory ?? []),
        {
          ledgerEventId: purchaseEvent.id,
          itemId: selected.itemId,
          kind: selected.kind,
          cost,
          tick: purchaseEvent.tick,
          provenance: AUTO_UPGRADE_PURCHASE_PROVENANCE,
          funding,
        },
      ],
    },
  };
  const noticed = appendEvent(committedWithHistory, {
    kind: "info",
    message: autoUpgradePurchaseNotice(selected.name, cost),
  });
  const noticeEvent = noticed.ledger.at(-1);
  if (
    !noticeEvent ||
    noticeEvent.kind !== "info" ||
    noticeEvent.message !== autoUpgradePurchaseNotice(selected.name, cost)
  )
    return staged;
  return {
    ...noticed,
    autoUpgrades: {
      ...noticed.autoUpgrades!,
      purchaseHistory: noticed.autoUpgrades!.purchaseHistory!.map((record) =>
        record.ledgerEventId === purchaseEvent.id
          ? { ...record, noticeEventId: noticeEvent.id }
          : record,
      ),
    },
  };
}

function setAutoJobsStatus(
  state: SimulationState,
  lastReason: string,
  lastStopReason: AutoJobsStopReason,
): SimulationState {
  const normalized = normalizeAutomationState(state);
  const current = normalized.autoJobs ?? createInitialAutoJobsState();
  const unlock = autoJobsUnlockProgress(normalized);
  const manualCompleted = autoJobsManualCompletedForState(normalized);
  const watermark =
    current.unlockEarnedAtManualCompleted ??
    (unlock.unlocked ? manualCompleted : null);
  const enabled = unlock.unlocked ? current.enabled : false;
  if (
    current.lastReason === lastReason &&
    current.lastStopReason === lastStopReason &&
    current.unlocked === unlock.unlocked &&
    current.enabled === enabled &&
    current.manualCompleted === manualCompleted &&
    current.unlockEarnedAtManualCompleted === watermark
  )
    return normalized;
  return {
    ...normalized,
    autoJobs: {
      ...current,
      unlocked: unlock.unlocked,
      manualCompleted,
      unlockEarnedAtManualCompleted: watermark,
      enabled,
      lastReason,
      lastStopReason,
    },
  };
}

/**
 * Online-only worker policy. Keeping this beside the fixed-tick loop makes
 * acceptance deterministic and prevents the UI/offline route from inventing
 * work or payouts.
 */
function maybeAcceptAutoJob(state: SimulationState): SimulationState {
  const normalized = normalizeAutomationState(state);
  const policy = normalized.autoJobs ?? createInitialAutoJobsState();
  if (!autoJobsUnlockProgress(normalized).unlocked)
    return setAutoJobsStatus(
      normalized,
      "Complete three successful jobs to unlock Auto Jobs.",
      "locked",
    );
  if (!policy.enabled && policy.lastStopReason === "failed-task")
    return normalized;
  if (!policy.enabled)
    return setAutoJobsStatus(normalized, "Auto Jobs is off.", "disabled");
  if (normalized.career.runEnding)
    return setAutoJobsStatus(normalized, "Run ended.", "run-ended");
  if (normalized.jobs.paused)
    return setAutoJobsStatus(normalized, "Processing is paused.", "paused");
  if (
    normalized.jobs.activeTask &&
    normalized.jobs.activeTask.source !== "auto"
  )
    return setAutoJobsStatus(
      normalized,
      "Manual task has priority.",
      "no-eligible-offer",
    );
  if (
    normalized.jobs.parallelTask &&
    normalized.jobs.parallelTask.source !== "auto"
  )
    return setAutoJobsStatus(
      normalized,
      "Manual task has priority.",
      "no-eligible-offer",
    );
  if (normalized.jobs.waitingTasks.some((task) => task.source !== "auto"))
    return setAutoJobsStatus(
      normalized,
      "Manual queue has priority.",
      "no-eligible-offer",
    );
  if (
    normalized.jobs.activeTask?.source === "auto" ||
    normalized.jobs.parallelTask?.source === "auto" ||
    normalized.jobs.waitingTasks.some((task) => task.source === "auto")
  )
    return setAutoJobsStatus(normalized, "Auto task in progress.", "running");
  if (normalized.jobs.queued >= MAX_QUEUED_TASKS)
    return setAutoJobsStatus(
      normalized,
      "Job queue is full.",
      "no-eligible-offer",
    );

  const preview = autoJobsOfferPreview(normalized);
  if (!preview.offer)
    return setAutoJobsStatus(
      normalized,
      preview.reason,
      autoJobsStopReasonFor(preview.reason),
    );

  const sequence = normalized.jobs.nextTaskSequence;
  const task: QueuedTask = {
    id: `auto-task-${normalized.tick}-${sequence}`,
    workloadId: preview.offer.workloadId,
    lockedGrossQuote: preview.offer.quote.grossQuote,
    acceptedAtTick: normalized.tick,
    progress: 0,
    source: "auto",
  };
  const next = {
    ...normalized,
    autoJobs: {
      ...policy,
      accepted: policy.accepted + 1,
      lastTaskId: task.id,
      lastReason: `Accepted ${getWorkload(task.workloadId).name} at ${formatExactCurrency(task.lockedGrossQuote)}; ${preview.offer.marginPercent.toFixed(0)}% estimated margin.`,
      lastStopReason: "running" as const,
    },
    jobs: {
      ...normalized.jobs,
      queued: normalized.jobs.queued + 1,
      waitingTasks: [...normalized.jobs.waitingTasks, task],
      nextTaskSequence: sequence + 1,
    },
  };
  return appendEvent(next, {
    kind: "info",
    message: `Auto Jobs accepted ${getWorkload(task.workloadId).name.toLowerCase()} at ${formatExactCurrency(task.lockedGrossQuote)} gross; estimated ${preview.offer.marginPercent.toFixed(0)}% margin.`,
    queuedTaskIds: [task.id],
    queuedTaskWorkloadIds: [task.workloadId],
    queuedTaskQuotes: [task.lockedGrossQuote],
  });
}

export function workloadUnlockProgress(
  state: Pick<
    SimulationState,
    | "jobs"
    | "resources"
    | "ownedHardwareIds"
    | "ownedExpansionIds"
    | "unlockedWorkloadIds"
  >,
  workloadId: string,
): { unlocked: boolean; requirements: readonly string[] } {
  const workload = getWorkload(workloadId);
  const requirement = workload.unlock;
  const requirements: string[] = [];
  if (requirement.completedJobs > 0)
    requirements.push(
      `${Math.min(state.jobs.completed, requirement.completedJobs)}/${requirement.completedJobs} successful jobs`,
    );
  if (requirement.reputation > 0)
    requirements.push(
      `${Math.min(state.resources.reputation, requirement.reputation).toFixed(1)}/${requirement.reputation.toFixed(1)} reputation`,
    );
  if (requirement.hardwareId) {
    const rig = getHardware(requirement.hardwareId);
    requirements.push(
      `${state.ownedHardwareIds.includes(rig.id) ? "Owned" : "Need"} ${rig.name}`,
    );
  }
  if (requirement.expansionId) {
    const expansion = findPipelineExpansion(requirement.expansionId);
    if (expansion)
      requirements.push(
        `${state.ownedExpansionIds.includes(expansion.id) ? "Owned" : "Need"} ${expansion.name}`,
      );
  }
  const met =
    state.jobs.completed >= requirement.completedJobs &&
    state.resources.reputation >= requirement.reputation &&
    (!requirement.hardwareId ||
      state.ownedHardwareIds.includes(requirement.hardwareId)) &&
    (!requirement.expansionId ||
      state.ownedExpansionIds.includes(requirement.expansionId));
  return {
    unlocked: met || state.unlockedWorkloadIds.includes(workloadId),
    requirements,
  };
}

function refreshWorkloadUnlocks(state: SimulationState): SimulationState {
  let next = state;
  for (const workload of workloads) {
    if (next.unlockedWorkloadIds.includes(workload.id)) continue;
    if (!workloadUnlockProgress(next, workload.id).unlocked) continue;
    next = appendEvent(
      {
        ...next,
        unlockedWorkloadIds: [...next.unlockedWorkloadIds, workload.id],
      },
      {
        kind: "success",
        message: `${workload.name} unlocked. Its demand, quote, and operating tradeoffs are now available.`,
      },
    );
  }
  return next;
}

export function createInitialState(
  seed = 20260715,
  opportunityVariant?: number,
): SimulationState {
  const normalizedSeed = normalizeSeed(seed);
  const contentVariant = normalizeSeed(
    opportunityVariant ?? normalizedSeed ^ 0x9e37_79b9,
  );
  const base = {
    schemaVersion: SCHEMA_VERSION,
    contentVersion: CONTENT_VERSION,
    migration: {
      sourceSchemaVersion: SCHEMA_VERSION,
      steps: [],
    },
    integrity: EMPTY_INTEGRITY,
    seed: normalizedSeed,
    rngState: normalizedSeed,
    tick: 0,
    hardwareId: STARTER_HARDWARE_ID,
    ownedHardwareIds: [STARTER_HARDWARE_ID],
    ownedModuleIds: starterModuleIds,
    ownedExpansionIds: [],
    activeExpansionId: null,
    unlockedWorkloadIds: workloads
      .filter(
        (workload) =>
          workload.unlock.completedJobs === 0 &&
          workload.unlock.reputation === 0 &&
          !workload.unlock.hardwareId &&
          !workload.unlock.expansionId,
      )
      .map((workload) => workload.id),
    workloadDemand: workloads.map((workload) => ({
      workloadId: workload.id,
      level: 1,
      previousQuote: workload.rewardMoney,
      successfulCompletions: 0,
    })),
    workloadId: "interactive-chat",
    slots: [
      { slotId: "source", moduleId: "request-buffer" },
      { slotId: "prepare", moduleId: "basic-cleaner" },
      { slotId: "runtime", moduleId: "quantized-model" },
      { slotId: "verify", moduleId: "smoke-check" },
      { slotId: "sink", moduleId: "delivery-gate" },
    ],
    branchEnabled: false,
    computeAllocation: 80,
    memoryReserve: 10,
    resources: { money: 0, timeHours: 4, electricityKwh: 0, reputation: 0 },
    career: createInitialCareerState(),
    research: createInitialResearchState(),
    hypeFear: createInitialHypeFearState(),
    laboratory: createInitialLaboratoryState(normalizedSeed),
    longProjects: createInitialLongProjectState(),
    meta: createInitialMetaProgression(),
    firstSession: createInitialFirstSessionProgress(),
    opportunities: createInitialOpportunityState(contentVariant),
    jobs: {
      queued: 0,
      completed: 0,
      failed: 0,
      processingCarry: 0,
      paused: false,
      grossEarned: 0,
      operatingCostsPaid: 0,
      activeTask: null,
      parallelTask: null,
      waitingTasks: [],
      nextTaskSequence: 1,
    },
    autoJobs: createInitialAutoJobsState(),
    autoRouting: createInitialAutoRoutingState(),
    autoUpgrades: createInitialAutoUpgradesState(),
    breakthroughs: createInitialBreakthroughState(),
    lastSettlement: null,
    metrics: {} as PipelineMetrics,
    baselineMetrics: null,
    baselineLabel: null,
    failedModuleId: null,
    lastWarning: "",
    lastUpgradeNotice: null,
    eventSequence: 0,
    ledger: [],
    relationships: createInitialRelationshipState(),
  } satisfies SimulationState;
  return sealSimulationState(
    appendEvent(recalculate(base), {
      kind: "info",
      message:
        "Pipeline initialized. Queue a workload, observe, then reconfigure.",
    }),
  );
}

/**
 * Deterministic scenario fixture for balance tools and non-onboarding tests.
 * Production startup always uses createInitialState(), whose durable rail is
 * guarded by applyCommand. This fixture models an established pre-guide run
 * without adding a production command that could skip player progression.
 */
export function createEstablishedScenarioState(
  seed = 20260715,
): SimulationState {
  return sealSimulationState({
    ...createInitialState(seed),
    firstSession: legacyFirstSessionProgress(),
  });
}

function updateSlots(
  state: SimulationState,
  moduleId: string,
  slotId: string,
  fromSlotId?: string,
): readonly PipelineSlotState[] | null {
  const destination = findSlot(slotId);
  const module = findModule(moduleId);
  if (!destination || !module) return null;
  if (!module.slotTypes.includes(destination.type)) return null;
  const destinationState = state.slots.find((item) => item.slotId === slotId);
  if (!destinationState) return null;

  if (fromSlotId && fromSlotId !== slotId) {
    const sourceState = state.slots.find((item) => item.slotId === fromSlotId);
    if (!sourceState || sourceState.moduleId !== moduleId) return null;
    const sourceSlot = findSlot(fromSlotId);
    const destinationModule = findModule(destinationState.moduleId);
    if (!sourceSlot) return null;
    if (
      destinationModule &&
      !destinationModule.slotTypes.includes(sourceSlot.type)
    )
      return null;
    return state.slots.map((item) => {
      if (item.slotId === slotId) return { ...item, moduleId };
      if (item.slotId === fromSlotId)
        return { ...item, moduleId: destinationState.moduleId };
      return item;
    });
  }

  const equippedSource = state.slots.find(
    (item) => item.moduleId === moduleId && item.slotId !== slotId,
  );
  if (equippedSource) {
    const sourceSlot = findSlot(equippedSource.slotId);
    const destinationModule = findModule(destinationState.moduleId);
    if (
      !sourceSlot ||
      (destinationModule &&
        !destinationModule.slotTypes.includes(sourceSlot.type))
    )
      return null;
    return state.slots.map((item) => {
      if (item.slotId === slotId) return { ...item, moduleId };
      if (item.slotId === equippedSource.slotId)
        return { ...item, moduleId: destinationState.moduleId };
      return item;
    });
  }

  return state.slots.map((item) =>
    item.slotId === slotId ? { ...item, moduleId } : item,
  );
}

function researchWarning(
  state: SimulationState,
  message: string,
): SimulationState {
  return appendEvent(state, { kind: "warning", message });
}

function addResearchReveals(
  state: ResearchState,
  ids: readonly string[],
): ResearchState {
  const discoveredProjectIds = [...state.frontier.discoveredProjectIds];
  const availableResearcherIds = [...state.availableResearcherIds];
  const strategicOptionIds = [...state.strategicOptionIds];
  for (const id of ids) {
    if (findResearchProject(id)) {
      if (!discoveredProjectIds.includes(id)) discoveredProjectIds.push(id);
    } else if (findResearcher(id)) {
      if (
        !availableResearcherIds.includes(id) &&
        !state.recruitedResearcherIds.includes(id)
      )
        availableResearcherIds.push(id);
    } else if (!strategicOptionIds.includes(id)) {
      strategicOptionIds.push(id);
    }
  }
  return {
    ...state,
    frontier: { ...state.frontier, discoveredProjectIds },
    availableResearcherIds,
    strategicOptionIds,
  };
}

function researchTeamKnowledge(
  state: ResearchState,
  amount: number,
): Readonly<Record<string, number>> {
  const next = { ...state.tacitKnowledge };
  for (const id of state.teamMemberIds)
    next[id] = round((next[id] ?? 0) + amount * 0.35, 3);
  return next;
}

function advanceResearch(
  state: SimulationState,
  elapsedSeconds: number,
): SimulationState {
  const active = state.research.activeProject;
  if (!active || state.research.teamMemberIds.length === 0) return state;
  const project = findResearchProject(active.projectId);
  if (!project) return state;
  const progressHours = researchProgressHoursForElapsedSeconds(
    state,
    elapsedSeconds,
  );
  const nextElapsed = round(
    Math.min(active.expectedDurationHours, active.elapsedHours + progressHours),
    3,
  );
  if (nextElapsed < active.expectedDurationHours)
    return {
      ...state,
      research: {
        ...state.research,
        activeProject: { ...active, elapsedHours: nextElapsed },
      },
    };

  const outcome = resolveResearchOutcome(
    project,
    state.research,
    researchContext(state),
  );
  let research: ResearchState = {
    ...state.research,
    activeProject: null,
    lastOutcome: outcome,
    frontier: {
      ...state.research.frontier,
      completedProjectIds: state.research.frontier.completedProjectIds.includes(
        project.id,
      )
        ? state.research.frontier.completedProjectIds
        : [...state.research.frontier.completedProjectIds, project.id],
    },
    institutionalKnowledge: round(
      state.research.institutionalKnowledge +
        outcome.institutionalKnowledgeGained,
      3,
    ),
    tacitKnowledge: researchTeamKnowledge(
      state.research,
      outcome.knowledgeGained,
    ),
    pendingDecision: `Outcome: ${outcome.title}. Inspect the evidence and choose the next strategic question.`,
  };
  research = addResearchReveals(research, [
    ...outcome.revealedProjectIds,
    ...outcome.strategicOptionIds,
  ]);
  const reputationGain =
    outcome.kind === "breakthrough"
      ? 0.16
      : outcome.kind === "failure" || outcome.kind === "replication-failure"
        ? 0.025
        : 0.08;
  return appendEvent(
    {
      ...state,
      research,
      resources: {
        ...state.resources,
        reputation: round(state.resources.reputation + reputationGain, 3),
      },
    },
    {
      kind:
        outcome.kind === "breakthrough"
          ? "success"
          : outcome.kind === "failure" || outcome.kind === "replication-failure"
            ? "warning"
            : "info",
      message: `Research completed: ${outcome.title}. ${outcome.summary} Usefulness ${(outcome.usefulness * 100).toFixed(0)}%; retained knowledge and the failed path remain available for the next decision.`,
    },
  );
}

function hypeFearContext(state: SimulationState): HypeFearContext {
  const lastUsefulness = state.research.lastOutcome?.usefulness ?? 0;
  return {
    seed: state.seed,
    tick: state.tick,
    jobsCompleted: state.jobs.completed,
    reputation: state.resources.reputation,
    observedQuality: state.metrics.observedQuality,
    reliability: state.metrics.reliability,
    observability: state.metrics.observability,
    privateCoverage: state.career.evaluation.coverage,
    researchKnowledge: clamp(
      (state.research.institutionalKnowledge +
        state.research.retainedKnowledge) /
        2,
      0,
      1,
    ),
    latestResearchUsefulness: lastUsefulness,
    productReleased: state.career.product.released,
  };
}

function adjustAudienceReputation(
  state: HypeFearState,
  audiences: readonly AudienceId[],
  amount: number,
): HypeFearState["audienceReputation"] {
  const next = { ...state.audienceReputation };
  for (const audience of audiences)
    next[audience] = round(clamp(next[audience] + amount, 0, 1), 3);
  return next;
}

function adjustStakeholderSelection(
  state: HypeFearState,
  changes: Partial<HypeFearState["stakeholderSelection"]>,
): HypeFearState["stakeholderSelection"] {
  const next = { ...state.stakeholderSelection };
  for (const key of Object.keys(changes) as Array<
    keyof HypeFearState["stakeholderSelection"]
  >) {
    const amount = changes[key];
    if (amount === undefined) continue;
    next[key] = round(clamp(next[key] + amount, 0, 1), 3);
  }
  return next;
}

function activeNarrative(state: SimulationState): NarrativeInstance | null {
  const id = state.hypeFear.activeNarrativeId;
  if (!id) return null;
  return (
    state.hypeFear.narratives.find((narrative) => narrative.id === id) ?? null
  );
}

function ensureHypeFearNarrative(state: SimulationState): SimulationState {
  const context = hypeFearContext(state);
  const current = state.hypeFear;
  if (!current.unlocked && !hypeFearRecognition(context)) return state;
  let next = state;
  if (!current.unlocked) {
    // Recognition is a durable state transition, not a settlement event. Do
    // not append here: a job's accounting disclosure must remain the latest
    // ledger entry after a tick for existing settlement surfaces.
    next = {
      ...next,
      hypeFear: { ...next.hypeFear, unlocked: true },
    };
  }
  if (
    next.hypeFear.activeNarrativeId !== null ||
    next.hypeFear.nextNarrativeIndex >= narrativeTemplates.length
  )
    return next;
  const narrative = createNarrativeInstance(
    next.hypeFear.nextNarrativeIndex,
    hypeFearContext(next),
  );
  if (!narrative) return next;
  const nextHypeFear: HypeFearState = {
    ...next.hypeFear,
    narratives: [...next.hypeFear.narratives, narrative],
    activeNarrativeId: narrative.id,
    nextNarrativeIndex: next.hypeFear.nextNarrativeIndex + 1,
  };
  return { ...next, hypeFear: nextHypeFear };
}

function resolveDueHypeFearNarrative(state: SimulationState): SimulationState {
  const current = activeNarrative(state);
  if (
    !current ||
    (current.status !== "awaiting-prediction" &&
      current.status !== "countdown") ||
    state.tick < current.deadlineTick
  )
    return state;
  const resolution = resolveNarrative(
    current,
    hypeFearContext(state),
    state.hypeFear,
  );
  const resolvedNarrative: NarrativeInstance = {
    ...current,
    status: "awaiting-response",
    resolution,
  };
  let hypeFear: HypeFearState = {
    ...state.hypeFear,
    narratives: state.hypeFear.narratives.map((narrative) =>
      narrative.id === current.id ? resolvedNarrative : narrative,
    ),
    pendingResponse: {
      narrativeId: current.id,
      response: "pending",
      resolvedAtTick: state.tick,
      expectationDebtAfter: state.hypeFear.expectationDebt,
      stakeholderNote:
        current.kind === "hype"
          ? "Escalation-seeking stakeholders now remember the promise; patient partners are watching whether evidence or bravado follows."
          : "Cautious reviewers and support-heavy users now expect a bounded response to the fear signal.",
    },
  };
  if (current.kind === "fear") {
    hypeFear = appendDoomFeed(hypeFear, {
      id: `${current.id}-resolution`,
      narrativeId: current.id,
      sourceArchetypeId: current.sourceArchetypeId,
      headline: resolution.headline,
      uncertainty:
        current.counterevidence[0] ??
        "The warning remains bounded by the measured workload.",
      createdAtTick: state.tick,
      responseRequired: true,
    });
  }
  return appendEvent(
    { ...state, hypeFear },
    {
      kind: resolution.kind === "wrong" ? "failure" : "warning",
      message: `${current.kind === "hype" ? "Hype" : "Fear"} deadline resolved: ${resolution.headline} Confidence range ${Math.round(resolution.confidenceRange.min * 100)}–${Math.round(resolution.confidenceRange.max * 100)}%; choose a response before the next narrative.`,
      directCause: `The ${current.kind} narrative reached its deterministic deadline with the recorded prediction and evidence boundary.`,
      contributingCondition: resolution.supportedEvidence,
    },
  );
}

function advanceHypeFear(state: SimulationState): SimulationState {
  const unlocked = ensureHypeFearNarrative(state);
  return resolveDueHypeFearNarrative(unlocked);
}

function applyCoverNarrative(
  state: SimulationState,
  narrativeId: string,
  creatorId: string,
): SimulationState {
  if (!state.hypeFear.unlocked)
    return appendEvent(state, {
      kind: "warning",
      message:
        "Narrative coverage rejected: recognition has not arrived yet. Complete one accepted delivery or build reputation first.",
    });
  if (state.hypeFear.pendingResponse)
    return appendEvent(state, {
      kind: "warning",
      message:
        "Narrative coverage rejected: resolve the pending response before adding another attention signal.",
    });
  const narrative = activeNarrative(state);
  const creator = findCreator(creatorId);
  if (!creator || !narrative || narrative.id !== narrativeId)
    return appendEvent(state, {
      kind: "warning",
      message:
        "Narrative coverage rejected: creator or active narrative is unavailable.",
    });
  if (narrative.status !== "available")
    return appendEvent(state, {
      kind: "warning",
      message:
        "Narrative coverage rejected: this narrative is already covered or awaiting its deadline.",
    });
  if (
    !creator.audienceIncentives.some((audience) =>
      narrative.targetAudiences.includes(audience),
    )
  )
    return appendEvent(state, {
      kind: "warning",
      message: `${creator.name} cannot credibly reach the target audiences for this narrative; choose a creator with a matching incentive.`,
    });
  const template = findNarrativeTemplate(narrative.templateId);
  const coverageFit = template
    ? creatorCoverageFit(creator, template)
    : { preferenceMatches: [], accessMatches: [], score: 0, eligible: false };
  if (!coverageFit.eligible)
    return appendEvent(state, {
      kind: "warning",
      message: `${creator.name} cannot cover this narrative: its stated preferences and access do not match the evidence context. No attention or expectation debt changed.`,
    });
  if (
    state.hypeFear.expectationDebt >= 0.9 &&
    narrative.kind === "hype" &&
    creator.id !== "skeptic"
  )
    return appendEvent(state, {
      kind: "warning",
      message:
        "Attention-only coverage rejected: expectation debt is already high. Publish evidence or choose a skeptical boundary before amplifying again.",
    });
  const overlap = creator.audienceIncentives.filter((audience) =>
    narrative.targetAudiences.includes(audience),
  );
  const fitMultiplier = 0.7 + coverageFit.score * 0.3;
  const attentionGain =
    (narrative.kind === "hype" ? 22 : 9) *
    creator.reach *
    narrative.reach *
    fitMultiplier *
    (1 - state.hypeFear.expectationDebt * 0.28);
  const debtGain =
    narrative.emotionalIntensity *
    narrative.reach *
    (narrative.kind === "hype" ? 0.24 : 0.14) *
    (0.85 + coverageFit.score * 0.15);
  const nextHypeFear: HypeFearState = {
    ...state.hypeFear,
    attention: round(
      clamp(state.hypeFear.attention + attentionGain, 0, MAX_ATTENTION),
      3,
    ),
    fear: round(
      clamp(
        state.hypeFear.fear +
          (narrative.kind === "fear"
            ? narrative.emotionalIntensity * 0.2
            : 0.015),
        0,
        MAX_FEAR,
      ),
      3,
    ),
    expectationDebt: round(
      clamp(state.hypeFear.expectationDebt + debtGain, 0, MAX_EXPECTATION_DEBT),
      3,
    ),
    audienceReputation: adjustAudienceReputation(
      state.hypeFear,
      overlap,
      creator.trust * 0.035,
    ),
    stakeholderSelection: adjustStakeholderSelection(
      state.hypeFear,
      narrative.kind === "hype"
        ? {
            escalationSeekers: narrative.emotionalIntensity * 0.1,
            supportHeavyUsers: 0.025,
          }
        : {
            cautiousReviewers: narrative.emotionalIntensity * 0.1,
            supportHeavyUsers: 0.04,
          },
    ),
    attentionOnlyActions: state.hypeFear.attentionOnlyActions + 1,
    narratives: state.hypeFear.narratives.map((item) =>
      item.id === narrative.id
        ? {
            ...item,
            status: "awaiting-prediction",
            coveredByCreatorIds: [creator.id],
          }
        : item,
    ),
  };
  return appendEvent(
    { ...state, hypeFear: nextHypeFear },
    {
      kind: narrative.kind === "hype" ? "info" : "warning",
      message: `${creator.name} covered the ${narrative.kind} narrative with ${Math.round(coverageFit.score * 100)}% preference/access fit. Attention +${attentionGain.toFixed(1)}; expectation debt is now ${Math.round(nextHypeFear.expectationDebt * 100)}%. Deadline and counterevidence remain visible.`,
      contributingCondition: `${creator.usefulness} Access: ${creator.access} Preferences matched: ${coverageFit.preferenceMatches.join(", ")}.`,
    },
  );
}

function applyPrediction(
  state: SimulationState,
  narrativeId: string,
  prediction: NarrativePrediction,
  confidence: number,
): SimulationState {
  const narrative = activeNarrative(state);
  if (
    !narrative ||
    narrative.id !== narrativeId ||
    narrative.status !== "awaiting-prediction"
  )
    return appendEvent(state, {
      kind: "warning",
      message:
        "Prediction rejected: the active narrative is not awaiting a prediction.",
    });
  if (!Number.isFinite(confidence) || confidence < 0 || confidence > 1)
    return appendEvent(state, {
      kind: "warning",
      message:
        "Prediction rejected: confidence must stay between 0% and 100%; no narrative state changed.",
    });
  const nextHypeFear: HypeFearState = {
    ...state.hypeFear,
    narratives: state.hypeFear.narratives.map((item) =>
      item.id === narrative.id
        ? {
            ...item,
            status: "countdown",
            prediction: {
              prediction,
              confidence: round(confidence, 3),
              submittedAtTick: state.tick,
            },
          }
        : item,
    ),
  };
  return appendEvent(
    { ...state, hypeFear: nextHypeFear },
    {
      kind: "info",
      message: `Prediction recorded: ${prediction} with ${Math.round(confidence * 100)}% confidence. The deadline will resolve against measured capability, not confidence alone.`,
    },
  );
}

function completeNarrativeResponse(
  state: SimulationState,
  narrative: NarrativeInstance,
  response: NarrativeResponseId | FearResponseId,
  stakeholderNote: string,
  hypeFear: HypeFearState,
): SimulationState {
  const expectationDebtAfter = round(hypeFear.expectationDebt, 3);
  const record = {
    narrativeId: narrative.id,
    response,
    resolvedAtTick: state.tick,
    expectationDebtAfter,
    stakeholderNote,
  } as const;
  const nextHypeFear: HypeFearState = {
    ...hypeFear,
    narratives: hypeFear.narratives.map((item) =>
      item.id === narrative.id ? { ...item, status: "resolved" } : item,
    ),
    activeNarrativeId: null,
    pendingResponse: null,
    lastResponse: record,
  };
  return appendEvent(
    { ...state, hypeFear: nextHypeFear },
    {
      kind: response === "double-down" ? "warning" : "success",
      message: `Response recorded: ${response.replaceAll("-", " ")}. Expectation debt is now ${Math.round(expectationDebtAfter * 100)}%; ${stakeholderNote}`,
    },
  );
}

function applyNarrativeResponse(
  state: SimulationState,
  response: NarrativeResponseId,
): SimulationState {
  const pending = state.hypeFear.pendingResponse;
  const narrative = pending
    ? state.hypeFear.narratives.find((item) => item.id === pending.narrativeId)
    : null;
  if (!pending || !narrative || narrative.kind !== "hype")
    return appendEvent(state, {
      kind: "warning",
      message:
        "Hype response rejected: no resolved hype narrative is waiting for a response.",
    });
  let hypeFear = state.hypeFear;
  let note =
    "Patient partners now have a durable record of the chosen response.";
  switch (response) {
    case "publish-evidence":
      hypeFear = {
        ...hypeFear,
        expectationDebt: round(clamp(hypeFear.expectationDebt - 0.2, 0, 1), 3),
        audienceReputation: adjustAudienceReputation(
          hypeFear,
          ["developers", "researchers", "skeptics"],
          0.045,
        ),
        stakeholderSelection: adjustStakeholderSelection(hypeFear, {
          patientPartners: 0.14,
          escalationSeekers: -0.06,
        }),
      };
      note =
        "Evidence-first response grows patient partners and lowers escalation demand.";
      break;
    case "acknowledge-uncertainty":
      hypeFear = {
        ...hypeFear,
        expectationDebt: round(clamp(hypeFear.expectationDebt - 0.12, 0, 1), 3),
        fear: round(clamp(hypeFear.fear - 0.05, 0, 1), 3),
        audienceReputation: adjustAudienceReputation(
          hypeFear,
          ["researchers", "skeptics"],
          0.05,
        ),
        stakeholderSelection: adjustStakeholderSelection(hypeFear, {
          patientPartners: 0.08,
          cautiousReviewers: 0.07,
        }),
      };
      note =
        "Uncertainty is explicit; cautious reviewers can distinguish a bounded claim from a promise.";
      break;
    case "double-down":
      hypeFear = {
        ...hypeFear,
        attention: round(clamp(hypeFear.attention + 4, 0, MAX_ATTENTION), 3),
        expectationDebt: round(clamp(hypeFear.expectationDebt + 0.16, 0, 1), 3),
        stakeholderSelection: adjustStakeholderSelection(hypeFear, {
          escalationSeekers: 0.16,
          supportHeavyUsers: 0.08,
        }),
      };
      note =
        "Doubling down retains attention but selects escalation-seeking stakeholders and adds expectation debt.";
      break;
    case "go-quiet":
      hypeFear = {
        ...hypeFear,
        attention: round(clamp(hypeFear.attention - 2, 0, MAX_ATTENTION), 3),
        expectationDebt: round(clamp(hypeFear.expectationDebt - 0.08, 0, 1), 3),
        audienceReputation: adjustAudienceReputation(
          hypeFear,
          ["developers", "enthusiasts"],
          -0.025,
        ),
      };
      note =
        "Quiet reduces pressure and reach, but momentum-seeking audiences remember the pause.";
      break;
  }
  return completeNarrativeResponse(state, narrative, response, note, hypeFear);
}

function applyFearResponse(
  state: SimulationState,
  response: FearResponseId,
): SimulationState {
  const pending = state.hypeFear.pendingResponse;
  const narrative = pending
    ? state.hypeFear.narratives.find((item) => item.id === pending.narrativeId)
    : null;
  if (!pending || !narrative || narrative.kind !== "fear")
    return appendEvent(state, {
      kind: "warning",
      message:
        "Fear response rejected: no resolved fear narrative is waiting for a response.",
    });
  let hypeFear = state.hypeFear;
  let note = "The fear response remains bounded by the measured workload.";
  switch (response) {
    case "stabilize":
      hypeFear = {
        ...hypeFear,
        fear: round(clamp(hypeFear.fear - 0.25, 0, 1), 3),
        toolSwitchingPanic: round(
          clamp(hypeFear.toolSwitchingPanic - 0.12, 0, 1),
          3,
        ),
        expectationDebt: round(clamp(hypeFear.expectationDebt - 0.08, 0, 1), 3),
        stakeholderSelection: adjustStakeholderSelection(hypeFear, {
          patientPartners: 0.1,
          cautiousReviewers: 0.08,
        }),
      };
      note =
        "Stabilization lowers panic and selects patient partners who value continuity.";
      break;
    case "publish-boundaries":
      hypeFear = {
        ...hypeFear,
        fear: round(clamp(hypeFear.fear - 0.18, 0, 1), 3),
        expectationDebt: round(clamp(hypeFear.expectationDebt - 0.1, 0, 1), 3),
        audienceReputation: adjustAudienceReputation(
          hypeFear,
          ["researchers", "skeptics"],
          0.07,
        ),
        stakeholderSelection: adjustStakeholderSelection(hypeFear, {
          patientPartners: 0.12,
          cautiousReviewers: 0.1,
        }),
      };
      note =
        "Published boundaries improve standing with researchers and skeptics without promising universal safety.";
      break;
    case "pause-and-measure":
      hypeFear = {
        ...hypeFear,
        fear: round(clamp(hypeFear.fear - 0.14, 0, 1), 3),
        toolSwitchingPanic: round(
          clamp(hypeFear.toolSwitchingPanic - 0.12, 0, 1),
          3,
        ),
        audienceReputation: adjustAudienceReputation(
          hypeFear,
          ["researchers", "customers"],
          0.04,
        ),
        stakeholderSelection: adjustStakeholderSelection(hypeFear, {
          cautiousReviewers: 0.13,
          patientPartners: 0.08,
        }),
      };
      note =
        "A pause keeps the uncertainty visible while measurement catches up.";
      break;
    case "switch-tool":
      hypeFear = {
        ...hypeFear,
        currentToolId: "fast-new-runtime",
        fear: round(clamp(hypeFear.fear + 0.04, 0, 1), 3),
        toolSwitchingPanic: round(
          clamp(hypeFear.toolSwitchingPanic + 0.16, 0, 1),
          3,
        ),
        expectationDebt: round(clamp(hypeFear.expectationDebt + 0.06, 0, 1), 3),
        toolSwitches: hypeFear.toolSwitches + 1,
        stakeholderSelection: adjustStakeholderSelection(hypeFear, {
          escalationSeekers: 0.1,
          supportHeavyUsers: 0.08,
        }),
      };
      note =
        "Switching tools relieves the immediate fear signal but creates durable panic and continuity cost.";
      break;
  }
  return completeNarrativeResponse(state, narrative, response, note, hypeFear);
}

function applyToolSwitch(
  state: SimulationState,
  toolId: ToolId,
): SimulationState {
  const tool = findTool(toolId);
  if (!tool)
    return appendEvent(state, {
      kind: "warning",
      message:
        "Tool switch rejected: unknown tool; no fear or attention state changed.",
    });
  if (!state.hypeFear.unlocked)
    return appendEvent(state, {
      kind: "warning",
      message:
        "Tool switch rejected: public-pressure recognition has not arrived; the locked World state remains unchanged.",
    });
  if (state.hypeFear.pendingResponse)
    return appendEvent(state, {
      kind: "warning",
      message:
        "Tool switch rejected: respond to the pending fear or hype consequence before changing the stack.",
    });
  if (state.hypeFear.currentToolId === tool.id)
    return appendEvent(state, {
      kind: "info",
      message: `${tool.name} is already active. No panic or evidence continuity cost was added.`,
    });
  const panicGain = tool.id === "fast-new-runtime" ? 0.18 : 0.06;
  let hypeFear: HypeFearState = {
    ...state.hypeFear,
    currentToolId: tool.id,
    toolSwitches: state.hypeFear.toolSwitches + 1,
    toolSwitchingPanic: round(
      clamp(
        state.hypeFear.toolSwitchingPanic + panicGain,
        0,
        MAX_TOOL_SWITCHING_PANIC,
      ),
      3,
    ),
    fear: round(
      clamp(
        state.hypeFear.fear + (tool.id === "fast-new-runtime" ? 0.05 : -0.03),
        0,
        MAX_FEAR,
      ),
      3,
    ),
    expectationDebt: round(
      clamp(
        state.hypeFear.expectationDebt +
          (tool.id === "fast-new-runtime" ? 0.08 : -0.02),
        0,
        MAX_EXPECTATION_DEBT,
      ),
      3,
    ),
  };
  if (tool.id === "evidence-first-stack")
    hypeFear = {
      ...hypeFear,
      audienceReputation: adjustAudienceReputation(
        hypeFear,
        ["researchers", "skeptics"],
        0.025,
      ),
    };
  if (hypeFear.narratives.length > 0)
    hypeFear = appendDoomFeed(hypeFear, {
      id: `tool-switch-${hypeFear.toolSwitches}`,
      narrativeId: hypeFear.narratives[0]!.id,
      sourceArchetypeId: "ai-news-amplifier",
      headline: `Tool switch to ${tool.name} triggered panic about evidence continuity.`,
      uncertainty: tool.tradeoff,
      createdAtTick: state.tick,
      responseRequired: false,
    });
  return appendEvent(
    { ...state, hypeFear },
    {
      kind: "warning",
      message: `Tool switched to ${tool.name}. Panic is ${Math.round(hypeFear.toolSwitchingPanic * 100)}%; ${tool.tradeoff}`,
    },
  );
}

function laboratoryWarning(
  state: SimulationState,
  message: string,
): SimulationState {
  return appendEvent(state, { kind: "warning", message });
}

function refreshLaboratoryAccess(state: SimulationState): SimulationState {
  const readiness = laboratoryEntryReadiness(state);
  if (!state.laboratory.unlocked && readiness.ready) {
    const scenarioUnlockIds = laboratoryScenarioUnlocks(state);
    const scenarioId = scenarioUnlockIds.includes(state.laboratory.scenarioId)
      ? state.laboratory.scenarioId
      : (scenarioUnlockIds[0] ?? "limited-hardware");
    return appendEvent(
      {
        ...state,
        laboratory: {
          ...state.laboratory,
          unlocked: true,
          unlockedAtTick: state.tick,
          scenarioId,
          scenarioUnlockIds,
          scenarioProgress: {
            ...state.laboratory.scenarioProgress,
            ...Object.fromEntries(scenarioUnlockIds.map((id) => [id, 1])),
          },
          pendingDecision:
            "Choose a machine, a second pipeline, and one collaborator before founding the lab.",
        },
      },
      {
        kind: "success",
        message:
          "Local Laboratory unlocked. Machines, parallel pipelines, collaborators, reproducibility, and founding routes are now visible.",
      },
    );
  }
  if (!state.laboratory.unlocked) return state;
  const scenarioUnlockIds = laboratoryScenarioUnlocks(state);
  const mergedScenarioUnlockIds = [
    ...new Set([...state.laboratory.scenarioUnlockIds, ...scenarioUnlockIds]),
  ];
  const scenarioId = mergedScenarioUnlockIds.includes(
    state.laboratory.scenarioId,
  )
    ? state.laboratory.scenarioId
    : (mergedScenarioUnlockIds[0] ?? "limited-hardware");
  const updated = refreshLaboratoryScore({
    ...state.laboratory,
    scenarioId,
    scenarioUnlockIds: mergedScenarioUnlockIds,
    scenarioProgress: {
      ...state.laboratory.scenarioProgress,
      ...Object.fromEntries(scenarioUnlockIds.map((id) => [id, 1])),
    },
  });
  return updated === state.laboratory
    ? state
    : { ...state, laboratory: updated };
}

function startLaboratoryRun(
  state: SimulationState,
  pipeline: SimulationState["laboratory"]["pipelines"][number],
  tick: number,
): SimulationState["laboratory"]["pipelines"][number] {
  const laboratory = state.laboratory;
  if (
    pipeline.activeRun ||
    pipeline.waitingRuns <= 0 ||
    pipeline.machineIds.length === 0
  )
    return pipeline;
  const occupiedMachineIds = new Set(
    laboratory.pipelines
      .filter((item) => item.id !== pipeline.id && item.activeRun !== null)
      .flatMap((item) => item.machineIds),
  );
  if (
    pipeline.machineIds.some((machineId) => occupiedMachineIds.has(machineId))
  )
    return pipeline;
  const queuedReservation = pipeline.waitingRunReservations?.[0] ?? null;
  const duration = queuedReservation
    ? {
        hours: queuedReservation.expectedDurationHours,
        cost: queuedReservation.committedCost,
      }
    : laboratoryRunDuration(laboratory, pipeline.id);
  const outcomeState = queuedReservation
    ? {
        ...state,
        laboratory: {
          ...state.laboratory,
          machines: state.laboratory.machines.map((machine) => {
            const snapshot = queuedReservation.machineSnapshots.find(
              (item) => item.id === machine.id,
            );
            return snapshot
              ? { ...machine, specialization: snapshot.specialization }
              : machine;
          }),
          pipelines: state.laboratory.pipelines.map((item) =>
            item.id === pipeline.id
              ? {
                  ...item,
                  machineIds: queuedReservation.machineSnapshots.map(
                    (snapshot) => snapshot.id,
                  ),
                }
              : item,
          ),
        },
      }
    : state;
  const outcome = laboratoryRunOutcome(outcomeState, pipeline.id, tick);
  const remainingReservations = pipeline.waitingRunReservations
    ? pipeline.waitingRunReservations.slice(1)
    : undefined;
  const projectedLaboratory = {
    ...laboratory,
    pipelines: laboratory.pipelines.map((item) =>
      item.id === pipeline.id
        ? {
            ...item,
            activeRun: {
              startedAtTick: tick,
              elapsedHours: 0,
              expectedDurationHours: duration.hours,
              committedCost: duration.cost,
            },
          }
        : item,
    ),
  };
  if (laboratoryInfrastructureMetrics(projectedLaboratory).overloaded)
    return pipeline;
  return {
    ...pipeline,
    waitingRuns: pipeline.waitingRuns - 1,
    ...(remainingReservations
      ? { waitingRunReservations: remainingReservations }
      : {}),
    activeRun: {
      startedAtTick: tick,
      elapsedHours: 0,
      expectedDurationHours: duration.hours,
      committedCost: duration.cost,
      outcome,
    },
  };
}

function advanceLaboratory(
  state: SimulationState,
  elapsedSeconds: number,
): SimulationState {
  if (!state.laboratory.unlocked || elapsedSeconds <= 0) return state;
  const elapsedHours = (elapsedSeconds * SIMULATION_TIME_SCALE) / 3_600;
  let next = refreshLaboratoryAccess(state);
  const completedEvents: {
    pipelineId: LaboratoryPipelineId;
    runKey: string;
    kind: "success" | "failure";
    message: string;
  }[] = [];
  let staggeredSlotUsed = false;
  const pipelineIds = next.laboratory.pipelines.map((pipeline) => pipeline.id);
  for (const pipelineId of pipelineIds) {
    const pipeline = next.laboratory.pipelines.find(
      (item) => item.id === pipelineId,
    );
    if (!pipeline) continue;
    const updated = startLaboratoryRun(next, pipeline, next.tick);
    if (!updated.activeRun) {
      if (updated !== pipeline) {
        next = {
          ...next,
          laboratory: {
            ...next.laboratory,
            pipelines: next.laboratory.pipelines.map((item) =>
              item.id === pipelineId ? updated : item,
            ),
          },
        };
      }
      continue;
    }
    next = {
      ...next,
      laboratory: {
        ...next.laboratory,
        pipelines: next.laboratory.pipelines.map((item) =>
          item.id === pipelineId ? updated : item,
        ),
      },
    };
    const active = updated.activeRun;
    if (next.laboratory.infrastructure?.mode === "staggered") {
      if (staggeredSlotUsed) continue;
      staggeredSlotUsed = true;
    }
    const progress = active.elapsedHours + elapsedHours;
    if (progress < active.expectedDurationHours) {
      next = {
        ...next,
        laboratory: {
          ...next.laboratory,
          pipelines: next.laboratory.pipelines.map((item) =>
            item.id === pipelineId
              ? {
                  ...updated,
                  activeRun: { ...active, elapsedHours: round(progress, 4) },
                }
              : item,
          ),
        },
      };
      continue;
    }
    const outcome =
      active.outcome ??
      laboratoryRunOutcome(next, updated.id, active.startedAtTick);
    const finishedAtTick = next.tick;
    const runRecord = {
      pipelineId: updated.id,
      completed: outcome.completed,
      startedAtTick: active.startedAtTick,
      finishedAtTick,
      reproducibilityScore: next.laboratory.reproducibility.score,
      note: outcome.note,
    };
    const settledSequence = updated.completedRuns + updated.failedRuns + 1;
    const settlement: LaboratoryPipelineSettlement = {
      sequence: settledSequence,
      completed: outcome.completed,
      startedAtTick: active.startedAtTick,
      finishedAtTick,
    };
    const scenarioProgress = {
      ...next.laboratory.scenarioProgress,
      [next.laboratory.scenarioId]: round(
        Math.min(
          1,
          (next.laboratory.scenarioProgress[next.laboratory.scenarioId] ?? 0) +
            (outcome.completed ? 0.25 : 0.1),
        ),
        3,
      ),
    };
    next = {
      ...next,
      laboratory: {
        ...next.laboratory,
        lastRun: runRecord,
        scenarioProgress,
        pipelines: next.laboratory.pipelines.map((item) =>
          item.id === updated.id
            ? {
                ...item,
                activeRun: null,
                completedRuns: item.completedRuns + (outcome.completed ? 1 : 0),
                failedRuns: item.failedRuns + (outcome.completed ? 0 : 1),
                lastRunTick: finishedAtTick,
                settledRuns: [...(item.settledRuns ?? []), settlement],
              }
            : item,
        ),
      },
    };
    completedEvents.push({
      pipelineId: updated.id,
      runKey: `${updated.id}:${settledSequence}`,
      kind: outcome.completed ? "success" : "failure",
      message: `${updated.id} laboratory run ${outcome.completed ? "completed" : "failed"}. ${outcome.note}`,
    });
    const refreshed = next.laboratory.pipelines.find(
      (item) => item.id === updated.id,
    );
    if (refreshed) {
      const restarted = startLaboratoryRun(next, refreshed, next.tick);
      if (restarted !== refreshed) {
        next = {
          ...next,
          laboratory: {
            ...next.laboratory,
            pipelines: next.laboratory.pipelines.map((item) =>
              item.id === pipelineId ? restarted : item,
            ),
          },
        };
      }
    }
  }
  next = {
    ...next,
    laboratory: refreshLaboratoryScore(next.laboratory),
  };
  const infrastructure = laboratoryInfrastructureMetrics(next.laboratory);
  if (
    infrastructure.overloaded &&
    next.laboratory.pipelines.some((pipeline) => pipeline.waitingRuns > 0) &&
    completedEvents.length === 0
  ) {
    const reasons = [
      infrastructure.powerOverload ? "power" : "",
      infrastructure.thermalOverload ? "cooling" : "",
      infrastructure.spaceOverload ? "space" : "",
    ].filter(Boolean);
    const hasLoadOverload =
      infrastructure.powerOverload || infrastructure.thermalOverload;
    const infrastructureMode = laboratoryInfrastructureState(
      next.laboratory,
    ).mode;
    const remedies = [
      hasLoadOverload && infrastructureMode !== "staggered"
        ? "use staggered load or upgrade power/cooling"
        : hasLoadOverload
          ? "upgrade power/cooling"
          : "",
      infrastructure.spaceOverload ? "upgrade floor space" : "",
    ].filter(Boolean);
    const message = `Laboratory capacity is overloaded on ${reasons.join(", ")}. ${remedies.join("; ")} before starting another run.`;
    const priorWarning = [...next.ledger]
      .reverse()
      .find((event) => event.kind === "warning")?.message;
    if (priorWarning !== message) {
      next = appendEvent(next, { kind: "warning", message });
    }
  }
  for (const event of completedEvents) {
    const progress = applyLaboratoryMegaprojectRunProgress(
      next.laboratory,
      event.pipelineId,
      event.kind === "success",
      event.runKey,
    );
    if (progress.changed) next = { ...next, laboratory: progress.laboratory };
  }
  return completedEvents.reduce(
    (current, event) => appendEvent(current, event),
    next,
  );
}

function applyLaboratoryCommand(
  state: SimulationState,
  command: Extract<
    SimulationCommand,
    {
      type:
        | "BUY_LAB_MACHINE"
        | "ADD_LAB_PIPELINE"
        | "ASSIGN_LAB_MACHINE"
        | "SET_LAB_MACHINE_SPECIALIZATION"
        | "INVITE_LAB_COLLABORATOR"
        | "SET_LAB_REPRODUCIBILITY"
        | "DOCUMENT_LAB_RUN"
        | "SET_LAB_CULTURE"
        | "SELECT_LAB_SCENARIO"
        | "QUEUE_LAB_RUN"
        | "FOUND_LAB"
        | "UPGRADE_LAB_INFRASTRUCTURE"
        | "SET_LAB_INFRASTRUCTURE_MODE"
        | "START_LAB_MEGAPROJECT"
        | "CHOOSE_LAB_MEGAPROJECT"
        | "PAUSE_LAB_MEGAPROJECT";
    }
  >,
): SimulationState {
  const lab = state.laboratory;
  if (!lab.unlocked)
    return laboratoryWarning(
      state,
      `Local Laboratory is locked. ${laboratoryEntryReadiness(state).reasons.join(" ")}`,
    );
  switch (command.type) {
    case "PAUSE_LAB_MEGAPROJECT": {
      const labWithMegaprojects = {
        ...lab,
        megaprojects: normalizeLaboratoryMegaprojectState(
          lab.megaprojects,
          lab,
          state.tick,
        ),
      };
      const paused = pauseLaboratoryMegaproject(
        labWithMegaprojects,
        command.projectId,
      );
      if (!paused)
        return laboratoryWarning(
          state,
          "Megaproject pause rejected: only the active project can be paused.",
        );
      return appendEvent(
        { ...state, laboratory: paused },
        {
          kind: "info",
          message:
            "Megaproject paused. Its stage progress and paid Lab work remain intact; choose another target or resume it later.",
        },
      );
    }
    case "START_LAB_MEGAPROJECT": {
      const labWithMegaprojects = {
        ...lab,
        megaprojects: normalizeLaboratoryMegaprojectState(
          lab.megaprojects,
          lab,
          state.tick,
        ),
      };
      const readiness = laboratoryMegaprojectReadiness(
        labWithMegaprojects,
        command.projectId,
        command.leadResearcherId,
        command.supportResearcherIds,
      );
      if (!readiness.ready)
        return laboratoryWarning(
          state,
          `Megaproject start rejected: ${readiness.reasons.join(" ")}`,
        );
      const started = startLaboratoryMegaproject(
        labWithMegaprojects,
        command.projectId,
        command.leadResearcherId,
        command.supportResearcherIds,
        state.tick,
      );
      if (!started)
        return laboratoryWarning(
          state,
          "Megaproject start rejected: the team or laboratory changed before the decision was committed.",
        );
      return appendEvent(
        { ...state, laboratory: started.laboratory },
        {
          kind: "success",
          message: `${findLaboratoryMegaproject(command.projectId)?.name ?? command.projectId} started with ${started.team.leadName} leading and ${started.team.supportNames.join(" + ")}. Team fit ${Math.round(started.team.score * 100)}%; coordination load ${Math.round(started.team.coordinationLoad * 100)}%.`,
        },
      );
    }
    case "CHOOSE_LAB_MEGAPROJECT": {
      const labWithMegaprojects = {
        ...lab,
        megaprojects: normalizeLaboratoryMegaprojectState(
          lab.megaprojects,
          lab,
          state.tick,
        ),
      };
      const chosen = applyLaboratoryMegaprojectChoice(
        labWithMegaprojects,
        command.projectId,
        command.choiceId,
        state.tick,
      );
      if (!chosen)
        return laboratoryWarning(
          state,
          "Megaproject choice rejected: finish the current stage and choose one visible option exactly once.",
        );
      const priorRecord = labWithMegaprojects.megaprojects?.records.find(
        (record) => record.id === command.projectId,
      );
      const effect = chosen.effect;
      const currentInfrastructure = laboratoryInfrastructureState(
        chosen.laboratory,
      );
      const nextPowerTier = clamp(
        currentInfrastructure.powerTier + (effect.powerTierDelta ?? 0),
        0,
        3,
      );
      let infrastructureInvestment = currentInfrastructure.totalInvestment;
      for (
        let tier = currentInfrastructure.powerTier;
        tier < nextPowerTier;
        tier += 1
      ) {
        infrastructureInvestment +=
          laboratoryInfrastructureUpgradeCost(
            {
              infrastructure: {
                ...currentInfrastructure,
                powerTier: tier,
              },
            },
            "power",
          ) ?? 0;
      }
      const nextInfrastructure = {
        ...currentInfrastructure,
        mode: effect.infrastructureMode ?? currentInfrastructure.mode,
        powerTier: nextPowerTier,
        totalInvestment: round(infrastructureInvestment, 3),
        lastActionTick:
          effect.infrastructureMode || effect.powerTierDelta
            ? state.tick
            : currentInfrastructure.lastActionTick,
      };
      const currentReproducibility = chosen.laboratory.reproducibility;
      const nextReproducibility = {
        ...currentReproducibility,
        documentedRuns: clamp(
          currentReproducibility.documentedRuns + effect.documentedRunsDelta,
          0,
          1000,
        ),
        versionedConfigs:
          effect.setVersionedConfigs ?? currentReproducibility.versionedConfigs,
        lockedSeeds:
          effect.setLockedSeeds ?? currentReproducibility.lockedSeeds,
        independentEvaluation:
          effect.setIndependentEvaluation ??
          currentReproducibility.independentEvaluation,
      };
      const nextLab = {
        ...chosen.laboratory,
        infrastructure: nextInfrastructure,
        reproducibility: {
          ...nextReproducibility,
          score: laboratoryReproducibilityScore({
            ...chosen.laboratory,
            reproducibility: nextReproducibility,
          }),
        },
      };
      const nextResearch = {
        ...state.research,
        institutionalKnowledge: round(
          clamp(
            state.research.institutionalKnowledge +
              effect.institutionalKnowledgeDelta +
              (chosen.final ? (priorRecord?.teamScore ?? 0) * 0.1 : 0),
            0,
            100,
          ),
          3,
        ),
        retainedKnowledge: round(
          clamp(
            state.research.retainedKnowledge + effect.retainedKnowledgeDelta,
            0,
            100,
          ),
          3,
        ),
        strategicOptionIds: state.research.strategicOptionIds.includes(
          effect.strategicOptionId,
        )
          ? state.research.strategicOptionIds
          : [...state.research.strategicOptionIds, effect.strategicOptionId],
      };
      return appendEvent(
        {
          ...state,
          resources: {
            ...state.resources,
            reputation: round(
              Math.max(0, state.resources.reputation + effect.reputationDelta),
              3,
            ),
          },
          research: nextResearch,
          laboratory: nextLab,
        },
        {
          kind: chosen.final ? "success" : "info",
          message: `${chosen.message}${chosen.final ? " The reward is permanent for this run and cannot be claimed twice." : ""}`,
        },
      );
    }
    case "SET_LAB_MACHINE_SPECIALIZATION": {
      const machine = lab.machines.find(
        (item) => item.id === command.machineId,
      );
      if (!machine)
        return laboratoryWarning(
          state,
          "Specialization rejected: acquire this machine first.",
        );
      const assigned = lab.pipelines.filter((pipeline) =>
        pipeline.machineIds.includes(command.machineId),
      );
      if (
        assigned.some(
          (pipeline) => pipeline.activeRun !== null || pipeline.waitingRuns > 0,
        )
      )
        return laboratoryWarning(
          state,
          "Specialization is locked while this machine has active or queued work. Finish the lane first; paid work keeps its profile.",
        );
      const current = laboratoryMachineSpecialization(machine);
      if (current === command.specialization) return state;
      return appendEvent(
        {
          ...state,
          laboratory: {
            ...lab,
            machines: lab.machines.map((item) =>
              item.id === machine.id
                ? { ...item, specialization: command.specialization }
                : item,
            ),
            pendingDecision: `${machine.id} is now specialized for ${command.specialization}. Review the next pipeline before queueing work.`,
          },
        },
        {
          kind: "info",
          message: `${machine.id} specialization changed from ${current} to ${command.specialization}.`,
        },
      );
    }
    case "SET_LAB_INFRASTRUCTURE_MODE": {
      const infrastructure = laboratoryInfrastructureState(lab);
      if (infrastructure.mode === command.mode) return state;
      return appendEvent(
        {
          ...state,
          laboratory: {
            ...lab,
            infrastructure: {
              ...infrastructure,
              mode: command.mode,
              lastActionTick: state.tick,
            },
            pendingDecision:
              command.mode === "staggered"
                ? "Loads are staggered to protect cooling and power; parallel runs advance one at a time."
                : "Balanced load is active; add cooling or power before filling every machine.",
          },
        },
        {
          kind: "info",
          message: `Laboratory mode set to ${laboratoryInfrastructureModeLabel(command.mode)}.`,
        },
      );
    }
    case "UPGRADE_LAB_INFRASTRUCTURE": {
      const infrastructure = laboratoryInfrastructureState(lab);
      const cost = laboratoryInfrastructureUpgradeCost(lab, command.upgrade);
      if (cost === null)
        return laboratoryWarning(
          state,
          `${command.upgrade} infrastructure is already at its maximum tier.`,
        );
      if (state.resources.money < cost)
        return laboratoryWarning(
          state,
          `${command.upgrade} infrastructure needs $${cost.toFixed(3)}; no cash was spent.`,
        );
      const nextInfrastructure = {
        ...infrastructure,
        [`${command.upgrade}Tier`]:
          infrastructure[`${command.upgrade}Tier`] + 1,
        totalInvestment: round(infrastructure.totalInvestment + cost, 3),
        lastActionTick: state.tick,
      } as typeof infrastructure;
      return appendEvent(
        {
          ...state,
          resources: {
            ...state.resources,
            money: round(state.resources.money - cost, 3),
          },
          laboratory: {
            ...lab,
            infrastructure: nextInfrastructure,
            totalOperatingCost: round(lab.totalOperatingCost + cost, 3),
            pendingDecision: `Infrastructure upgraded. Recheck ${command.upgrade} headroom before adding another machine or run.`,
          },
        },
        {
          kind: "success",
          message: `Laboratory ${command.upgrade} capacity upgraded for $${cost.toFixed(3)}.`,
        },
      );
    }
    case "BUY_LAB_MACHINE": {
      const machine = findLaboratoryMachine(command.machineId);
      if (!machine)
        return laboratoryWarning(state, "Unknown laboratory machine.");
      if (machine.projectRewardOnly)
        return laboratoryWarning(
          state,
          `${machine.name} is earned from Enterprise Deal; no cash was spent.`,
        );
      if (lab.machines.some((item) => item.id === machine.id))
        return laboratoryWarning(
          state,
          `${machine.name} is already in the lab inventory.`,
        );
      if (state.resources.money < machine.purchaseCost)
        return laboratoryWarning(
          state,
          `${machine.name} needs $${machine.purchaseCost.toFixed(3)}; no cash was spent.`,
        );
      const infrastructure = laboratoryInfrastructureMetrics(lab);
      if (infrastructure.spaceUsed + 1 > infrastructure.spaceCapacity + 0.001)
        return laboratoryWarning(
          state,
          `The lab has ${infrastructure.spaceCapacity.toFixed(1)} space and needs more before adding ${machine.name}.`,
        );
      return appendEvent(
        {
          ...state,
          resources: {
            ...state.resources,
            money: round(state.resources.money - machine.purchaseCost, 3),
          },
          laboratory: {
            ...lab,
            machines: [
              ...lab.machines,
              {
                id: machine.id,
                acquiredAtTick: state.tick,
                specialization: "generalist",
              },
            ],
            pendingDecision:
              "Assign the new machine to a second pipeline, then queue a bounded run.",
            totalOperatingCost: round(
              lab.totalOperatingCost + machine.purchaseCost,
              3,
            ),
          },
        },
        {
          kind: "success",
          message: `${machine.name} acquired for $${machine.purchaseCost.toFixed(3)}. Its reliability, memory, and electricity tradeoffs remain visible.`,
        },
      );
    }
    case "ADD_LAB_PIPELINE": {
      const pipeline = findLaboratoryPipeline(command.pipelineId);
      if (!pipeline)
        return laboratoryWarning(state, "Unknown laboratory pipeline.");
      if (lab.pipelines.some((item) => item.id === pipeline.id))
        return laboratoryWarning(state, `${pipeline.name} is already active.`);
      if (
        pipeline.id === "continuity" &&
        (laboratoryPipelineCapacity(lab) < 4 || lab.pipelines.length < 3)
      )
        return laboratoryWarning(
          state,
          "Continuity Pipeline unlocks only after the Enterprise Deal and three existing lab lanes; no cash was spent.",
        );
      if (lab.pipelines.length >= laboratoryPipelineCapacity(lab))
        return laboratoryWarning(
          state,
          `The local lab supports ${laboratoryPipelineCapacity(lab)} bounded pipelines in this release.`,
        );
      const infrastructure = laboratoryInfrastructureMetrics(lab);
      if (infrastructure.spaceUsed + 0.5 > infrastructure.spaceCapacity + 0.001)
        return laboratoryWarning(
          state,
          `The lab has ${infrastructure.spaceCapacity.toFixed(1)} space and needs an expansion before adding ${pipeline.name}.`,
        );
      const purchaseCost = round(pipeline.baseCost * 10, 3);
      if (state.resources.money < purchaseCost)
        return laboratoryWarning(
          state,
          `${pipeline.name} needs $${purchaseCost.toFixed(3)}; no cash was spent.`,
        );
      return appendEvent(
        {
          ...state,
          resources: {
            ...state.resources,
            money: round(state.resources.money - purchaseCost, 3),
          },
          laboratory: {
            ...lab,
            pipelines: [
              ...lab.pipelines,
              {
                id: pipeline.id,
                machineIds: [],
                waitingRuns: 0,
                activeRun: null,
                completedRuns: 0,
                failedRuns: 0,
                lastRunTick: null,
              },
            ],
            pendingDecision:
              "Assign machines explicitly: parallel capacity is a choice, not an automatic bonus.",
            totalOperatingCost: round(lab.totalOperatingCost + purchaseCost, 3),
          },
        },
        {
          kind: "success",
          message: `${pipeline.name} added for $${purchaseCost.toFixed(3)}.`,
        },
      );
    }
    case "ASSIGN_LAB_MACHINE": {
      const machine = findLaboratoryMachine(command.machineId);
      const pipeline = lab.pipelines.find(
        (item) => item.id === command.pipelineId,
      );
      if (
        !machine ||
        !pipeline ||
        !lab.machines.some((item) => item.id === machine.id)
      )
        return laboratoryWarning(
          state,
          "Machine assignment rejected: acquire the machine and pipeline first.",
        );
      if (pipeline.machineIds.includes(machine.id)) return state;
      if (pipeline.activeRun !== null)
        return laboratoryWarning(
          state,
          `${pipeline.id} is already running. Active work keeps its captured machine profile; assign the machine after it settles.`,
        );
      const assignedPipeline = lab.pipelines.find(
        (item) =>
          item.id !== pipeline.id && item.machineIds.includes(machine.id),
      );
      if (assignedPipeline)
        return laboratoryWarning(
          state,
          `${machine.name} is already allocated to ${assignedPipeline.id}. Acquire another machine for parallel capacity.`,
        );
      return appendEvent(
        {
          ...state,
          laboratory: {
            ...lab,
            pipelines: lab.pipelines.map((item) =>
              item.id === pipeline.id
                ? { ...item, machineIds: [...item.machineIds, machine.id] }
                : item,
            ),
            pendingDecision: `${machine.name} assigned to ${pipeline.id}. Queue only within the visible reserve.`,
          },
        },
        {
          kind: "info",
          message: `${machine.name} assigned to ${pipeline.id}.`,
        },
      );
    }
    case "INVITE_LAB_COLLABORATOR": {
      const researcher = findResearcher(command.researcherId);
      if (
        !researcher ||
        !state.research.recruitedResearcherIds.includes(command.researcherId)
      )
        return laboratoryWarning(
          state,
          "Invite rejected: recruit and retain this Researcher first.",
        );
      if (lab.collaboratorIds.includes(researcher.id)) return state;
      if (lab.collaboratorIds.length >= 4)
        return laboratoryWarning(
          state,
          "The local laboratory holds four collaborators in this release.",
        );
      return appendEvent(
        {
          ...state,
          laboratory: {
            ...lab,
            collaboratorIds: [...lab.collaboratorIds, researcher.id],
            pendingDecision: `${researcher.name} is retained as a collaborator. Document the method so the lab is not dependent on one hero.`,
          },
        },
        {
          kind: "success",
          message: `${researcher.name} joined the laboratory collaboration.`,
        },
      );
    }
    case "SET_LAB_REPRODUCIBILITY": {
      const reproducibility = {
        ...lab.reproducibility,
        [command.field]: command.enabled,
      };
      return appendEvent(
        {
          ...state,
          laboratory: {
            ...lab,
            reproducibility: {
              ...reproducibility,
              score: laboratoryReproducibilityScore({
                ...lab,
                reproducibility,
              }),
            },
            pendingDecision:
              "A reproducible claim needs a versioned configuration, a locked seed, and an independent evaluation.",
          },
        },
        {
          kind: "info",
          message: `${command.field} ${command.enabled ? "recorded" : "cleared"}.`,
        },
      );
    }
    case "DOCUMENT_LAB_RUN": {
      const documentedRuns = lab.reproducibility.documentedRuns + 1;
      if (documentedRuns > 1000)
        return laboratoryWarning(
          state,
          "Documentation limit reached; retain the existing archive.",
        );
      const reproducibility = { ...lab.reproducibility, documentedRuns };
      return appendEvent(
        {
          ...state,
          laboratory: {
            ...lab,
            reproducibility: {
              ...reproducibility,
              score: laboratoryReproducibilityScore({
                ...lab,
                reproducibility,
              }),
            },
            pendingDecision:
              "The archive now preserves a method, not only a result. Run the next bounded comparison when ready.",
          },
        },
        {
          kind: "success",
          message:
            "Laboratory run documentation retained with its configuration and seed trail.",
        },
      );
    }
    case "SET_LAB_CULTURE": {
      const culture = findLaboratoryCulture(command.cultureId);
      if (!culture)
        return laboratoryWarning(state, "Unknown laboratory culture.");
      return appendEvent(
        {
          ...state,
          laboratory: {
            ...lab,
            cultureId: culture.id,
            reproducibility: {
              ...lab.reproducibility,
              score: laboratoryReproducibilityScore({
                ...lab,
                cultureId: culture.id,
              }),
            },
            pendingDecision: `${culture.name} selected. Its collaboration and evidence tradeoffs are explicit in the laboratory ledger.`,
          },
        },
        { kind: "info", message: `Laboratory culture set to ${culture.name}.` },
      );
    }
    case "SELECT_LAB_SCENARIO": {
      const scenario = findLaboratoryScenario(command.scenarioId);
      if (!scenario || !lab.scenarioUnlockIds.includes(command.scenarioId))
        return laboratoryWarning(
          state,
          "Scenario is not unlocked by the retained run evidence.",
        );
      return appendEvent(
        {
          ...state,
          laboratory: {
            ...lab,
            scenarioId: scenario.id,
            pendingDecision: scenario.description,
          },
        },
        {
          kind: "info",
          message: `Laboratory scenario selected: ${scenario.name}.`,
        },
      );
    }
    case "QUEUE_LAB_RUN": {
      const pipeline = lab.pipelines.find(
        (item) => item.id === command.pipelineId,
      );
      if (!pipeline)
        return laboratoryWarning(
          state,
          "Run queue rejected: unknown laboratory pipeline.",
        );
      if (pipeline.machineIds.length === 0)
        return laboratoryWarning(
          state,
          "Assign at least one machine before queueing a run.",
        );
      const remaining = 8 - pipeline.waitingRuns;
      const count = clamp(
        Math.trunc(command.count ?? 1),
        1,
        Math.max(0, remaining),
      );
      if (count <= 0)
        return laboratoryWarning(
          state,
          "That pipeline's bounded queue is full.",
        );
      const duration = laboratoryRunDuration(lab, pipeline.id);
      const cost = round(duration.cost * count, 3);
      const priorReservations =
        pipeline.waitingRunReservations ??
        Array.from({ length: pipeline.waitingRuns }, () => null);
      const reservations = [
        ...priorReservations,
        ...Array.from({ length: count }, () => ({
          expectedDurationHours: duration.hours,
          committedCost: duration.cost,
          machineSnapshots: pipeline.machineIds.flatMap((machineId) => {
            const machine = lab.machines.find((item) => item.id === machineId);
            return machine
              ? [
                  {
                    id: machine.id,
                    specialization: laboratoryMachineSpecialization(machine),
                  },
                ]
              : [];
          }),
        })),
      ];
      const pipelineName =
        findLaboratoryPipeline(pipeline.id)?.name ?? pipeline.id;
      if (state.resources.money < cost)
        return laboratoryWarning(
          state,
          `The bounded run reserve needs $${cost.toFixed(3)}; no cash was spent.`,
        );
      return appendEvent(
        {
          ...state,
          resources: {
            ...state.resources,
            money: round(state.resources.money - cost, 3),
          },
          laboratory: {
            ...lab,
            pipelines: lab.pipelines.map((item) =>
              item.id === pipeline.id
                ? {
                    ...item,
                    waitingRuns: item.waitingRuns + count,
                    waitingRunReservations: reservations,
                  }
                : item,
            ),
            totalOperatingCost: round(lab.totalOperatingCost + cost, 3),
            pendingDecision: `${count} bounded ${pipelineName} run${count === 1 ? "" : "s"} queued. Results will retain both successes and failures.`,
          },
        },
        {
          kind: "info",
          message: `${count} ${pipelineName} run${count === 1 ? "" : "s"} queued for $${cost.toFixed(3)}.`,
        },
      );
    }
    case "FOUND_LAB": {
      const readiness = laboratoryPipelineReadiness(lab);
      if (!readiness.ready)
        return laboratoryWarning(
          state,
          `Founding decision is not ready: ${readiness.reasons.join(" ")}`,
        );
      const endingId = chooseLaboratoryEnding(state, command.decision);
      const decisionState = appendEvent(
        {
          ...state,
          laboratory: {
            ...lab,
            foundingDecision: command.decision,
            pendingDecision: `Founding route selected: ${command.decision}. The evidence trail is retained in the postmortem.`,
          },
        },
        {
          kind: "success",
          message: `Founding decision recorded: ${command.decision}.`,
        },
      );
      return finalizeRunEnding(decisionState, endingId);
    }
  }
}

function offlineAutomationSpend(state: SimulationState): number {
  return round(
    (state.autoJobs?.operatingCostsPaid ?? 0) +
      (state.autoJobs?.switchingCostsPaid ?? 0) +
      (state.autoUpgrades?.spent ?? 0),
    3,
  );
}

function offlineAutomationManualWorkPresent(state: SimulationState): boolean {
  return Boolean(
    (state.jobs.activeTask && state.jobs.activeTask.source !== "auto") ||
      (state.jobs.parallelTask && state.jobs.parallelTask.source !== "auto") ||
      state.jobs.waitingTasks.some((task) => task.source !== "auto"),
  );
}

function offlineAutomationReportState(
  state: SimulationState,
  report: OfflineAutomationReport,
): SimulationState {
  const policy =
    state.career.offlineAutomation ?? createInitialOfflineAutomation();
  return {
    ...state,
    career: {
      ...state.career,
      offlineAutomation: {
        ...policy,
        totalAppliedHours: round(
          policy.totalAppliedHours + report.appliedHours,
          2,
        ),
        totalSpend: round(policy.totalSpend + report.totalSpend, 3),
        lastReport: report,
      },
    },
  };
}

function applyOfflineAutomation(
  state: SimulationState,
  requestedHours: number,
): SimulationState {
  const policy =
    state.career.offlineAutomation ?? createInitialOfflineAutomation();
  const startTick = state.tick;
  const requested = round(
    clamp(
      isFiniteNumber(requestedHours) ? requestedHours : 0,
      0,
      MAX_OFFLINE_AUTOMATION_HOURS,
    ),
    2,
  );
  const emptyReport = (stoppedReason: string): OfflineAutomationReport => ({
    requestedHours: requested,
    appliedHours: 0,
    completedJobs: 0,
    failedJobs: 0,
    gross: 0,
    operatingCost: 0,
    switchingCost: 0,
    upgradeSpend: 0,
    totalSpend: 0,
    deferredDecisions: [],
    incidents: [],
    newEvidence: [],
    policyActions: [],
    stoppedReason,
    startTick,
    endTick: startTick,
  });
  if (!policy.enabled)
    return appendEvent(
      offlineAutomationReportState(state, emptyReport("policy disabled")),
      {
        kind: "info",
        message:
          "Offline Automation is disabled. No automated job, route, or upgrade action ran.",
      },
    );
  if (state.jobs.paused)
    return appendEvent(
      offlineAutomationReportState(state, emptyReport("processing paused")),
      {
        kind: "info",
        message:
          "Offline Automation paused with the processing rail. Queued work was preserved.",
      },
    );
  if (offlineAutomationManualWorkPresent(state))
    return appendEvent(
      offlineAutomationReportState(state, {
        ...emptyReport("manual work has priority"),
        deferredDecisions: ["Manual work was already active or queued."],
      }),
      {
        kind: "info",
        message:
          "Offline Automation deferred because manual work has priority.",
      },
    );
  if (
    state.career.evaluation.coverage + 0.000_001 <
    policy.minEvaluationCoverage
  )
    return appendEvent(
      offlineAutomationReportState(state, {
        ...emptyReport("minimum evaluation coverage not met"),
        deferredDecisions: [
          `Coverage ${(state.career.evaluation.coverage * 100).toFixed(0)}% is below the delegated ${(policy.minEvaluationCoverage * 100).toFixed(0)}% minimum.`,
        ],
      }),
      {
        kind: "warning",
        message:
          "Offline Automation deferred until the evidence coverage rule is met.",
      },
    );
  const metrics = calculateMetrics(state);
  if (metrics.reliability + policy.maxRisk < 1)
    return appendEvent(
      offlineAutomationReportState(state, {
        ...emptyReport("reliability risk above delegated bound"),
        deferredDecisions: [
          `Reliability ${(metrics.reliability * 100).toFixed(1)}% is below the delegated risk bound.`,
        ],
      }),
      {
        kind: "warning",
        message:
          "Offline Automation deferred because the current rig exceeds its risk bound.",
      },
    );
  const hours = round(
    Math.floor(
      Math.min(requested, policy.maxHours, MAX_OFFLINE_AUTOMATION_HOURS) /
        CAREER_HOUR_INCREMENT,
    ) * CAREER_HOUR_INCREMENT,
    2,
  );
  if (hours <= 0)
    return appendEvent(
      offlineAutomationReportState(state, emptyReport("zero bounded hours")),
      {
        kind: "info",
        message: "Offline Automation has no bounded hours to apply.",
      },
    );

  const initialCompleted = state.jobs.completed;
  const initialFailed = state.jobs.failed;
  const initialGross = state.autoJobs?.grossEarned ?? 0;
  const initialOperating = state.autoJobs?.operatingCostsPaid ?? 0;
  const initialSwitching = state.autoRouting?.switchingCostsPaid ?? 0;
  const initialUpgradeSpend = state.autoUpgrades?.spent ?? 0;
  const initialSpend = offlineAutomationSpend(state);
  const deferredDecisions: string[] = [];
  const incidents: string[] = [];
  const policyActions = [
    "Auto Jobs may accept only its existing eligible offer.",
    "Auto Routing may switch only among approved presets.",
    "Auto Upgrades may buy ownership only inside the spending cap; equip remains manual.",
  ];
  let next = state;
  let elapsedSeconds = 0;
  let stopReason = "completed within delegated bounds";
  // `tick` receives wall-clock seconds and applies SIMULATION_TIME_SCALE to
  // workload/resource progress. Offline hours therefore map to scaled seconds
  // here; using raw hours would advance the durable clock and every ledger
  // event 70x beyond the bounded offline interval.
  // Quantize the offline interval once in durable milliseconds. This keeps a
  // one-hour return and two half-hour returns on the same timeline despite
  // fixed-quantum tick rounding at each command boundary.
  const simulationMilliseconds = Math.floor(
    (hours * 3_600_000) / SIMULATION_TIME_SCALE,
  );
  const simulationSeconds = simulationMilliseconds / 1000;
  while (elapsedSeconds < simulationSeconds - 0.001) {
    if (offlineAutomationManualWorkPresent(next)) {
      stopReason = "manual work has priority";
      deferredDecisions.push(
        "Manual work appeared while automation was running.",
      );
      break;
    }
    const spentBefore = offlineAutomationSpend(next) - initialSpend;
    if (spentBefore >= policy.spendingCap - 0.000_001) {
      stopReason = "delegated spending cap reached";
      deferredDecisions.push(
        "Further operating, switching, or upgrade spend was deferred.",
      );
      break;
    }
    if (next.resources.money < policy.reserveCash - 0.000_001) {
      stopReason = "offline cash reserve protected";
      deferredDecisions.push(
        "Automation stopped before dipping below the offline reserve.",
      );
      break;
    }
    const slice = Math.min(60, simulationSeconds - elapsedSeconds);
    const candidate = tick(next, slice);
    const candidateSpend = offlineAutomationSpend(candidate) - initialSpend;
    if (
      candidateSpend > policy.spendingCap + 0.000_001 ||
      candidate.resources.money < policy.reserveCash - 0.000_001
    ) {
      stopReason =
        candidate.resources.money < policy.reserveCash - 0.000_001
          ? "offline cash reserve protected"
          : "delegated spending cap reached";
      deferredDecisions.push(
        "The next deterministic quantum exceeded a delegated boundary and was not committed.",
      );
      break;
    }
    next = candidate;
    elapsedSeconds += slice;
    const failedDelta = next.jobs.failed - initialFailed;
    if (failedDelta > policy.maxRetries) {
      stopReason = "retry limit reached";
      incidents.push(
        `${failedDelta} automated failure${failedDelta === 1 ? "" : "s"} recorded.`,
      );
      break;
    }
    if (next.autoJobs?.lastStopReason === "failed-task") {
      stopReason = "Auto Jobs stopped after a failed task";
      incidents.push("Auto Jobs stopped itself after a failed task.");
      break;
    }
    if (
      !next.autoJobs?.enabled &&
      !next.autoRouting?.enabled &&
      !next.autoUpgrades?.enabled
    ) {
      stopReason = "all delegated policies stopped";
      break;
    }
  }
  const appliedHours = round(
    (elapsedSeconds * SIMULATION_TIME_SCALE) / 3600,
    2,
  );
  const totalSpend = round(offlineAutomationSpend(next) - initialSpend, 3);
  const report: OfflineAutomationReport = {
    requestedHours: requested,
    appliedHours,
    completedJobs: Math.max(0, next.jobs.completed - initialCompleted),
    failedJobs: Math.max(0, next.jobs.failed - initialFailed),
    gross: round((next.autoJobs?.grossEarned ?? 0) - initialGross, 3),
    operatingCost: round(
      (next.autoJobs?.operatingCostsPaid ?? 0) - initialOperating,
      3,
    ),
    switchingCost: round(
      (next.autoRouting?.switchingCostsPaid ?? 0) - initialSwitching,
      3,
    ),
    upgradeSpend: round(
      (next.autoUpgrades?.spent ?? 0) - initialUpgradeSpend,
      3,
    ),
    totalSpend,
    deferredDecisions,
    incidents,
    newEvidence: reportEvidence(next, state),
    policyActions,
    stoppedReason: stopReason,
    startTick,
    endTick: next.tick,
  };
  const reported = offlineAutomationReportState(next, report);
  return appendEvent(reported, {
    kind:
      report.failedJobs > 0 || deferredDecisions.length > 0
        ? "warning"
        : "success",
    message: `Offline Automation applied ${appliedHours.toFixed(2)}h: ${report.completedJobs} completed, ${report.failedJobs} failed, ${formatExactCurrency(report.totalSpend)} delegated spend. ${stopReason}.`,
  });
}

function reportEvidence(
  next: SimulationState,
  before: SimulationState,
): readonly string[] {
  const evidence: string[] = [];
  if ((next.jobs.completed ?? 0) > (before.jobs.completed ?? 0))
    evidence.push("Successful job settlement evidence was retained.");
  if (
    next.autoUpgrades?.purchased !== undefined &&
    next.autoUpgrades.purchased > (before.autoUpgrades?.purchased ?? 0)
  )
    evidence.push(
      "A new owned upgrade is ready for explicit manual installation.",
    );
  if (
    next.autoRouting?.switches !== undefined &&
    next.autoRouting.switches > (before.autoRouting?.switches ?? 0)
  )
    evidence.push("Approved route performance was compared before switching.");
  return evidence;
}

function applyValidCommand(
  state: SimulationState,
  command: SimulationCommand,
): SimulationState {
  switch (command.type) {
    case "PRESTIGE_RESTART": {
      const prepared = refreshPrestigeProgress(state);
      const readiness = prestigeReadiness(prepared);
      if (!readiness.ready || !prestigeHasLesson(prepared, command.lessonId))
        return appendEvent(prepared, {
          kind: "warning",
          message:
            "Prestige restart rejected: complete the visible milestones and earn the selected lesson first.",
        });
      const previous = prestigeProgressFor(prepared.meta);
      const fresh = createInitialState(
        command.seed ?? prepared.seed + previous.count + 1,
        command.opportunityVariant ??
          normalizeSeed(
            prepared.opportunities.variant ^
              ((previous.count + 1) * 0x45d9_f3b),
          ),
      );
      return appendEvent(
        {
          ...fresh,
          meta: {
            ...prepared.meta,
            replayCount: Math.min(
              MAX_META_REPLAYS,
              prepared.meta.replayCount + 1,
            ),
            performance: performanceForFreshRun(prepared.meta),
            challenges: challengesForFreshRun(prepared.meta),
            prestige: {
              ...previous,
              count: Math.min(previous.count + 1, MAX_META_REPLAYS),
              activeLessonId: command.lessonId,
            },
          },
        },
        {
          kind: "success",
          message: `Prestige restart complete. ${command.lessonId} is the one retained lesson for this fresh run; money, equipment, queues, and automation reset.`,
        },
      );
    }
    case "RESET": {
      const fresh = createInitialState(
        command.seed ?? state.seed,
        command.opportunityVariant ??
          normalizeSeed(
            state.opportunities.variant ^
              ((state.meta.replayCount + 1) * 0x45d9_f3b),
          ),
      );
      return appendEvent(
        {
          ...fresh,
          meta: {
            ...state.meta,
            replayCount: Math.min(MAX_META_REPLAYS, state.meta.replayCount + 1),
            performance: performanceForFreshRun(state.meta),
            challenges: challengesForFreshRun(state.meta),
          },
        },
        {
          kind: "info",
          message:
            "New deterministic run started. Diagnostic unlocks are retained as information only; production metrics begin fresh.",
        },
      );
    }
    case "RESOLVE_OPPORTUNITY":
      return resolveOpportunityCommand(
        state,
        command.offerId,
        command.choiceId,
      );
    case "PLACE_MODULE": {
      const module = findModule(command.moduleId);
      const slot = findSlot(command.slotId);
      if (!module || !slot) {
        return withUpgradeNotice(state, {
          kind: "warning",
          message: "Module change rejected: the item or slot is unavailable.",
        });
      }
      if (!state.ownedModuleIds.includes(module.id)) {
        return withUpgradeNotice(state, {
          kind: "warning",
          message: `${module.name} is not owned. Buy it in Upgrades before adding it.`,
        });
      }
      const nextSlots = updateSlots(
        state,
        command.moduleId,
        command.slotId,
        command.fromSlotId,
      );
      if (!nextSlots) {
        return withUpgradeNotice(state, {
          kind: "warning",
          message: `${module.name} is incompatible with ${slot.name}. Choose a ${module.slotTypes.join("/")} slot.`,
        });
      }
      const previous = state.metrics;
      const next = recalculate({
        ...state,
        slots: nextSlots,
        baselineMetrics: previous,
        baselineLabel: "Before module change",
        failedModuleId: null,
        firstSession:
          state.firstSession.step === "buy-and-install" &&
          state.firstSession.purchasedModuleId === module.id
            ? {
                ...state.firstSession,
                step: "complete",
              }
            : state.firstSession,
      });
      return withUpgradeNotice(
        next,
        {
          kind: "info",
          message: `${module.name} equipped in ${slot.name}. Observed delta: ${previous.throughputPerMinute}/m → ${next.metrics.throughputPerMinute}/m throughput, ${previous.latencySeconds}s → ${next.metrics.latencySeconds}s latency, ${previous.memoryUsed} GB → ${next.metrics.memoryUsed} GB memory, ${previous.predictedQuality} → ${next.metrics.predictedQuality} predicted quality.`,
        },
        {
          modulePlacementId: module.id,
          modulePlacementSlotId: slot.id,
          modulePlacementFromSlotId: command.fromSlotId,
        },
      );
    }
    case "SET_WORKLOAD": {
      const workload = findWorkload(command.workloadId);
      if (!workload)
        return appendEvent(state, {
          kind: "warning",
          message: "Workload change rejected: unknown workload.",
        });
      if (!workloadUnlockProgress(state, workload.id).unlocked)
        return appendEvent(state, {
          kind: "warning",
          message: `${workload.name} is locked. Complete its listed progression requirements first.`,
        });
      const next = recalculate({
        ...state,
        workloadId: command.workloadId,
        baselineMetrics: state.metrics,
        baselineLabel: "Previous workload",
        failedModuleId: null,
      });
      return appendEvent(next, {
        kind: "info",
        message: `Workload changed to ${workload.name}.`,
      });
    }
    case "BUY_HARDWARE": {
      const item = findHardware(command.hardwareId);
      if (!item)
        return withUpgradeNotice(state, {
          kind: "warning",
          message: "Rig purchase rejected: unknown item.",
        });
      if (state.ownedHardwareIds.includes(item.id))
        return withUpgradeNotice(state, {
          kind: "info",
          message: `${item.name} is already owned. No money was deducted.`,
        });
      if (getSimulationAgeHours(state) < (item.availableAfterHour ?? 0))
        return withUpgradeNotice(state, {
          kind: "warning",
          message: `${item.name} becomes orderable at simulated hour ${item.availableAfterHour}. Current age: ${getSimulationAgeHours(state).toFixed(1)}h. No money was deducted.`,
        });
      if (state.resources.money < item.purchaseCost)
        return withUpgradeNotice(state, {
          kind: "warning",
          message: `${item.name} costs ${formatExactCurrency(item.purchaseCost)}; ${formatExactCurrency(item.purchaseCost - state.resources.money)} more is required. No money was deducted.`,
        });
      return recordCapitalCommitment(
        withUpgradeNotice(
          {
            ...state,
            ownedHardwareIds: [...state.ownedHardwareIds, item.id],
            resources: {
              ...state.resources,
              money: round(state.resources.money - item.purchaseCost, 3),
            },
          },
          {
            kind: "success",
            message: `${item.name} purchased for ${formatExactCurrency(item.purchaseCost)} and is now owned. Equip it to apply its constraints; purchase deducted exactly once.`,
          },
          {
            capitalPurchaseId: item.id,
            capitalPurchaseType: "hardware",
            capitalPurchaseCost: item.purchaseCost,
          },
        ),
        item.purchaseCost,
      );
    }
    case "EQUIP_HARDWARE": {
      const item = findHardware(command.hardwareId);
      if (!item)
        return withUpgradeNotice(state, {
          kind: "warning",
          message: "Rig equip rejected: unknown item.",
        });
      if (!state.ownedHardwareIds.includes(item.id))
        return withUpgradeNotice(state, {
          kind: "warning",
          message: `${item.name} is not owned. Buy it before equipping it.`,
        });
      if (state.hardwareId === item.id)
        return withUpgradeNotice(state, {
          kind: "info",
          message: `${item.name} is already equipped.`,
        });
      const previous = state.metrics;
      const previousRig = getHardware(state.hardwareId);
      const next = recalculate({
        ...state,
        hardwareId: item.id,
        baselineMetrics: previous,
        baselineLabel: `Before ${item.name}`,
        failedModuleId: null,
      });
      return withUpgradeNotice(next, {
        kind: "success",
        message: `${item.name} equipped. Observed delta: ${previousRig.compute} → ${item.compute} CU, ${previousRig.memory} → ${item.memory} GB capacity, ${previous.throughputPerMinute}/m → ${next.metrics.throughputPerMinute}/m throughput, ${Math.round(previous.thermalPressure * 100)}% → ${Math.round(next.metrics.thermalPressure * 100)}% thermal pressure, $${previous.operatingCost.toFixed(3)} → $${next.metrics.operatingCost.toFixed(3)} per attempt.`,
      });
    }
    case "BUY_MODULE": {
      const item = findModule(command.moduleId);
      if (!item)
        return withUpgradeNotice(state, {
          kind: "warning",
          message: "Module purchase rejected: unknown item.",
        });
      if (state.ownedModuleIds.includes(item.id))
        return withUpgradeNotice(state, {
          kind: "info",
          message: `${item.name} is already owned. No money was deducted.`,
        });
      if (item.purchaseCost <= 0)
        return withUpgradeNotice(state, {
          kind: "warning",
          message: `${item.name} is starter equipment and should already be owned. No money was deducted.`,
        });
      if (item.projectRewardOnly)
        return withUpgradeNotice(state, {
          kind: "warning",
          message: `${item.name} is earned through its Long Project in Career; no money was deducted.`,
        });
      if (state.resources.money < item.purchaseCost)
        return withUpgradeNotice(state, {
          kind: "warning",
          message: `${item.name} costs ${formatExactCurrency(item.purchaseCost)}; ${formatExactCurrency(item.purchaseCost - state.resources.money)} more is required. No money was deducted.`,
        });
      const purchased = {
        ...state,
        ownedModuleIds: [...state.ownedModuleIds, item.id],
        resources: {
          ...state.resources,
          money: round(state.resources.money - item.purchaseCost, 3),
        },
        firstSession:
          state.firstSession.step === "buy-and-install" &&
          state.firstSession.purchasedModuleId === null
            ? {
                ...state.firstSession,
                purchasedModuleId: item.id,
              }
            : state.firstSession,
      };
      return recordCapitalCommitment(
        withUpgradeNotice(
          purchased,
          {
            kind: "success",
            message: modulePurchaseLedgerMessage(item.id)!,
          },
          {
            capitalPurchaseId: item.id,
            capitalPurchaseType: "module",
            capitalPurchaseCost: item.purchaseCost,
          },
        ),
        item.purchaseCost,
      );
    }
    case "BUY_EXPANSION": {
      const item = findPipelineExpansion(command.expansionId);
      if (!item)
        return withUpgradeNotice(state, {
          kind: "warning",
          message: "Pipeline expansion purchase rejected: unknown item.",
        });
      if (state.ownedExpansionIds.includes(item.id))
        return withUpgradeNotice(state, {
          kind: "info",
          message: `${item.name} is already owned. No money was deducted.`,
        });
      if (state.resources.money < item.purchaseCost)
        return withUpgradeNotice(state, {
          kind: "warning",
          message: `${item.name} costs ${formatExactCurrency(item.purchaseCost)}; ${formatExactCurrency(item.purchaseCost - state.resources.money)} more is required. No money was deducted.`,
        });
      return recordCapitalCommitment(
        withUpgradeNotice(
          {
            ...state,
            ownedExpansionIds: [...state.ownedExpansionIds, item.id],
            resources: {
              ...state.resources,
              money: round(state.resources.money - item.purchaseCost, 3),
            },
          },
          {
            kind: "success",
            message: `${item.name} purchased for ${formatExactCurrency(item.purchaseCost)} and is now owned. Activate it explicitly; its three new positions start empty and no module was bought or filled automatically.`,
          },
          {
            capitalPurchaseId: item.id,
            capitalPurchaseType: "expansion",
            capitalPurchaseCost: item.purchaseCost,
          },
        ),
        item.purchaseCost,
      );
    }
    case "SET_EXPANSION_ACTIVE": {
      const item = pipelineExpansions[0];
      if (!item) return state;
      if (command.active) {
        if (!state.ownedExpansionIds.includes(item.id))
          return withUpgradeNotice(state, {
            kind: "warning",
            message: `${item.name} is not owned. Buy it before activating it.`,
          });
        if (state.activeExpansionId === item.id) return state;
        const sink = state.slots.find((slot) => slot.slotId === "sink");
        const beforeSink = state.slots.filter((slot) => slot.slotId !== "sink");
        const next = recalculate({
          ...state,
          activeExpansionId: item.id,
          slots: [
            ...beforeSink,
            { slotId: "process-4", moduleId: null },
            { slotId: "process-5", moduleId: null },
            { slotId: "process-6", moduleId: null },
            ...(sink ? [sink] : []),
          ],
          baselineMetrics: state.metrics,
          baselineLabel: "Before pipeline expansion",
        });
        return withUpgradeNotice(
          next,
          {
            kind: "success",
            message: `${item.name} activated: six usable process positions in one ordered pipeline. Three new positions are empty/bypassed.`,
          },
          { expansionActivationId: item.id },
        );
      }
      if (state.activeExpansionId === null) return state;
      const occupiedExtra = state.slots.some(
        (slot) => slot.slotId.startsWith("process-") && slot.moduleId !== null,
      );
      if (occupiedExtra)
        return withUpgradeNotice(state, {
          kind: "warning",
          message:
            "Expansion remains active. Remove modules from Process 4–6 before returning to starter capacity.",
        });
      const next = recalculate({
        ...state,
        activeExpansionId: null,
        slots: starterSlots.map((slot) => {
          const current = state.slots.find((item) => item.slotId === slot.id);
          return current ?? { slotId: slot.id, moduleId: null };
        }),
      });
      return withUpgradeNotice(next, {
        kind: "info",
        message: "Starter three-position process capacity restored.",
      });
    }
    case "REMOVE_MODULE": {
      const slot = findSlot(command.slotId);
      const current = state.slots.find(
        (item) => item.slotId === command.slotId,
      );
      if (!slot || slot.type !== "process" || !current?.moduleId) return state;
      const item = getModule(current.moduleId);
      const next = recalculate({
        ...state,
        slots: state.slots.map((entry) =>
          entry.slotId === current.slotId
            ? { ...entry, moduleId: null }
            : entry,
        ),
        baselineMetrics: state.metrics,
        baselineLabel: "Before module bypass",
        failedModuleId: null,
      });
      return withUpgradeNotice(
        next,
        {
          kind: "info",
          message: `${item.name} removed from ${slot.name}; the empty position is bypassed and the owned module remains in inventory.`,
        },
        { moduleRemovalId: item.id, moduleRemovalSlotId: slot.id },
      );
    }
    case "SET_COMPUTE_ALLOCATION":
      return recalculate({
        ...state,
        computeAllocation: clamp(Math.round(command.percent), 25, 100),
      });
    case "SET_MEMORY_RESERVE":
      return recalculate({
        ...state,
        memoryReserve: clamp(Math.round(command.percent), 0, 30),
      });
    case "TOGGLE_BRANCH": {
      const next = recalculate({
        ...state,
        branchEnabled: !state.branchEnabled,
        baselineMetrics: state.metrics,
        baselineLabel: "Before branch change",
      });
      return appendEvent(next, {
        kind: "info",
        message: next.branchEnabled
          ? "Shadow evaluation branch enabled: more evidence, less throughput."
          : "Shadow evaluation branch merged back into the main flow.",
      });
    }
    case "QUEUE_JOBS": {
      const requested = clamp(Math.trunc(command.count), 1, 50);
      if (state.firstSession.step === "observe-settlement")
        return appendEvent(state, {
          kind: "warning",
          message:
            "First-session route: let the accepted Interactive Chat job settle before queueing more work.",
        });
      if (
        state.firstSession.step === "queue-starter" &&
        (state.workloadId !== "interactive-chat" || requested !== 1)
      )
        return appendEvent(state, {
          kind: "warning",
          message:
            "First-session route: queue one Interactive Chat job from the guided Jobs action before using other workload or batch controls.",
        });
      const count = Math.min(requested, MAX_QUEUED_TASKS - state.jobs.queued);
      if (count <= 0) return state;
      const tasks: QueuedTask[] = Array.from({ length: count }, (_, index) => {
        const sequence = state.jobs.nextTaskSequence + index;
        return {
          id: `task-${state.tick}-${sequence}`,
          workloadId: state.workloadId,
          lockedGrossQuote: getWorkloadQuote(state, state.workloadId, index)
            .grossQuote,
          acceptedAtTick: state.tick,
          progress: 0,
          source: "manual",
        };
      });
      return appendEvent(
        {
          ...state,
          firstSession:
            state.firstSession.step === "queue-starter" &&
            state.workloadId === "interactive-chat" &&
            count === 1
              ? {
                  ...state.firstSession,
                  step: "observe-settlement",
                  starterTaskId: tasks[0]?.id ?? null,
                }
              : state.firstSession,
          jobs: {
            ...state.jobs,
            queued: state.jobs.queued + count,
            waitingTasks: [...state.jobs.waitingTasks, ...tasks],
            nextTaskSequence: state.jobs.nextTaskSequence + count,
          },
        },
        {
          kind: "info",
          message: `${count} ${getWorkload(state.workloadId).name.toLowerCase()} job${count === 1 ? "" : "s"} queued.`,
          queuedTaskIds: tasks.map((task) => task.id),
          queuedTaskWorkloadIds: tasks.map((task) => task.workloadId),
          queuedTaskQuotes: tasks.map((task) => task.lockedGrossQuote),
        },
      );
    }
    case "CLEAR_WAITING_TASKS": {
      const count = state.jobs.waitingTasks.length;
      if (count === 0) return state;
      const clearedAutoTasks = state.jobs.waitingTasks.some(
        (task) => task.source === "auto",
      );
      const clearedGuidedStarter =
        state.firstSession.step === "observe-settlement" &&
        state.firstSession.starterTaskId !== null &&
        state.jobs.waitingTasks.some(
          (task) => task.id === state.firstSession.starterTaskId,
        );
      return appendEvent(
        {
          ...state,
          firstSession: clearedGuidedStarter
            ? createInitialFirstSessionProgress()
            : state.firstSession,
          jobs: {
            ...state.jobs,
            queued:
              (state.jobs.activeTask ? 1 : 0) +
              (state.jobs.parallelTask ? 1 : 0),
            waitingTasks: [],
          },
          autoJobs: clearedAutoTasks
            ? {
                ...(state.autoJobs ?? createInitialAutoJobsState()),
                enabled: false,
                lastReason:
                  "Waiting automatic jobs cleared; re-enable Auto Jobs when ready.",
                lastStopReason: "disabled",
              }
            : state.autoJobs,
        },
        {
          kind: "info",
          message: `${count} waiting task${count === 1 ? "" : "s"} cleared.${clearedGuidedStarter ? " The first-session guide reset so you can queue one new safe starter." : ""} Active work, accepted demand, money, and payouts were unchanged; no refund or settlement occurred.`,
        },
      );
    }
    case "TOGGLE_PAUSE":
      return appendEvent(
        { ...state, jobs: { ...state.jobs, paused: !state.jobs.paused } },
        {
          kind: "info",
          message: state.jobs.paused
            ? "Processing resumed."
            : "Processing paused; queued work retained.",
        },
      );
    case "SET_EVENING_ALLOCATION": {
      if (
        command.hours < 0 ||
        command.hours > EVENING_HOURS ||
        !isQuarterHour(command.hours)
      )
        return appendEvent(state, {
          kind: "warning",
          message:
            "Evening allocation rejected: use a finite 0.25-hour increment between 0 and 4.",
        });
      const allocations = state.career.schedule.allocations;
      const otherHours = CAREER_ROUTES.reduce(
        (total, route) =>
          total + (route === command.route ? 0 : allocations[route]),
        0,
      );
      if (otherHours + command.hours > EVENING_HOURS + 0.000_001)
        return appendEvent(state, {
          kind: "warning",
          message:
            "Evening allocation rejected: the four-hour after-work window cannot be overbooked.",
        });
      const nextAllocations = {
        ...allocations,
        [command.route]: command.hours,
      };
      const total = round(otherHours + command.hours, 2);
      return appendEvent(
        {
          ...state,
          career: {
            ...state.career,
            schedule: {
              ...state.career.schedule,
              allocations: nextAllocations,
              hoursRemaining: round(EVENING_HOURS - total, 2),
            },
          },
        },
        {
          kind: "info",
          message: `${command.hours.toFixed(2)}h scheduled for ${bedroomCareerRoutes.find((route) => route.id === command.route)?.name ?? command.route}. ${Math.max(0, EVENING_HOURS - total).toFixed(2)}h remains unallocated tonight.`,
        },
      );
    }
    case "SELECT_CAREER_SPECIALIZATION": {
      const specialization = careerSpecializationSpec(command.specializationId);
      if (state.career.specialization != null)
        return appendEvent(state, {
          kind: "warning",
          message:
            "Career path rejected: this run already has an irreversible specialization.",
        });
      if (state.career.schedule.completedEvenings < 3)
        return appendEvent(state, {
          kind: "warning",
          message:
            "Career path rejected: complete three evenings before choosing a specialization.",
        });
      return appendEvent(
        {
          ...state,
          career: {
            ...state.career,
            specialization: command.specializationId,
          },
        },
        {
          kind: "success",
          message: `${specialization.name} locked for this run. Its route tradeoff is now active; ordinary plans remain flexible.`,
        },
      );
    }
    case "START_LONG_PROJECT": {
      const result = startLongProject(state, command.projectId);
      return appendEvent(state === result.state ? state : result.state, {
        kind: result.accepted ? "success" : "warning",
        message: result.message,
      });
    }
    case "CHOOSE_LONG_PROJECT": {
      const result = chooseLongProject(
        state,
        command.projectId,
        command.choiceId,
      );
      return appendEvent(state === result.state ? state : result.state, {
        kind: result.accepted ? "success" : "warning",
        message: result.message,
      });
    }
    case "FINISH_LONG_PROJECT": {
      const result = finishLongProject(state, command.projectId);
      return appendEvent(state === result.state ? state : result.state, {
        kind: result.accepted ? "success" : "warning",
        message: result.message,
      });
    }
    case "RUN_EVENING": {
      const planned = CAREER_ROUTES.filter(
        (route) => state.career.schedule.allocations[route] > 0,
      );
      if (planned.length === 0)
        return appendEvent(state, {
          kind: "warning",
          message:
            "No evening was run: schedule at least 0.25h of real work. Advancing time alone never creates career money or progress.",
        });
      let next = state;
      for (const route of planned) {
        next = runCareerRoute(
          next,
          route,
          next.career.schedule.allocations[route],
        ).state;
      }
      const usedHours = scheduledHours(next.career);
      next = {
        ...next,
        career: {
          ...next.career,
          schedule: {
            day: next.career.schedule.day + 1,
            hoursAvailable: EVENING_HOURS,
            hoursRemaining: EVENING_HOURS,
            allocations: emptyEveningAllocations(),
            completedEvenings: next.career.schedule.completedEvenings + 1,
          },
        },
      };
      const projectProgress = advanceLongProjectAfterEvening(
        next,
        state.career.schedule.allocations,
      );
      next = projectProgress.state;
      return appendEvent(next, {
        kind: "info",
        message: `Evening ${state.career.schedule.day} closed after ${usedHours.toFixed(2)}h of allocated work. Tomorrow has a fresh four-hour window; unused time produced no money or progress.${projectProgress.message ? ` ${projectProgress.message}` : ""}`,
      });
    }
    case "DEPOSIT_SAVINGS": {
      if (command.amount <= 0 || command.amount > state.resources.money)
        return appendEvent(state, {
          kind: "warning",
          message:
            "Savings deposit rejected: move only available liquid money; unpaid costs are never hidden by a deposit.",
        });
      return appendEvent(
        {
          ...state,
          resources: {
            ...state.resources,
            money: round(state.resources.money - command.amount, 3),
          },
          career: {
            ...state.career,
            savings: round(state.career.savings + command.amount, 3),
          },
        },
        {
          kind: "success",
          message: `$${command.amount.toFixed(3)} moved into durable savings. It is no longer available for immediate pipeline purchases or operating costs.`,
        },
      );
    }
    case "WITHDRAW_SAVINGS": {
      if (command.amount <= 0 || command.amount > state.career.savings)
        return appendEvent(state, {
          kind: "warning",
          message:
            "Savings withdrawal rejected: the requested amount exceeds the durable reserve.",
        });
      return appendEvent(
        {
          ...state,
          resources: {
            ...state.resources,
            money: round(state.resources.money + command.amount, 3),
          },
          career: {
            ...state.career,
            savings: round(state.career.savings - command.amount, 3),
          },
        },
        {
          kind: "info",
          message: `$${command.amount.toFixed(3)} withdrawn from durable savings to liquid operating cash.`,
        },
      );
    }
    case "SELECT_LOCAL_MODEL_TIER": {
      const tier = findLocalModelTier(command.modelTierId);
      if (!tier || !state.career.unlockedModelTierIds.includes(tier.id))
        return appendEvent(state, {
          kind: "warning",
          message:
            "Local model selection rejected: unlock that durable tier through the Bedroom Developer loop first.",
        });
      if (tier.id === state.career.activeModelTierId) return state;
      const next = recalculate({
        ...state,
        career: { ...state.career, activeModelTierId: tier.id },
        baselineMetrics: state.metrics,
        baselineLabel: "Before local model tier change",
      });
      return appendEvent(recordModelSwitch(next), {
        kind: "info",
        message: `${tier.name} selected. Its memory, throughput, quality, reliability, and nightly operating tradeoffs now apply to model stages.`,
      });
    }
    case "SET_QUANTIZATION": {
      if (command.profile === state.career.quantization) return state;
      const next = recalculate({
        ...state,
        career: { ...state.career, quantization: command.profile },
        baselineMetrics: state.metrics,
        baselineLabel: "Before quantization change",
      });
      return appendEvent(recordModelSwitch(next), {
        kind: "info",
        message:
          command.profile === "q8"
            ? "Q8 selected: quality and reliability improve, while model memory and throughput costs rise."
            : "Q4 selected: the lower-memory, faster baseline quantization is active.",
      });
    }
    case "SUBMIT_COMPETITION": {
      if (state.career.competition.progress < 8)
        return appendEvent(state, {
          kind: "warning",
          message: `Competition submission needs 8.00 verified progress; ${state.career.competition.progress.toFixed(2)} is ready.`,
        });
      const metrics = careerRouteMetrics(state, "competition");
      const score = round(
        clamp(
          metrics.predictedQuality * 0.64 +
            metrics.observedQuality * 0.22 +
            metrics.evaluationCoverage * 14 -
            state.career.competition.overfitRisk * 10,
          0,
          99,
        ),
        1,
      );
      const qualifies = score >= 45;
      const prize =
        qualifies && !state.career.competition.prizeClaimed ? 12 : 0;
      let next = settleCareerAccounting(state, prize, 0, 0);
      const publicScore =
        state.career.evaluation.publicScore ??
        round(
          clamp(score + state.career.evaluation.leakageRisk * 12, 0, 99),
          1,
        );
      const privateAssessment = next.career.evaluation.privateAssessment;
      next = {
        ...next,
        resources: {
          ...next.resources,
          reputation: round(
            next.resources.reputation + (qualifies ? 1.2 : 0.08),
            3,
          ),
        },
        career: {
          ...next.career,
          competition: {
            ...next.career.competition,
            progress: 0,
            submissions: next.career.competition.submissions + 1,
            bestScore: Math.max(next.career.competition.bestScore, score),
            overfitRisk: round(next.career.competition.overfitRisk * 0.35, 3),
            prizeClaimed: next.career.competition.prizeClaimed || prize > 0,
            lifetimePrizeMoney: round(
              next.career.competition.lifetimePrizeMoney + prize,
              3,
            ),
          },
          evaluation: {
            ...next.career.evaluation,
            publicScore,
          },
        },
      };
      next = withIgnoredWarnings(next, ["leakage"]);
      const privateEvidenceSummary =
        privateAssessment === "not-run"
          ? "no paid private assessment"
          : `paid private assessment ${privateAssessment}`;
      return appendEvent(next, {
        kind: qualifies ? "success" : "warning",
        message: qualifies
          ? `Bedroom Benchmark Cup submitted with public score ${publicScore.toFixed(1)} and ${privateEvidenceSummary}. ${prize > 0 ? "$12.000 prize paid into the same explicit cost ledger." : "The one-time prize was already claimed; this submission added technical reputation only."} Exact latent capability remains intentionally unreported.`
          : `Bedroom Benchmark Cup submitted with public score ${publicScore.toFixed(1)} and ${privateEvidenceSummary}; the entry missed the 45.0 verified threshold. No prize was paid and no run state was destroyed. Exact latent capability remains intentionally unreported.`,
      });
    }
    case "RELEASE_PRODUCT": {
      if (state.career.product.released) return state;
      if (state.career.product.buildProgress < 8)
        return appendEvent(state, {
          kind: "warning",
          message: `Deskflow Local needs 8.00 build progress before release; ${state.career.product.buildProgress.toFixed(2)} is ready.`,
        });
      return appendEvent(
        withIgnoredWarnings(
          {
            ...state,
            career: {
              ...state.career,
              product: {
                ...state.career.product,
                released: true,
                releases: state.career.product.releases + 1,
              },
            },
          },
          ["reliability"],
        ),
        {
          kind: "success",
          message:
            "Deskflow Local released. Future product hours provide service revenue, while reliability debt may require maintenance time.",
        },
      );
    }
    case "RUN_PUBLIC_EVALUATION": {
      const evaluation = state.career.evaluation;
      const nextRisk = round(
        clamp(
          evaluation.leakageRisk +
            clamp(0.24 - evaluation.coverage * 0.16, 0.08, 0.24),
          0,
          1,
        ),
        3,
      );
      const publicScore = publicScoreFor(state, nextRisk);
      return appendEvent(
        {
          ...state,
          career: {
            ...state.career,
            evaluation: {
              ...evaluation,
              publicScore,
              publicEvaluations: Math.min(
                MAX_EVALUATION_COUNTER,
                evaluation.publicEvaluations + 1,
              ),
              leakageRisk: nextRisk,
            },
          },
        },
        {
          kind: "info",
          message: `Public preview recorded ${publicScore.toFixed(1)}. It is a visible benchmark signal, not an exact capability claim; repeated previews increase leakage risk.`,
        },
      );
    }
    case "RUN_PRIVATE_EVALUATION": {
      if (state.resources.money < PRIVATE_EVALUATION_COST)
        return appendEvent(state, {
          kind: "warning",
          message: `Private evaluation needs $${PRIVATE_EVALUATION_COST.toFixed(3)} liquid cash for the evidence sample. No coverage or cost changed.`,
        });
      const accounted = settleCareerAccounting(
        state,
        0,
        PRIVATE_EVALUATION_COST,
        0,
      );
      const previous = accounted.career.evaluation;
      const coverage = round(
        clamp(previous.coverage + evaluationCoverageGain(accounted), 0, 1),
        3,
      );
      const candidate = {
        ...accounted,
        career: {
          ...accounted.career,
          evaluation: {
            ...previous,
            coverage,
            evaluationSpend: round(
              previous.evaluationSpend + PRIVATE_EVALUATION_COST,
              3,
            ),
            privateEvaluations: Math.min(
              MAX_EVALUATION_COUNTER,
              previous.privateEvaluations + 1,
            ),
            leakageRisk: round(Math.max(0, previous.leakageRisk - 0.22), 3),
            distributionShiftRisk: round(
              Math.max(0, previous.distributionShiftRisk - 0.18),
              3,
            ),
          },
        },
      };
      const privateAssessment = privateAssessmentFor(candidate, coverage);
      return appendEvent(
        {
          ...candidate,
          career: {
            ...candidate.career,
            evaluation: {
              ...candidate.career.evaluation,
              privateAssessment,
            },
          },
        },
        {
          kind: "success",
          message: `Private evidence sample paid for $${PRIVATE_EVALUATION_COST.toFixed(3)}. Coverage is now ${(coverage * 100).toFixed(0)}%; private assessment: ${privateAssessment}. Exact latent capability remains intentionally unreported.`,
        },
      );
    }
    case "CONCLUDE_INDEPENDENT_RUN": {
      const readiness = independentRunReadiness(state);
      if (!readiness.ready)
        return appendEvent(state, {
          kind: "warning",
          message: `Independent conclusion is not ready: ${readiness.reasons.join(" ")}`,
        });
      return finalizeRunEnding(state, "honest-independent-builder");
    }
    case "SET_RESEARCH_GOAL": {
      const text = command.text.trim();
      if (!researchRecognition(researchContext(state)))
        return researchWarning(
          state,
          "Research is not recognized yet. Complete one accepted delivery before writing a research goal.",
        );
      if (text.length < 8 || text.length > 120)
        return researchWarning(
          state,
          "Research goal must be 8–120 characters so the pending decision stays legible.",
        );
      return appendEvent(
        {
          ...state,
          research: {
            ...state.research,
            goal: { text, createdAtTick: state.tick, status: "pending" },
            pendingDecision:
              "Inspect the frontier, then commit scarce cash and team time to one question.",
          },
        },
        { kind: "info", message: `Research goal saved: “${text}”` },
      );
    }
    case "SET_RESEARCH_COMPUTE_ALLOCATION": {
      if (
        !Number.isInteger(command.percent) ||
        command.percent < 25 ||
        command.percent > 100
      )
        return researchWarning(
          state,
          "Research compute allocation must stay between 25% and 100%.",
        );
      return appendEvent(
        {
          ...state,
          research: {
            ...state.research,
            computeAllocation: command.percent,
            pendingDecision: state.research.activeProject
              ? `Compute allocation set to ${command.percent}%. The active measurement remains bounded and deterministic.`
              : `Compute allocation set to ${command.percent}%. Review the opportunity cost before starting a project.`,
          },
        },
        {
          kind: "info",
          message: `Research compute allocation set to ${command.percent}%.`,
        },
      );
    }
    case "INSPECT_RESEARCH_PROJECT": {
      const project = findResearchProject(command.projectId);
      if (!project)
        return researchWarning(
          state,
          "Research evidence inspection rejected: unknown project.",
        );
      if (!researchRecognition(researchContext(state)))
        return researchWarning(
          state,
          "Research frontier is still hidden. Complete one accepted delivery first.",
        );
      if (!state.research.frontier.discoveredProjectIds.includes(project.id))
        return researchWarning(
          state,
          "That research question is still hidden. Follow the visible evidence first.",
        );
      if (state.research.frontier.inspectedProjectIds.includes(project.id))
        return state;
      const requirements = researchProjectRequirements(
        project,
        state.research,
        researchContext(state),
      );
      if (!requirements.unlocked)
        return researchWarning(
          state,
          `Inspect blocked: ${requirements.requirements.filter((item) => item.startsWith("Need")).join(" ")}`,
        );
      const inspected = {
        ...state.research,
        frontier: {
          ...state.research.frontier,
          inspectedProjectIds: [
            ...state.research.frontier.inspectedProjectIds,
            project.id,
          ],
        },
      };
      const revealed = addResearchReveals(
        inspected,
        researchInspectReveals(project),
      );
      return appendEvent(
        {
          ...state,
          research: {
            ...revealed,
            pendingDecision: `Evidence inspected for ${project.name}. Choose whether its uncertainty is worth the opportunity cost.`,
          },
        },
        {
          kind: "info",
          message: `Evidence inspected: ${project.name}. New researchers and questions may now be visible.`,
        },
      );
    }
    case "RECRUIT_RESEARCHER": {
      const researcher = findResearcher(command.researcherId);
      if (!researcher)
        return researchWarning(
          state,
          "Researcher recruitment rejected: unknown researcher.",
        );
      if (!researchRecognition(researchContext(state)))
        return researchWarning(
          state,
          "Recruitment is unavailable before Research recognition.",
        );
      if (!state.research.availableResearcherIds.includes(researcher.id))
        return researchWarning(
          state,
          `${researcher.name} is not currently available to recruit.`,
        );
      if (state.resources.reputation < researcher.minimumReputation)
        return researchWarning(
          state,
          `${researcher.name} needs ${researcher.minimumReputation.toFixed(2)} reputation; no cash was spent.`,
        );
      if (state.resources.money < researcher.recruitCost)
        return researchWarning(
          state,
          `${researcher.name} needs $${researcher.recruitCost.toFixed(3)}; no cash was spent.`,
        );
      return appendEvent(
        {
          ...state,
          resources: {
            ...state.resources,
            money: round(state.resources.money - researcher.recruitCost, 3),
          },
          research: {
            ...state.research,
            availableResearcherIds:
              state.research.availableResearcherIds.filter(
                (id) => id !== researcher.id,
              ),
            recruitedResearcherIds: [
              ...state.research.recruitedResearcherIds,
              researcher.id,
            ],
            tacitKnowledge: {
              ...state.research.tacitKnowledge,
              [researcher.id]: 0,
            },
            pendingDecision: `${researcher.name} joined. Add a complementary team before committing an experiment.`,
          },
        },
        {
          kind: "success",
          message: `${researcher.name} recruited as ${researcher.archetype}.`,
        },
      );
    }
    case "RELEASE_RESEARCHER": {
      const researcher = findResearcher(command.researcherId);
      if (
        !researcher ||
        !state.research.recruitedResearcherIds.includes(command.researcherId)
      )
        return researchWarning(
          state,
          "Researcher release rejected: researcher is not on the roster.",
        );
      if (
        state.research.activeProject &&
        state.research.teamMemberIds.length <= 1 &&
        state.research.teamMemberIds.includes(researcher.id)
      )
        return researchWarning(
          state,
          "The active experiment needs one researcher. Finish or add a teammate before releasing this person.",
        );
      const tacit = state.research.tacitKnowledge[researcher.id] ?? 0;
      const retained = round(
        tacit * (0.35 + researcher.traits.mentorship * 0.35),
        3,
      );
      const nextTeam = state.research.teamMemberIds.filter(
        (id) => id !== researcher.id,
      );
      return appendEvent(
        {
          ...state,
          research: {
            ...state.research,
            recruitedResearcherIds:
              state.research.recruitedResearcherIds.filter(
                (id) => id !== researcher.id,
              ),
            teamMemberIds: nextTeam,
            availableResearcherIds: [
              ...state.research.availableResearcherIds,
              researcher.id,
            ],
            chemistry: researchTeamChemistry(nextTeam),
            retainedKnowledge: round(
              state.research.retainedKnowledge + retained,
              3,
            ),
            pendingDecision: `${researcher.name} left. ${retained.toFixed(2)} tacit knowledge was retained through notes and mentorship.`,
          },
        },
        {
          kind: "info",
          message: `${researcher.name} released; retained knowledge preserved ${retained.toFixed(2)}.`,
        },
      );
    }
    case "SET_RESEARCH_TEAM": {
      if (
        new Set(command.researcherIds).size !== command.researcherIds.length ||
        command.researcherIds.length > 3
      )
        return researchWarning(
          state,
          "Research team needs 0–3 distinct researchers.",
        );
      if (
        !command.researcherIds.every((id) =>
          state.research.recruitedResearcherIds.includes(id),
        )
      )
        return researchWarning(
          state,
          "Research team can only include recruited researchers.",
        );
      if (state.research.activeProject && command.researcherIds.length === 0)
        return researchWarning(
          state,
          "An active experiment needs at least one researcher.",
        );
      return appendEvent(
        {
          ...state,
          research: {
            ...state.research,
            teamMemberIds: [...command.researcherIds],
            chemistry: researchTeamChemistry(command.researcherIds),
            pendingDecision:
              command.researcherIds.length === 0
                ? "Recruit a researcher, then assemble a team with complementary strengths."
                : `Team ready. Chemistry ${researchTeamChemistry(command.researcherIds).toFixed(2)}; choose a question to run.`,
          },
        },
        {
          kind: "info",
          message:
            command.researcherIds.length === 0
              ? "Research team cleared."
              : "Research team updated; chemistry and execution are now visible.",
        },
      );
    }
    case "START_RESEARCH": {
      const project = findResearchProject(command.projectId);
      if (!project)
        return researchWarning(
          state,
          "Research start rejected: unknown project.",
        );
      if (!researchRecognition(researchContext(state)))
        return researchWarning(state, "Research is not recognized yet.");
      if (state.research.activeProject)
        return researchWarning(
          state,
          "Another experiment is active. Interpret its result before starting a second project.",
        );
      if (!state.research.goal)
        return researchWarning(
          state,
          "Write a short research goal first; it keeps the pending decision explicit.",
        );
      if (!state.research.frontier.inspectedProjectIds.includes(project.id))
        return researchWarning(
          state,
          "Inspect the evidence card before committing to this question.",
        );
      const requirements = researchProjectRequirements(
        project,
        state.research,
        researchContext(state),
      );
      if (!requirements.unlocked)
        return researchWarning(
          state,
          `Research start blocked: ${requirements.requirements.filter((item) => item.startsWith("Need")).join(" ")}`,
        );
      if (state.research.teamMemberIds.length === 0)
        return researchWarning(
          state,
          "Add at least one researcher to the team before starting.",
        );
      const estimate = researchEstimate(project, state.research);
      if (state.resources.money < estimate.cost)
        return researchWarning(
          state,
          `This experiment needs $${estimate.cost.toFixed(3)}; no cash was spent.`,
        );
      return appendEvent(
        {
          ...state,
          resources: {
            ...state.resources,
            money: round(state.resources.money - estimate.cost, 3),
          },
          research: {
            ...state.research,
            activeProject: {
              projectId: project.id,
              startedAtTick: state.tick,
              elapsedHours: 0,
              expectedDurationHours: estimate.durationHours,
              committedCost: estimate.cost,
            },
            pendingDecision: `Experiment running: ${project.name}. Interpret the result when measurement completes.`,
          },
        },
        {
          kind: "info",
          message: `${project.name} started for $${estimate.cost.toFixed(3)}; expected duration ${estimate.durationHours.toFixed(2)}h. Failure remains informative.`,
        },
      );
    }
    case "FIRST_PRINCIPLES_RECONSTRUCTION": {
      if (!researchRecognition(researchContext(state)))
        return researchWarning(
          state,
          "First-Principles Reconstruction requires Research recognition.",
        );
      if (
        !state.research.recruitedResearcherIds.includes("orin-kade") ||
        !state.research.teamMemberIds.includes("orin-kade")
      )
        return researchWarning(
          state,
          "Recruit and add Orin Kade to the research team before using First-Principles Reconstruction.",
        );
      if (state.research.goal === null)
        return researchWarning(
          state,
          "Write a research goal before using First-Principles Reconstruction.",
        );
      if (state.research.firstPrinciplesUses >= MAX_FIRST_PRINCIPLES_USES)
        return researchWarning(
          state,
          "First-Principles Reconstruction is already retained for this run; interpret its assumptions before using another signature action.",
        );
      const nextTacit = researchTeamKnowledge(state.research, 0.24);
      return appendEvent(
        {
          ...state,
          research: {
            ...state.research,
            institutionalKnowledge: round(
              state.research.institutionalKnowledge + 0.3,
              3,
            ),
            tacitKnowledge: nextTacit,
            strategicOptionIds: state.research.strategicOptionIds.includes(
              "reconstruction-plan",
            )
              ? state.research.strategicOptionIds
              : [...state.research.strategicOptionIds, "reconstruction-plan"],
            firstPrinciplesUses: state.research.firstPrinciplesUses + 1,
            pendingDecision:
              "First principles exposed the assumptions. Choose whether to run the reconstructed plan or teach it through replication.",
          },
        },
        {
          kind: "success",
          message:
            "First-Principles Reconstruction completed: assumptions, constraints, and a teachable plan are now retained.",
        },
      );
    }
    case "COVER_NARRATIVE":
      return applyCoverNarrative(state, command.narrativeId, command.creatorId);
    case "PUBLISH_PREDICTION":
      return applyPrediction(
        state,
        command.narrativeId,
        command.prediction,
        command.confidence,
      );
    case "RESPOND_TO_NARRATIVE":
      return applyNarrativeResponse(state, command.response);
    case "RESPOND_TO_FEAR":
      return applyFearResponse(state, command.response);
    case "SWITCH_TOOL":
      return applyToolSwitch(state, command.toolId);
    case "BUY_LAB_MACHINE":
    case "ADD_LAB_PIPELINE":
    case "ASSIGN_LAB_MACHINE":
    case "SET_LAB_MACHINE_SPECIALIZATION":
    case "INVITE_LAB_COLLABORATOR":
    case "SET_LAB_REPRODUCIBILITY":
    case "DOCUMENT_LAB_RUN":
    case "SET_LAB_CULTURE":
    case "SELECT_LAB_SCENARIO":
    case "QUEUE_LAB_RUN":
    case "FOUND_LAB":
    case "UPGRADE_LAB_INFRASTRUCTURE":
    case "SET_LAB_INFRASTRUCTURE_MODE":
    case "START_LAB_MEGAPROJECT":
    case "CHOOSE_LAB_MEGAPROJECT":
    case "PAUSE_LAB_MEGAPROJECT":
      return applyLaboratoryCommand(state, command);
    case "SET_AUTO_JOBS": {
      const normalized = normalizeAutomationState(state);
      const current = normalized.autoJobs ?? createInitialAutoJobsState();
      const unlock = autoJobsUnlockProgress(normalized);
      if (!unlock.unlocked && command.enabled)
        return appendEvent(normalized, {
          kind: "warning",
          message: `Auto Jobs is locked: ${unlock.requirements.join(" · ")}.`,
        });
      const preferredCandidate =
        command.preferredWorkloadId === undefined
          ? current.preferredWorkloadId
          : command.preferredWorkloadId;
      const preferredWorkloadId =
        preferredCandidate === null ||
        findWorkload(preferredCandidate) !== undefined
          ? preferredCandidate
          : null;
      const enabled = command.enabled && unlock.unlocked;
      const manualCompleted = autoJobsManualCompletedForState(normalized);
      const minMarginPercent = clamp(
        command.minMarginPercent ?? current.minMarginPercent,
        0,
        100,
      );
      const reserveCash = clamp(
        command.reserveCash ?? current.reserveCash,
        0,
        1000,
      );
      const nextPolicy: AutoJobsState = {
        ...current,
        unlocked: unlock.unlocked,
        manualCompleted,
        unlockEarnedAtManualCompleted: unlock.unlocked
          ? (current.unlockEarnedAtManualCompleted ?? manualCompleted)
          : null,
        enabled,
        minMarginPercent,
        reserveCash,
        preferredWorkloadId,
        lastReason: enabled
          ? `Auto Jobs armed at ${minMarginPercent.toFixed(0)}% minimum margin.`
          : "Auto Jobs is off.",
        lastStopReason: enabled
          ? "running"
          : unlock.unlocked
            ? "disabled"
            : "locked",
      };
      return appendEvent(
        { ...normalized, autoJobs: nextPolicy },
        {
          kind: "info",
          message: enabled
            ? `Auto Jobs enabled: accepts only safe, profitable offers at or above ${minMarginPercent.toFixed(0)}% estimated margin and protects ${formatExactCurrency(reserveCash)} cash.`
            : "Auto Jobs disabled. Active work can finish; no new automatic jobs will be accepted.",
        },
      );
    }
    case "SET_AUTO_ROUTING": {
      const normalized = normalizeAutomationState(state);
      const current = normalized.autoRouting ?? createInitialAutoRoutingState();
      const unlock = autoJobsUnlockProgress(normalized);
      if (command.enabled && !unlock.unlocked)
        return appendEvent(normalized, {
          kind: "warning",
          message: `Auto Routing is locked with Auto Jobs: ${unlock.requirements.join(" · ")}.`,
        });
      const presets = command.presets ?? current.presets;
      if (
        presets.length > AUTO_ROUTING_MAX_PRESETS ||
        new Set(presets.map((preset) => preset.id)).size !== presets.length ||
        presets.some(
          (preset) =>
            autoRoutingPresetInvalidReason(normalized, preset) !== null,
        )
      )
        return appendEvent(normalized, {
          kind: "warning",
          message:
            "Auto Routing rejected: every preset must be an owned, unlocked, compatible full configuration.",
        });
      const strategy = command.strategy ?? current.strategy;
      const currentPreset =
        current.activePresetId === null
          ? null
          : (current.presets.find(
              (preset) => preset.id === current.activePresetId,
            ) ?? null);
      const nextActivePreset =
        currentPreset === null
          ? null
          : (presets.find((preset) => preset.id === currentPreset.id) ?? null);
      const preserveActiveSetup =
        currentPreset !== null &&
        nextActivePreset !== null &&
        autoRoutingPresetConfigurationEqual(currentPreset, nextActivePreset);
      const activePresetId = preserveActiveSetup ? currentPreset.id : null;
      const nextRouting: AutoRoutingState = {
        ...current,
        enabled: command.enabled,
        strategy,
        presets: presets.map((preset) => ({
          ...preset,
          slots: preset.slots.map((slot) => ({ ...slot })),
        })),
        activePresetId,
        setupRemainingSeconds: preserveActiveSetup
          ? current.setupRemainingSeconds
          : 0,
        lastDecision: command.enabled ? "idle" : "blocked",
        lastReason: command.enabled
          ? `Ready: ${presets.length} approved preset${presets.length === 1 ? "" : "s"}; ${strategy}.`
          : "Auto Routing is off.",
      };
      if (command.enabled && presets.length === 0)
        return appendEvent(normalized, {
          kind: "warning",
          message:
            "Auto Routing needs at least one approved preset before it can turn on.",
        });
      return appendEvent(
        { ...normalized, autoRouting: nextRouting },
        {
          kind: "info",
          message: command.enabled
            ? `Auto Routing enabled for ${presets.length} approved preset${presets.length === 1 ? "" : "s"}; ${strategy} ranking. It only switches between owned configurations before an automatic contract.`
            : "Auto Routing disabled. No configuration switch or setup charge will occur.",
        },
      );
    }
    case "SET_AUTO_UPGRADES": {
      const normalized = normalizeAutomationState(state);
      const current =
        normalized.autoUpgrades ?? createInitialAutoUpgradesState();
      const unlock = autoUpgradesUnlockProgress(normalized);
      if (command.enabled && !unlock.unlocked)
        return appendEvent(normalized, {
          kind: "warning",
          message: `Auto Upgrades is locked: ${unlock.requirements.join(" · ")}.`,
        });
      const investmentPercent = clamp(
        command.investmentPercent ?? current.investmentPercent,
        0,
        100,
      );
      const reserveCash = clamp(
        command.reserveCash ?? current.reserveCash,
        0,
        AUTO_UPGRADES_MAX_RESERVE,
      );
      const strategy = command.strategy ?? current.strategy;
      const enabled = command.enabled && unlock.unlocked;
      const enteringEnabled = enabled && !current.enabled;
      const nextPolicy: AutoUpgradesState = {
        ...current,
        unlocked: unlock.unlocked,
        manualCompleted:
          normalized.autoJobs?.manualCompleted ?? normalized.jobs.completed,
        unlockEarnedAtManualCompleted: unlock.unlocked
          ? (current.unlockEarnedAtManualCompleted ??
            normalized.autoJobs?.manualCompleted ??
            normalized.jobs.completed)
          : null,
        enabled,
        investmentPercent,
        reserveCash,
        strategy,
        positiveRealizedNet:
          enteringEnabled && current.positiveRealizedNet === undefined
            ? legacyAutoUpgradePositiveRealizedNet(normalized)
            : current.positiveRealizedNet,
        lastFunding:
          enteringEnabled && current.lastFunding === undefined
            ? (latestPositiveSettlementFunding(normalized) ?? undefined)
            : current.lastFunding,
        lastReason: enabled
          ? `Auto Upgrades armed at ${investmentPercent.toFixed(0)}% reinvestment; ${strategy} ranking.`
          : unlock.unlocked
            ? "Auto Upgrades is off."
            : current.lastReason,
        lastStopReason: enabled
          ? "running"
          : unlock.unlocked
            ? "disabled"
            : "locked",
      };
      return appendEvent(
        { ...normalized, autoUpgrades: nextPolicy },
        {
          kind: "info",
          message: enabled
            ? `Auto Upgrades enabled: ${investmentPercent.toFixed(0)}% of positive realized job profit is reserved for ${strategy} purchases; ${formatExactCurrency(reserveCash)} cash stays protected. Equip or activate each owned item explicitly.`
            : "Auto Upgrades disabled. Existing reinvestment pool remains available and no purchase will occur.",
        },
      );
    }
    case "SET_BREAKTHROUGH": {
      const current = normalizedBreakthroughState(state);
      const progress = breakthroughProgress(state).find(
        (item) => item.id === command.id,
      );
      if (!progress?.unlocked || !progress.discovered)
        return appendEvent(state, {
          kind: "warning",
          message: `${progress?.name ?? "Breakthrough"} is still locked. ${progress?.requirement ?? "Complete more work to reveal it."}`,
        });
      const activeIds = command.active
        ? current.activeIds.includes(command.id)
          ? current.activeIds
          : [...current.activeIds, command.id].slice(-3)
        : current.activeIds.filter((id) => id !== command.id);
      const enabled = command.active ? [...activeIds] : activeIds;
      return appendEvent(
        {
          ...state,
          breakthroughs: {
            ...current,
            activeIds: enabled,
            lastEvent: command.active
              ? `${progress.name} engaged. ${progress.effect}`
              : `${progress.name} shelved. Its evidence remains available.`,
            lastEventTick: state.tick,
          },
        },
        {
          kind: "info",
          message: command.active
            ? `${progress.name} engaged. Its tradeoff now affects the live pipeline.`
            : `${progress.name} shelved.`,
        },
      );
    }
    case "SET_OFFLINE_POLICY": {
      const maxHours = round(
        Math.floor(
          clamp(command.maxHours, 0, MAX_OFFLINE_HOURS) / CAREER_HOUR_INCREMENT,
        ) * CAREER_HOUR_INCREMENT,
        2,
      );
      const maxElectricityCost = round(
        clamp(command.maxElectricityCost, 0, 5),
        3,
      );
      const maxOperatingCost = round(clamp(command.maxOperatingCost, 0, 5), 3);
      const minReliability = round(
        clamp(command.minReliability, 0.7, 0.999),
        3,
      );
      return appendEvent(
        {
          ...state,
          career: {
            ...state.career,
            offlinePolicy: {
              ...state.career.offlinePolicy,
              enabled: command.enabled,
              maxHours,
              maxElectricityCost,
              maxOperatingCost,
              minReliability,
            },
          },
        },
        {
          kind: "info",
          message: command.enabled
            ? `Safe offline policy enabled: freelance only, ≤${maxHours.toFixed(2)}h, ≤$${maxOperatingCost.toFixed(3)} operating and ≤$${maxElectricityCost.toFixed(3)} electricity cost, ≥${(minReliability * 100).toFixed(1)}% reliability.`
            : "Safe offline policy disabled. No background work will be authorized.",
        },
      );
    }
    case "SET_OFFLINE_AUTOMATION": {
      const current =
        state.career.offlineAutomation ?? createInitialOfflineAutomation();
      const finiteOr = (value: number, fallback: number): number =>
        isFiniteNumber(value) ? value : fallback;
      const nextPolicy: OfflineAutomation = {
        ...current,
        enabled: command.enabled,
        maxHours: round(
          Math.floor(
            clamp(
              finiteOr(command.maxHours, current.maxHours),
              0,
              MAX_OFFLINE_AUTOMATION_HOURS,
            ) / CAREER_HOUR_INCREMENT,
          ) * CAREER_HOUR_INCREMENT,
          2,
        ),
        spendingCap: round(
          clamp(
            finiteOr(command.spendingCap, current.spendingCap),
            0,
            MAX_OFFLINE_AUTOMATION_SPEND,
          ),
          3,
        ),
        maxRetries: Math.trunc(
          clamp(
            finiteOr(command.maxRetries, current.maxRetries),
            0,
            MAX_OFFLINE_AUTOMATION_RETRIES,
          ),
        ),
        maxRisk: round(
          clamp(finiteOr(command.maxRisk, current.maxRisk), 0, 1),
          3,
        ),
        minEvaluationCoverage: round(
          clamp(
            finiteOr(
              command.minEvaluationCoverage,
              current.minEvaluationCoverage,
            ),
            0,
            1,
          ),
          3,
        ),
        reserveCash: round(
          clamp(finiteOr(command.reserveCash, current.reserveCash), 0, 1000),
          3,
        ),
      };
      return appendEvent(
        {
          ...state,
          career: { ...state.career, offlineAutomation: nextPolicy },
        },
        {
          kind: "info",
          message: command.enabled
            ? `Offline Automation armed for up to ${nextPolicy.maxHours.toFixed(2)}h with a ${formatExactCurrency(nextPolicy.spendingCap)} spending cap and ${formatExactCurrency(nextPolicy.reserveCash)} reserve. Existing Auto Jobs, Routing, and Upgrades rules remain in force.`
            : "Offline Automation disabled. Existing online automation settings remain unchanged.",
        },
      );
    }
    case "APPLY_OFFLINE_AUTOMATION":
      return applyOfflineAutomation(state, command.requestedHours);
    case "APPLY_OFFLINE_POLICY": {
      const policy = state.career.offlinePolicy;
      const report = (
        appliedHours: number,
        gross: number,
        configuredCost: number,
        stoppedReason: string,
      ) => ({
        ...state,
        career: {
          ...state.career,
          offlinePolicy: {
            ...state.career.offlinePolicy,
            lastReport: {
              requestedHours: round(Math.max(0, command.requestedHours), 2),
              appliedHours: round(appliedHours, 2),
              route: "freelance" as const,
              gross: round(gross, 3),
              configuredCost: round(configuredCost, 3),
              stoppedReason,
            },
          },
        },
      });
      if (!policy.enabled)
        return appendEvent(report(0, 0, 0, "policy disabled"), {
          kind: "info",
          message: "Offline policy did nothing because the player disabled it.",
        });
      if (scheduledHours(state.career) > 0)
        return appendEvent(report(0, 0, 0, "player schedule pending"), {
          kind: "info",
          message:
            "Offline policy deferred: a player-authored evening schedule is pending and takes priority.",
        });
      const hours = round(
        Math.floor(
          Math.min(command.requestedHours, policy.maxHours, EVENING_HOURS) /
            CAREER_HOUR_INCREMENT,
        ) * CAREER_HOUR_INCREMENT,
        2,
      );
      if (hours <= 0)
        return appendEvent(report(0, 0, 0, "zero bounded hours"), {
          kind: "info",
          message:
            "Offline policy did nothing: its bounded hour allowance is zero.",
        });
      const metrics = careerRouteMetrics(state, "freelance");
      const costs = careerCosts(state, metrics, hours);
      const gross = specializedFreelanceGross(state, metrics, hours);
      const configuredCost = round(
        costs.operatingCost + costs.electricityCost,
        3,
      );
      const unsafeReason =
        metrics.reliability < policy.minReliability
          ? "reliability below player minimum"
          : metrics.memoryPressure > 1 ||
              metrics.orderWarnings.includes("no model stage")
            ? "pipeline safety check failed"
            : costs.electricityCost > policy.maxElectricityCost
              ? "electricity cap reached"
              : costs.operatingCost > policy.maxOperatingCost
                ? "operating-cost cap reached"
                : state.resources.money + gross <
                    state.career.unpaidCosts + configuredCost
                  ? "cash reserve would create unpaid cost"
                  : null;
      if (unsafeReason)
        return appendEvent(report(0, 0, configuredCost, unsafeReason), {
          kind: "warning",
          message: `Offline policy stopped safely: ${unsafeReason}. No route progress, spending, purchase, release, or submission occurred.`,
        });
      let next = runCareerRoute(state, "freelance", hours).state;
      const offlineTick =
        state.tick + Math.round((hours * 3_600_000) / SIMULATION_TIME_SCALE);
      const contractBefore = state.relationships?.contract?.totalEarned ?? 0;
      const offlineRelationshipState = applyRetainerIncome(
        state.relationships,
        (hours * 3600) / SIMULATION_TIME_SCALE,
        offlineTick,
      );
      const retainerIncome = round(
        (offlineRelationshipState.contract?.totalEarned ?? contractBefore) -
          contractBefore,
        3,
      );
      next = {
        ...next,
        relationships: offlineRelationshipState,
        resources: {
          ...next.resources,
          money: round(next.resources.money + retainerIncome, 3),
        },
        career: {
          ...next.career,
          schedule: {
            day: next.career.schedule.day + 1,
            hoursAvailable: EVENING_HOURS,
            hoursRemaining: EVENING_HOURS,
            allocations: emptyEveningAllocations(),
            completedEvenings: next.career.schedule.completedEvenings + 1,
          },
          offlinePolicy: {
            ...next.career.offlinePolicy,
            lastReport: {
              requestedHours: round(Math.max(0, command.requestedHours), 2),
              appliedHours: hours,
              route: "freelance",
              gross,
              configuredCost,
              stoppedReason: "completed within player bounds",
            },
          },
        },
      };
      return appendEvent(next, {
        kind: "success",
        message: `Offline policy completed ${hours.toFixed(2)}h of bounded freelance only${retainerIncome > 0 ? ` and collected ${formatExactCurrency(retainerIncome)} retainer income` : ""}. It did not purchase, submit, release, or alter product/competition progress.`,
      });
    }
    case "CAPTURE_BASELINE":
      return appendEvent(
        {
          ...state,
          baselineMetrics: state.metrics,
          baselineLabel: command.label.slice(0, 32) || "Saved baseline",
        },
        {
          kind: "success",
          message: "Current configuration captured for comparison.",
        },
      );
    case "RESTORE_BUILD": {
      const reason = restoreBuildInvalidReason(state, command.build);
      if (reason)
        return appendEvent(state, {
          kind: "warning",
          message: `Build restore rejected: ${reason} No configuration changed.`,
        });
      const manualState = detachManualRigFromAutoRouting(state);
      const previous = manualState.metrics;
      const restored = recalculate({
        ...manualState,
        hardwareId: command.build.hardwareId,
        workloadId: command.build.workloadId,
        slots: command.build.slots.map((slot) => ({ ...slot })),
        branchEnabled: command.build.branchEnabled,
        computeAllocation: command.build.computeAllocation,
        memoryReserve: command.build.memoryReserve,
        activeExpansionId: command.build.activeExpansionId,
        career: {
          ...state.career,
          activeModelTierId: command.build.modelTierId,
          quantization: command.build.quantization,
        },
        baselineMetrics: previous,
        baselineLabel: "Before build restore",
        failedModuleId: null,
      });
      return withUpgradeNotice(restored, {
        kind: "success",
        message: `Build restored atomically. ${getHardware(command.build.hardwareId).name} · ${getWorkload(command.build.workloadId).name} is ready; queued work and resources were unchanged.`,
      });
    }
    default:
      return state;
  }
}

export function applyCommand(
  state: SimulationState,
  command: SimulationCommand,
): SimulationState {
  if (!isRuntimeSimulationCommand(command)) return state;
  const normalizedState = normalizeAutomationState(state);
  if (
    normalizedState.career.runEnding &&
    command.type !== "RESET" &&
    command.type !== "PRESTIGE_RESTART"
  )
    return normalizedState;
  const commandState = isManualRigConfigurationCommand(command)
    ? detachManualRigFromAutoRouting(normalizedState)
    : normalizedState;
  const appliedBeforeOfflineClock = advanceHypeFear(
    applyValidCommand(commandState, command),
  );
  const offlineAppliedHours =
    command.type === "APPLY_OFFLINE_POLICY"
      ? (appliedBeforeOfflineClock.career.offlinePolicy.lastReport
          ?.appliedHours ?? 0)
      : command.type === "APPLY_OFFLINE_AUTOMATION"
        ? (appliedBeforeOfflineClock.career.offlineAutomation?.lastReport
            ?.appliedHours ?? 0)
        : 0;
  const applied =
    offlineAppliedHours > 0
      ? {
          ...appliedBeforeOfflineClock,
          // Keep the bounded offline relationship credit and the global
          // millisecond clock on the same durable timeline. This assignment
          // happens after the normal Hype/Fear pass so offline automation does
          // not resolve unrelated narrative deadlines as a side effect.
          tick:
            command.type === "APPLY_OFFLINE_AUTOMATION"
              ? appliedBeforeOfflineClock.tick
              : normalizedState.tick +
                Math.round(
                  (offlineAppliedHours * 3_600_000) / SIMULATION_TIME_SCALE,
                ),
        }
      : appliedBeforeOfflineClock;
  if (applied === normalizedState && normalizedState === state) return state;
  if (applied === normalizedState) {
    const repaired = sealSimulationState(normalizedState);
    return isStateStructurallyValid(repaired) ? repaired : state;
  }
  const opportunityAware =
    command.type === "RESET" ||
    command.type === "PRESTIGE_RESTART" ||
    command.type === "RESOLVE_OPPORTUNITY" ||
    command.type === "SET_OFFLINE_POLICY" ||
    command.type === "SET_OFFLINE_AUTOMATION"
      ? applied
      : command.type === "APPLY_OFFLINE_POLICY" ||
          command.type === "APPLY_OFFLINE_AUTOMATION"
        ? {
            ...applied,
            opportunities: {
              ...applied.opportunities,
              progressMarker: opportunityProgressMarker(applied),
            },
          }
        : maybeSpawnOpportunity(applied);
  const breakthroughAware = normalizeBreakthroughState(opportunityAware);
  const prestigeAware = refreshPrestigeProgress(breakthroughAware);
  const next = sealSimulationState(
    resolveRunEnding(
      refreshEvaluationWarnings(
        refreshLaboratoryAccess(
          refreshCareerUnlocks(refreshWorkloadUnlocks(prestigeAware)),
        ),
      ),
    ),
  );
  // `sealSimulationState` just produced this digest. Rehashing the complete
  // snapshot here adds no corruption protection, while structural validation
  // still prevents an invalid transition from escaping the engine.
  return isStateStructurallyValid(next) ? next : state;
}

function firstFailureModule(
  state: SimulationState,
  randomValue: number,
): string {
  const selected = modulesFor(state);
  let cursor = randomValue;
  for (const module of selected) {
    cursor -= 1 - module.reliability;
    if (cursor <= 0) return module.id;
  }
  return selected[0]?.id ?? "request-buffer";
}

function recoverWorkloadDemand(
  state: SimulationState,
  elapsedSeconds: number,
): SimulationState {
  const elapsedHours = (elapsedSeconds * SIMULATION_TIME_SCALE) / 3600;
  if (elapsedHours <= 0) return state;
  return {
    ...state,
    workloadDemand: state.workloadDemand.map((demand) => {
      if (demand.level >= 1) return demand;
      const workload = getWorkload(demand.workloadId);
      const previousQuote = getWorkloadQuote(
        state,
        demand.workloadId,
      ).grossQuote;
      return {
        ...demand,
        level: round(
          Math.min(1, demand.level + workload.recoveryPerHour * elapsedHours),
          6,
        ),
        previousQuote,
      };
    }),
  };
}

function startNextTask(state: SimulationState): SimulationState {
  let next = state;
  if (!next.jobs.activeTask && next.jobs.parallelTask) {
    const promoted = next.jobs.parallelTask;
    next = {
      ...next,
      jobs: {
        ...next.jobs,
        activeTask: promoted,
        parallelTask: null,
        processingCarry: promoted.progress,
      },
    };
  }
  if (!next.jobs.activeTask && next.jobs.waitingTasks.length > 0) {
    const [first, ...rest] = next.jobs.waitingTasks;
    if (first) {
      next = {
        ...next,
        jobs: {
          ...next.jobs,
          activeTask: first,
          waitingTasks: rest,
          processingCarry: first.progress,
        },
      };
    }
  }
  if (
    !breakthroughActive(next, "parallel-processing") ||
    !next.jobs.activeTask ||
    next.jobs.parallelTask ||
    next.jobs.waitingTasks.length === 0
  )
    return next;
  const [parallel, ...rest] = next.jobs.waitingTasks;
  if (!parallel) return next;
  return {
    ...next,
    jobs: {
      ...next.jobs,
      parallelTask: parallel,
      waitingTasks: rest,
    },
  };
}

function recordLatestSettlementPerformance(
  state: SimulationState,
): SimulationState {
  const event = state.ledger.at(-1);
  if (!event?.settlementTaskId) return state;
  const history = state.meta.performance ?? createInitialPerformanceHistory();
  const settledBuild = buildSnapshotFromState({
    ...state,
    workloadId: event.settlementWorkloadId!,
  });
  const updated = recordSettlementPerformance(history, event, settledBuild);
  const challengeState =
    state.meta.challenges ?? createInitialOptimizationChallenges(history.runId);
  const updatedChallenges = recordOptimizationChallenge(
    challengeState,
    event,
    settledBuild,
    updated,
  );
  return updated === history && updatedChallenges === challengeState
    ? state
    : {
        ...state,
        meta: {
          ...state.meta,
          performance: updated,
          challenges: updatedChallenges,
        },
      };
}

function performanceForFreshRun(meta: MetaProgression): PerformanceHistory {
  const history = meta.performance ?? createInitialPerformanceHistory();
  return resetPerformanceHistoryForRun(history, history.runId + 1);
}

function challengesForFreshRun(
  meta: MetaProgression,
): ReturnType<typeof createInitialOptimizationChallenges> {
  const challenges = meta.challenges ?? createInitialOptimizationChallenges();
  return resetOptimizationChallengesForRun(challenges, challenges.runId + 1);
}

function advanceTickQuantum(
  state: SimulationState,
  elapsed: number,
): SimulationState {
  if (elapsed <= 0) return state;
  let next: SimulationState = {
    ...recoverWorkloadDemand(state, elapsed),
    tick: state.tick + Math.round(elapsed * 1000),
    resources: {
      ...state.resources,
      timeHours: Math.max(
        0,
        state.resources.timeHours - (elapsed * SIMULATION_TIME_SCALE) / 3600,
      ),
      electricityKwh:
        state.resources.electricityKwh +
        (getHardware(state.hardwareId).watts *
          (state.computeAllocation / 100) *
          elapsed) /
          3_600_000,
    },
  };
  const relationshipState = applyRetainerIncome(
    state.relationships,
    elapsed,
    next.tick,
  );
  if (
    relationshipState.contract?.totalEarned !==
    state.relationships?.contract?.totalEarned
  ) {
    const earned =
      relationshipState.contract!.totalEarned -
      (state.relationships?.contract?.totalEarned ?? 0);
    next = {
      ...next,
      relationships: relationshipState,
      resources: {
        ...next.resources,
        money: round(next.resources.money + earned, 3),
      },
    };
  } else if (state.relationships && relationshipState !== state.relationships) {
    next = { ...next, relationships: relationshipState };
  }
  next = advanceResearch(next, elapsed);
  next = advanceLaboratory(next, elapsed);
  const routingStep = maybeApplyAutoRouting(next, elapsed);
  next = routingStep.state;
  if (routingStep.heldForSetup) return recalculate(next);
  next = maybeAcceptAutoJob(next);
  if (next.jobs.paused) return recalculate(next);
  next = startNextTask(next);
  if (!next.jobs.activeTask) {
    return recalculate({
      ...next,
      jobs: { ...next.jobs, processingCarry: 0 },
    });
  }

  const task = next.jobs.activeTask;
  const workload = getWorkload(task.workloadId);
  const taskMetrics = calculateMetrics({
    ...next,
    workloadId: task.workloadId,
  });
  const parallelTask = breakthroughActive(next, "parallel-processing")
    ? next.jobs.parallelTask
    : null;
  const parallelMetrics = parallelTask
    ? calculateMetrics({ ...next, workloadId: parallelTask.workloadId })
    : null;
  const parallelSpeedFactor = parallelTask ? 0.78 : 1;
  const parallelProgress = parallelTask
    ? parallelTask.progress +
      (parallelMetrics!.throughputPerMinute * elapsed * parallelSpeedFactor) /
        60
    : null;
  const stateWithParallelProgress =
    parallelTask && parallelProgress !== null
      ? {
          ...next,
          jobs: {
            ...next.jobs,
            parallelTask: {
              ...parallelTask,
              // Keep a completed secondary lane just below one until the
              // primary settlement boundary promotes it. This preserves one
              // deterministic ledger settlement per fixed quantum.
              progress: round(Math.min(0.999_999, parallelProgress), 8),
            },
          },
        }
      : next;
  const progress =
    task.progress +
    (taskMetrics.throughputPerMinute * elapsed * parallelSpeedFactor) / 60;
  if (progress < 1) {
    return recalculate({
      ...stateWithParallelProgress,
      jobs: {
        ...stateWithParallelProgress.jobs,
        activeTask: { ...task, progress: round(progress, 8) },
        processingCarry: round(progress, 8),
      },
    });
  }
  next = stateWithParallelProgress;

  const moneyBeforeSettlement = next.resources.money;
  const sample = nextRandom(next.rngState);
  const memoryFailure = taskMetrics.memoryPressure > 1;
  const missingModel = taskMetrics.orderWarnings.includes("no model stage");
  const failed =
    memoryFailure || missingModel || sample.value > taskMetrics.reliability;
  const settlementFailureCause: JobSettlementFailureCause | null = failed
    ? missingModel
      ? "no-model-stage"
      : memoryFailure
        ? "memory-capacity-exceeded"
        : "malformed-output"
    : null;
  const isAutoTask = task.source === "auto";
  const grossPayout = failed ? 0 : task.lockedGrossQuote;
  const operatingCost = taskMetrics.operatingCost;
  const operatingCostPaid = round(
    Math.min(operatingCost, moneyBeforeSettlement + grossPayout),
    3,
  );
  const unpaidOperatingCost = round(operatingCost - operatingCostPaid, 3);
  const economicNet = round(grossPayout - operatingCost, 3);
  // Ledger settlement sentences are accounting disclosures: every term of the
  // equation stays fixed at three decimals, including a zero payout or floor.
  const settlementCurrency = (amount: number) => formatExactCurrency(amount);
  const signedSettlementCurrency = (amount: number) =>
    `${amount >= 0 ? "+" : "−"}${formatExactCurrency(Math.abs(amount))}`;
  const settlementLedgerEventId = allocateNextLedgerEvent(next)?.id;
  if (!settlementLedgerEventId) return state;
  const moneyAfter = round(
    Math.max(0, moneyBeforeSettlement + grossPayout - operatingCost),
    3,
  );
  next = {
    ...next,
    rngState: sample.state,
    resources: {
      ...next.resources,
      money: moneyAfter,
      reputation: Math.max(
        0,
        next.resources.reputation +
          (failed ? -0.03 : workload.rewardReputation),
      ),
    },
    jobs: {
      ...next.jobs,
      queued: Math.max(0, next.jobs.queued - 1),
      completed: next.jobs.completed + (failed ? 0 : 1),
      failed: next.jobs.failed + (failed ? 1 : 0),
      processingCarry: 0,
      activeTask: null,
      grossEarned: round(next.jobs.grossEarned + grossPayout, 3),
      operatingCostsPaid: round(
        next.jobs.operatingCostsPaid + operatingCostPaid,
        3,
      ),
    },
    autoJobs: (() => {
      const current = next.autoJobs ?? createInitialAutoJobsState();
      const manualCompleted =
        current.manualCompleted + (!isAutoTask && !failed ? 1 : 0);
      const completed = current.completed + (isAutoTask && !failed ? 1 : 0);
      const failedCount = current.failed + (isAutoTask && failed ? 1 : 0);
      const currentGate =
        manualCompleted >= AUTO_JOBS_UNLOCK_COMPLETED &&
        next.resources.reputation >= AUTO_JOBS_UNLOCK_REPUTATION;
      const earnedWatermark =
        current.unlocked &&
        current.unlockEarnedAtManualCompleted !== null &&
        current.unlockEarnedAtManualCompleted <= manualCompleted;
      const unlocked = currentGate || earnedWatermark;
      const justUnlocked = unlocked && !current.unlocked;
      return {
        ...current,
        unlocked,
        manualCompleted,
        unlockEarnedAtManualCompleted: unlocked
          ? (current.unlockEarnedAtManualCompleted ?? manualCompleted)
          : null,
        enabled: unlocked && (isAutoTask && failed ? false : current.enabled),
        completed,
        failed: failedCount,
        grossEarned: isAutoTask
          ? round(current.grossEarned + grossPayout, 3)
          : current.grossEarned,
        operatingCostsPaid: isAutoTask
          ? round(current.operatingCostsPaid + operatingCostPaid, 3)
          : current.operatingCostsPaid,
        netChange: isAutoTask
          ? round(current.netChange + grossPayout - operatingCostPaid, 3)
          : current.netChange,
        lastTaskId: isAutoTask ? task.id : current.lastTaskId,
        lastReason: !unlocked
          ? "Complete three successful jobs to unlock Auto Jobs."
          : justUnlocked
            ? "Auto Jobs unlocked; ready to turn on."
            : isAutoTask
              ? failed
                ? `Auto task failed; ${settlementCurrency(operatingCostPaid)} operating cost paid. Automation stopped.`
                : `Auto task completed for ${settlementCurrency(grossPayout)} gross; ${settlementCurrency(operatingCostPaid)} operating cost paid.`
              : current.lastReason,
        lastStopReason: !unlocked
          ? ("locked" as const)
          : justUnlocked
            ? ("disabled" as const)
            : isAutoTask && failed
              ? ("failed-task" as const)
              : isAutoTask && current.enabled
                ? ("running" as const)
                : current.lastStopReason === "locked"
                  ? ("disabled" as const)
                  : current.lastStopReason,
      };
    })(),
    failedModuleId: failed
      ? firstFailureModule(
          next,
          sample.value * (1 - taskMetrics.reliability + 0.001),
        )
      : null,
    firstSession:
      next.firstSession.step === "observe-settlement" &&
      next.firstSession.starterTaskId === task.id
        ? {
            ...next.firstSession,
            step: "buy-and-install",
            observedSettlementTaskId: task.id,
          }
        : next.firstSession,
    lastSettlement: {
      tick: next.tick,
      workloadId: task.workloadId,
      completed: failed ? 0 : 1,
      failed: failed ? 1 : 0,
      grossPayout,
      operatingCost,
      netChange: round(moneyAfter - moneyBeforeSettlement, 3),
      taskId: task.id,
      lockedGrossQuote: task.lockedGrossQuote,
      ledgerEventId: settlementLedgerEventId,
    },
  };

  if (breakthroughActive(next, "self-optimization") && !failed) {
    const currentBreakthroughs = normalizedBreakthroughState(next);
    const level =
      currentBreakthroughs.optimizationByWorkload[task.workloadId] ?? 0;
    next = {
      ...next,
      breakthroughs: {
        ...currentBreakthroughs,
        optimizationByWorkload: {
          ...currentBreakthroughs.optimizationByWorkload,
          [task.workloadId]: Math.min(5, level + 1),
        },
        lastEvent: `${workload.name} pattern retained at optimization level ${Math.min(5, level + 1)}.`,
        lastEventTick: next.tick,
      },
    };
  }
  if (breakthroughActive(next, "experimental-overclocking")) {
    const currentBreakthroughs = normalizedBreakthroughState(next);
    next = {
      ...next,
      breakthroughs: {
        ...currentBreakthroughs,
        overclockStress: round(
          clamp(
            currentBreakthroughs.overclockStress + (failed ? 2.5 : 0.6),
            0,
            100,
          ),
          3,
        ),
      },
    };
  }

  if (!failed) {
    const demand = demandFor(next, task.workloadId);
    const previousQuote = getWorkloadQuote(next, task.workloadId).grossQuote;
    next = {
      ...next,
      workloadDemand: next.workloadDemand.map((item) =>
        item.workloadId === task.workloadId
          ? {
              ...item,
              level: round(
                Math.max(0, demand.level - workload.saturationPerSuccess),
                6,
              ),
              previousQuote,
              successfulCompletions: item.successfulCompletions + 1,
            }
          : item,
      ),
    };
    next = appendEvent(next, {
      kind: "success",
      settlementTaskId: task.id,
      settlementWorkloadId: task.workloadId,
      settlementLockedGrossQuote: task.lockedGrossQuote,
      settlementGrossPayout: grossPayout,
      settlementOperatingCost: operatingCost,
      settlementOperatingCostPaid: operatingCostPaid,
      settlementNetChange: round(moneyAfter - moneyBeforeSettlement, 3),
      message: `${workload.name} task ${task.id} completed; ${settlementCurrency(task.lockedGrossQuote)} gross payout earned before operating cost (locked quote) − ${settlementCurrency(operatingCost)} configured actual cost = ${signedSettlementCurrency(economicNet)} net. ${unpaidOperatingCost > 0 ? `${settlementCurrency(operatingCostPaid)} was paid and ${settlementCurrency(unpaidOperatingCost)} remains unpaid because cash cannot go below ${settlementCurrency(0)}.` : "The configured cost was paid in full."} Future ${workload.name} demand is lower and recovers with simulated time.`,
      automationSource: isAutoTask ? "auto-jobs" : undefined,
    });
  } else {
    next = appendEvent(next, {
      kind: "failure",
      settlementTaskId: task.id,
      settlementFailureCause: settlementFailureCause ?? undefined,
      settlementWorkloadId: task.workloadId,
      settlementLockedGrossQuote: task.lockedGrossQuote,
      settlementGrossPayout: grossPayout,
      settlementOperatingCost: operatingCost,
      settlementOperatingCostPaid: operatingCostPaid,
      settlementNetChange: round(moneyAfter - moneyBeforeSettlement, 3),
      message: missingModel
        ? `${workload.name} task ${task.id} failed before delivery: no model stage produced an answer. Locked quote paid ${settlementCurrency(0)} gross; configured actual cost was ${settlementCurrency(operatingCost)}. ${unpaidOperatingCost > 0 ? `${settlementCurrency(operatingCostPaid)} was paid and ${settlementCurrency(unpaidOperatingCost)} remains unpaid because cash cannot go below ${settlementCurrency(0)}.` : "The configured cost was paid in full."}`
        : memoryFailure
          ? `${workload.name} task ${task.id} failed before delivery: memory capacity exceeded. Locked quote paid ${settlementCurrency(0)} gross; configured actual cost was ${settlementCurrency(operatingCost)}. ${unpaidOperatingCost > 0 ? `${settlementCurrency(operatingCostPaid)} was paid and ${settlementCurrency(unpaidOperatingCost)} remains unpaid because cash cannot go below ${settlementCurrency(0)}.` : "The configured cost was paid in full."}`
          : `${workload.name} task ${task.id} produced unstable output and was rejected. Locked quote paid ${settlementCurrency(0)} gross; configured actual cost was ${settlementCurrency(operatingCost)}. ${unpaidOperatingCost > 0 ? `${settlementCurrency(operatingCostPaid)} was paid and ${settlementCurrency(unpaidOperatingCost)} remains unpaid because cash cannot go below ${settlementCurrency(0)}.` : "The configured cost was paid in full."}`,
      directCause:
        settlementFailureCause === null
          ? undefined
          : JOB_SETTLEMENT_FAILURE_CAUSE_TEXT[settlementFailureCause],
      contributingCondition:
        taskMetrics.observability < 0.6
          ? "Low observability delayed isolation."
          : undefined,
      automationSource: isAutoTask ? "auto-jobs" : undefined,
    });
  }
  next = recordLatestSettlementPerformance(next);
  next = maybeApplyAutoUpgrade(
    next,
    round(moneyAfter - moneyBeforeSettlement, 3),
  );
  return recalculate(refreshWorkloadUnlocks(next));
}

export function tick(state: SimulationState, seconds: number): SimulationState {
  if (!isFiniteNumber(seconds)) return state;
  const normalizedState = normalizeAutomationState(state);
  if (normalizedState.career.runEnding) return normalizedState;
  const elapsed = clamp(seconds, 0, 60);
  if (elapsed === 0) return normalizedState;
  if (
    normalizedState.tick + Math.round(elapsed * 1000) >
    Number.MAX_SAFE_INTEGER
  )
    return normalizedState;
  let next = normalizedState;
  let remaining = elapsed;
  while (remaining > 0) {
    const quantum = Math.min(FIXED_TICK_SECONDS, remaining);
    next = advanceTickQuantum(next, quantum);
    remaining = round(remaining - quantum, 6);
  }
  next = refreshLaboratoryAccess(advanceHypeFear(next));
  next = maybeSpawnOpportunity(next);
  next = refreshPrestigeProgress(next);
  next = sealSimulationState(next);
  // See applyCommand: the freshly sealed digest is known-good at this point.
  return isStateStructurallyValid(next) ? next : state;
}

const metricNumbers = (metrics: PipelineMetrics): readonly number[] => [
  metrics.throughputPerMinute,
  metrics.latencySeconds,
  metrics.memoryUsed,
  metrics.memoryAvailable,
  metrics.memoryPressure,
  metrics.thermalLoad,
  metrics.thermalPressure,
  metrics.predictedQuality,
  metrics.observedQuality,
  metrics.reliability,
  metrics.observability,
  metrics.evaluationCoverage,
  metrics.operatingCost,
];

const isText = (value: unknown, maxLength: number): value is string =>
  typeof value === "string" && value.length <= maxLength;

const isEventKind = (value: unknown): value is LedgerEvent["kind"] =>
  EVENT_KINDS.includes(value as LedgerEvent["kind"]);

function isCausalEvidenceValid(value: unknown): value is CausalEvidence {
  if (typeof value !== "object" || value === null) return false;
  const evidence = value as CausalEvidence;
  const categories = [
    evidence.directCauses,
    evidence.contributingFactors,
    evidence.correlations,
    evidence.hypotheses,
    evidence.unknowns,
  ];
  return categories.every(
    (items) =>
      Array.isArray(items) &&
      items.length > 0 &&
      items.length <= 4 &&
      items.every((item) => isText(item, 400)) &&
      new Set(items).size === items.length,
  );
}

function isEvaluationStateShapeValid(value: unknown): value is EvaluationState {
  if (typeof value !== "object" || value === null) return false;
  const evaluation = value as EvaluationState;
  const warnings = evaluation.warnings;
  if (typeof warnings !== "object" || warnings === null) return false;
  const warningKeys: readonly EvaluationWarningKey[] = [
    "leakage",
    "reliability",
    "hardware",
    "tutorial",
  ];
  const finiteCounters = [
    evaluation.evaluationSpend,
    evaluation.publicEvaluations,
    evaluation.privateEvaluations,
    evaluation.reliabilityIncidents,
    evaluation.ignoredWarnings,
    evaluation.modelSwitches,
    evaluation.capitalCommitments,
    evaluation.hardwareDebt,
  ];
  return (
    (evaluation.publicScore === null ||
      (Number.isFinite(evaluation.publicScore) &&
        evaluation.publicScore >= 0 &&
        evaluation.publicScore <= 99)) &&
    PRIVATE_ASSESSMENTS.includes(evaluation.privateAssessment) &&
    Number.isFinite(evaluation.coverage) &&
    evaluation.coverage >= 0 &&
    evaluation.coverage <= 1 &&
    Number.isFinite(evaluation.leakageRisk) &&
    evaluation.leakageRisk >= 0 &&
    evaluation.leakageRisk <= 1 &&
    Number.isFinite(evaluation.distributionShiftRisk) &&
    evaluation.distributionShiftRisk >= 0 &&
    evaluation.distributionShiftRisk <= 8 &&
    finiteCounters.every(
      (item) =>
        Number.isFinite(item) && item >= 0 && item <= MAX_EVALUATION_SPEND,
    ) &&
    Number.isSafeInteger(evaluation.publicEvaluations) &&
    Number.isSafeInteger(evaluation.privateEvaluations) &&
    Number.isSafeInteger(evaluation.reliabilityIncidents) &&
    Number.isSafeInteger(evaluation.ignoredWarnings) &&
    Number.isSafeInteger(evaluation.modelSwitches) &&
    Number.isSafeInteger(evaluation.capitalCommitments) &&
    Object.keys(warnings).length === warningKeys.length &&
    warningKeys.every(
      (key) =>
        Number.isSafeInteger(warnings[key]) &&
        warnings[key] >= 0 &&
        warnings[key] <= MAX_EVALUATION_COUNTER,
    )
  );
}

function hasCoherentPrivateEvaluationEvidence(
  evaluation: EvaluationState,
): boolean {
  if (evaluation.privateEvaluations === 0)
    return (
      evaluation.coverage === 0 &&
      evaluation.evaluationSpend === 0 &&
      evaluation.privateAssessment === "not-run"
    );
  const expectedSpend = round(
    evaluation.privateEvaluations * PRIVATE_EVALUATION_COST,
    3,
  );
  const minimumCoverage = Math.min(
    1,
    round(
      evaluation.privateEvaluations * MIN_PRIVATE_EVALUATION_COVERAGE_GAIN,
      3,
    ),
  );
  const maximumCoverage = Math.min(
    1,
    round(
      evaluation.privateEvaluations * MAX_PRIVATE_EVALUATION_COVERAGE_GAIN,
      3,
    ),
  );
  return (
    evaluation.coverage >= minimumCoverage - 0.000_001 &&
    evaluation.coverage <= maximumCoverage + 0.000_001 &&
    Math.abs(evaluation.evaluationSpend - expectedSpend) < 0.000_001 &&
    evaluation.privateAssessment !== "not-run"
  );
}

function isEvaluationStateValid(value: unknown): value is EvaluationState {
  return (
    isEvaluationStateShapeValid(value) &&
    hasCoherentPrivateEvaluationEvidence(value)
  );
}

function evaluationStatesMatch(
  left: EvaluationState,
  right: EvaluationState,
): boolean {
  return (
    left.publicScore === right.publicScore &&
    left.privateAssessment === right.privateAssessment &&
    left.coverage === right.coverage &&
    left.evaluationSpend === right.evaluationSpend &&
    left.publicEvaluations === right.publicEvaluations &&
    left.privateEvaluations === right.privateEvaluations &&
    left.leakageRisk === right.leakageRisk &&
    left.distributionShiftRisk === right.distributionShiftRisk &&
    left.reliabilityIncidents === right.reliabilityIncidents &&
    left.ignoredWarnings === right.ignoredWarnings &&
    left.modelSwitches === right.modelSwitches &&
    left.capitalCommitments === right.capitalCommitments &&
    left.hardwareDebt === right.hardwareDebt &&
    left.warnings.leakage === right.warnings.leakage &&
    left.warnings.reliability === right.warnings.reliability &&
    left.warnings.hardware === right.warnings.hardware &&
    left.warnings.tutorial === right.warnings.tutorial
  );
}

function isCausalEvidenceSnapshotShapeValid(
  value: unknown,
): value is CausalEvidenceSnapshot {
  if (typeof value !== "object" || value === null) return false;
  const snapshot = value as CausalEvidenceSnapshot;
  return (
    Number.isSafeInteger(snapshot.eventSequence) &&
    snapshot.eventSequence >= 0 &&
    isEvaluationStateValid(snapshot.evaluation)
  );
}

function hasCoherentCausalEvidenceSnapshot(
  state: Pick<
    SimulationState,
    "career" | "causalEvidenceSnapshot" | "eventSequence"
  >,
): boolean {
  const snapshot = state.causalEvidenceSnapshot;
  return (
    isCausalEvidenceSnapshotShapeValid(snapshot) &&
    snapshot.eventSequence === state.eventSequence &&
    evaluationStatesMatch(snapshot.evaluation, state.career.evaluation)
  );
}

function isMetaProgressionCoreValid(value: unknown): value is MetaProgression {
  if (typeof value !== "object" || value === null) return false;
  const meta = value as MetaProgression;
  return (
    Array.isArray(meta.unlockedDiagnosticIds) &&
    meta.unlockedDiagnosticIds.length <= DIAGNOSTIC_UNLOCK_IDS.length &&
    meta.unlockedDiagnosticIds.every((id) =>
      DIAGNOSTIC_UNLOCK_IDS.includes(id),
    ) &&
    new Set(meta.unlockedDiagnosticIds).size ===
      meta.unlockedDiagnosticIds.length &&
    Array.isArray(meta.completedEndingIds) &&
    meta.completedEndingIds.length <= RUN_ENDING_IDS.length &&
    meta.completedEndingIds.every((id) => RUN_ENDING_IDS.includes(id)) &&
    new Set(meta.completedEndingIds).size === meta.completedEndingIds.length &&
    Number.isSafeInteger(meta.replayCount) &&
    meta.replayCount >= 0 &&
    meta.replayCount <= MAX_META_REPLAYS
  );
}

function isMetaProgressionValid(value: unknown): value is MetaProgression {
  return (
    isMetaProgressionCoreValid(value) &&
    (value.prestige === undefined || isPrestigeProgressValid(value.prestige)) &&
    (value.performance === undefined ||
      isPerformanceHistoryValid(value.performance)) &&
    (value.challenges === undefined ||
      isOptimizationChallengeStateValid(value.challenges))
  );
}

function normalizeMetaProgression(value: unknown): MetaProgression | null {
  if (!isMetaProgressionCoreValid(value)) return null;
  const meta = value as MetaProgression;
  // Performance is optional memory. A sealed save may contain a malformed
  // version of this rail while the playable state remains sound; discard only
  // that optional memory instead of dropping the whole run on restore.
  const normalizedPerformance =
    meta.performance === undefined
      ? undefined
      : isPerformanceHistoryValid(meta.performance)
        ? meta.performance
        : createInitialPerformanceHistory();
  const normalizedChallenges =
    meta.challenges === undefined
      ? undefined
      : isOptimizationChallengeStateValid(meta.challenges)
        ? meta.challenges
        : createInitialOptimizationChallenges();
  const normalizedMeta =
    normalizedPerformance === undefined
      ? normalizedChallenges === undefined
        ? meta
        : { ...meta, challenges: normalizedChallenges }
      : {
          ...meta,
          performance: normalizedPerformance,
          ...(normalizedChallenges === undefined
            ? {}
            : { challenges: normalizedChallenges }),
        };
  if (normalizedMeta.prestige === undefined) return normalizedMeta;
  return {
    ...normalizedMeta,
    prestige: isPrestigeProgressValid(normalizedMeta.prestige)
      ? normalizedMeta.prestige
      : createInitialPrestigeProgress(),
  };
}

function isRunEndingValid(
  value: unknown,
  ledger: readonly LedgerEvent[],
  tick: number,
): value is RunEnding | null {
  if (value === null) return true;
  if (typeof value !== "object") return false;
  const ending = value as RunEnding;
  const detail = RUN_ENDING_IDS.includes(ending.id)
    ? ENDING_DETAILS[ending.id]
    : undefined;
  const event = ledger.find((entry) => entry.id === ending.eventId);
  return (
    detail !== undefined &&
    ending.title === detail.title &&
    ending.outcome === detail.outcome &&
    ending.diagnosticUnlockId === detail.diagnosticUnlockId &&
    isText(ending.eventId, 128) &&
    ending.eventId.length > 0 &&
    Number.isSafeInteger(ending.reachedAtTick) &&
    ending.reachedAtTick >= 0 &&
    ending.reachedAtTick <= tick &&
    event !== undefined &&
    event.tick === ending.reachedAtTick &&
    event.causal !== undefined &&
    isCausalEvidenceValid(event.causal)
  );
}

function isMigrationMetadataValid(value: unknown): value is MigrationMetadata {
  if (typeof value !== "object" || value === null) return false;
  const migration = value as MigrationMetadata;
  return (
    Number.isSafeInteger(migration.sourceSchemaVersion) &&
    migration.sourceSchemaVersion >= 1 &&
    migration.sourceSchemaVersion <= SCHEMA_VERSION &&
    Array.isArray(migration.steps) &&
    migration.steps.length <= 8 &&
    migration.steps.every((step) => isText(step, 64) && step.length > 0) &&
    new Set(migration.steps).size === migration.steps.length
  );
}

function isIntegrityShapeValid(value: unknown): value is SaveIntegrity {
  if (typeof value !== "object" || value === null) return false;
  const integrity = value as SaveIntegrity;
  return (
    integrity.algorithm === SAVE_INTEGRITY_ALGORITHM &&
    typeof integrity.digest === "string" &&
    /^[0-9a-f]{8}$/.test(integrity.digest)
  );
}

const OFFLINE_AUTOMATION_HOURS_EPSILON = 0.005_001;
const OFFLINE_AUTOMATION_ACCOUNTING_EPSILON = 0.001_001;

function isOfflineAutomationReportValid(
  value: unknown,
  stateTick?: number,
): value is OfflineAutomationReport {
  if (typeof value !== "object" || value === null) return false;
  const report = value as OfflineAutomationReport;
  const expectedAppliedHours =
    Number.isSafeInteger(report.startTick) &&
    Number.isSafeInteger(report.endTick)
      ? round(
          ((report.endTick - report.startTick) * SIMULATION_TIME_SCALE) /
            3_600_000,
          2,
        )
      : Number.NaN;
  const stateTimingValid =
    stateTick === undefined ||
    (Number.isSafeInteger(stateTick) &&
      report.startTick <= stateTick &&
      report.endTick <= stateTick);
  const internalTimingValid =
    Number.isFinite(expectedAppliedHours) &&
    Math.abs(expectedAppliedHours - report.appliedHours) <=
      OFFLINE_AUTOMATION_HOURS_EPSILON;
  const componentSpend =
    report.operatingCost + report.switchingCost + report.upgradeSpend;
  return (
    [
      report.requestedHours,
      report.appliedHours,
      report.gross,
      report.operatingCost,
      report.switchingCost,
      report.upgradeSpend,
      report.totalSpend,
      report.startTick,
      report.endTick,
    ].every((item) => Number.isFinite(item) && item >= 0) &&
    report.requestedHours <= MAX_OFFLINE_AUTOMATION_HOURS &&
    report.appliedHours <= MAX_OFFLINE_AUTOMATION_HOURS &&
    report.appliedHours <=
      report.requestedHours + OFFLINE_AUTOMATION_HOURS_EPSILON &&
    Number.isSafeInteger(report.startTick) &&
    Number.isSafeInteger(report.endTick) &&
    report.endTick >= report.startTick &&
    stateTimingValid &&
    internalTimingValid &&
    Math.abs(report.totalSpend - round(componentSpend, 3)) <=
      OFFLINE_AUTOMATION_ACCOUNTING_EPSILON &&
    report.totalSpend <= MAX_OFFLINE_AUTOMATION_SPEND &&
    Number.isSafeInteger(report.completedJobs) &&
    report.completedJobs >= 0 &&
    Number.isSafeInteger(report.failedJobs) &&
    report.failedJobs >= 0 &&
    Array.isArray(report.deferredDecisions) &&
    report.deferredDecisions.length <= 8 &&
    report.deferredDecisions.every((item) => isText(item, 180)) &&
    Array.isArray(report.incidents) &&
    report.incidents.length <= 8 &&
    report.incidents.every((item) => isText(item, 180)) &&
    Array.isArray(report.newEvidence) &&
    report.newEvidence.length <= 8 &&
    report.newEvidence.every((item) => isText(item, 180)) &&
    Array.isArray(report.policyActions) &&
    report.policyActions.length <= 8 &&
    report.policyActions.every((item) => isText(item, 180)) &&
    isText(report.stoppedReason, 180)
  );
}

function isOfflineAutomationReportAccountingValid(
  report: OfflineAutomationReport,
  policy: OfflineAutomation,
  state: SimulationState,
): boolean {
  const autoJobs = state.autoJobs;
  const autoRouting = state.autoRouting;
  const autoUpgrades = state.autoUpgrades;
  const availableSwitchingCost = Math.min(
    autoJobs?.switchingCostsPaid ?? 0,
    autoRouting?.switchingCostsPaid ?? 0,
  );
  return (
    report.completedJobs <= state.jobs.completed &&
    report.failedJobs <= state.jobs.failed &&
    report.completedJobs + report.failedJobs <=
      (autoJobs?.accepted ?? 0) + OFFLINE_AUTOMATION_ACCOUNTING_EPSILON &&
    report.gross <=
      (autoJobs?.grossEarned ?? 0) + OFFLINE_AUTOMATION_ACCOUNTING_EPSILON &&
    report.operatingCost <=
      (autoJobs?.operatingCostsPaid ?? 0) +
        OFFLINE_AUTOMATION_ACCOUNTING_EPSILON &&
    report.switchingCost <=
      availableSwitchingCost + OFFLINE_AUTOMATION_ACCOUNTING_EPSILON &&
    report.upgradeSpend <=
      (autoUpgrades?.spent ?? 0) + OFFLINE_AUTOMATION_ACCOUNTING_EPSILON &&
    report.totalSpend <=
      policy.totalSpend + OFFLINE_AUTOMATION_ACCOUNTING_EPSILON
  );
}

function isOfflineAutomationValid(
  value: unknown,
  state?: SimulationState,
): value is OfflineAutomation {
  if (typeof value !== "object" || value === null) return false;
  const policy = value as OfflineAutomation;
  const cumulativeHoursValid =
    state === undefined ||
    policy.totalAppliedHours <=
      (state.tick * SIMULATION_TIME_SCALE) / 3_600_000 +
        OFFLINE_AUTOMATION_HOURS_EPSILON;
  const durableSpend = state
    ? round(
        (state.autoJobs?.operatingCostsPaid ?? 0) +
          (state.autoJobs?.switchingCostsPaid ?? 0) +
          (state.autoUpgrades?.spent ?? 0),
        3,
      )
    : Number.POSITIVE_INFINITY;
  const cumulativeSpendValid =
    policy.totalSpend <= durableSpend + OFFLINE_AUTOMATION_ACCOUNTING_EPSILON;
  const reportValid =
    policy.lastReport === null
      ? policy.totalAppliedHours <= OFFLINE_AUTOMATION_HOURS_EPSILON &&
        policy.totalSpend <= OFFLINE_AUTOMATION_ACCOUNTING_EPSILON
      : isOfflineAutomationReportValid(policy.lastReport, state?.tick) &&
        policy.totalAppliedHours + OFFLINE_AUTOMATION_HOURS_EPSILON >=
          policy.lastReport.appliedHours &&
        policy.totalSpend + OFFLINE_AUTOMATION_ACCOUNTING_EPSILON >=
          policy.lastReport.totalSpend &&
        (state === undefined ||
          isOfflineAutomationReportAccountingValid(
            policy.lastReport,
            policy,
            state,
          ));
  return (
    typeof policy.enabled === "boolean" &&
    Number.isFinite(policy.maxHours) &&
    policy.maxHours >= 0 &&
    policy.maxHours <= MAX_OFFLINE_AUTOMATION_HOURS &&
    isQuarterHour(policy.maxHours) &&
    Number.isFinite(policy.spendingCap) &&
    policy.spendingCap >= 0 &&
    policy.spendingCap <= MAX_OFFLINE_AUTOMATION_SPEND &&
    Number.isSafeInteger(policy.maxRetries) &&
    policy.maxRetries >= 0 &&
    policy.maxRetries <= MAX_OFFLINE_AUTOMATION_RETRIES &&
    Number.isFinite(policy.maxRisk) &&
    policy.maxRisk >= 0 &&
    policy.maxRisk <= 1 &&
    Number.isFinite(policy.minEvaluationCoverage) &&
    policy.minEvaluationCoverage >= 0 &&
    policy.minEvaluationCoverage <= 1 &&
    Number.isFinite(policy.reserveCash) &&
    policy.reserveCash >= 0 &&
    policy.reserveCash <= 1000 &&
    Number.isFinite(policy.totalAppliedHours) &&
    policy.totalAppliedHours >= 0 &&
    Number.isFinite(policy.totalSpend) &&
    policy.totalSpend >= 0 &&
    cumulativeHoursValid &&
    cumulativeSpendValid &&
    reportValid
  );
}

function isCareerStateValid(
  value: unknown,
  ownerState?: SimulationState,
): value is CareerState {
  if (typeof value !== "object" || value === null) return false;
  const career = value as CareerState;
  try {
    const schedule = career.schedule;
    const allocations = schedule.allocations;
    const allocationKeys = Object.keys(allocations);
    const allocationTotal = CAREER_ROUTES.reduce(
      (total, route) => total + allocations[route],
      0,
    );
    const nonnegative = [
      career.savings,
      career.electricityCostsIncurred,
      career.operatingCostsIncurred,
      career.costsPaid,
      career.unpaidCosts,
      career.freelanceHours,
      career.freelanceGross,
      career.competition.progress,
      career.competition.bestScore,
      career.competition.overfitRisk,
      career.competition.lifetimePrizeMoney,
      career.product.buildProgress,
      career.product.serviceDebt,
      career.product.lifetimeRevenue,
      career.product.maintenanceHours,
    ];
    const report = career.offlinePolicy.lastReport;
    const reportValid =
      report === null ||
      (typeof report === "object" &&
        report.route === "freelance" &&
        [
          report.requestedHours,
          report.appliedHours,
          report.gross,
          report.configuredCost,
        ].every((number) => Number.isFinite(number) && number >= 0) &&
        report.appliedHours <= EVENING_HOURS &&
        isText(report.stoppedReason, 160));
    const offlineAutomation =
      career.offlineAutomation === undefined
        ? createInitialOfflineAutomation()
        : career.offlineAutomation;
    return (
      Number.isSafeInteger(schedule.day) &&
      schedule.day >= 1 &&
      schedule.hoursAvailable === EVENING_HOURS &&
      Number.isFinite(schedule.hoursRemaining) &&
      schedule.hoursRemaining >= 0 &&
      schedule.hoursRemaining <= EVENING_HOURS &&
      Number.isSafeInteger(schedule.completedEvenings) &&
      schedule.completedEvenings >= 0 &&
      allocationKeys.length === CAREER_ROUTES.length &&
      CAREER_ROUTES.every(
        (route) =>
          Number.isFinite(allocations[route]) &&
          allocations[route] >= 0 &&
          allocations[route] <= EVENING_HOURS &&
          isQuarterHour(allocations[route]),
      ) &&
      allocationTotal <= EVENING_HOURS + 0.000_001 &&
      Math.abs(schedule.hoursRemaining - (EVENING_HOURS - allocationTotal)) <
        0.000_001 &&
      nonnegative.every((number) => Number.isFinite(number) && number >= 0) &&
      career.competition.id === "bedroom-benchmark-cup" &&
      isText(career.competition.name, 80) &&
      Number.isSafeInteger(career.competition.submissions) &&
      career.competition.submissions >= 0 &&
      typeof career.competition.prizeClaimed === "boolean" &&
      career.product.id === "deskflow-local" &&
      isText(career.product.name, 80) &&
      typeof career.product.released === "boolean" &&
      Number.isSafeInteger(career.product.releases) &&
      career.product.releases >= 0 &&
      Array.isArray(career.unlockedModelTierIds) &&
      career.unlockedModelTierIds.includes(localModelTiers[0]!.id) &&
      career.unlockedModelTierIds.every((id) => findLocalModelTier(id)) &&
      new Set(career.unlockedModelTierIds).size ===
        career.unlockedModelTierIds.length &&
      career.unlockedModelTierIds.includes(career.activeModelTierId) &&
      QUANTIZATION_PROFILES.includes(career.quantization) &&
      typeof career.offlinePolicy.enabled === "boolean" &&
      career.offlinePolicy.route === "freelance" &&
      Number.isFinite(career.offlinePolicy.maxHours) &&
      career.offlinePolicy.maxHours >= 0 &&
      career.offlinePolicy.maxHours <= MAX_OFFLINE_HOURS &&
      isQuarterHour(career.offlinePolicy.maxHours) &&
      Number.isFinite(career.offlinePolicy.maxElectricityCost) &&
      career.offlinePolicy.maxElectricityCost >= 0 &&
      career.offlinePolicy.maxElectricityCost <= 5 &&
      Number.isFinite(career.offlinePolicy.maxOperatingCost) &&
      career.offlinePolicy.maxOperatingCost >= 0 &&
      career.offlinePolicy.maxOperatingCost <= 5 &&
      Number.isFinite(career.offlinePolicy.minReliability) &&
      career.offlinePolicy.minReliability >= 0.7 &&
      career.offlinePolicy.minReliability <= 0.999 &&
      reportValid &&
      isOfflineAutomationValid(offlineAutomation, ownerState) &&
      typeof career.exitAchieved === "boolean" &&
      (!career.exitAchieved || careerExitSatisfied(career)) &&
      isEvaluationStateValid(career.evaluation) &&
      (career.specialization === undefined ||
        career.specialization === null ||
        (isCareerSpecializationId(career.specialization) &&
          schedule.completedEvenings >= 3)) &&
      (career.runEnding === null ||
        (typeof career.runEnding === "object" && career.runEnding !== null))
    );
  } catch {
    return false;
  }
}

function areMetricsValid(value: unknown): value is PipelineMetrics {
  if (typeof value !== "object" || value === null) return false;
  const metrics = value as PipelineMetrics;
  return (
    metricNumbers(metrics).every(
      (number) => Number.isFinite(number) && number >= 0,
    ) &&
    metrics.predictedQuality <= 99 &&
    metrics.observedQuality <= 99 &&
    metrics.reliability <= 1 &&
    metrics.observability <= 1 &&
    metrics.evaluationCoverage <= 1 &&
    BOTTLENECKS.includes(
      metrics.dominantBottleneck as (typeof BOTTLENECKS)[number],
    ) &&
    findSlot(metrics.bottleneckSlotId) !== undefined &&
    Array.isArray(metrics.orderWarnings) &&
    metrics.orderWarnings.length <= slots.length &&
    metrics.orderWarnings.every((warning) => isText(warning, 200))
  );
}

function isQueuedTaskValid(value: unknown, tick: number): value is QueuedTask {
  if (typeof value !== "object" || value === null) return false;
  const task = value as QueuedTask;
  // A secondary lane may be returned to the waiting rail during malformed
  // Breakthrough recovery. Its partial progress is retained and promoted
  // later; ordinary newly queued tasks still start at zero.
  return (
    isText(task.id, 128) &&
    task.id.length > 0 &&
    findWorkload(task.workloadId) !== undefined &&
    Number.isFinite(task.lockedGrossQuote) &&
    task.lockedGrossQuote >= 0 &&
    task.lockedGrossQuote <= getWorkload(task.workloadId).rewardMoney &&
    Number.isSafeInteger(task.acceptedAtTick) &&
    task.acceptedAtTick >= 0 &&
    task.acceptedAtTick <= tick &&
    Number.isFinite(task.progress) &&
    task.progress >= 0 &&
    task.progress < 1 &&
    (task.source === undefined ||
      task.source === "manual" ||
      task.source === "auto")
  );
}

function isSettlementLedgerPayloadValid(event: LedgerEvent): boolean {
  const fields = [
    event.settlementWorkloadId,
    event.settlementLockedGrossQuote,
    event.settlementGrossPayout,
    event.settlementOperatingCost,
    event.settlementOperatingCostPaid,
    event.settlementNetChange,
  ];
  if (fields.every((field) => field === undefined)) return true;
  if (
    event.settlementTaskId === undefined ||
    fields.some((field) => field === undefined) ||
    event.kind === "info" ||
    event.kind === "warning"
  )
    return false;
  const workloadId = event.settlementWorkloadId;
  const lockedGrossQuote = event.settlementLockedGrossQuote;
  const grossPayout = event.settlementGrossPayout;
  const operatingCost = event.settlementOperatingCost;
  const operatingCostPaid = event.settlementOperatingCostPaid;
  const netChange = event.settlementNetChange;
  const workload = findWorkload(workloadId);
  return (
    workload !== undefined &&
    workloadId !== undefined &&
    lockedGrossQuote !== undefined &&
    grossPayout !== undefined &&
    operatingCost !== undefined &&
    operatingCostPaid !== undefined &&
    netChange !== undefined &&
    Number.isFinite(lockedGrossQuote) &&
    lockedGrossQuote >= 0 &&
    lockedGrossQuote <= workload.rewardMoney &&
    Number.isFinite(grossPayout) &&
    grossPayout >= 0 &&
    grossPayout <= lockedGrossQuote &&
    Number.isFinite(operatingCost) &&
    operatingCost >= 0 &&
    Number.isFinite(operatingCostPaid) &&
    operatingCostPaid >= 0 &&
    operatingCostPaid <= operatingCost &&
    Number.isFinite(netChange)
  );
}

function isCapitalPurchaseLedgerPayloadValid(event: LedgerEvent): boolean {
  const fields = [
    event.capitalPurchaseId,
    event.capitalPurchaseType,
    event.capitalPurchaseCost,
  ];
  if (
    event.capitalPurchaseSource !== undefined &&
    event.capitalPurchaseSource !== AUTO_UPGRADE_PURCHASE_PROVENANCE
  )
    return false;
  if (fields.every((field) => field === undefined))
    return event.capitalPurchaseSource === undefined;
  return (
    fields.every((field) => field !== undefined) &&
    Number.isFinite(event.capitalPurchaseCost) &&
    isCapitalPurchaseLedgerEvidence(event)
  );
}

function isExpansionActivationLedgerPayloadValid(event: LedgerEvent): boolean {
  if (event.expansionActivationId === undefined) return true;
  const item = findPipelineExpansion(event.expansionActivationId);
  return (
    event.kind === "success" &&
    item !== undefined &&
    event.message === expansionActivationLedgerMessage(item.id)
  );
}

function isModuleTopologyLedgerPayloadValid(event: LedgerEvent): boolean {
  const placementFields = [
    event.modulePlacementId,
    event.modulePlacementSlotId,
    event.modulePlacementFromSlotId,
  ];
  const removalFields = [event.moduleRemovalId, event.moduleRemovalSlotId];
  if (
    placementFields.every((field) => field === undefined) &&
    removalFields.every((field) => field === undefined)
  )
    return true;
  const hasPlacement = placementFields.some((field) => field !== undefined);
  const hasRemoval = removalFields.some((field) => field !== undefined);
  if (
    event.kind !== "info" ||
    (event.modulePlacementId === undefined) !==
      (event.modulePlacementSlotId === undefined) ||
    (event.moduleRemovalId === undefined) !==
      (event.moduleRemovalSlotId === undefined) ||
    (hasPlacement && hasRemoval)
  )
    return false;
  if (event.modulePlacementId !== undefined) {
    const module = findModule(event.modulePlacementId);
    const slot =
      event.modulePlacementSlotId === undefined
        ? undefined
        : findSlot(event.modulePlacementSlotId);
    const fromSlot =
      event.modulePlacementFromSlotId === undefined
        ? undefined
        : findSlot(event.modulePlacementFromSlotId);
    return (
      module !== undefined &&
      slot !== undefined &&
      module.slotTypes.includes(slot.type) &&
      (fromSlot === undefined || fromSlot.id !== slot.id) &&
      event.message.startsWith(`${module.name} equipped in ${slot.name}.`)
    );
  }
  const module =
    event.moduleRemovalId === undefined
      ? undefined
      : findModule(event.moduleRemovalId);
  const slot =
    event.moduleRemovalSlotId === undefined
      ? undefined
      : findSlot(event.moduleRemovalSlotId);
  return (
    module !== undefined &&
    slot !== undefined &&
    event.message.startsWith(
      `${module.name} removed from ${slot.name}; the empty position is bypassed`,
    )
  );
}

function isQueueLedgerPayloadValid(event: LedgerEvent): boolean {
  const ids = event.queuedTaskIds;
  const workloadIds = event.queuedTaskWorkloadIds;
  const quotes = event.queuedTaskQuotes;
  if (ids === undefined && workloadIds === undefined && quotes === undefined)
    return true;
  return (
    event.kind === "info" &&
    Array.isArray(ids) &&
    Array.isArray(workloadIds) &&
    Array.isArray(quotes) &&
    ids.length > 0 &&
    ids.length <= MAX_QUEUED_TASKS &&
    ids.length === workloadIds.length &&
    ids.length === quotes.length &&
    ids.every((id) => isText(id, 128) && id.length > 0) &&
    new Set(ids).size === ids.length &&
    workloadIds.every((id) => findWorkload(id) !== undefined) &&
    quotes.every((quote) => Number.isFinite(quote) && quote >= 0)
  );
}

function isAutomationLedgerPayloadValid(event: LedgerEvent): boolean {
  if (event.automationSource === undefined) return true;
  return (
    event.automationSource === "auto-jobs" &&
    event.settlementTaskId !== undefined &&
    (event.kind === "success" || event.kind === "failure")
  );
}

function isAutoRoutingLedgerPayloadValid(event: LedgerEvent): boolean {
  const fields = [
    event.routingPresetId,
    event.routingAction,
    event.routingStrategy,
    event.routingSwitchCost,
    event.routingSetupDelaySeconds,
  ];
  if (fields.every((field) => field === undefined)) return true;
  return (
    event.kind === "info" &&
    isText(event.routingPresetId, 64) &&
    event.routingAction === "switch" &&
    ["profit-per-hour", "reliability", "resource-use"].includes(
      event.routingStrategy as string,
    ) &&
    event.routingSwitchCost === AUTO_ROUTING_SWITCH_COST &&
    event.routingSetupDelaySeconds === AUTO_ROUTING_SETUP_DELAY_SECONDS &&
    event.message.startsWith("Auto Routing switched to ")
  );
}

function longProjectAssetProvenanceValid(state: SimulationState): boolean {
  const earned = new Set<string>();
  for (const record of state.longProjects?.records ?? []) {
    if (record.status === "completed" && record.rewardId)
      earned.add(record.rewardId);
  }
  const rewardModules = state.ownedModuleIds.filter(
    (id) => findModule(id)?.projectRewardOnly === true,
  );
  return (
    rewardModules.every((id) => earned.has(id)) &&
    (!state.laboratory.machines.some(
      (machine) => machine.id === "enterprise-node",
    ) ||
      earned.has("enterprise-node"))
  );
}

function isStateStructurallyValid(value: unknown): value is SimulationState {
  if (typeof value !== "object" || value === null) return false;
  const state = value as SimulationState;
  try {
    const nonnegativeNumbers = [
      state.resources.money,
      state.resources.timeHours,
      state.resources.electricityKwh,
      state.resources.reputation,
      state.jobs.processingCarry,
      state.jobs.grossEarned,
      state.jobs.operatingCostsPaid,
    ];
    const nonnegativeIntegers = [
      state.tick,
      state.jobs.queued,
      state.jobs.completed,
      state.jobs.failed,
      state.eventSequence,
    ];
    const eventIds = state.ledger.map((event) => event.id);
    const hardwareIds = hardware.map((item) => item.id);
    const moduleIds = modules.map((item) => item.id);
    const expansionIds = pipelineExpansions.map((item) => item.id);
    const workloadIds = workloads.map((item) => item.id);
    const expectedSlots = state.activeExpansionId ? slots : starterSlots;
    const taskIds = [
      ...(state.jobs.activeTask ? [state.jobs.activeTask.id] : []),
      ...(state.jobs.parallelTask ? [state.jobs.parallelTask.id] : []),
      ...state.jobs.waitingTasks.map((task) => task.id),
    ];
    return (
      state.schemaVersion === SCHEMA_VERSION &&
      state.contentVersion === CONTENT_VERSION &&
      isMigrationMetadataValid(state.migration) &&
      isIntegrityShapeValid(state.integrity) &&
      (state.causalEvidenceSnapshot === undefined ||
        isCausalEvidenceSnapshotShapeValid(state.causalEvidenceSnapshot)) &&
      Number.isInteger(state.seed) &&
      state.seed > 0 &&
      state.seed <= 0xffff_ffff &&
      Number.isInteger(state.rngState) &&
      state.rngState > 0 &&
      state.rngState <= 0xffff_ffff &&
      Array.isArray(state.ownedHardwareIds) &&
      state.ownedHardwareIds.length > 0 &&
      state.ownedHardwareIds.every(
        (id) => typeof id === "string" && hardwareIds.includes(id),
      ) &&
      new Set(state.ownedHardwareIds).size === state.ownedHardwareIds.length &&
      typeof state.hardwareId === "string" &&
      state.ownedHardwareIds.includes(state.hardwareId) &&
      Array.isArray(state.ownedModuleIds) &&
      starterModuleIds.every((id) => state.ownedModuleIds.includes(id)) &&
      state.ownedModuleIds.every(
        (id) => typeof id === "string" && moduleIds.includes(id),
      ) &&
      new Set(state.ownedModuleIds).size === state.ownedModuleIds.length &&
      Array.isArray(state.ownedExpansionIds) &&
      state.ownedExpansionIds.every(
        (id) => typeof id === "string" && expansionIds.includes(id),
      ) &&
      new Set(state.ownedExpansionIds).size ===
        state.ownedExpansionIds.length &&
      (state.activeExpansionId === null ||
        (typeof state.activeExpansionId === "string" &&
          state.ownedExpansionIds.includes(state.activeExpansionId))) &&
      Array.isArray(state.unlockedWorkloadIds) &&
      state.unlockedWorkloadIds.length >= 4 &&
      state.unlockedWorkloadIds.every(
        (id) => typeof id === "string" && workloadIds.includes(id),
      ) &&
      new Set(state.unlockedWorkloadIds).size ===
        state.unlockedWorkloadIds.length &&
      workloads
        .filter(
          (workload) =>
            workload.unlock.completedJobs === 0 &&
            workload.unlock.reputation === 0 &&
            !workload.unlock.hardwareId &&
            !workload.unlock.expansionId,
        )
        .every((workload) => state.unlockedWorkloadIds.includes(workload.id)) &&
      Array.isArray(state.workloadDemand) &&
      state.workloadDemand.length === workloads.length &&
      workloads.every((workload) =>
        state.workloadDemand.some(
          (demand) => demand.workloadId === workload.id,
        ),
      ) &&
      state.workloadDemand.every(
        (demand) =>
          workloadIds.includes(demand.workloadId) &&
          Number.isFinite(demand.level) &&
          demand.level >= 0 &&
          demand.level <= 1 &&
          Number.isFinite(demand.previousQuote) &&
          demand.previousQuote >= 0 &&
          demand.previousQuote <= getWorkload(demand.workloadId).rewardMoney &&
          Number.isSafeInteger(demand.successfulCompletions) &&
          demand.successfulCompletions >= 0,
      ) &&
      typeof state.workloadId === "string" &&
      state.unlockedWorkloadIds.includes(state.workloadId) &&
      typeof state.branchEnabled === "boolean" &&
      nonnegativeNumbers.every(
        (value) => Number.isFinite(value) && value >= 0,
      ) &&
      isCareerStateValid(state.career, state) &&
      isMetaProgressionValid(state.meta) &&
      isResearchStateShapeValid(state.research, state.tick) &&
      isHypeFearStateShapeValid(state.hypeFear, state.tick) &&
      isLaboratoryStateShapeValid(state.laboratory, state.tick) &&
      (state.longProjects === undefined ||
        isLongProjectStateShapeValid(state.longProjects, state.tick)) &&
      (state.longProjects === undefined ||
        state.longProjects.records.every((record) => {
          const rewardOwned =
            record.rewardId === null
              ? false
              : record.rewardId === "lab-capacity-4"
                ? state.laboratory.pipelineCapacity === 4
                : record.rewardId === "enterprise-node"
                  ? state.laboratory.machines.some(
                      (machine) => machine.id === "enterprise-node",
                    )
                  : longProjectRewardIsModule(record.rewardId)
                    ? state.ownedModuleIds.includes(record.rewardId)
                    : false;
          return (
            (record.status !== "completed" || rewardOwned) &&
            record.lastCreditedEvening <=
              state.career.schedule.completedEvenings &&
            (record.status === "available" ||
              (findLongProject(record.id)?.prerequisite(state) ?? false))
          );
        })) &&
      longProjectAssetProvenanceValid(state) &&
      ((state.laboratory.pipelineCapacity ?? 3) < 4 ||
        state.longProjects?.records.some(
          (record) =>
            record.status === "completed" &&
            record.rewardId === "lab-capacity-4",
        ) === true) &&
      state.laboratory.pipelines.every(
        (pipeline) =>
          pipeline.id !== "continuity" ||
          (state.laboratory.pipelineCapacity ?? 3) === 4,
      ) &&
      isOpportunityStateShapeValid(state.opportunities, state.tick) &&
      (state.relationships === undefined ||
        isRelationshipStateShapeValid(state.relationships, state.tick)) &&
      (state.autoJobs === undefined ||
        (isAutoJobsStateValid(state.autoJobs) &&
          isAutoJobsStateConsistent(state))) &&
      (state.autoRouting === undefined ||
        (isAutoRoutingStateValid(state.autoRouting) &&
          isAutoRoutingStateConsistent(state))) &&
      (state.autoUpgrades === undefined ||
        (isAutoUpgradesStateValid(state.autoUpgrades) &&
          isAutoUpgradesStateConsistent(state))) &&
      (state.breakthroughs === undefined ||
        (isBreakthroughStateValid(state.breakthroughs) &&
          state.breakthroughs.activeIds.every((id) =>
            state.breakthroughs!.discoveredIds.includes(id),
          ) &&
          (state.breakthroughs.lastEventTick === null ||
            state.breakthroughs.lastEventTick <= state.tick))) &&
      nonnegativeIntegers.every(
        (value) => Number.isSafeInteger(value) && value >= 0,
      ) &&
      Number.isInteger(state.computeAllocation) &&
      state.computeAllocation >= 25 &&
      state.computeAllocation <= 100 &&
      Number.isInteger(state.memoryReserve) &&
      state.memoryReserve >= 0 &&
      state.memoryReserve <= 30 &&
      state.jobs.queued <= 99 &&
      state.jobs.processingCarry < 1 &&
      typeof state.jobs.paused === "boolean" &&
      Array.isArray(state.jobs.waitingTasks) &&
      state.jobs.waitingTasks.every((task) =>
        isQueuedTaskValid(task, state.tick),
      ) &&
      (state.jobs.activeTask === null ||
        isQueuedTaskValid(state.jobs.activeTask, state.tick)) &&
      (state.jobs.parallelTask === undefined ||
        state.jobs.parallelTask === null ||
        isQueuedTaskValid(state.jobs.parallelTask, state.tick)) &&
      state.jobs.queued ===
        state.jobs.waitingTasks.length +
          (state.jobs.activeTask ? 1 : 0) +
          (state.jobs.parallelTask ? 1 : 0) &&
      state.jobs.processingCarry === (state.jobs.activeTask?.progress ?? 0) &&
      hasCoherentFirstSessionProgress(state) &&
      Number.isSafeInteger(state.jobs.nextTaskSequence) &&
      state.jobs.nextTaskSequence >= 1 &&
      new Set(taskIds).size === taskIds.length &&
      (state.baselineLabel === null || isText(state.baselineLabel, 64)) &&
      (state.failedModuleId === null ||
        (typeof state.failedModuleId === "string" &&
          findModule(state.failedModuleId) !== undefined)) &&
      isText(state.lastWarning, 800) &&
      (state.lastUpgradeNotice === null ||
        (isText(state.lastUpgradeNotice.message, 800) &&
          isEventKind(state.lastUpgradeNotice.kind))) &&
      (state.lastSettlement === null ||
        (Number.isSafeInteger(state.lastSettlement.tick) &&
          state.lastSettlement.tick >= 0 &&
          state.lastSettlement.tick <= state.tick &&
          workloads.some(
            (workload) => workload.id === state.lastSettlement?.workloadId,
          ) &&
          Number.isSafeInteger(state.lastSettlement.completed) &&
          state.lastSettlement.completed >= 0 &&
          Number.isSafeInteger(state.lastSettlement.failed) &&
          state.lastSettlement.failed >= 0 &&
          [
            state.lastSettlement.grossPayout,
            state.lastSettlement.operatingCost,
            state.lastSettlement.netChange,
          ].every(Number.isFinite) &&
          state.lastSettlement.grossPayout >= 0 &&
          state.lastSettlement.operatingCost >= 0)) &&
      (state.lastSettlement === null ||
        (isText(state.lastSettlement.taskId, 128) &&
          state.lastSettlement.taskId.length > 0 &&
          (state.lastSettlement.ledgerEventId === undefined ||
            (isText(state.lastSettlement.ledgerEventId, 128) &&
              state.lastSettlement.ledgerEventId.length > 0)) &&
          Number.isFinite(state.lastSettlement.lockedGrossQuote) &&
          state.lastSettlement.lockedGrossQuote >= 0 &&
          state.lastSettlement.lockedGrossQuote <=
            getWorkload(state.lastSettlement.workloadId).rewardMoney)) &&
      areMetricsValid(state.metrics) &&
      (state.baselineMetrics === null ||
        areMetricsValid(state.baselineMetrics)) &&
      Array.isArray(state.slots) &&
      state.slots.length === expectedSlots.length &&
      expectedSlots.every((slot) =>
        state.slots.some((current) => current.slotId === slot.id),
      ) &&
      state.slots.every((slotState) => {
        if (typeof slotState.slotId !== "string") return false;
        const slot = findSlot(slotState.slotId);
        if (!slot || !expectedSlots.some((item) => item.id === slot.id))
          return false;
        if (slotState.moduleId === null) return slot.type === "process";
        if (typeof slotState.moduleId !== "string") return false;
        const module = findModule(slotState.moduleId);
        return (
          module !== undefined &&
          state.ownedModuleIds.includes(module.id) &&
          module.slotTypes.includes(slot.type)
        );
      }) &&
      new Set(
        state.slots.flatMap((slot) =>
          slot.moduleId === null ? [] : [slot.moduleId],
        ),
      ).size === state.slots.filter((slot) => slot.moduleId !== null).length &&
      state.ledger.length <= MAX_LEDGER_EVENTS &&
      state.ledger.every(
        (event) =>
          isText(event.id, 128) &&
          event.id.length > 0 &&
          Number.isSafeInteger(event.tick) &&
          event.tick >= 0 &&
          event.tick <= state.tick &&
          isEventKind(event.kind) &&
          isText(event.message, 800) &&
          (event.settlementTaskId === undefined ||
            (isText(event.settlementTaskId, 128) &&
              event.settlementTaskId.length > 0)) &&
          (event.settlementFailureCause === undefined ||
            (event.kind === "failure" &&
              event.settlementTaskId !== undefined &&
              isJobSettlementFailureCause(event.settlementFailureCause))) &&
          isSettlementLedgerPayloadValid(event) &&
          isAutomationLedgerPayloadValid(event) &&
          isAutoRoutingLedgerPayloadValid(event) &&
          isCapitalPurchaseLedgerPayloadValid(event) &&
          isExpansionActivationLedgerPayloadValid(event) &&
          isModuleTopologyLedgerPayloadValid(event) &&
          isQueueLedgerPayloadValid(event) &&
          (event.directCause === undefined || isText(event.directCause, 800)) &&
          (event.contributingCondition === undefined ||
            isText(event.contributingCondition, 800)) &&
          (event.causal === undefined || isCausalEvidenceValid(event.causal)),
      ) &&
      state.eventSequence >= state.ledger.length &&
      new Set(eventIds).size === eventIds.length &&
      isRunEndingValid(state.career.runEnding, state.ledger, state.tick) &&
      (state.career.runEnding === null ||
        (state.meta.unlockedDiagnosticIds.includes(
          state.career.runEnding.diagnosticUnlockId,
        ) &&
          state.meta.completedEndingIds.includes(state.career.runEnding.id)))
    );
  } catch {
    return false;
  }
}

export function isStateValid(state: SimulationState): boolean {
  return (
    isStateStructurallyValid(state) &&
    hasCoherentCausalEvidenceSnapshot(state) &&
    hasValidStateIntegrity(state)
  );
}

function finiteOr(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? value
    : fallback;
}

function isNonNegativeFinite(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function isNonNegativeSafeInteger(value: unknown): value is number {
  return Number.isSafeInteger(value) && (value as number) >= 0;
}

function isKnownUniqueIdArray(
  value: unknown,
  lookup: (id: string) => unknown,
): value is readonly string[] {
  return (
    Array.isArray(value) &&
    value.every((id) => typeof id === "string" && lookup(id) !== undefined) &&
    new Set(value).size === value.length
  );
}

/**
 * Schema 3/4 are the only migrations that intentionally coerce old aggregate
 * fields. Validate their complete required source shape first so a supported
 * label cannot turn an invalid type into a plausible defaulted save.
 */
function isLegacyPipelineToyRecordValid(
  record: Record<string, unknown>,
): boolean {
  const schemaVersion = record.schemaVersion;
  if (schemaVersion !== 3 && schemaVersion !== 4) return false;
  if (
    !isNonNegativeSafeInteger(record.seed) ||
    record.seed === 0 ||
    record.seed > 0xffff_ffff ||
    !isNonNegativeSafeInteger(record.rngState) ||
    record.rngState === 0 ||
    record.rngState > 0xffff_ffff ||
    !isNonNegativeSafeInteger(record.tick) ||
    typeof record.hardwareId !== "string" ||
    findHardware(record.hardwareId) === undefined ||
    typeof record.workloadId !== "string" ||
    findWorkload(record.workloadId) === undefined ||
    typeof record.branchEnabled !== "boolean" ||
    typeof record.computeAllocation !== "number" ||
    !Number.isInteger(record.computeAllocation) ||
    record.computeAllocation < 25 ||
    record.computeAllocation > 100 ||
    typeof record.memoryReserve !== "number" ||
    !Number.isInteger(record.memoryReserve) ||
    record.memoryReserve < 0 ||
    record.memoryReserve > 30 ||
    safeLegacySlots(record.slots) === null
  )
    return false;

  const resources = record.resources;
  if (
    typeof resources !== "object" ||
    resources === null ||
    !isNonNegativeFinite((resources as Record<string, unknown>).money) ||
    !isNonNegativeFinite((resources as Record<string, unknown>).timeHours) ||
    !isNonNegativeFinite(
      (resources as Record<string, unknown>).electricityKwh,
    ) ||
    !isNonNegativeFinite((resources as Record<string, unknown>).reputation)
  )
    return false;

  const jobs = record.jobs;
  if (
    typeof jobs !== "object" ||
    jobs === null ||
    !isNonNegativeSafeInteger((jobs as Record<string, unknown>).queued) ||
    ((jobs as Record<string, unknown>).queued as number) > MAX_QUEUED_TASKS ||
    !isNonNegativeSafeInteger((jobs as Record<string, unknown>).completed) ||
    !isNonNegativeSafeInteger((jobs as Record<string, unknown>).failed) ||
    !isNonNegativeFinite((jobs as Record<string, unknown>).processingCarry) ||
    ((jobs as Record<string, unknown>).processingCarry as number) >= 1 ||
    typeof (jobs as Record<string, unknown>).paused !== "boolean" ||
    !isNonNegativeFinite((jobs as Record<string, unknown>).grossEarned) ||
    !isNonNegativeFinite((jobs as Record<string, unknown>).operatingCostsPaid)
  )
    return false;

  if (schemaVersion === 4) {
    const ownedHardwareIds = record.ownedHardwareIds;
    const ownedModuleIds = record.ownedModuleIds;
    if (
      !isKnownUniqueIdArray(ownedHardwareIds, findHardware) ||
      !isKnownUniqueIdArray(ownedModuleIds, findModule) ||
      !ownedHardwareIds.includes(STARTER_HARDWARE_ID) ||
      !ownedHardwareIds.includes(record.hardwareId) ||
      !starterModuleIds.every((id) => ownedModuleIds.includes(id))
    )
      return false;
  }
  return true;
}

function safeLegacySlots(value: unknown): readonly PipelineSlotState[] | null {
  if (!Array.isArray(value) || value.length !== starterSlots.length)
    return null;
  const candidate = value.map((entry) => {
    if (typeof entry !== "object" || entry === null) return null;
    const record = entry as Record<string, unknown>;
    const slot = findSlot(record.slotId);
    const module = findModule(record.moduleId);
    if (!slot || !module || !module.slotTypes.includes(slot.type)) return null;
    return { slotId: slot.id, moduleId: module.id };
  });
  if (candidate.some((entry) => entry === null)) return null;
  if (
    !starterSlots.every((slot) =>
      candidate.some((entry) => entry?.slotId === slot.id),
    )
  )
    return null;
  return candidate as readonly PipelineSlotState[];
}

/**
 * Legacy migration is a typed boundary, not a coercion boundary. Validate the
 * fields that the schema-5/6 adapters read before any finiteOr/Math coercion;
 * a sealed but malformed record still resets rather than laundering a value.
 */
function isLegacyCareerRecordShapeValid(
  record: Record<string, unknown>,
  schemaVersion: number,
): boolean {
  if (schemaVersion !== 5 && schemaVersion !== 6) return true;
  if (
    typeof record.computeAllocation !== "number" ||
    typeof record.memoryReserve !== "number"
  )
    return false;
  const computeAllocation = record.computeAllocation;
  const memoryReserve = record.memoryReserve;
  const requiredNumbers = [
    record.seed,
    record.rngState,
    record.tick,
    record.computeAllocation,
    record.memoryReserve,
  ];
  if (
    requiredNumbers.some((value) => !Number.isFinite(value)) ||
    !Number.isInteger(record.seed) ||
    !Number.isInteger(record.rngState) ||
    !Number.isInteger(record.tick) ||
    !Number.isInteger(record.computeAllocation) ||
    !Number.isInteger(record.memoryReserve) ||
    computeAllocation < 25 ||
    computeAllocation > 100 ||
    memoryReserve < 0 ||
    memoryReserve > 30 ||
    typeof record.hardwareId !== "string" ||
    findHardware(record.hardwareId) === undefined ||
    typeof record.workloadId !== "string" ||
    findWorkload(record.workloadId) === undefined ||
    !Array.isArray(record.slots) ||
    safeLegacySlots(record.slots) === null ||
    typeof record.branchEnabled !== "boolean"
  )
    return false;
  const resources = record.resources;
  const jobs = record.jobs;
  if (typeof resources !== "object" || resources === null) return false;
  if (typeof jobs !== "object" || jobs === null) return false;
  const resourceRecord = resources as Record<string, unknown>;
  const jobRecord = jobs as Record<string, unknown>;
  if (
    [
      resourceRecord.money,
      resourceRecord.timeHours,
      resourceRecord.electricityKwh,
      resourceRecord.reputation,
      jobRecord.processingCarry,
      jobRecord.grossEarned,
      jobRecord.operatingCostsPaid,
    ].some((value) => !isNonNegativeFinite(value)) ||
    [jobRecord.queued, jobRecord.completed, jobRecord.failed].some(
      (value) => !isNonNegativeSafeInteger(value),
    ) ||
    (jobRecord.queued as number) > MAX_QUEUED_TASKS ||
    (jobRecord.processingCarry as number) >= 1 ||
    typeof jobRecord.paused !== "boolean"
  )
    return false;
  if (schemaVersion === 6) {
    const career = record.career;
    if (typeof career !== "object" || career === null) return false;
    const migratedCareer = {
      ...(career as Record<string, unknown>),
      evaluation: createInitialEvaluationState(),
      runEnding: null,
    } as unknown as CareerState;
    if (!isCareerStateValid(migratedCareer)) return false;
  }
  return true;
}

function withMigrationStep(
  migration: MigrationMetadata,
  step: string,
): MigrationMetadata {
  return {
    ...migration,
    steps: [
      ...migration.steps.filter((current) => current !== step),
      step,
    ].slice(-8),
  };
}

function baselineOpportunityProgress(state: SimulationState): SimulationState {
  // Restore may be followed by the first passive quantum, which can finish a
  // recognition-only transition (notably Hype/Fear unlock). Include that
  // already-eligible transition in the migration baseline without mutating
  // narrative state during restore, so the idle quantum cannot masquerade as
  // fresh player progress and farm an offer.
  const baselineState =
    state.hypeFear.unlocked || hypeFearRecognition(hypeFearContext(state))
      ? { ...state, hypeFear: { ...state.hypeFear, unlocked: true } }
      : state;
  return {
    ...state,
    opportunities: {
      ...state.opportunities,
      progressMarker: opportunityProgressMarker(baselineState),
    },
  };
}

/** Restores current saves or migrates legacy Pipeline Toy/Career saves safely. */
export function restoreSimulationState(
  value: unknown,
  fallbackSeed = 20260715,
): SimulationState {
  const fallback = createInitialState(fallbackSeed);
  if (typeof value !== "object" || value === null) return fallback;
  const record = value as Record<string, unknown>;
  if (!isSupportedRestoreRecord(record)) return fallback;
  // D-047: no simulation field is trusted until the original seal for the
  // exact audited generation validates. Missing, stale, and malformed seals
  // all take the same bounded recovery path; there is no unsealed salvage.
  if (!hasValidSaveRecordIntegrity(record)) return fallback;
  if (record.schemaVersion === SCHEMA_VERSION) {
    if (
      record.contentVersion !== CONTENT_VERSION &&
      record.contentVersion !== PREVIOUS_CONTENT_VERSION &&
      record.contentVersion !== EARLIER_CONTENT_VERSION &&
      record.contentVersion !== LEGACY_CONTENT_VERSION
    )
      return fallback;
    const storedFirstSession = record.firstSession;
    if (
      storedFirstSession !== undefined &&
      !isFirstSessionProgressValid(storedFirstSession)
    )
      return fallback;
    let migration = isMigrationMetadataValid(record.migration)
      ? record.migration
      : {
          sourceSchemaVersion: SCHEMA_VERSION,
          steps: ["schema-v7-metadata-added"],
        };
    const storedResearch = record.research;
    const storedHypeFear = record.hypeFear;
    const restoreTick =
      typeof record.tick === "number" ? record.tick : Number.NaN;
    const specializedLaboratory = normalizeLaboratoryMachineSpecializations(
      record.laboratory,
    );
    const storedLaboratory =
      typeof specializedLaboratory === "object" &&
      specializedLaboratory !== null
        ? {
            ...(specializedLaboratory as Record<string, unknown>),
            megaprojects: normalizeLaboratoryMegaprojectState(
              (specializedLaboratory as Record<string, unknown>).megaprojects,
              specializedLaboratory as {
                collaboratorIds: readonly string[];
                pipelines: LaboratoryState["pipelines"];
              },
              restoreTick,
            ),
          }
        : specializedLaboratory;
    const storedLongProjects = record.longProjects;
    const storedOpportunities = record.opportunities;
    const storedRelationships = record.relationships;
    const storedAutoJobs = record.autoJobs;
    const storedAutoRouting = record.autoRouting;
    const storedAutoUpgrades = record.autoUpgrades;
    const storedBreakthroughs = record.breakthroughs;
    const storedMeta = record.meta;
    const normalizedMeta = normalizeMetaProgression(storedMeta);
    if (!normalizedMeta) return fallback;
    const storedCareer = record.career;
    const careerWithSpecialization =
      typeof storedCareer === "object" && storedCareer !== null
        ? {
            ...(storedCareer as Record<string, unknown>),
            specialization:
              (storedCareer as Record<string, unknown>).specialization ?? null,
          }
        : storedCareer;
    const researchShapeValid = isResearchStateShapeValid(
      storedResearch,
      restoreTick,
    );
    const researchIsValid = researchShapeValid;
    const research = researchIsValid
      ? storedResearch
      : createInitialResearchState();
    const hypeFearShapeValid = isHypeFearStateShapeValid(
      storedHypeFear,
      restoreTick,
    );
    const hypeFearIsValid = hypeFearShapeValid;
    const hypeFear = hypeFearIsValid
      ? storedHypeFear
      : createInitialHypeFearState();
    const laboratoryShapeValid = isLaboratoryStateShapeValid(
      storedLaboratory,
      restoreTick,
    );
    const storedLaboratoryWithoutInfrastructure =
      typeof storedLaboratory === "object" && storedLaboratory !== null
        ? (() => {
            const withoutInfrastructure = {
              ...(storedLaboratory as Record<string, unknown>),
            };
            delete withoutInfrastructure.infrastructure;
            return withoutInfrastructure;
          })()
        : undefined;
    const laboratoryWithoutInfrastructureShapeValid =
      isLaboratoryStateShapeValid(
        storedLaboratoryWithoutInfrastructure,
        restoreTick,
      );
    const laboratory = laboratoryShapeValid
      ? storedLaboratory
      : laboratoryWithoutInfrastructureShapeValid
        ? storedLaboratoryWithoutInfrastructure
        : createInitialLaboratoryState(
            typeof record.seed === "number" && Number.isFinite(record.seed)
              ? normalizeSeed(record.seed)
              : fallback.seed,
          );
    const laboratoryInfrastructureWasRecovered =
      !laboratoryShapeValid && laboratoryWithoutInfrastructureShapeValid;
    const longProjectsShapeValid = isLongProjectStateShapeValid(
      storedLongProjects,
      restoreTick,
    );
    const longProjects = longProjectsShapeValid
      ? storedLongProjects
      : createInitialLongProjectState();
    const opportunitiesShapeValid = isOpportunityStateShapeValid(
      storedOpportunities,
      restoreTick,
    );
    const opportunities = opportunitiesShapeValid
      ? storedOpportunities
      : createInitialOpportunityState(
          typeof record.seed === "number" && Number.isFinite(record.seed)
            ? normalizeSeed(record.seed ^ 0x9e37_79b9)
            : fallback.opportunities.variant,
        );
    const relationshipsShapeValid = isRelationshipStateShapeValid(
      storedRelationships,
      restoreTick,
    );
    const relationships = relationshipsShapeValid
      ? storedRelationships
      : createInitialRelationshipState();
    const autoJobsShapeValid = isAutoJobsStateValid(storedAutoJobs);
    const autoRoutingShapeValid = isAutoRoutingStateValid(storedAutoRouting);
    const autoUpgradesShapeValid = isAutoUpgradesStateValid(storedAutoUpgrades);
    let candidate = {
      ...record,
      contentVersion: CONTENT_VERSION,
      firstSession: storedFirstSession ?? legacyFirstSessionProgress(),
      research,
      hypeFear,
      laboratory,
      longProjects,
      opportunities,
      relationships,
      autoJobs: storedAutoJobs as AutoJobsState | undefined,
      autoRouting: storedAutoRouting as AutoRoutingState | undefined,
      autoUpgrades: storedAutoUpgrades as AutoUpgradesState | undefined,
      breakthroughs: storedBreakthroughs as SimulationState["breakthroughs"],
      meta: normalizedMeta,
      career: careerWithSpecialization,
      migration,
      integrity: isIntegrityShapeValid(record.integrity)
        ? record.integrity
        : EMPTY_INTEGRITY,
    } as unknown as SimulationState;
    candidate = normalizeAutomationState(candidate, {
      discoverEligible: false,
    });
    if (storedOpportunities === undefined || !opportunitiesShapeValid)
      candidate = baselineOpportunityProgress(candidate);
    if (storedRelationships === undefined || !relationshipsShapeValid)
      migration = withMigrationStep(
        migration,
        "schema-v7-relationship-rail-added",
      );
    if (storedFirstSession === undefined)
      migration = withMigrationStep(
        migration,
        "schema-v7-first-session-guide-added",
      );
    if (
      typeof storedCareer === "object" &&
      storedCareer !== null &&
      !("specialization" in storedCareer)
    )
      migration = withMigrationStep(
        migration,
        "schema-v7-career-specialization-added",
      );
    if (
      record.contentVersion === PREVIOUS_CONTENT_VERSION ||
      record.contentVersion === LEGACY_CONTENT_VERSION ||
      storedResearch === undefined ||
      !researchShapeValid
    )
      migration = withMigrationStep(
        migration,
        "content-evaluation-to-research",
      );
    if (
      record.contentVersion !== CONTENT_VERSION ||
      storedHypeFear === undefined ||
      !hypeFearShapeValid
    )
      migration = withMigrationStep(migration, "content-research-to-hype-fear");
    if (
      record.contentVersion !== CONTENT_VERSION ||
      storedLaboratory === undefined ||
      !laboratoryShapeValid
    )
      migration = withMigrationStep(
        migration,
        "content-hype-fear-to-local-lab",
      );
    if (laboratoryInfrastructureWasRecovered)
      migration = withMigrationStep(
        migration,
        "schema-v7-laboratory-infrastructure-recovered",
      );
    if (storedLongProjects === undefined || !longProjectsShapeValid)
      migration = withMigrationStep(migration, "schema-v7-long-projects-added");
    if (storedOpportunities === undefined || !opportunitiesShapeValid)
      migration = withMigrationStep(
        migration,
        "schema-v7-dynamic-opportunities-added",
      );
    if (storedAutoJobs === undefined || !autoJobsShapeValid)
      migration = withMigrationStep(migration, "schema-v7-auto-jobs-added");
    if (storedAutoRouting === undefined || !autoRoutingShapeValid)
      migration = withMigrationStep(migration, "schema-v7-auto-routing-added");
    if (storedAutoUpgrades === undefined || !autoUpgradesShapeValid)
      migration = withMigrationStep(migration, "schema-v7-auto-upgrades-added");
    const storedPrestige =
      typeof storedMeta === "object" && storedMeta !== null
        ? (storedMeta as MetaProgression).prestige
        : undefined;
    if (
      storedPrestige !== undefined &&
      !isPrestigeProgressValid(storedPrestige)
    )
      migration = withMigrationStep(
        migration,
        "schema-v7-prestige-memory-added",
      );
    // The seal authenticates the complete source snapshot. Validate its
    // migrated shape, then refresh only derived metadata before resealing;
    // no mutable ledger reconstruction is permitted at this boundary.
    if (
      !isStateStructurallyValid(candidate) ||
      !isEvaluationStateValid(candidate.career.evaluation)
    ) {
      return fallback;
    }
    candidate = {
      ...candidate,
      causalEvidenceSnapshot: createCausalEvidenceSnapshot(candidate),
    };
    if (record.causalEvidenceSnapshot === undefined)
      migration = withMigrationStep(
        migration,
        "schema-v7-causal-snapshot-added",
      );
    const restored = sealSimulationState(
      recalculate({ ...candidate, migration }),
    );
    return isStateValid(restored) ? restored : fallback;
  }
  if (record.schemaVersion === 6) {
    if (!isLegacyCareerRecordShapeValid(record, 6)) return fallback;
    const inheritedMigration = isMigrationMetadataValid(record.migration)
      ? record.migration
      : { sourceSchemaVersion: 6, steps: [] };
    let migration = withMigrationStep(
      inheritedMigration,
      "schema-6-to-7-evaluation-replay",
    );
    migration = withMigrationStep(
      migration,
      "schema-v7-first-session-guide-added",
    );
    migration = withMigrationStep(
      migration,
      "schema-v7-relationship-rail-added",
    );
    migration = withMigrationStep(migration, "schema-v7-auto-jobs-added");
    migration = withMigrationStep(migration, "schema-v7-auto-upgrades-added");
    const legacyCareer =
      typeof record.career === "object" && record.career !== null
        ? (record.career as Record<string, unknown>)
        : {};
    const candidate = normalizeAutomationState(
      baselineOpportunityProgress({
        ...record,
        schemaVersion: SCHEMA_VERSION,
        contentVersion: CONTENT_VERSION,
        migration,
        integrity: EMPTY_INTEGRITY,
        firstSession: legacyFirstSessionProgress(),
        relationships: createInitialRelationshipState(),
        autoJobs: createInitialAutoJobsState(),
        research: createInitialResearchState(),
        hypeFear: createInitialHypeFearState(),
        laboratory: createInitialLaboratoryState(
          typeof record.seed === "number" && Number.isFinite(record.seed)
            ? normalizeSeed(record.seed)
            : fallback.seed,
        ),
        longProjects: createInitialLongProjectState(),
        opportunities: createInitialOpportunityState(
          typeof record.seed === "number" && Number.isFinite(record.seed)
            ? normalizeSeed(record.seed ^ 0x9e37_79b9)
            : fallback.opportunities.variant,
        ),
        career: {
          ...legacyCareer,
          evaluation: createInitialEvaluationState(),
          runEnding: null,
          specialization: null,
        },
        // Keep the historical schema-6 migration shape stable. The optional
        // performance rail is initialized by current schema restores or the
        // first settlement, so old fixture snapshots remain byte-compatible.
        meta: {
          unlockedDiagnosticIds: [],
          completedEndingIds: [],
          replayCount: 0,
        },
      } as unknown as SimulationState),
      { discoverEligible: false },
    );
    if (!isStateStructurallyValid(candidate)) return fallback;
    const migrated = sealSimulationState(recalculate(candidate));
    return isStateValid(migrated) ? migrated : fallback;
  }
  if (record.schemaVersion === 5) {
    if (!isLegacyCareerRecordShapeValid(record, 5)) return fallback;
    const inheritedMigration = isMigrationMetadataValid(record.migration)
      ? record.migration
      : { sourceSchemaVersion: 5, steps: [] };
    let migration = withMigrationStep(
      inheritedMigration,
      "schema-5-to-6-bedroom-career",
    );
    migration = withMigrationStep(migration, "schema-6-to-7-evaluation-replay");
    migration = withMigrationStep(
      migration,
      "schema-v7-first-session-guide-added",
    );
    migration = withMigrationStep(
      migration,
      "schema-v7-relationship-rail-added",
    );
    migration = withMigrationStep(migration, "schema-v7-auto-jobs-added");
    migration = withMigrationStep(migration, "schema-v7-auto-upgrades-added");
    const candidate = normalizeAutomationState(
      baselineOpportunityProgress({
        ...record,
        schemaVersion: SCHEMA_VERSION,
        contentVersion: CONTENT_VERSION,
        migration,
        integrity: EMPTY_INTEGRITY,
        firstSession: legacyFirstSessionProgress(),
        relationships: createInitialRelationshipState(),
        autoJobs: createInitialAutoJobsState(),
        research: createInitialResearchState(),
        hypeFear: createInitialHypeFearState(),
        laboratory: createInitialLaboratoryState(
          typeof record.seed === "number" && Number.isFinite(record.seed)
            ? normalizeSeed(record.seed)
            : fallback.seed,
        ),
        longProjects: createInitialLongProjectState(),
        opportunities: createInitialOpportunityState(
          typeof record.seed === "number" && Number.isFinite(record.seed)
            ? normalizeSeed(record.seed ^ 0x9e37_79b9)
            : fallback.opportunities.variant,
        ),
        career: createInitialCareerState(),
        meta: createInitialMetaProgression(false),
      } as unknown as SimulationState),
      { discoverEligible: false },
    );
    if (!isStateStructurallyValid(candidate)) return fallback;
    const migrated = sealSimulationState(recalculate(candidate));
    return isStateValid(migrated) ? migrated : fallback;
  }
  if (record.schemaVersion !== 3 && record.schemaVersion !== 4) return fallback;

  if (!isLegacyPipelineToyRecordValid(record)) return fallback;

  const legacySlots = safeLegacySlots(record.slots);
  const legacyHardware = findHardware(record.hardwareId);
  const legacyWorkload = findWorkload(record.workloadId);
  if (!legacySlots || !legacyHardware || !legacyWorkload) return fallback;
  const legacyResources =
    typeof record.resources === "object" && record.resources !== null
      ? (record.resources as Record<string, unknown>)
      : {};
  const legacyJobs =
    typeof record.jobs === "object" && record.jobs !== null
      ? (record.jobs as Record<string, unknown>)
      : {};
  const seed = normalizeSeed(finiteOr(record.seed, fallback.seed));
  const legacySchema = record.schemaVersion;
  const safeHardwareIds =
    legacySchema === 4 && Array.isArray(record.ownedHardwareIds)
      ? record.ownedHardwareIds.flatMap((id) =>
          findHardware(id) ? [String(id)] : [],
        )
      : [];
  const safeModuleIds =
    legacySchema === 4 && Array.isArray(record.ownedModuleIds)
      ? record.ownedModuleIds.flatMap((id) =>
          findModule(id) ? [String(id)] : [],
        )
      : [];
  const queuedCount = clamp(
    Math.trunc(finiteOr(legacyJobs.queued, 0)),
    0,
    MAX_QUEUED_TASKS,
  );
  const legacyCarry =
    queuedCount > 0
      ? clamp(finiteOr(legacyJobs.processingCarry, 0), 0, 0.999)
      : 0;
  const migratedTasks: QueuedTask[] = Array.from(
    { length: queuedCount },
    (_, index) => ({
      id: `migration-task-${index + 1}`,
      workloadId: legacyWorkload.id,
      lockedGrossQuote: legacyWorkload.rewardMoney,
      acceptedAtTick: Math.min(
        Number.MAX_SAFE_INTEGER,
        Math.trunc(finiteOr(record.tick, 0)),
      ),
      progress: index === 0 ? legacyCarry : 0,
    }),
  );
  const migratedActive = legacyCarry > 0 ? (migratedTasks[0] ?? null) : null;
  const migratedWaiting = migratedActive
    ? migratedTasks.slice(1)
    : migratedTasks;
  const migratedBase: SimulationState = {
    ...createInitialState(seed),
    migration: {
      sourceSchemaVersion: legacySchema,
      steps: [
        `schema-${legacySchema}-to-6-bedroom-career`,
        "schema-6-to-7-evaluation-replay",
        "schema-v7-first-session-guide-added",
        "schema-v7-relationship-rail-added",
      ],
    },
    firstSession: legacyFirstSessionProgress(),
    rngState: normalizeSeed(finiteOr(record.rngState, seed)),
    tick: Math.min(
      Number.MAX_SAFE_INTEGER,
      Math.trunc(finiteOr(record.tick, 0)),
    ),
    hardwareId: legacyHardware.id,
    ownedHardwareIds: [
      ...new Set([STARTER_HARDWARE_ID, legacyHardware.id, ...safeHardwareIds]),
    ],
    ownedModuleIds: [
      ...new Set([
        ...starterModuleIds,
        ...legacySlots.map((slot) => slot.moduleId),
        ...safeModuleIds,
      ]),
    ].filter((id): id is string => id !== null),
    ownedExpansionIds: [],
    activeExpansionId: null,
    unlockedWorkloadIds: workloads
      .filter(
        (workload) =>
          workload.unlock.completedJobs === 0 &&
          workload.unlock.reputation === 0 &&
          !workload.unlock.hardwareId &&
          !workload.unlock.expansionId,
      )
      .map((workload) => workload.id),
    workloadDemand: workloads.map((workload) => ({
      workloadId: workload.id,
      level: 1,
      previousQuote: workload.rewardMoney,
      successfulCompletions: 0,
    })),
    workloadId: legacyWorkload.id,
    slots: legacySlots,
    branchEnabled:
      typeof record.branchEnabled === "boolean" ? record.branchEnabled : false,
    computeAllocation: clamp(
      Math.round(finiteOr(record.computeAllocation, 80)),
      25,
      100,
    ),
    memoryReserve: clamp(Math.round(finiteOr(record.memoryReserve, 10)), 0, 30),
    resources: {
      money: finiteOr(legacyResources.money, 0),
      timeHours: finiteOr(legacyResources.timeHours, 4),
      electricityKwh: finiteOr(legacyResources.electricityKwh, 0),
      reputation: finiteOr(legacyResources.reputation, 0),
    },
    jobs: {
      queued: queuedCount,
      completed: Math.min(
        Number.MAX_SAFE_INTEGER,
        Math.trunc(finiteOr(legacyJobs.completed, 0)),
      ),
      failed: Math.min(
        Number.MAX_SAFE_INTEGER,
        Math.trunc(finiteOr(legacyJobs.failed, 0)),
      ),
      processingCarry: migratedActive?.progress ?? 0,
      paused: typeof legacyJobs.paused === "boolean" && legacyJobs.paused,
      grossEarned: finiteOr(legacyJobs.grossEarned, 0),
      operatingCostsPaid: finiteOr(legacyJobs.operatingCostsPaid, 0),
      activeTask: migratedActive,
      waitingTasks: migratedWaiting,
      nextTaskSequence: queuedCount + 1,
    },
    lastSettlement: null,
    baselineMetrics: null,
    baselineLabel: null,
    failedModuleId: null,
    lastUpgradeNotice: {
      kind: "info",
      message:
        "Existing Pipeline Toy state migrated to the ownership economy, per-task quotes, staged demand, and expandable topology; queued work retained its current workload identity.",
    },
  };
  const migrated = sealSimulationState(
    recalculate(
      normalizeAutomationState(baselineOpportunityProgress(migratedBase), {
        discoverEligible: false,
      }),
    ),
  );
  return isStateValid(migrated) ? migrated : fallback;
}

function isSupportedRestoreRecord(record: Record<string, unknown>): boolean {
  return (
    typeof record.schemaVersion === "number" &&
    typeof record.contentVersion === "string" &&
    findSupportedSaveGeneration(record.schemaVersion, record.contentVersion) !==
      undefined
  );
}

function isFallbackState(
  state: SimulationState,
  fallbackSeed: number,
): boolean {
  const fallback = createInitialState(fallbackSeed);
  return (
    state.seed === fallback.seed &&
    state.tick === fallback.tick &&
    state.eventSequence === fallback.eventSequence &&
    state.integrity.digest === fallback.integrity.digest &&
    JSON.stringify(state) === JSON.stringify(fallback)
  );
}

function recoveryStatusFor(
  value: unknown,
  state: SimulationState,
  fallbackSeed: number,
  sourcePresent: boolean,
): SaveRecoveryStatus {
  const base = {
    formatVersion: 1 as const,
    preserved: [] as readonly string[],
    reset: [] as readonly string[],
    backupCreated: false,
  };
  if (!sourcePresent)
    return {
      ...base,
      disposition: "none",
      reason: "no-save",
      preserved: [],
      reset: [],
      nextAction: "Start a run.",
    };
  if (typeof value !== "object" || value === null)
    return {
      ...base,
      disposition: "reset",
      reason: "malformed-save",
      reset: ["the saved run"],
      nextAction:
        "Start a new run; the recovery backup is available for inspection.",
    };
  const record = value as Record<string, unknown>;
  const schemaVersion = record.schemaVersion;
  if (typeof schemaVersion !== "number" || !Number.isSafeInteger(schemaVersion))
    return {
      ...base,
      disposition: "reset",
      reason: "malformed-save-version",
      reset: ["the saved run"],
      nextAction:
        "Start a new run; the recovery backup is available for inspection.",
    };
  if (schemaVersion > SCHEMA_VERSION)
    return {
      ...base,
      disposition: "reset",
      reason: "future-schema",
      reset: ["unsupported future save fields"],
      nextAction:
        "Keep this build installed, then retry after a compatible update.",
    };
  if (!isSupportedRestoreRecord(record))
    return {
      ...base,
      disposition: "reset",
      reason: "unsupported-save-generation",
      reset: ["unsupported schema or content fields"],
      nextAction: "Start a new run on this supported build.",
    };
  if (!hasValidSaveRecordIntegrity(record))
    return {
      ...base,
      disposition: "reset",
      reason: "invalid-integrity",
      reset: ["the untrusted saved run"],
      nextAction:
        "Start a fresh run; one bounded raw recovery backup is preserved for inspection.",
    };
  if (schemaVersion < SCHEMA_VERSION) {
    if (isFallbackState(state, fallbackSeed))
      return {
        ...base,
        disposition: "reset",
        reason: "malformed-or-uncorroborated-save",
        reset: ["untrusted save fields"],
        nextAction:
          "Start a new run; the recovery backup is available for inspection.",
      };
    return {
      ...base,
      disposition: "migrated",
      reason: `schema-${schemaVersion}-migration`,
      preserved: [
        "seed and RNG state",
        "pipeline topology and task progress",
        "money and Career state supported by the source generation",
        "retained event history with unique IDs",
      ],
      reset: ["features introduced after the source generation"],
      nextAction: "Continue the migrated run and make one normal save.",
    };
  }
  if (record.contentVersion !== CONTENT_VERSION) {
    if (isFallbackState(state, fallbackSeed))
      return {
        ...base,
        disposition: "reset",
        reason: "malformed-or-uncorroborated-save",
        reset: ["untrusted save fields"],
        nextAction:
          "Start a new run; the recovery backup is available for inspection.",
      };
    return {
      ...base,
      disposition: "migrated",
      reason: "content-generation-migration",
      preserved: [
        "seed and RNG state",
        "pipeline, tasks, quotes, and accounting",
        "Career, Research, Hype, Laboratory, and history where present",
      ],
      reset: ["content-only additions absent from the source generation"],
      nextAction: "Continue the upgraded run and make one normal save.",
    };
  }
  const isCurrentRecordWithoutOpportunityRail =
    schemaVersion === SCHEMA_VERSION &&
    record.contentVersion === CONTENT_VERSION &&
    record.opportunities === undefined;
  const isCurrentRecordWithLegacyAutoJobsRail =
    schemaVersion === SCHEMA_VERSION &&
    record.contentVersion === CONTENT_VERSION &&
    typeof record.autoJobs === "object" &&
    record.autoJobs !== null &&
    (!Object.prototype.hasOwnProperty.call(
      record.autoJobs,
      "manualCompleted",
    ) ||
      !Object.prototype.hasOwnProperty.call(
        record.autoJobs,
        "unlockEarnedAtManualCompleted",
      ));
  const normalizedLegacyAutoJobs =
    isCurrentRecordWithLegacyAutoJobsRail &&
    !isFallbackState(state, fallbackSeed) &&
    isStateValid(state);
  if (
    (hasValidStateIntegrity(record as unknown as SimulationState) &&
      isStateValid(record as unknown as SimulationState)) ||
    (isCurrentRecordWithoutOpportunityRail &&
      !isFallbackState(state, fallbackSeed) &&
      isStateValid(state)) ||
    normalizedLegacyAutoJobs
  )
    return {
      ...base,
      disposition: "none",
      reason: isCurrentRecordWithoutOpportunityRail
        ? "sealed-current-save-with-nullable-opportunity-default"
        : normalizedLegacyAutoJobs
          ? "sealed-current-save-with-auto-jobs-provenance-default"
          : "sealed-current-save",
      preserved: isCurrentRecordWithoutOpportunityRail
        ? ["the complete sealed run", "new nullable opportunity rail defaulted"]
        : normalizedLegacyAutoJobs
          ? ["the complete sealed run", "legacy Auto Jobs policy normalized"]
          : ["the complete sealed run"],
      reset: [],
      nextAction: "Continue playing.",
    };
  return {
    ...base,
    disposition: "reset",
    reason: "malformed-save",
    reset: ["the saved run"],
    nextAction:
      "Start a fresh run; one bounded raw recovery backup is preserved for inspection.",
  };
}

export interface RestoreSimulationResult {
  state: SimulationState;
  recovery: SaveRecoveryStatus;
}

export function restoreSimulationStateWithReport(
  value: unknown,
  fallbackSeed = 20260715,
  sourcePresent = value !== undefined,
): RestoreSimulationResult {
  const state = restoreSimulationState(value, fallbackSeed);
  return {
    state,
    recovery: recoveryStatusFor(value, state, fallbackSeed, sourcePresent),
  };
}

export function serializeSimulationState(state: SimulationState): string {
  return JSON.stringify(state);
}
