import { useState, type FormEvent } from "react";
import {
  findResearchProject,
  findResearcher,
  researchProjects,
} from "../simulation/researchCatalog";
import {
  researchEstimate,
  researchProjectRequirements,
  researchRecognition,
  researchTeamProfile,
  researchUnlockRequirements,
} from "../simulation/research";
import { breakthroughProgress } from "../simulation/breakthroughs";
import type {
  ResearchProjectSpec,
  SimulationCommand,
  SimulationState,
} from "../simulation/types";
import {
  DecisionSummary,
  ItemDetailsDisclosure,
  LockedState,
  SurfacePager,
} from "./commandDeck";
import { presentResearchDecision } from "./editorial";
import { ProgressionDiscoveryMap } from "./progressionDiscoveryMap";

interface ResearchViewProps {
  state: SimulationState;
  command: (command: SimulationCommand) => unknown;
}

const formatRange = (range: { min: number; max: number }, suffix = "") =>
  `${range.min.toFixed(2)}–${range.max.toFixed(2)}${suffix}`;

function BreakthroughsPanel({ state, command }: ResearchViewProps) {
  const entries = breakthroughProgress(state);
  const active = entries.filter((entry) => entry.active);
  return (
    <section
      className="panel breakthroughs-panel"
      aria-labelledby="breakthroughs-title"
    >
      <div className="section-heading">
        <div>
          <span className="eyebrow">Applied evidence</span>
          <h2 id="breakthroughs-title">Breakthroughs</h2>
        </div>
        <span className="choice-stat">{active.length}/3 active</span>
      </div>
      <div className="breakthrough-rail" aria-label="Breakthrough choices">
        {entries.map((entry) => (
          <article
            className={`breakthrough-card ${entry.active ? "is-active" : ""} ${entry.unlocked ? "is-open" : "is-locked"}`}
            key={entry.id}
            data-testid={`breakthrough-${entry.id}`}
          >
            <div className="breakthrough-card-head">
              <span className="breakthrough-mark" aria-hidden="true">
                {entry.active ? "●" : entry.unlocked ? "○" : "—"}
              </span>
              <div>
                <strong>{entry.name}</strong>
                <small>
                  {entry.active
                    ? "ENGAGED"
                    : entry.unlocked
                      ? "AVAILABLE"
                      : "LOCKED"}
                </small>
              </div>
            </div>
            <progress
              max={entry.target}
              value={entry.progress}
              aria-label={`${entry.name} evidence progress`}
            />
            <small className="breakthrough-progress">
              {entry.progress}/{entry.target} evidence ·{" "}
              {entry.unlocked
                ? "ready to choose"
                : `next: ${entry.requirement}`}
            </small>
            {entry.unlocked ? (
              <button
                type="button"
                className={entry.active ? "quiet-action" : "text-action"}
                disabled={!entry.active && active.length >= 3}
                onClick={() =>
                  command({
                    type: "SET_BREAKTHROUGH",
                    id: entry.id,
                    active: !entry.active,
                  })
                }
              >
                {entry.active ? "Shelve" : "Engage"}
              </button>
            ) : null}
            <details className="breakthrough-info">
              <summary>Info</summary>
              <p>
                {entry.summary} {entry.effect}
              </p>
            </details>
          </article>
        ))}
      </div>
    </section>
  );
}

function contextFor(state: SimulationState) {
  return {
    seed: state.seed,
    jobsCompleted: state.jobs.completed,
    reputation: state.resources.reputation,
    privateCoverage: state.career.evaluation.coverage,
    competitionSubmissions: state.career.competition.submissions,
    productReleased: state.career.product.released,
  };
}

function ProjectCard({
  project,
  state,
  command,
}: {
  project: ResearchProjectSpec;
  state: SimulationState;
  command: (command: SimulationCommand) => unknown;
}) {
  const context = contextFor(state);
  const requirements = researchProjectRequirements(
    project,
    state.research,
    context,
  );
  const inspected = state.research.frontier.inspectedProjectIds.includes(
    project.id,
  );
  const completed = state.research.frontier.completedProjectIds.includes(
    project.id,
  );
  const estimate = researchEstimate(project, state.research);
  const active = state.research.activeProject?.projectId === project.id;
  const remainingHours =
    active && state.research.activeProject
      ? Math.max(
          0,
          state.research.activeProject.expectedDurationHours -
            state.research.activeProject.elapsedHours,
        )
      : null;
  const status = completed
    ? "COMPLETE"
    : active
      ? "MEASURING"
      : inspected
        ? requirements.unlocked
          ? "READY"
          : "BLOCKED"
        : requirements.unlocked
          ? "DISCOVERED"
          : "LOCKED";
  return (
    <article
      className="research-project-card"
      data-testid={`research-project-${project.id}`}
    >
      <div className="research-card-heading">
        <div>
          <span className="eyebrow">
            {completed
              ? "Measured"
              : inspected
                ? "Evidence inspected"
                : "Uncertain question"}
          </span>
          <h3>{project.name}</h3>
        </div>
        <span className="research-fit">{project.strategicFit[0]}</span>
      </div>
      <div
        className="research-project-metrics"
        data-testid={`research-project-metrics-${project.id}`}
      >
        <div>
          <span>State</span>
          <strong>{status}</strong>
        </div>
        <div>
          <span>Time</span>
          <strong>~{estimate.durationHours.toFixed(2)}h</strong>
        </div>
        <div>
          <span>Cash</span>
          <strong>~${estimate.cost.toFixed(3)}</strong>
        </div>
        <div>
          <span>Uncertainty</span>
          <strong>{project.uncertainty}</strong>
        </div>
      </div>
      <p className="research-question">{project.question}</p>
      <p>{project.hypothesis}</p>
      <p className="research-evidence">
        <strong>Current evidence:</strong> {project.currentEvidence}
      </p>
      <p className="research-evidence">
        <strong>Required expertise:</strong>{" "}
        {project.requiredExpertise.join(" · ")}
      </p>
      <dl className="research-range-grid">
        <div>
          <dt>Duration range</dt>
          <dd>{formatRange(project.durationRange, "h")}</dd>
        </div>
        <div>
          <dt>Cost range</dt>
          <dd>{formatRange(project.costRange, " cash")}</dd>
        </div>
        <div>
          <dt>Usefulness range</dt>
          <dd>{formatRange(project.usefulnessRange)}</dd>
        </div>
        <div>
          <dt>Uncertainty</dt>
          <dd>{project.uncertainty}</dd>
        </div>
      </dl>
      <p className="research-strategy">
        <strong>Strategic fit:</strong> {project.strategicFit.join(" · ")}
      </p>
      <p className="research-strategy">
        <strong>Failed-work reuse:</strong> {project.failedWorkValue}
      </p>
      <ul
        className="research-requirements"
        aria-label={`${project.name} prerequisites`}
      >
        {requirements.requirements.map((requirement) => (
          <li key={requirement}>{requirement}</li>
        ))}
      </ul>
      <div className="research-card-actions">
        {!inspected ? (
          <button
            type="button"
            className="text-action"
            disabled={!requirements.unlocked}
            onClick={() =>
              command({
                type: "INSPECT_RESEARCH_PROJECT",
                projectId: project.id,
              })
            }
          >
            Inspect evidence for {project.name}
          </button>
        ) : null}
        {inspected && !completed ? (
          <button
            type="button"
            className="primary-action"
            disabled={
              Boolean(state.research.activeProject) ||
              !state.research.goal ||
              state.research.teamMemberIds.length === 0 ||
              !requirements.unlocked
            }
            onClick={() =>
              command({ type: "START_RESEARCH", projectId: project.id })
            }
          >
            Start {project.name} · ~{estimate.durationHours.toFixed(2)}h / $
            {estimate.cost.toFixed(3)}
          </button>
        ) : null}
      </div>
      {inspected && !completed ? (
        <p
          className="research-action-risk"
          data-testid={`research-action-risk-${project.id}`}
        >
          {active
            ? `Running: ~$${state.research.activeProject?.committedCost.toFixed(3)} cash committed · ${remainingHours?.toFixed(2)}h left. Keep the team intact.`
            : `Before start: ~${estimate.durationHours.toFixed(2)}h and ~$${estimate.cost.toFixed(3)} cash. Failed work remains reusable as ${project.failedWorkValue.toLowerCase()}.`}
        </p>
      ) : null}
    </article>
  );
}

function ResearchSnapshot({
  state,
  recognized,
  visibleProjects,
}: {
  state: SimulationState;
  recognized: boolean;
  visibleProjects: readonly ResearchProjectSpec[];
}) {
  const activeProject = state.research.activeProject
    ? findResearchProject(state.research.activeProject.projectId)
    : undefined;
  const nextProject = visibleProjects.find(
    (project) =>
      !state.research.frontier.completedProjectIds.includes(project.id),
  );
  const project = activeProject ?? nextProject;
  const context = contextFor(state);
  const requirements = project
    ? researchProjectRequirements(project, state.research, context)
    : null;
  const estimate = project ? researchEstimate(project, state.research) : null;
  const remainingHours = state.research.activeProject
    ? Math.max(
        0,
        state.research.activeProject.expectedDurationHours -
          state.research.activeProject.elapsedHours,
      )
    : null;
  const progress = state.research.activeProject
    ? Math.min(
        1,
        state.research.activeProject.elapsedHours /
          Math.max(0.01, state.research.activeProject.expectedDurationHours),
      )
    : 0;

  if (!recognized) {
    return (
      <section
        className="research-snapshot is-locked"
        aria-labelledby="research-snapshot-title"
        data-testid="research-snapshot"
      >
        <div className="research-snapshot-heading">
          <div>
            <h3 id="research-snapshot-title">Unlock progress</h3>
          </div>
          <span className="research-snapshot-state is-locked">LOCKED</span>
        </div>
        <div className="research-unlock-progress">
          <strong>Research is not recognized yet.</strong>
          <span>
            Recognition gate: 1 delivery, 0.15 rep, Cup submission, or product
            release
          </span>
          <small>
            Progress: finish one accepted delivery or reach 0.15 rep.
          </small>
        </div>
        <div className="research-snapshot-next">
          <span>Next</span>
          <strong>Queue one starter delivery, then return.</strong>
        </div>
      </section>
    );
  }

  const blockers: string[] = [];
  if (!state.research.goal) blockers.push("Save a player-authored goal first.");
  if (state.research.teamMemberIds.length === 0)
    blockers.push("Recruit and assign one researcher.");
  if (state.research.activeProject)
    blockers.push("Current measurement must finish before another starts.");
  if (requirements && !requirements.unlocked) {
    requirements.requirements
      .filter((requirement) => requirement.startsWith("Need"))
      .forEach((requirement) => blockers.push(requirement));
  }
  if (blockers.length === 0)
    blockers.push("No blocker. Inspect the next question before committing.");
  const inspected = project
    ? state.research.frontier.inspectedProjectIds.includes(project.id)
    : false;
  const nextAction = activeProject
    ? "Keep the team intact until measurement completes."
    : !state.research.goal
      ? "Save a player-authored goal first."
      : state.research.teamMemberIds.length === 0
        ? "Recruit and assign one researcher."
        : project && !inspected
          ? `Inspect ${project.name}.`
          : project
            ? `Start ${project.name} after reviewing the ranges.`
            : "Inspect the next question before committing.";
  const blocker = blockers[0];
  const showBlocker = blocker !== nextAction;
  const assignedResearchers = Math.min(3, state.research.teamMemberIds.length);

  return (
    <section
      className="research-snapshot"
      aria-labelledby="research-snapshot-title"
      data-testid="research-snapshot"
    >
      <div className="research-snapshot-heading">
        <div>
          <h3 id="research-snapshot-title">Frontier status</h3>
        </div>
        <span
          className={`research-snapshot-state ${recognized ? "is-open" : "is-locked"}`}
        >
          {recognized ? "OPEN" : "LOCKED"}
        </span>
      </div>
      <div className="research-snapshot-project">
        <span>Next question</span>
        <strong>{project?.name ?? "No question selected"}</strong>
      </div>
      <div className="research-snapshot-grid">
        <div>
          <span>Goal</span>
          <strong>{state.research.goal ? "SAVED" : "REQUIRED"}</strong>
        </div>
        <div>
          <span>Compute</span>
          <strong>{state.research.computeAllocation}%</strong>
        </div>
      </div>
      <div
        className="research-team-visual"
        aria-label={`Research team ${assignedResearchers}/3 assigned`}
      >
        <span className="research-team-visual-label">Team</span>
        <span className="research-team-dots" aria-hidden="true">
          {[0, 1, 2].map((slot) => (
            <span
              className={slot < assignedResearchers ? "is-assigned" : ""}
              key={slot}
            />
          ))}
        </span>
        <strong>{assignedResearchers}/3 assigned</strong>
      </div>
      <div className="research-snapshot-run">
        <div className="research-snapshot-run-label">
          <span>
            {activeProject ? "Measurement progress" : "Run readiness"}
          </span>
          <strong>
            {activeProject
              ? `${Math.round(progress * 100)}% · ${remainingHours?.toFixed(2)}h left`
              : "No active experiment"}
          </strong>
        </div>
        <progress
          max={1}
          value={progress}
          aria-label={
            activeProject
              ? "Research measurement progress"
              : "Research run readiness"
          }
        />
      </div>
      <div className="research-snapshot-commit">
        <div>
          <span>{activeProject ? "Committed" : "Start cost"}</span>
          <strong>
            {activeProject
              ? `~$${state.research.activeProject?.committedCost.toFixed(3)} spent`
              : estimate
                ? `~${estimate.durationHours.toFixed(2)}h · ~$${estimate.cost.toFixed(3)}`
                : "Cost and duration unknown"}
          </strong>
        </div>
        {showBlocker ? (
          <div>
            <span>Blocker</span>
            <strong>{blocker}</strong>
          </div>
        ) : null}
      </div>
      <div className="research-snapshot-next">
        <span>Next</span>
        <strong>{nextAction}</strong>
      </div>
    </section>
  );
}

export function ResearchView({ state, command }: ResearchViewProps) {
  const [goalDraft, setGoalDraft] = useState(state.research.goal?.text ?? "");
  const [breakthroughsOpen, setBreakthroughsOpen] = useState(false);
  const recognized = researchRecognition(contextFor(state));
  const team = researchTeamProfile(state.research.teamMemberIds);
  const decision = recognized
    ? presentResearchDecision(state)
    : {
        ...presentResearchDecision(state),
        currentState: "Not recognized · the first question is hidden.",
        consequence:
          "One settled delivery reveals the first evidence question.",
        costOrRisk:
          "Gate: delivery, reputation, Cup submission, or product release.",
        nextAction: "Queue one starter delivery, then return.",
      };
  const visibleProjects = researchProjects.filter((project) =>
    state.research.frontier.discoveredProjectIds.includes(project.id),
  );
  const submitGoal = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    command({ type: "SET_RESEARCH_GOAL", text: goalDraft });
  };

  return (
    <SurfacePager
      label="Research"
      headerAction={
        <>
          <ProgressionDiscoveryMap state={state} global />
          <ItemDetailsDisclosure
            summary="Open Breakthroughs"
            title="Breakthroughs"
            open={breakthroughsOpen}
            onOpen={() => setBreakthroughsOpen(true)}
            onClose={() => setBreakthroughsOpen(false)}
          >
            <BreakthroughsPanel state={state} command={command} />
          </ItemDetailsDisclosure>
        </>
      }
    >
      <section
        className={`panel research-hero ${recognized ? "" : "research-hero-locked"}`}
        aria-label="Console"
        aria-labelledby="research-title"
        data-testid="destination-research"
        data-progressive-state={recognized ? "open" : "locked"}
      >
        <span className="eyebrow">Milestone 4 · evidence before certainty</span>
        <h2 id="research-title">Research console</h2>
        <ResearchSnapshot
          state={state}
          recognized={recognized}
          visibleProjects={visibleProjects}
        />
      </section>

      <section
        className={`panel ${recognized ? "" : "progression-locked-surface"}`}
        aria-label="Goal"
        aria-labelledby="research-goal-title"
        data-progressive-state={recognized ? "open" : "locked"}
      >
        <div className="section-heading">
          <div>
            <span className="eyebrow">Player-authored direction</span>
            <h2 id="research-goal-title">Short research goal</h2>
          </div>
          <span className="choice-stat">
            {state.research.goal ? "PENDING DECISION" : "REQUIRED"}
          </span>
        </div>
        <DecisionSummary decision={decision} />
        {recognized ? (
          <>
            <form className="research-goal-form" onSubmit={submitGoal}>
              <label htmlFor="research-goal">
                What should this team learn next?
              </label>
              <textarea
                id="research-goal"
                aria-label="Research goal"
                value={goalDraft}
                maxLength={120}
                minLength={8}
                onChange={(event) => setGoalDraft(event.target.value)}
                placeholder="e.g. Find the smallest evidence that makes delivery safer"
              />
              <div className="research-goal-actions">
                <small>
                  {goalDraft.length}/120 · preserved locally with the simulation
                </small>
                <button
                  type="submit"
                  className="primary-action"
                  disabled={goalDraft.trim().length < 8}
                >
                  Save research goal
                </button>
              </div>
            </form>
            <p className="pending-decision">
              <strong>Pending decision:</strong>{" "}
              {state.research.pendingDecision}
            </p>
          </>
        ) : (
          <p className="progression-lock-cue">
            Goal, frontier, and team reveal together at First Recognition.
          </p>
        )}
      </section>

      {state.research.activeProject ? (
        <section
          className="panel research-active"
          aria-label="Running"
          aria-labelledby="active-research-title"
        >
          <span className="eyebrow">Measurement in progress</span>
          <h2 id="active-research-title">
            {findResearchProject(state.research.activeProject.projectId)
              ?.name ?? "Research project"}
          </h2>
          <progress
            max={state.research.activeProject.expectedDurationHours}
            value={state.research.activeProject.elapsedHours}
          />
          <p>
            {state.research.activeProject.elapsedHours.toFixed(2)} /{" "}
            {state.research.activeProject.expectedDurationHours.toFixed(2)}{" "}
            simulated hours. Keep the team intact until measurement completes.
          </p>
        </section>
      ) : null}

      <section
        className="panel"
        aria-label="Questions"
        aria-labelledby="research-frontier-title"
      >
        <div className="section-heading">
          <div>
            <span className="eyebrow">Question-dependent frontier</span>
            <h2 id="research-frontier-title">Open questions</h2>
          </div>
          <span className="choice-stat">{visibleProjects.length} visible</span>
        </div>
        {!recognized ? (
          <div className="progression-locked-preview">
            <LockedState
              title="Questions unlock after First Recognition."
              requirement="One accepted delivery or 0.15 reputation"
              progress={researchUnlockRequirements(
                contextFor(state),
              ).requirements.join(" · ")}
              nextAction="Finish one visible starter route, then return to inspect the first question."
            />
          </div>
        ) : (
          <div className="research-project-list">
            {visibleProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                state={state}
                command={command}
              />
            ))}
          </div>
        )}
        <p className="research-frontier-note">
          More questions appear only when evidence, prerequisites, or useful
          failures justify them. No omniscient project list.
        </p>
      </section>

      <section
        className={`panel ${recognized ? "" : "progression-locked-surface progression-locked-team"}`}
        aria-label="Team"
        aria-labelledby="research-team-title"
        data-progressive-state={recognized ? "open" : "locked"}
      >
        <div className="section-heading">
          <div>
            <span className="eyebrow">People are processors</span>
            <h2 id="research-team-title">Research team</h2>
          </div>
          <span className="choice-stat">
            Chemistry {team.chemistry.toFixed(2)}
          </span>
        </div>
        {!recognized ? (
          <LockedState
            title="Research team locked"
            requirement="First Recognition unlocks the roster and compute allocation."
            progress={researchUnlockRequirements(
              contextFor(state),
            ).requirements.join(" · ")}
            nextAction="Complete the recognition gate above; no researcher is recruited automatically."
          />
        ) : null}
        <p className={recognized ? "research-team-summary" : "visually-hidden"}>
          Execution {team.execution.toFixed(2)} · depth {team.depth.toFixed(2)}{" "}
          · mentorship {team.mentorship.toFixed(2)} · integrity{" "}
          {team.integrity.toFixed(2)}
        </p>
        <label className="research-compute-control" htmlFor="research-compute">
          <span>
            <strong>Research compute allocation</strong>
            <small>
              {state.research.computeAllocation}% · more effort shortens
              measurement but consumes scarce compute.
            </small>
          </span>
          <input
            id="research-compute"
            aria-label="Research compute allocation"
            type="range"
            min={25}
            max={100}
            step={5}
            value={state.research.computeAllocation}
            onChange={(event) =>
              command({
                type: "SET_RESEARCH_COMPUTE_ALLOCATION",
                percent: Number(event.target.value),
              })
            }
          />
        </label>
        <div className="researcher-list">
          {state.research.availableResearcherIds.map((id) => {
            const researcher = findResearcher(id);
            if (!researcher) return null;
            return (
              <article className="researcher-card" key={id}>
                <span className="eyebrow">
                  {researcher.legendary ? "Legendary" : researcher.archetype}
                </span>
                <h3>{researcher.name}</h3>
                <p>{researcher.description}</p>
                <small>
                  Traits: depth {researcher.traits.depth.toFixed(2)} · taste{" "}
                  {researcher.traits.taste.toFixed(2)} · execution{" "}
                  {researcher.traits.execution.toFixed(2)} · mentorship{" "}
                  {researcher.traits.mentorship.toFixed(2)}
                </small>
                {researcher.signatureAction ? (
                  <small>Signature action: {researcher.signatureAction}</small>
                ) : null}
                <button
                  type="button"
                  className="text-action"
                  disabled={
                    !recognized ||
                    state.resources.money < researcher.recruitCost ||
                    state.resources.reputation < researcher.minimumReputation
                  }
                  onClick={() =>
                    command({
                      type: "RECRUIT_RESEARCHER",
                      researcherId: researcher.id,
                    })
                  }
                >
                  Recruit {researcher.name} · $
                  {researcher.recruitCost.toFixed(3)}
                </button>
              </article>
            );
          })}
          {state.research.recruitedResearcherIds.map((id) => {
            const researcher = findResearcher(id);
            if (!researcher) return null;
            const onTeam = state.research.teamMemberIds.includes(id);
            return (
              <article
                className={`researcher-card ${onTeam ? "on-team" : ""}`}
                key={id}
              >
                <span className="eyebrow">
                  {onTeam ? "On team" : "Recruited"}
                </span>
                <h3>{researcher.name}</h3>
                <p>{researcher.description}</p>
                <div className="researcher-actions">
                  <button
                    type="button"
                    className="text-action"
                    disabled={
                      !onTeam && state.research.teamMemberIds.length >= 3
                    }
                    onClick={() =>
                      command({
                        type: "SET_RESEARCH_TEAM",
                        researcherIds: onTeam
                          ? state.research.teamMemberIds.filter(
                              (memberId) => memberId !== id,
                            )
                          : [...state.research.teamMemberIds, id],
                      })
                    }
                  >
                    {onTeam
                      ? `Remove ${researcher.name} from team`
                      : `Add ${researcher.name} to research team`}
                  </button>
                  <button
                    type="button"
                    className="quiet-action"
                    onClick={() =>
                      command({ type: "RELEASE_RESEARCHER", researcherId: id })
                    }
                  >
                    Release
                  </button>
                </div>
                {researcher.signatureAction && onTeam ? (
                  <button
                    type="button"
                    className="primary-action"
                    onClick={() =>
                      command({ type: "FIRST_PRINCIPLES_RECONSTRUCTION" })
                    }
                  >
                    Use {researcher.signatureAction}
                  </button>
                ) : null}
              </article>
            );
          })}
        </div>
        {state.research.recruitedResearcherIds.length === 0 ? (
          <p className="empty-state">
            Recruit one researcher to turn an inspected question into a runnable
            experiment.
          </p>
        ) : null}
        <p className="research-knowledge">
          Institutional knowledge{" "}
          {state.research.institutionalKnowledge.toFixed(2)} · retained
          knowledge {state.research.retainedKnowledge.toFixed(2)} · team tacit
          knowledge survives through documentation and mentorship.
        </p>
      </section>

      {state.research.lastOutcome ? (
        <section
          className="panel research-outcome"
          aria-label="Result"
          aria-labelledby="research-outcome-title"
        >
          <span className="eyebrow">Latest measurement</span>
          <h2 id="research-outcome-title">
            {state.research.lastOutcome.title}
          </h2>
          <p>{state.research.lastOutcome.summary}</p>
          <p>
            <strong>Outcome:</strong>{" "}
            {state.research.lastOutcome.kind.replaceAll("-", " ")} · usefulness{" "}
            {state.research.lastOutcome.usefulness.toFixed(2)} · knowledge +
            {state.research.lastOutcome.knowledgeGained.toFixed(2)}
          </p>
          <p>
            Failed paths and partial results remain in the frontier as evidence,
            not as wasted points.
          </p>
        </section>
      ) : null}
    </SurfacePager>
  );
}
