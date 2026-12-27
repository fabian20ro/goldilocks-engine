import type { CareerSpecializationId } from "./careerSpecializations";
import type { BreakthroughState } from "./breakthroughs";

export const SCHEMA_VERSION = 7;
export const CONTENT_VERSION = "local-lab-1";
export const PREVIOUS_CONTENT_VERSION = "hype-fear-1";
export const SAVE_INTEGRITY_ALGORITHM = "fnv1a-32-json-v1";

export type SaveRecoveryDisposition =
  | "none"
  | "migrated"
  | "recovered"
  | "reset";

export interface SaveRecoveryStatus {
  formatVersion: 1;
  disposition: SaveRecoveryDisposition;
  reason: string;
  preserved: readonly string[];
  reset: readonly string[];
  nextAction: string;
  backupCreated: boolean;
}

export type SlotType = "source" | "process" | "sink";
export type ModuleRole =
  | "source"
  | "preparation"
  | "model"
  | "evaluation"
  | "delivery";

export interface ModuleSpec {
  id: string;
  name: string;
  shortName: string;
  description: string;
  slotTypes: readonly SlotType[];
  role: ModuleRole;
  throughput: number;
  latency: number;
  memory: number;
  quality: number;
  reliability: number;
  observability: number;
  costPerJob: number;
  purchaseCost: number;
  /** Content granted only by its authored Long Project; never a shop purchase. */
  projectRewardOnly?: boolean;
}

export interface SlotSpec {
  id: string;
  name: string;
  type: SlotType;
}

export interface HardwareSpec {
  id: string;
  name: string;
  description: string;
  purchaseCost: number;
  compute: number;
  memory: number;
  thermalLimit: number;
  watts: number;
  reliability: number;
  maintenance: number;
  availableAfterHour?: number;
}

export interface WorkloadSpec {
  id: string;
  name: string;
  description: string;
  baseQuality: number;
  computeDemand: number;
  memoryDemand: number;
  latencySensitivity: number;
  throughputSensitivity: number;
  rewardMoney: number;
  rewardReputation: number;
  minimumQuote: number;
  saturationPerSuccess: number;
  recoveryPerHour: number;
  /** Work-specific delivery exposure applied to the pipeline's reliability. */
  deliveryReliabilityMultiplier?: number;
  unlock: WorkloadUnlockRequirement;
}

export interface WorkloadUnlockRequirement {
  completedJobs: number;
  reputation: number;
  hardwareId?: string;
  expansionId?: string;
}

export interface PipelineExpansionSpec {
  id: string;
  name: string;
  description: string;
  purchaseCost: number;
  processSlots: number;
  tradeoff: string;
}

export type ResearchDiscipline =
  | "systems"
  | "evaluation"
  | "data"
  | "theory"
  | "education";

/** Audience-specific public standing for the bounded Hype/Fear slice. */
export type AudienceId =
  | "developers"
  | "researchers"
  | "enthusiasts"
  | "entrepreneurs"
  | "customers"
  | "skeptics";

export type CreatorArchetypeId =
  | "developer-tastemaker"
  | "ai-news-amplifier"
  | "builder-opportunity"
  | "skeptic";

export type NarrativeKind = "hype" | "fear";

export type NarrativeStatus =
  | "available"
  | "awaiting-prediction"
  | "countdown"
  | "awaiting-response"
  | "resolved";

export type NarrativePrediction = "lands" | "partial" | "delayed";

export type NarrativeResolutionKind =
  | "correct"
  | "partly-correct"
  | "wrong"
  | "delayed"
  | "unpredicted";

export type NarrativeResponseId =
  | "publish-evidence"
  | "acknowledge-uncertainty"
  | "double-down"
  | "go-quiet"
  | "pending";

export type FearResponseId =
  | "stabilize"
  | "publish-boundaries"
  | "pause-and-measure"
  | "switch-tool";

export type ToolId =
  | "stable-local-stack"
  | "fast-new-runtime"
  | "evidence-first-stack";

export interface AudienceReputation {
  developers: number;
  researchers: number;
  enthusiasts: number;
  entrepreneurs: number;
  customers: number;
  skeptics: number;
}

export interface StakeholderSelection {
  escalationSeekers: number;
  patientPartners: number;
  supportHeavyUsers: number;
  cautiousReviewers: number;
}

export interface NarrativePredictionRecord {
  prediction: NarrativePrediction;
  confidence: number;
  submittedAtTick: number;
}

export interface NarrativeResolution {
  kind: NarrativeResolutionKind;
  headline: string;
  supportedEvidence: string;
  confidenceRange: ResearchRange;
  resolvedAtTick: number;
}

/** Durable instance: the template fields are copied so deadlines remain inspectable after content updates. */
export interface NarrativeInstance {
  id: string;
  templateId: string;
  kind: NarrativeKind;
  claim: string;
  sourceArchetypeId: CreatorArchetypeId;
  targetAudiences: readonly AudienceId[];
  deadlineTick: number;
  startedAtTick: number;
  evidenceStrength: number;
  emotionalIntensity: number;
  reach: number;
  beneficiaries: readonly string[];
  counterevidence: readonly string[];
  activeEffects: readonly string[];
  resolutionRules: readonly string[];
  status: NarrativeStatus;
  coveredByCreatorIds: readonly CreatorArchetypeId[];
  prediction: NarrativePredictionRecord | null;
  resolution: NarrativeResolution | null;
}

export interface DoomFeedEntry {
  id: string;
  narrativeId: string;
  sourceArchetypeId: CreatorArchetypeId;
  headline: string;
  uncertainty: string;
  createdAtTick: number;
  responseRequired: boolean;
}

export interface NarrativeResponseRecord {
  narrativeId: string;
  response: NarrativeResponseId | FearResponseId;
  resolvedAtTick: number;
  expectationDebtAfter: number;
  stakeholderNote: string;
}

export interface HypeFearState {
  unlocked: boolean;
  attention: number;
  fear: number;
  expectationDebt: number;
  audienceReputation: AudienceReputation;
  stakeholderSelection: StakeholderSelection;
  currentToolId: ToolId;
  toolSwitchingPanic: number;
  toolSwitches: number;
  narratives: readonly NarrativeInstance[];
  activeNarrativeId: string | null;
  nextNarrativeIndex: number;
  pendingResponse: NarrativeResponseRecord | null;
  doomFeed: readonly DoomFeedEntry[];
  lastResponse: NarrativeResponseRecord | null;
  attentionOnlyActions: number;
}

export type LaboratoryMachineId =
  | "bench-node"
  | "parallel-rack"
  | "evidence-rig"
  | "archive-node"
  | "enterprise-node";

export type LaboratoryMachineSpecialization =
  | "generalist"
  | "reproducibility"
  | "research"
  | "delivery"
  | "continuity";

export type LaboratoryPipelineId =
  | "reproducibility"
  | "research"
  | "delivery"
  | "continuity";

export type LaboratoryCollaboratorId = string;

export type LaboratoryCultureId =
  | "evidence-first"
  | "open-methods"
  | "craft-and-care";

export type LaboratoryScenarioId =
  | "limited-hardware"
  | "academic-collaboration"
  | "creator-attention"
  | "high-public-fear"
  | "weak-economy"
  | "expensive-electricity";

export type LaboratoryFoundingDecision =
  | "independent-laboratory"
  | "open-research-collective"
  | "larger-organization-collaboration";

export interface LaboratoryMachineState {
  id: LaboratoryMachineId;
  acquiredAtTick: number;
  /** Optional for schema-7 saves created before Machine Specialization. */
  specialization?: LaboratoryMachineSpecialization;
}

export interface LaboratoryActiveRun {
  startedAtTick: number;
  elapsedHours: number;
  expectedDurationHours: number;
  committedCost: number;
  /** Captured at start so later assignment cannot rewrite this paid run. */
  outcome?: {
    completed: boolean;
    note: string;
  };
}

export interface LaboratoryQueuedRunReservation {
  expectedDurationHours: number;
  committedCost: number;
  machineSnapshots: readonly {
    id: LaboratoryMachineId;
    specialization?: LaboratoryMachineSpecialization;
  }[];
}

export interface LaboratoryPipelineState {
  id: LaboratoryPipelineId;
  machineIds: readonly LaboratoryMachineId[];
  waitingRuns: number;
  /** One entry per waiting run; null preserves a legacy queue with no price snapshot. */
  waitingRunReservations?: readonly (LaboratoryQueuedRunReservation | null)[];
  activeRun: LaboratoryActiveRun | null;
  completedRuns: number;
  failedRuns: number;
  lastRunTick: number | null;
  /** Optional schema-7 settlement evidence; one typed outcome per real run. */
  settledRuns?: readonly LaboratoryPipelineSettlement[];
}

export interface LaboratoryReproducibilityState {
  versionedConfigs: boolean;
  lockedSeeds: boolean;
  independentEvaluation: boolean;
  documentedRuns: number;
  score: number;
}

export interface LaboratoryRunRecord {
  pipelineId: LaboratoryPipelineId;
  completed: boolean;
  startedAtTick: number;
  finishedAtTick: number;
  reproducibilityScore: number;
  note: string;
}

/** Durable per-lane provenance for a settled Lab run. */
export interface LaboratoryPipelineSettlement {
  sequence: number;
  completed: boolean;
  startedAtTick: number;
  finishedAtTick: number;
}

export type LaboratoryInfrastructureMode = "balanced" | "staggered";

export type LaboratoryInfrastructureUpgrade = "power" | "cooling" | "space";

export interface LaboratoryInfrastructureState {
  powerTier: number;
  coolingTier: number;
  spaceTier: number;
  mode: LaboratoryInfrastructureMode;
  totalInvestment: number;
  lastActionTick: number | null;
}

export type LaboratoryMegaprojectId =
  | "evidence-atlas"
  | "adaptive-grid"
  | "open-foundation";

export type LaboratoryMegaprojectStatus =
  | "available"
  | "active"
  | "choice"
  | "paused"
  | "completed";

export type LaboratoryMegaprojectChoiceId =
  | "atlas-small-slice"
  | "atlas-wide-slice"
  | "atlas-lock-seed"
  | "atlas-independent-slice"
  | "atlas-open-protocol"
  | "atlas-private-validation"
  | "grid-stagger-load"
  | "grid-batch-load"
  | "grid-capacity-first"
  | "grid-efficiency-first"
  | "grid-publish-map"
  | "grid-keep-local"
  | "foundation-archive-method"
  | "foundation-teach-method"
  | "foundation-two-person-review"
  | "foundation-fast-review"
  | "foundation-open-standard"
  | "foundation-local-charter";

export type LaboratoryMegaprojectRewardId =
  | "atlas-open-protocol"
  | "atlas-private-validation"
  | "grid-capacity-map"
  | "grid-efficiency-map"
  | "foundation-open-standard"
  | "foundation-local-charter";

export interface LaboratoryMegaprojectRecord {
  id: LaboratoryMegaprojectId;
  status: LaboratoryMegaprojectStatus;
  stageIndex: number;
  stageProgress: number;
  leadResearcherId: LaboratoryCollaboratorId | null;
  supportResearcherIds: readonly LaboratoryCollaboratorId[];
  choiceIds: readonly LaboratoryMegaprojectChoiceId[];
  creditedRunKeys: readonly string[];
  teamScore: number;
  startedAtTick: number | null;
  completedAtTick: number | null;
  successfulRuns: number;
  failedRuns: number;
  rewardId: LaboratoryMegaprojectRewardId | null;
}

export interface LaboratoryMegaprojectState {
  records: readonly LaboratoryMegaprojectRecord[];
  activeProjectId: LaboratoryMegaprojectId | null;
  lastProjectId: LaboratoryMegaprojectId | null;
}

export interface LaboratoryState {
  unlocked: boolean;
  unlockedAtTick: number | null;
  scenarioId: LaboratoryScenarioId;
  scenarioUnlockIds: readonly LaboratoryScenarioId[];
  scenarioProgress: Readonly<Record<LaboratoryScenarioId, number>>;
  machines: readonly LaboratoryMachineState[];
  pipelines: readonly LaboratoryPipelineState[];
  collaboratorIds: readonly LaboratoryCollaboratorId[];
  cultureId: LaboratoryCultureId | null;
  reproducibility: LaboratoryReproducibilityState;
  foundingDecision: LaboratoryFoundingDecision | null;
  pendingDecision: string;
  lastRun: LaboratoryRunRecord | null;
  totalOperatingCost: number;
  /** D-040 starts at three pipelines; a completed Enterprise Deal can make a fourth purchasable. */
  pipelineCapacity?: 3 | 4;
  infrastructure?: LaboratoryInfrastructureState;
  /** Optional schema-7 rail. Missing legacy saves receive the available project board. */
  megaprojects?: LaboratoryMegaprojectState;
}

export type ResearchPrerequisiteKind =
  | "recognition"
  | "inspect"
  | "coverage"
  | "completed-project"
  | "knowledge"
  | "researcher";

export interface ResearchPrerequisite {
  kind: ResearchPrerequisiteKind;
  value: string | number;
  label: string;
}

export type ResearchOutcomeKind =
  | "breakthrough"
  | "partial"
  | "failure"
  | "useful-failure"
  | "subset"
  | "replication-failure";

export interface ResearchOutcomeDefinition {
  kind: ResearchOutcomeKind;
  weight: number;
  title: string;
  summary: string;
  usefulness: ResearchRange;
  knowledgeGained: number;
  institutionalKnowledgeGained: number;
  toolId?: string;
  reveals: readonly string[];
  strategicOptions: readonly string[];
}

export interface ResearchProjectSpec {
  id: string;
  name: string;
  question: string;
  hypothesis: string;
  currentEvidence: string;
  requiredExpertise: readonly string[];
  failedWorkValue: string;
  disciplines: readonly ResearchDiscipline[];
  prerequisites: readonly ResearchPrerequisite[];
  durationRange: ResearchRange;
  costRange: ResearchRange;
  usefulnessRange: ResearchRange;
  strategicFit: readonly string[];
  uncertainty: string;
  hidden: boolean;
  revealsOnInspect: readonly string[];
  outcomes: readonly ResearchOutcomeDefinition[];
}

export interface ResearchRange {
  min: number;
  max: number;
}

export interface ResearcherTraits {
  depth: number;
  taste: number;
  execution: number;
  mentorship: number;
  integrity: number;
  influence: number;
}

export interface ResearcherSpec {
  id: string;
  name: string;
  archetype: string;
  disciplines: readonly ResearchDiscipline[];
  traits: ResearcherTraits;
  preferences: readonly string[];
  description: string;
  signatureAction?: string;
  legendary: boolean;
  recruitCost: number;
  minimumReputation: number;
}

export interface ResearchGoal {
  text: string;
  createdAtTick: number;
  status: "pending";
}

export interface ActiveResearchProject {
  projectId: string;
  startedAtTick: number;
  elapsedHours: number;
  expectedDurationHours: number;
  committedCost: number;
}

export interface ResearchOutcome {
  projectId: string;
  kind: ResearchOutcomeKind;
  title: string;
  summary: string;
  usefulness: number;
  durationHours: number;
  cost: number;
  knowledgeGained: number;
  institutionalKnowledgeGained: number;
  toolId: string | null;
  revealedProjectIds: readonly string[];
  strategicOptionIds: readonly string[];
}

export interface ResearchFrontierState {
  discoveredProjectIds: readonly string[];
  inspectedProjectIds: readonly string[];
  completedProjectIds: readonly string[];
}

export interface ResearchState {
  frontier: ResearchFrontierState;
  goal: ResearchGoal | null;
  pendingDecision: string;
  computeAllocation: number;
  activeProject: ActiveResearchProject | null;
  availableResearcherIds: readonly string[];
  recruitedResearcherIds: readonly string[];
  teamMemberIds: readonly string[];
  chemistry: number;
  institutionalKnowledge: number;
  retainedKnowledge: number;
  tacitKnowledge: Readonly<Record<string, number>>;
  toolIds: readonly string[];
  strategicOptionIds: readonly string[];
  firstPrinciplesUses: number;
  lastOutcome: ResearchOutcome | null;
}

/** The deliberately finite after-hours choices in the Bedroom Developer loop. */
export type CareerRoute =
  | "freelance"
  | "competition"
  | "product"
  | "maintenance";

export type QuantizationProfile = "q4" | "q8";

export interface LocalModelTierSpec {
  id: string;
  name: string;
  shortName: string;
  description: string;
  qualityBonus: number;
  memoryMultiplier: number;
  throughputMultiplier: number;
  reliabilityBonus: number;
  operatingCostPerHour: number;
  unlockDescription: string;
}

export interface CareerRouteSpec {
  id: CareerRoute;
  name: string;
  primaryBenefit: string;
  description: string;
  workloadId: string;
  opportunityCost: string;
}

export interface EveningSchedule {
  day: number;
  hoursAvailable: number;
  hoursRemaining: number;
  allocations: Readonly<Record<CareerRoute, number>>;
  completedEvenings: number;
}

export interface CompetitionProgress {
  id: "bedroom-benchmark-cup";
  name: string;
  progress: number;
  submissions: number;
  bestScore: number;
  overfitRisk: number;
  prizeClaimed: boolean;
  lifetimePrizeMoney: number;
}

export interface ProductProgress {
  id: "deskflow-local";
  name: string;
  buildProgress: number;
  released: boolean;
  releases: number;
  serviceDebt: number;
  lifetimeRevenue: number;
  maintenanceHours: number;
}

export interface OfflinePolicyReport {
  requestedHours: number;
  appliedHours: number;
  route: "freelance";
  gross: number;
  configuredCost: number;
  stoppedReason: string;
}

/**
 * Offline automation has one intentionally narrow job: safe freelance work.
 * It cannot purchase, submit, release, or touch product/competition progress.
 */
export interface OfflinePolicy {
  enabled: boolean;
  route: "freelance";
  maxHours: number;
  maxElectricityCost: number;
  maxOperatingCost: number;
  minReliability: number;
  lastReport: OfflinePolicyReport | null;
}

export interface OfflineAutomationReport {
  requestedHours: number;
  appliedHours: number;
  completedJobs: number;
  failedJobs: number;
  gross: number;
  operatingCost: number;
  switchingCost: number;
  upgradeSpend: number;
  totalSpend: number;
  deferredDecisions: readonly string[];
  incidents: readonly string[];
  newEvidence: readonly string[];
  policyActions: readonly string[];
  stoppedReason: string;
  startTick: number;
  endTick: number;
}

/** Explicit, bounded delegation for the three already-configured automation rails. */
export interface OfflineAutomation {
  enabled: boolean;
  maxHours: number;
  spendingCap: number;
  maxRetries: number;
  maxRisk: number;
  minEvaluationCoverage: number;
  reserveCash: number;
  totalAppliedHours: number;
  totalSpend: number;
  lastReport: OfflineAutomationReport | null;
}

/** A private evaluation reports an evidence band, never a latent exact score. */
export type PrivateAssessment =
  | "not-run"
  | "inconclusive"
  | "credible"
  | "at-risk"
  | "failed";

export interface EvaluationWarningCounts {
  leakage: number;
  reliability: number;
  hardware: number;
  tutorial: number;
}

/**
 * Evaluation state is deliberately legible but incomplete. Public benchmark
 * scores are visible; private evaluation returns only a categorical evidence
 * assessment so the UI never exposes an exact latent capability value.
 */
export interface EvaluationState {
  publicScore: number | null;
  privateAssessment: PrivateAssessment;
  coverage: number;
  evaluationSpend: number;
  publicEvaluations: number;
  privateEvaluations: number;
  leakageRisk: number;
  distributionShiftRisk: number;
  reliabilityIncidents: number;
  ignoredWarnings: number;
  warnings: EvaluationWarningCounts;
  modelSwitches: number;
  capitalCommitments: number;
  hardwareDebt: number;
}

/**
 * Compact causal checkpoint sealed alongside every runtime snapshot. It keeps
 * evaluation evidence verifiable after the bounded event ledger evicts its
 * earliest entries.
 */
export interface CausalEvidenceSnapshot {
  eventSequence: number;
  evaluation: EvaluationState;
}

export type DiagnosticUnlockId =
  | "leakage-warning"
  | "shift-monitor"
  | "bottleneck-map"
  | "decision-history"
  | "confidence-intervals";

export type RunEndingId =
  | "public-leaderboard-hero"
  | "product-reliability-collapse"
  | "hardware-debt-spiral"
  | "tutorial-loop"
  | "honest-independent-builder"
  | "viral-support-catastrophe"
  | "maintainer-exhaustion"
  | "panic-business"
  | "invisible-laboratory"
  | "honest-foundation";

/** A run ending points only at evidence retained in the bounded ledger. */
export interface RunEnding {
  id: RunEndingId;
  title: string;
  outcome: "failure" | "success";
  eventId: string;
  diagnosticUnlockId: DiagnosticUnlockId;
  reachedAtTick: number;
}

/**
 * A small, durable layer of optional in-run offers.  Offers are authored
 * content, not a second simulation clock: they never expire while a run is
 * away and every outcome is applied by the engine before the save is sealed.
 */
export type OpportunityId =
  | "urgent-client"
  | "client-contract"
  | "client-retainer"
  | "client-exclusive"
  | "rival-cup"
  | "rival-ally"
  | "deskflow-popularity"
  | "used-gpu-deal"
  | "research-lead"
  | "research-collab"
  | "creator-review"
  | "creator-studio"
  | "reliability-audit"
  | "power-window"
  | "maintainer-request"
  | "maintainer-covenant"
  | "benchmark-anomaly";

export type OpportunityChoiceId = "primary" | "alternative";

export type OpportunityStakeUnit =
  | "cash"
  | "reputation"
  | "progress"
  | "risk"
  | "attention"
  | "coverage"
  | "knowledge"
  | "debt"
  | "time"
  | "warning"
  | "lock"
  | "hardware";

export interface OpportunityStake {
  label: string;
  amount: number;
  unit: OpportunityStakeUnit;
}

export interface OpportunityOutcome {
  cashDelta?: number;
  reputationDelta?: number;
  attentionDelta?: number;
  expectationDebtDelta?: number;
  competitionProgressDelta?: number;
  competitionOverfitRiskDelta?: number;
  productBuildProgressDelta?: number;
  productServiceDebtDelta?: number;
  productRevenueDelta?: number;
  researchInstitutionalKnowledgeDelta?: number;
  researchRetainedKnowledgeDelta?: number;
  evaluationCoverageDelta?: number;
  evaluationWarningDelta?: number;
  timeHoursDelta?: number;
  freelanceHoursDelta?: number;
  maintenanceHoursDelta?: number;
  hardwarePurchaseId?: string;
  hardwarePurchaseCost?: number;
}

export type RelationshipId =
  | "mara-client"
  | "oren-rival"
  | "ivo-researcher"
  | "sana-creator"
  | "celia-maintainer";

export type RelationshipStage = 0 | 1 | 2 | 3 | 4;

export interface RelationshipRecord {
  id: RelationshipId;
  affinity: number;
  encounters: number;
  stage: RelationshipStage;
  lastOpportunityId: OpportunityId | null;
  lastChoiceId: OpportunityChoiceId | null;
  lastUpdatedTick: number;
  /** First contact choice. It survives later encounters and shapes follow-up weight. */
  relationshipBranch?: OpportunityChoiceId | null;
  /**
   * Mara-only provenance for the retainer.  This survives the later exclusive
   * fork because the current relationship tuple no longer contains the first
   * retainer encounter.
   */
  retainerAcceptedAtTick?: number | null;
}

export interface RelationshipContract {
  id: "mara-retainer";
  title: string;
  cashPerHour: number;
  totalEarned: number;
  cashRemainder: number;
  /** Exact engine tick at which the retainer choice was accepted. */
  startedAtTick: number;
  /** Exact engine tick through which passive income has been credited. */
  lastCreditedTick?: number;
  /** Canonical wall-clock seconds credited at the standard rate. */
  creditedStandardSeconds?: number;
  /** Canonical wall-clock seconds credited at the exclusive rate. */
  creditedExclusiveSeconds?: number;
  /** Exact engine tick at which the exclusive rate was accepted. */
  exclusiveStartedAtTick?: number | null;
  exclusive: boolean;
  lockedOpportunityIds: readonly OpportunityId[];
}

export interface RelationshipUpdate {
  relationshipId: RelationshipId;
  characterName: string;
  title: string;
  summary: string;
  updatedAtTick: number;
}

export interface RelationshipState {
  records: readonly RelationshipRecord[];
  contract: RelationshipContract | null;
  lastUpdate: RelationshipUpdate | null;
}

export interface OpportunityOption {
  id: OpportunityChoiceId;
  label: string;
  summary: string;
  stakes: readonly OpportunityStake[];
  outcome: OpportunityOutcome;
}

export interface DynamicOpportunity {
  id: string;
  opportunityId: OpportunityId;
  title: string;
  kicker: string;
  summary: string;
  details: string;
  createdAtTick: number;
  deferredAtTick: number | null;
  options: readonly [OpportunityOption, OpportunityOption];
}

export interface OpportunityResolution {
  offerId: string;
  opportunityId: OpportunityId;
  title: string;
  choiceId: OpportunityChoiceId;
  choiceLabel: string;
  resolvedAtTick: number;
  summary: string;
  stakes: readonly OpportunityStake[];
  outcome: OpportunityOutcome;
}

export interface OpportunityState {
  /** Content variation is persisted separately from the simulation RNG rail. */
  variant: number;
  pending: DynamicOpportunity | null;
  recentOpportunityIds: readonly OpportunityId[];
  resolved: readonly OpportunityResolution[];
  lastResolution: OpportunityResolution | null;
  nextEligibleTick: number;
  sequence: number;
  /** Hash of meaningful active progress that unlocked the current offer. */
  progressMarker: number;
}

/** Information-only institutional memory retained when a player restarts. */
export interface MetaProgression {
  unlockedDiagnosticIds: readonly DiagnosticUnlockId[];
  completedEndingIds: readonly RunEndingId[];
  replayCount: number;
  /** Optional schema-7 rail. Missing legacy saves read as empty memory. */
  prestige?: PrestigeProgress;
  /**
   * Optional local memory of observed performance. It carries recognition and
   * history across a fresh run, while never carrying resources or topology.
   */
  performance?: PerformanceHistory;
  /** Optional schema-7 local memory of earned optimization challenge tiers. */
  challenges?: OptimizationChallengeState;
}

export type PerformanceRecordMetric =
  | "net"
  | "net-per-hour"
  | "deliveries-per-minute"
  | "success-rate";

export interface PersonalPerformanceRecord {
  metric: PerformanceRecordMetric;
  value: number;
  tick: number;
  workloadId: string;
  settlementEventId: string;
  runId: number;
  sampleSize: number;
  /** Configuration that produced this record, when captured by current builds. */
  build?: BuildSnapshot;
}

/**
 * A complete, immutable pipeline configuration used for comparison and
 * benchmark projections. It contains only owned/configuration state, never
 * resources, queues, RNG, or settlement history.
 */
export interface BuildSnapshot {
  hardwareId: string;
  workloadId: string;
  slots: readonly PipelineSlotState[];
  branchEnabled: boolean;
  computeAllocation: number;
  memoryReserve: number;
  activeExpansionId: string | null;
  modelTierId: string;
  quantization: QuantizationProfile;
  careerSpecialization: CareerSpecializationId | null;
}

export interface PerformanceRecordSet {
  net: PersonalPerformanceRecord | null;
  netPerHour: PersonalPerformanceRecord | null;
  deliveriesPerMinute: PersonalPerformanceRecord | null;
  successRate: PersonalPerformanceRecord | null;
}

export interface PerformanceHistoryEntry {
  settlementEventId: string;
  tick: number;
  workloadId: string;
  economicNet: number;
  success: boolean;
  runId: number;
  /** Configuration used by this settlement when captured by current builds. */
  build?: BuildSnapshot;
}

/**
 * Small, deterministic local history. Recent outcomes are intentionally
 * bounded because the causal ledger can rotate independently of recognition.
 */
export interface PerformanceHistory {
  runId: number;
  totalSettlements: number;
  runSettlements: number;
  runSuccesses: number;
  recent: readonly PerformanceHistoryEntry[];
  best: PerformanceRecordSet;
  lastRecord: PersonalPerformanceRecord | null;
  lastSettlementEventId: string | null;
  lastSettlementTick: number | null;
}

export type OptimizationChallengeId =
  | "green-computing"
  | "speed-demon"
  | "perfectionist"
  | "budget-genius"
  | "minimalist"
  | "heavy-lifter"
  | "reliability-first"
  | "workload-tour"
  | "low-waste"
  | "recovery-artist";

export interface OptimizationChallengeProgress {
  id: OptimizationChallengeId;
  /** Best observed value. It never decreases across runs. */
  bestValue: number;
  /** Current-run value used for streak/count feedback. */
  currentValue: number;
  currentStreak: number;
  currentRunId: number;
  distinctWorkloadIds: readonly string[];
  tier: 0 | 1 | 2 | 3;
  lastSettlementEventId: string | null;
}

export interface OptimizationChallengeAward {
  challengeId: OptimizationChallengeId;
  tier: 1 | 2 | 3;
  eventId: string;
  rewardPoints: number;
}

export interface OptimizationChallengeState {
  runId: number;
  /** Permanent earned tier points. Each tier awards one point. */
  rewardPoints: number;
  progress: readonly OptimizationChallengeProgress[];
  recentSettlementEventIds: readonly string[];
  lastAward: OptimizationChallengeAward | null;
  /** All tier awards produced by the latest settlement, for simultaneous feedback. */
  recentAwards?: readonly OptimizationChallengeAward[];
}

export type PrestigeLessonId =
  | "evidence-notebook"
  | "cost-map"
  | "recovery-playbook"
  | "demand-scout";

export interface PrestigeProgress {
  /** Number of voluntary prestige restarts completed. */
  count: number;
  /** Lessons earned across completed runs. */
  earnedLessonIds: readonly PrestigeLessonId[];
  /** Exactly one contextual lesson carried by the current run. */
  activeLessonId: PrestigeLessonId | null;
}

export interface CareerState {
  schedule: EveningSchedule;
  savings: number;
  electricityCostsIncurred: number;
  operatingCostsIncurred: number;
  costsPaid: number;
  unpaidCosts: number;
  freelanceHours: number;
  freelanceGross: number;
  competition: CompetitionProgress;
  product: ProductProgress;
  unlockedModelTierIds: readonly string[];
  activeModelTierId: string;
  quantization: QuantizationProfile;
  offlinePolicy: OfflinePolicy;
  /** Optional schema-7 rail. Missing legacy saves default to disabled. */
  offlineAutomation?: OfflineAutomation;
  exitAchieved: boolean;
  evaluation: EvaluationState;
  runEnding: RunEnding | null;
  /** Null is the neutral generalist; older schema-7 saves may omit this. */
  specialization: CareerSpecializationId | null;
}

export type LongProjectId =
  | "launch-day"
  | "the-invitational"
  | "research-breakthrough"
  | "enterprise-deal";

export type LongProjectChoiceId = "primary" | "alternative";

export type LongProjectStatus =
  | "available"
  | "active"
  | "choice"
  | "ready"
  | "completed";

export type LongProjectRewardId =
  | "launch-orchestrator"
  | "launch-observer"
  | "cup-trace-harness"
  | "cup-bracket-replay"
  | "breakthrough-context-engine"
  | "research-cache"
  | "lab-capacity-4"
  | "enterprise-node";

export interface LongProjectRecord {
  id: LongProjectId;
  status: LongProjectStatus;
  nightsCompleted: number;
  totalNights: 3;
  startedAtTick: number | null;
  choiceId: LongProjectChoiceId | null;
  rewardId: LongProjectRewardId | null;
  upfrontCostPaid: number;
  choiceCostPaid: number;
  completedAtTick: number | null;
  /** Completed-evening cursor; prevents reload/idle from crediting a night twice. */
  lastCreditedEvening: number;
}

export interface LongProjectState {
  records: readonly LongProjectRecord[];
  activeProjectId: LongProjectId | null;
  lastProjectId: LongProjectId | null;
}

export interface PipelineSlotState {
  slotId: string;
  moduleId: string | null;
}

export interface PipelineMetrics {
  throughputPerMinute: number;
  latencySeconds: number;
  memoryUsed: number;
  memoryAvailable: number;
  memoryPressure: number;
  thermalLoad: number;
  thermalPressure: number;
  predictedQuality: number;
  observedQuality: number;
  reliability: number;
  observability: number;
  evaluationCoverage: number;
  operatingCost: number;
  dominantBottleneck: string;
  bottleneckSlotId: string;
  orderWarnings: readonly string[];
}

export interface JobState {
  queued: number;
  completed: number;
  failed: number;
  processingCarry: number;
  paused: boolean;
  grossEarned: number;
  operatingCostsPaid: number;
  activeTask: QueuedTask | null;
  /** Optional second lane opened by the Parallel Processing breakthrough. */
  parallelTask?: QueuedTask | null;
  waitingTasks: readonly QueuedTask[];
  nextTaskSequence: number;
}

export type AutoJobsStopReason =
  | "disabled"
  | "locked"
  | "running"
  | "no-eligible-offer"
  | "unsafe-pipeline"
  | "reserve-protected"
  | "paused"
  | "run-ended"
  | "failed-task";

/** Durable, opt-in online job policy. It never authorizes offline work. */
export interface AutoJobsState {
  /** Permanent unlock after the manual progression gate is reached. */
  unlocked: boolean;
  /** Successful manual Jobs observed by the online settlement boundary. */
  manualCompleted: number;
  /** Manual-completion watermark at which the unlock was actually earned. */
  unlockEarnedAtManualCompleted: number | null;
  enabled: boolean;
  minMarginPercent: number;
  reserveCash: number;
  preferredWorkloadId: string | null;
  accepted: number;
  completed: number;
  failed: number;
  grossEarned: number;
  operatingCostsPaid: number;
  /** Real paid Auto Routing setup costs, included in realized net. */
  switchingCostsPaid: number;
  netChange: number;
  lastTaskId: string | null;
  lastReason: string;
  lastStopReason: AutoJobsStopReason;
}

export type AutoUpgradeStrategy =
  | "performance"
  | "efficiency"
  | "return-on-investment";

export type AutoUpgradePurchaseKind = "hardware" | "module" | "expansion";

/** The only provenance a Worker-owned Auto Upgrades purchase may carry. */
export type AutoUpgradePurchaseProvenance = "auto-upgrades";

/** Durable evidence for one positive realized settlement that funded policy. */
export interface AutoUpgradeFundingEvidence {
  settlementEventId: string;
  tick: number;
  positiveNet: number;
}

/** Durable provenance for one unique automated capital purchase. */
export interface AutoUpgradePurchaseRecord {
  /** Exact capital-purchase ledger event when it remains in the bounded ledger. */
  ledgerEventId: string;
  /** Exact Worker notice paired with the capital-purchase event. */
  noticeEventId?: string;
  /** Durable Worker-only provenance when both ledger events have rolled out. */
  provenance?: AutoUpgradePurchaseProvenance;
  /** Positive settlement evidence available when this purchase was funded. */
  funding?: AutoUpgradeFundingEvidence;
  itemId: string;
  kind: AutoUpgradePurchaseKind;
  cost: number;
  tick: number;
}

export type AutoUpgradesStopReason =
  | "disabled"
  | "locked"
  | "running"
  | "no-eligible-upgrade"
  | "reserve-protected"
  | "budget-building"
  | "paused"
  | "run-ended";

/** Durable, opt-in Worker policy for reinvesting realized job profit. */
export interface AutoUpgradesState {
  /** Permanent unlock after the manual progression gate is reached. */
  unlocked: boolean;
  /** Manual successful Jobs observed when the unlock was earned. */
  manualCompleted: number;
  unlockEarnedAtManualCompleted: number | null;
  enabled: boolean;
  /** Percentage of each positive realized settlement net added to the pool. */
  investmentPercent: number;
  reserveCash: number;
  strategy: AutoUpgradeStrategy;
  /** Positive realized profit waiting for an eligible catalogue item. */
  reinvestmentPool: number;
  /** Cumulative positive settlement net observed while this rail was active. */
  positiveRealizedNet?: number;
  /** Latest positive settlement retained as a durable rollover anchor. */
  lastFunding?: AutoUpgradeFundingEvidence;
  purchased: number;
  spent: number;
  /** Durable unique paid ownership evidence; survives bounded ledger rollover. */
  purchaseHistory?: readonly AutoUpgradePurchaseRecord[];
  lastPurchaseId: string | null;
  lastPurchaseKind: AutoUpgradePurchaseKind | null;
  lastReason: string;
  lastStopReason: AutoUpgradesStopReason;
}

export type AutoRoutingStrategy =
  | "profit-per-hour"
  | "reliability"
  | "resource-use";

/** A player-approved, owned-only pipeline snapshot used by Auto Routing. */
export interface AutoRoutingPreset {
  id: string;
  name: string;
  slots: readonly PipelineSlotState[];
  hardwareId: string;
  workloadId: string;
  branchEnabled: boolean;
  computeAllocation: number;
  memoryReserve: number;
  activeExpansionId: string | null;
}

export type AutoRoutingDecision = "idle" | "stay" | "switch" | "blocked";

/** Durable, explicit, online-only route policy for Auto Jobs. */
export interface AutoRoutingState {
  enabled: boolean;
  strategy: AutoRoutingStrategy;
  presets: readonly AutoRoutingPreset[];
  activePresetId: string | null;
  /** Real-time setup delay remaining before the next contract may process. */
  setupRemainingSeconds: number;
  switches: number;
  switchingCostsPaid: number;
  lastDecision: AutoRoutingDecision;
  lastReason: string;
  lastSwitchTick: number | null;
}

export interface QueuedTask {
  id: string;
  workloadId: string;
  lockedGrossQuote: number;
  acceptedAtTick: number;
  progress: number;
  /** Missing on legacy tasks and therefore treated as manual. */
  source?: "manual" | "auto";
}

export interface WorkloadDemandState {
  workloadId: string;
  level: number;
  previousQuote: number;
  successfulCompletions: number;
}

export interface WorkloadQuote {
  workloadId: string;
  grossQuote: number;
  demandPercent: number;
  trend: "rising" | "steady" | "falling";
  reason: string;
  /** Present only while Predictive Routing is active; keeps the forecast legible in Jobs. */
  forecastGrossQuote?: number;
  forecastDelta?: number;
}

export interface JobSettlement {
  tick: number;
  workloadId: string;
  completed: number;
  failed: number;
  grossPayout: number;
  operatingCost: number;
  netChange: number;
  taskId: string;
  lockedGrossQuote: number;
  /**
   * Exact event identity written with a new settlement. Older schema-7 saves
   * legitimately lack it, so presentation must treat their cause as unknown.
   */
  ledgerEventId?: string;
}

export interface UpgradeNotice {
  kind: EventKind;
  message: string;
}

export interface Resources {
  money: number;
  timeHours: number;
  electricityKwh: number;
  reputation: number;
}

export type EventKind = "info" | "success" | "warning" | "failure";

/** Closed engine causes for a failed job settlement's own ledger record. */
export const JOB_SETTLEMENT_FAILURE_CAUSES = [
  "no-model-stage",
  "memory-capacity-exceeded",
  "malformed-output",
] as const;

export type JobSettlementFailureCause =
  (typeof JOB_SETTLEMENT_FAILURE_CAUSES)[number];

export const JOB_SETTLEMENT_FAILURE_CAUSE_TEXT: Readonly<
  Record<JobSettlementFailureCause, string>
> = {
  "no-model-stage": "The active pipeline had no model stage.",
  "memory-capacity-exceeded": "Required memory exceeded available memory.",
  "malformed-output": "A processor emitted malformed output.",
};

export function isJobSettlementFailureCause(
  value: unknown,
): value is JobSettlementFailureCause {
  return (
    typeof value === "string" &&
    (JOB_SETTLEMENT_FAILURE_CAUSES as readonly string[]).includes(value)
  );
}

/**
 * Causal categories are evidence annotations, not an omniscient narrative.
 * A postmortem renders these records directly from its linked ledger event.
 */
export interface CausalEvidence {
  directCauses: readonly string[];
  contributingFactors: readonly string[];
  correlations: readonly string[];
  hypotheses: readonly string[];
  unknowns: readonly string[];
}

export interface LedgerEvent {
  id: string;
  tick: number;
  kind: EventKind;
  message: string;
  /** Optional structured transition provenance for current engine writes. */
  capitalPurchaseId?: string;
  capitalPurchaseType?: "hardware" | "module" | "expansion";
  capitalPurchaseCost?: number;
  /** Present only on Worker-owned Auto Upgrades capital-purchase events. */
  capitalPurchaseSource?: AutoUpgradePurchaseProvenance;
  expansionActivationId?: string;
  /** Engine-authored topology transitions used by stale-save reconstruction. */
  modulePlacementId?: string;
  modulePlacementSlotId?: string;
  modulePlacementFromSlotId?: string;
  moduleRemovalId?: string;
  moduleRemovalSlotId?: string;
  /** Exact queue transaction payload; absent on older retained history. */
  queuedTaskIds?: readonly string[];
  queuedTaskWorkloadIds?: readonly string[];
  queuedTaskQuotes?: readonly number[];
  /**
   * Exact task linkage written only for engine-owned job settlement records.
   * It avoids treating descriptive ledger prose as causal provenance.
   */
  settlementTaskId?: string;
  /** Present only when the settled task was accepted by Auto Jobs. */
  automationSource?: "auto-jobs";
  settlementWorkloadId?: string;
  settlementLockedGrossQuote?: number;
  settlementGrossPayout?: number;
  settlementOperatingCost?: number;
  settlementOperatingCostPaid?: number;
  settlementNetChange?: number;
  settlementFailureCause?: JobSettlementFailureCause;
  /** Provenance for a paid Worker-owned Auto Routing switch. */
  routingPresetId?: string;
  routingAction?: "switch";
  routingStrategy?: AutoRoutingStrategy;
  routingSwitchCost?: number;
  routingSetupDelaySeconds?: number;
  directCause?: string;
  contributingCondition?: string;
  causal?: CausalEvidence;
}

export interface MigrationMetadata {
  sourceSchemaVersion: number;
  steps: readonly string[];
}

export interface SaveIntegrity {
  algorithm: typeof SAVE_INTEGRITY_ALGORITHM;
  digest: string;
}

/**
 * The compact, durable guide for a genuinely new local run. It records only
 * completed player actions; it does not award money, alter quotes, or queue
 * work on the player's behalf.
 */
export type FirstSessionStep =
  | "queue-starter"
  | "observe-settlement"
  | "buy-and-install"
  | "complete";

export interface FirstSessionProgress {
  step: FirstSessionStep;
  starterTaskId: string | null;
  observedSettlementTaskId: string | null;
  purchasedModuleId: string | null;
}

export interface SimulationState {
  schemaVersion: typeof SCHEMA_VERSION;
  contentVersion: typeof CONTENT_VERSION;
  migration: MigrationMetadata;
  integrity: SaveIntegrity;
  seed: number;
  rngState: number;
  tick: number;
  hardwareId: string;
  ownedHardwareIds: readonly string[];
  ownedModuleIds: readonly string[];
  ownedExpansionIds: readonly string[];
  activeExpansionId: string | null;
  unlockedWorkloadIds: readonly string[];
  workloadDemand: readonly WorkloadDemandState[];
  workloadId: string;
  slots: readonly PipelineSlotState[];
  branchEnabled: boolean;
  computeAllocation: number;
  memoryReserve: number;
  resources: Resources;
  career: CareerState;
  research: ResearchState;
  hypeFear: HypeFearState;
  laboratory: LaboratoryState;
  meta: MetaProgression;
  firstSession: FirstSessionProgress;
  jobs: JobState;
  /** Optional schema-7 rail. Missing legacy saves default to disabled. */
  autoJobs?: AutoJobsState;
  /** Optional schema-7 rail. Missing legacy saves default to disabled. */
  autoRouting?: AutoRoutingState;
  /** Optional schema-7 rail. Missing legacy saves default to disabled. */
  autoUpgrades?: AutoUpgradesState;
  /** Optional schema-7 rail. Missing legacy saves default to undiscovered. */
  breakthroughs?: BreakthroughState;
  lastSettlement: JobSettlement | null;
  metrics: PipelineMetrics;
  baselineMetrics: PipelineMetrics | null;
  baselineLabel: string | null;
  failedModuleId: string | null;
  lastWarning: string;
  lastUpgradeNotice: UpgradeNotice | null;
  eventSequence: number;
  ledger: readonly LedgerEvent[];
  /** Optional only while restoring schema-7 saves written before checkpoints. */
  causalEvidenceSnapshot?: CausalEvidenceSnapshot;
  /** Durable authored-opportunity rail; older schema-7 saves receive an empty default. */
  opportunities: OpportunityState;
  /** Optional schema-7 relationship rail. Older sealed saves receive defaults. */
  relationships?: RelationshipState;
  /** Optional schema-7 long-project rail. Older sealed saves receive defaults. */
  longProjects?: LongProjectState;
}

export type SimulationCommand =
  | {
      type: "PLACE_MODULE";
      moduleId: string;
      slotId: string;
      fromSlotId?: string;
    }
  | { type: "SET_WORKLOAD"; workloadId: string }
  | { type: "BUY_HARDWARE"; hardwareId: string }
  | { type: "EQUIP_HARDWARE"; hardwareId: string }
  | { type: "BUY_MODULE"; moduleId: string }
  | { type: "BUY_EXPANSION"; expansionId: string }
  | { type: "SET_EXPANSION_ACTIVE"; active: boolean }
  | { type: "REMOVE_MODULE"; slotId: string }
  | { type: "SET_COMPUTE_ALLOCATION"; percent: number }
  | { type: "SET_MEMORY_RESERVE"; percent: number }
  | { type: "RESTORE_BUILD"; build: BuildSnapshot }
  | { type: "TOGGLE_BRANCH" }
  | { type: "QUEUE_JOBS"; count: number }
  | { type: "CLEAR_WAITING_TASKS" }
  | { type: "TOGGLE_PAUSE" }
  | {
      type: "SET_AUTO_JOBS";
      enabled: boolean;
      minMarginPercent?: number;
      reserveCash?: number;
      preferredWorkloadId?: string | null;
    }
  | {
      type: "SET_AUTO_ROUTING";
      enabled: boolean;
      strategy?: AutoRoutingStrategy;
      presets?: readonly AutoRoutingPreset[];
    }
  | {
      type: "SET_AUTO_UPGRADES";
      enabled: boolean;
      investmentPercent?: number;
      reserveCash?: number;
      strategy?: AutoUpgradeStrategy;
    }
  | {
      type: "SET_BREAKTHROUGH";
      id:
        | "parallel-processing"
        | "adaptive-cooling"
        | "self-optimization"
        | "predictive-routing"
        | "experimental-overclocking";
      active: boolean;
    }
  | { type: "CAPTURE_BASELINE"; label: string }
  | { type: "SET_EVENING_ALLOCATION"; route: CareerRoute; hours: number }
  | { type: "RUN_EVENING" }
  | { type: "START_LONG_PROJECT"; projectId: LongProjectId }
  | {
      type: "CHOOSE_LONG_PROJECT";
      projectId: LongProjectId;
      choiceId: LongProjectChoiceId;
    }
  | { type: "FINISH_LONG_PROJECT"; projectId: LongProjectId }
  | {
      type: "SELECT_CAREER_SPECIALIZATION";
      specializationId: CareerSpecializationId;
    }
  | { type: "DEPOSIT_SAVINGS"; amount: number }
  | { type: "WITHDRAW_SAVINGS"; amount: number }
  | { type: "SELECT_LOCAL_MODEL_TIER"; modelTierId: string }
  | { type: "SET_QUANTIZATION"; profile: QuantizationProfile }
  | { type: "SUBMIT_COMPETITION" }
  | { type: "RELEASE_PRODUCT" }
  | { type: "RUN_PUBLIC_EVALUATION" }
  | { type: "RUN_PRIVATE_EVALUATION" }
  | { type: "CONCLUDE_INDEPENDENT_RUN" }
  | { type: "SET_RESEARCH_GOAL"; text: string }
  | { type: "SET_RESEARCH_COMPUTE_ALLOCATION"; percent: number }
  | { type: "INSPECT_RESEARCH_PROJECT"; projectId: string }
  | { type: "RECRUIT_RESEARCHER"; researcherId: string }
  | { type: "RELEASE_RESEARCHER"; researcherId: string }
  | { type: "SET_RESEARCH_TEAM"; researcherIds: readonly string[] }
  | { type: "START_RESEARCH"; projectId: string }
  | { type: "FIRST_PRINCIPLES_RECONSTRUCTION" }
  | { type: "COVER_NARRATIVE"; narrativeId: string; creatorId: string }
  | {
      type: "PUBLISH_PREDICTION";
      narrativeId: string;
      prediction: NarrativePrediction;
      confidence: number;
    }
  | { type: "RESPOND_TO_NARRATIVE"; response: NarrativeResponseId }
  | { type: "RESPOND_TO_FEAR"; response: FearResponseId }
  | { type: "SWITCH_TOOL"; toolId: ToolId }
  | { type: "BUY_LAB_MACHINE"; machineId: LaboratoryMachineId }
  | { type: "ADD_LAB_PIPELINE"; pipelineId: LaboratoryPipelineId }
  | {
      type: "ASSIGN_LAB_MACHINE";
      pipelineId: LaboratoryPipelineId;
      machineId: LaboratoryMachineId;
    }
  | {
      type: "SET_LAB_MACHINE_SPECIALIZATION";
      machineId: LaboratoryMachineId;
      specialization: LaboratoryMachineSpecialization;
    }
  | { type: "INVITE_LAB_COLLABORATOR"; researcherId: string }
  | {
      type: "SET_LAB_REPRODUCIBILITY";
      field: "versionedConfigs" | "lockedSeeds" | "independentEvaluation";
      enabled: boolean;
    }
  | { type: "DOCUMENT_LAB_RUN" }
  | { type: "SET_LAB_CULTURE"; cultureId: LaboratoryCultureId }
  | { type: "SELECT_LAB_SCENARIO"; scenarioId: LaboratoryScenarioId }
  | { type: "QUEUE_LAB_RUN"; pipelineId: LaboratoryPipelineId; count?: number }
  | { type: "FOUND_LAB"; decision: LaboratoryFoundingDecision }
  | {
      type: "UPGRADE_LAB_INFRASTRUCTURE";
      upgrade: LaboratoryInfrastructureUpgrade;
    }
  | {
      type: "SET_LAB_INFRASTRUCTURE_MODE";
      mode: LaboratoryInfrastructureMode;
    }
  | {
      type: "START_LAB_MEGAPROJECT";
      projectId: LaboratoryMegaprojectId;
      leadResearcherId: LaboratoryCollaboratorId;
      supportResearcherIds: readonly LaboratoryCollaboratorId[];
    }
  | {
      type: "CHOOSE_LAB_MEGAPROJECT";
      projectId: LaboratoryMegaprojectId;
      choiceId: LaboratoryMegaprojectChoiceId;
    }
  | {
      type: "PAUSE_LAB_MEGAPROJECT";
      projectId: LaboratoryMegaprojectId;
    }
  | {
      type: "SET_OFFLINE_POLICY";
      enabled: boolean;
      maxHours: number;
      maxElectricityCost: number;
      maxOperatingCost: number;
      minReliability: number;
    }
  | { type: "APPLY_OFFLINE_POLICY"; requestedHours: number }
  | {
      type: "SET_OFFLINE_AUTOMATION";
      enabled: boolean;
      maxHours: number;
      spendingCap: number;
      maxRetries: number;
      maxRisk: number;
      minEvaluationCoverage: number;
      reserveCash: number;
    }
  | { type: "APPLY_OFFLINE_AUTOMATION"; requestedHours: number }
  | {
      type: "RESOLVE_OPPORTUNITY";
      offerId: string;
      choiceId: OpportunityChoiceId | "defer";
    }
  | {
      type: "PRESTIGE_RESTART";
      lessonId: PrestigeLessonId;
      seed?: number;
      opportunityVariant?: number;
    }
  | { type: "RESET"; seed?: number; opportunityVariant?: number };

export type WorkerRequest = (
  | {
      type: "INIT";
      seed?: number;
      savedState?: unknown;
      opportunityVariant?: number;
    }
  | { type: "COMMAND"; command: SimulationCommand }
  | { type: "COMMAND_BATCH"; commands: readonly SimulationCommand[] }
  | { type: "TICK"; seconds: number }
) & { requestId?: number };

export type WorkerResponse = {
  type: "STATE";
  state: SimulationState;
  requestId?: number;
};
