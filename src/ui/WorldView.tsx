import {
  audienceLabels,
  creatorCoverageFit,
  findCreator,
  findNarrativeTemplate,
  toolOptions,
} from "../simulation/hypeFearCatalog";
import { hypeFearRecognition } from "../simulation/hypeFear";
import type {
  FearResponseId,
  NarrativeInstance,
  NarrativePrediction,
  NarrativeResponseId,
  SimulationCommand,
  SimulationState,
} from "../simulation/types";
import {
  DecisionSummary,
  LockedState,
  StatusGauge,
  SurfacePager,
} from "./commandDeck";
import { presentWorldDecision } from "./editorial";

interface WorldViewProps {
  state: SimulationState;
  command: (command: SimulationCommand) => unknown;
}

const predictionChoices: readonly {
  id: NarrativePrediction;
  label: string;
  confidence: number;
}[] = [
  { id: "lands", label: "Predict it lands", confidence: 0.65 },
  { id: "partial", label: "Predict a narrower result", confidence: 0.5 },
  { id: "delayed", label: "Predict a delay", confidence: 0.35 },
];

const hypeResponses: readonly {
  id: NarrativeResponseId;
  label: string;
  detail: string;
}[] = [
  {
    id: "publish-evidence",
    label: "Publish supported evidence",
    detail: "Lower expectation debt; grow patient partners.",
  },
  {
    id: "acknowledge-uncertainty",
    label: "Acknowledge uncertainty",
    detail: "Make the confidence range legible to cautious reviewers.",
  },
  {
    id: "double-down",
    label: "Double down",
    detail: "Keep attention while selecting escalation-seeking stakeholders.",
  },
  {
    id: "go-quiet",
    label: "Go quiet",
    detail: "Reduce pressure and reach; momentum audiences remember the pause.",
  },
];

const fearResponses: readonly {
  id: FearResponseId;
  label: string;
  detail: string;
}[] = [
  {
    id: "stabilize",
    label: "Stabilize the system",
    detail: "Reduce fear and tool-switching panic through continuity.",
  },
  {
    id: "publish-boundaries",
    label: "Publish boundaries",
    detail: "Give researchers and customers a supported workload boundary.",
  },
  {
    id: "pause-and-measure",
    label: "Pause and measure",
    detail: "Keep uncertainty visible while evidence catches up.",
  },
  {
    id: "switch-tool",
    label: "Switch tool in response",
    detail: "Relieve urgency now; create durable continuity panic.",
  },
];

function simulatedHoursUntil(state: SimulationState, tick: number): number {
  return Math.max(0, ((tick - state.tick) * 70) / 3_600_000);
}

function formatPercent(value: number): string {
  return `${Math.round(value * 100)}%`;
}

function NarrativeDetails({ narrative }: { narrative: NarrativeInstance }) {
  const source = findCreator(narrative.sourceArchetypeId);
  const template = findNarrativeTemplate(narrative.templateId);
  const deadlineHours = template?.deadlineHours.toFixed(1) ?? "bounded";
  return (
    <>
      <p className="world-narrative-claim">{narrative.claim}</p>
      <p className="world-narrative-source">
        <strong>{source?.name ?? "Original creator"}</strong> · {source?.label}
        {source ? ` · ${source.usefulness}` : null}
      </p>
      <dl className="world-fact-grid">
        <div>
          <dt>Target audiences</dt>
          <dd>
            {narrative.targetAudiences
              .map((id) => audienceLabels[id])
              .join(" · ")}
          </dd>
        </div>
        <div>
          <dt>Evidence strength</dt>
          <dd>
            {formatPercent(narrative.evidenceStrength)} · bounded estimate
          </dd>
        </div>
        <div>
          <dt>Deadline</dt>
          <dd>{deadlineHours}H from coverage · prediction required</dd>
        </div>
        <div>
          <dt>Beneficiaries</dt>
          <dd>{narrative.beneficiaries.join(" · ")}</dd>
        </div>
        <div>
          <dt>Counterevidence</dt>
          <dd>{narrative.counterevidence.join(" ")}</dd>
        </div>
        <div>
          <dt>Active effects</dt>
          <dd>{narrative.activeEffects.join(" ")}</dd>
        </div>
        <div>
          <dt>Resolution rules</dt>
          <dd>{narrative.resolutionRules.join(" ")}</dd>
        </div>
      </dl>
    </>
  );
}

function ResponsePanel({
  narrative,
  command,
}: {
  narrative: NarrativeInstance;
  command: (command: SimulationCommand) => unknown;
}) {
  const choices = narrative.kind === "hype" ? hypeResponses : fearResponses;
  return (
    <section
      className="panel world-response"
      aria-labelledby="world-response-title"
      data-testid="pending-narrative-response"
    >
      <span className="eyebrow">Response required · {narrative.kind}</span>
      <h2 id="world-response-title">The deadline has an audience now</h2>
      <p>
        <strong>{narrative.resolution?.headline}</strong>{" "}
        {narrative.resolution?.supportedEvidence}
      </p>
      <p className="world-uncertainty">
        Supported uncertainty: confidence range{" "}
        {formatPercent(narrative.resolution?.confidenceRange.min ?? 0)}–
        {formatPercent(narrative.resolution?.confidenceRange.max ?? 0)}. A
        response changes stakeholder selection and expectation debt.
      </p>
      <div className="world-response-actions">
        {choices.map((choice, index) => (
          <button
            type="button"
            key={choice.id}
            className={index === 0 ? "primary-action" : "text-action"}
            onClick={() =>
              command(
                narrative.kind === "hype"
                  ? {
                      type: "RESPOND_TO_NARRATIVE",
                      response: choice.id as NarrativeResponseId,
                    }
                  : {
                      type: "RESPOND_TO_FEAR",
                      response: choice.id as FearResponseId,
                    },
              )
            }
          >
            <strong>{choice.label}</strong>
            <small>{choice.detail}</small>
          </button>
        ))}
      </div>
    </section>
  );
}

function NarrativeCard({
  state,
  narrative,
  command,
}: {
  state: SimulationState;
  narrative: NarrativeInstance;
  command: (command: SimulationCommand) => unknown;
}) {
  const eligibleCreators = [
    "developer-tastemaker",
    "ai-news-amplifier",
    "builder-opportunity",
    "skeptic",
  ]
    .map((id) => findCreator(id))
    .filter(
      (creator): creator is NonNullable<ReturnType<typeof findCreator>> =>
        creator !== undefined &&
        creator.audienceIncentives.some((audience) =>
          narrative.targetAudiences.includes(audience),
        ),
    );
  const template = findNarrativeTemplate(narrative.templateId);
  const creatorChoices = template
    ? eligibleCreators
        .map((creator) => ({
          creator,
          fit: creatorCoverageFit(creator, template),
        }))
        .filter(({ fit }) => fit.eligible)
    : [];
  const hours = simulatedHoursUntil(state, narrative.deadlineTick);
  return (
    <article
      className={`panel world-narrative ${narrative.kind}`}
      data-testid="narrative-card"
    >
      <div className="section-heading">
        <div>
          <span className="eyebrow">
            {narrative.kind === "hype" ? "Hype signal" : "Fear signal"} ·{" "}
            {narrative.status}
          </span>
          <h2>
            {narrative.kind === "hype"
              ? "A promise is circulating"
              : "A warning is circulating"}
          </h2>
        </div>
        <span className="choice-stat">
          {narrative.status === "available"
            ? "COVER NEXT"
            : narrative.status === "awaiting-prediction"
              ? `${hours.toFixed(1)}H TO PREDICT`
              : narrative.status === "countdown"
                ? `${hours.toFixed(1)}H LEFT`
                : "RESOLVED"}
        </span>
      </div>
      <NarrativeDetails narrative={narrative} />
      {narrative.status === "available" ? (
        <div className="world-actions" aria-label="Choose creator coverage">
          <strong>
            Choose a creator whose audience, preferences, and access fit this
            claim.
          </strong>
          {creatorChoices.map(({ creator, fit }) => (
            <button
              type="button"
              className="primary-action"
              key={creator.id}
              aria-label={`Cover with ${creator.name}`}
              onClick={() =>
                command({
                  type: "COVER_NARRATIVE",
                  narrativeId: narrative.id,
                  creatorId: creator.id,
                })
              }
            >
              Cover with {creator.name}
              <small>
                {Math.round(fit.score * 100)}% fit ·{" "}
                {creator.preferences.join(" · ")} · {creator.access}
              </small>
            </button>
          ))}
          {creatorChoices.length === 0 ? (
            <p role="status">
              No creator currently has the required preference and access for
              this claim.
            </p>
          ) : null}
        </div>
      ) : null}
      {narrative.status === "awaiting-prediction" ? (
        <div className="world-actions" aria-label="Choose deadline prediction">
          <strong>
            Make one explicit prediction before the countdown resolves.
          </strong>
          {predictionChoices.map((choice) => (
            <button
              type="button"
              className="primary-action"
              key={choice.id}
              onClick={() =>
                command({
                  type: "PUBLISH_PREDICTION",
                  narrativeId: narrative.id,
                  prediction: choice.id,
                  confidence: choice.confidence,
                })
              }
            >
              {choice.label}
            </button>
          ))}
        </div>
      ) : null}
      {narrative.status === "countdown" ? (
        <p className="world-countdown" role="status" aria-live="polite">
          Countdown active. The result is deterministic, but the evidence range
          remains uncertain until the deadline.
        </p>
      ) : null}
    </article>
  );
}

function WorldRecognitionBoard({ state }: { state: SimulationState }) {
  const steps = [
    {
      label: "Accepted delivery",
      detail: "Ship one completed workload",
      complete: state.jobs.completed > 0,
      progress: `${Math.min(1, state.jobs.completed)}/1`,
    },
    {
      label: "Reputation",
      detail: "Build a 0.15 public signal",
      complete: state.resources.reputation >= 0.15,
      progress: `${Math.min(0.15, state.resources.reputation).toFixed(2)}/0.15`,
    },
    {
      label: "Product release",
      detail: "Release a demonstrated product",
      complete: state.career.product.released,
      progress: state.career.product.released ? "ready" : "pending",
    },
  ] as const;
  const complete = steps.filter((step) => step.complete).length;
  const next = steps.find((step) => !step.complete);

  return (
    <div
      className="world-recognition-board"
      data-testid="world-recognition-checklist"
      aria-label={`First Recognition checklist, ${complete} of ${steps.length} signals ready, any one opens World`}
    >
      <div className="world-recognition-heading">
        <span className="eyebrow">First Recognition · any one opens World</span>
        <strong>
          {complete}/{steps.length} signals
        </strong>
      </div>
      <ol className="world-recognition-list">
        {steps.map((step) => (
          <li className={step.complete ? "is-complete" : ""} key={step.label}>
            <span className="world-recognition-mark" aria-hidden="true">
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
      <div className="world-recognition-next">
        <span>Next</span>
        <strong>
          {next
            ? `${next.label} · ${next.detail}`
            : "Choose the next narrative"}
        </strong>
      </div>
    </div>
  );
}

function WorldSignalBoard({
  state,
  narrative,
}: {
  state: SimulationState;
  narrative: NarrativeInstance | null;
}) {
  const world = state.hypeFear;
  const signals = [
    {
      label: "Attention",
      value: world.attention,
      max: 100,
      display: world.attention.toFixed(1),
      unit: "/100",
      detail: "audience reach",
    },
    {
      label: "Debt",
      value: world.expectationDebt * 100,
      max: 100,
      display: formatPercent(world.expectationDebt),
      unit: "",
      detail: "promise load",
    },
    {
      label: "Fear",
      value: world.fear * 100,
      max: 100,
      display: formatPercent(world.fear),
      unit: "",
      detail: "switch pressure",
    },
  ] as const;
  return (
    <div className="world-signal-board" data-testid="world-signal-board">
      {signals.map((signal) => (
        <div className="world-signal-metric" key={signal.label}>
          <div className="world-signal-metric-heading">
            <span className="eyebrow">{signal.label}</span>
            <strong>
              {signal.display}
              {signal.unit ? <small>{signal.unit}</small> : null}
            </strong>
          </div>
          <div
            className="world-signal-bar"
            role="meter"
            aria-label={signal.label}
            aria-valuemin={0}
            aria-valuemax={signal.max}
            aria-valuenow={Math.round(signal.value * 10) / 10}
          >
            <span style={{ width: `${Math.min(100, signal.value)}%` }} />
          </div>
          <small className="world-signal-metric-detail">{signal.detail}</small>
        </div>
      ))}
      <div className="world-signal-next">
        <span className="eyebrow">Next signal</span>
        <strong>
          {narrative
            ? narrative.status === "available"
              ? "Choose a creator"
              : narrative.status === "awaiting-prediction"
                ? "Make a prediction"
                : narrative.status === "countdown"
                  ? "Hold the line"
                  : "Review the result"
            : "Review audiences"}
        </strong>
        <small>one deliberate response</small>
      </div>
    </div>
  );
}

export function WorldView({ state, command }: WorldViewProps) {
  const hypeFear = state.hypeFear;
  const recognized =
    hypeFear.unlocked ||
    hypeFearRecognition({
      jobsCompleted: state.jobs.completed,
      reputation: state.resources.reputation,
      productReleased: state.career.product.released,
    });
  const recognitionProgress = `${Math.min(1, state.jobs.completed)}/1 delivery · ${Math.min(0.15, state.resources.reputation).toFixed(2)}/0.15 reputation · ${state.career.product.released ? "product released" : "no product"}`;
  const recognitionRequirement =
    "First Recognition · one accepted delivery, 0.15 reputation, or product release";
  const narrative = hypeFear.activeNarrativeId
    ? (hypeFear.narratives.find(
        (item) => item.id === hypeFear.activeNarrativeId,
      ) ?? null)
    : null;
  const pendingNarrative = hypeFear.pendingResponse
    ? (hypeFear.narratives.find(
        (item) => item.id === hypeFear.pendingResponse?.narrativeId,
      ) ?? null)
    : null;
  return (
    <SurfacePager label="World">
      <section
        className="panel world-hero"
        aria-labelledby="world-title"
        data-testid="world-view"
      >
        <span className="eyebrow">Milestone 5 · bounded public pressure</span>
        <h2 id="world-title">Hype &amp; Fear</h2>
        <p>
          Original creators turn demonstrated capability into public narratives.
          Attention is bounded; deadlines resolve against measured capability,
          and every response leaves a stakeholder consequence.
        </p>
        {!recognized ? (
          <div className="world-locked" role="status">
            <WorldRecognitionBoard state={state} />
          </div>
        ) : (
          <WorldSignalBoard state={state} narrative={narrative} />
        )}
        <DecisionSummary
          className="world-decision-summary"
          compact
          decision={presentWorldDecision(state)}
        />
      </section>

      <section
        className={`panel world-meters ${recognized ? "" : "progression-locked-surface"}`}
        aria-labelledby="world-meters-title"
        data-progressive-state={recognized ? "open" : "locked"}
      >
        <div className="section-heading">
          <div>
            <span className="eyebrow">Visible pressure</span>
            <h2 id="world-meters-title">What the audience is carrying</h2>
          </div>
          <span className="choice-stat">BOUNDED</span>
        </div>
        {recognized ? (
          <>
            <div className="world-meter-grid">
              <StatusGauge
                label="Attention"
                value={hypeFear.attention}
                display={`${hypeFear.attention.toFixed(1)} / 100`}
              />
              <StatusGauge
                label="Fear"
                value={hypeFear.fear * 100}
                display={formatPercent(hypeFear.fear)}
                tone="warning"
              />
              <StatusGauge
                label="Expectation debt"
                value={hypeFear.expectationDebt * 100}
                display={formatPercent(hypeFear.expectationDebt)}
                tone="failure"
              />
              <StatusGauge
                label="Tool-switching panic"
                value={hypeFear.toolSwitchingPanic * 100}
                display={formatPercent(hypeFear.toolSwitchingPanic)}
                tone="evidence"
              />
            </div>
            <p className="world-uncertainty">
              Attention cannot exceed 100. Expectation debt and fear are
              pressures, not capability proof; the resolution range is always
              shown with the narrative.
            </p>
          </>
        ) : (
          <LockedState
            title="Pressure stays quiet until recognition."
            requirement={recognitionRequirement}
            progress={recognitionProgress}
            nextAction="Complete a delivery, build reputation, or release a product; no narrative starts before evidence exists."
          />
        )}
      </section>

      {pendingNarrative ? (
        <ResponsePanel narrative={pendingNarrative} command={command} />
      ) : null}
      {narrative && !hypeFear.pendingResponse ? (
        <NarrativeCard state={state} narrative={narrative} command={command} />
      ) : null}

      <section
        className={`panel world-audiences ${recognized ? "" : "progression-locked-surface"}`}
        aria-labelledby="world-audiences-title"
        data-testid="audience-reputation"
      >
        <div className="section-heading">
          <div>
            <span className="eyebrow">Audience-specific reputation</span>
            <h2 id="world-audiences-title">Who is still listening?</h2>
          </div>
          <span className="choice-stat">DURABLE</span>
        </div>
        {recognized ? (
          <div className="world-audience-grid">
            {Object.entries(hypeFear.audienceReputation).map(([id, value]) => (
              <div className="world-audience" key={id}>
                <span>{audienceLabels[id as keyof typeof audienceLabels]}</span>
                <strong>{formatPercent(value)}</strong>
              </div>
            ))}
          </div>
        ) : (
          <LockedState
            title="Audience standing is hidden"
            requirement="Unlock Hype & Fear recognition first"
            progress={recognitionProgress}
            nextAction="Return after a delivery, reputation, or product release."
          />
        )}
        {recognized ? (
          <p>
            Stakeholder selection · escalation seekers{" "}
            {formatPercent(hypeFear.stakeholderSelection.escalationSeekers)} ·
            patient partners{" "}
            {formatPercent(hypeFear.stakeholderSelection.patientPartners)} ·
            support-heavy users{" "}
            {formatPercent(hypeFear.stakeholderSelection.supportHeavyUsers)} ·
            cautious reviewers{" "}
            {formatPercent(hypeFear.stakeholderSelection.cautiousReviewers)}.
          </p>
        ) : null}
      </section>

      <section
        className={`panel world-tools ${recognized ? "" : "progression-locked-surface"}`}
        aria-labelledby="world-tools-title"
      >
        <div className="section-heading">
          <div>
            <span className="eyebrow">Fear response neighbor</span>
            <h2 id="world-tools-title">Tool-switching panic</h2>
          </div>
          <span className="choice-stat">{hypeFear.toolSwitches} SWITCHES</span>
        </div>
        <p className={recognized ? undefined : "visually-hidden"}>
          Current tool:{" "}
          <strong>
            {
              toolOptions.find((tool) => tool.id === hypeFear.currentToolId)
                ?.name
            }
          </strong>
          . Switching is reversible, but evidence continuity is not free.
        </p>
        <div
          className={`world-tool-grid ${recognized ? "" : "progression-locked-preview"}`}
        >
          {!recognized ? (
            <LockedState
              title="Tool responses unlock with public pressure"
              requirement={recognitionRequirement}
              progress={recognitionProgress}
              nextAction="Complete recognition; switching never happens automatically."
            />
          ) : null}
          {toolOptions
            .filter((tool) => recognized || tool.name === "Fast new runtime")
            .map((tool) => (
              <button
                type="button"
                className="text-action"
                key={tool.id}
                aria-label={tool.name}
                disabled={
                  !recognized ||
                  tool.id === hypeFear.currentToolId ||
                  Boolean(hypeFear.pendingResponse)
                }
                onClick={() =>
                  command({ type: "SWITCH_TOOL", toolId: tool.id })
                }
              >
                <strong>{tool.name}</strong>
                <small>{tool.tradeoff}</small>
              </button>
            ))}
        </div>
      </section>

      <section
        className={`panel world-feed ${recognized ? "" : "progression-locked-surface"}`}
        aria-labelledby="world-feed-title"
        data-testid="doom-feed"
      >
        <div className="section-heading">
          <div>
            <span className="eyebrow">Doom feed · uncertainty retained</span>
            <h2 id="world-feed-title">What the audience remembers</h2>
          </div>
          <span className="choice-stat">
            {hypeFear.doomFeed.length} ENTRIES
          </span>
        </div>
        {!recognized ? (
          <LockedState
            title="No doom feed yet"
            requirement="Resolve a narrative deadline after recognition"
            progress="0/1 response"
            nextAction="Recognition opens the first bounded narrative."
          />
        ) : hypeFear.doomFeed.length === 0 ? (
          <p>
            No fear response has entered the feed. A response-required item will
            remain here after a deadline.
          </p>
        ) : (
          <ol className="world-feed-list">
            {hypeFear.doomFeed
              .slice()
              .reverse()
              .map((entry) => (
                <li key={entry.id}>
                  <strong>{entry.headline}</strong>
                  <span>{entry.uncertainty}</span>
                  {entry.responseRequired ? (
                    <small>
                      Response required was recorded above; this item is not a
                      feed-only grind.
                    </small>
                  ) : null}
                </li>
              ))}
          </ol>
        )}
      </section>
    </SurfacePager>
  );
}
