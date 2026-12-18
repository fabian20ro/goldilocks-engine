import type { CareerRoute, SimulationState } from "./types";

/**
 * A run-level identity choice. It is intentionally small, explicit, and
 * irreversible for the current run. `null` remains the neutral generalist.
 */
export type CareerSpecializationId =
  | "freelance-specialist"
  | "competition-specialist"
  | "product-specialist";

export const CAREER_SPECIALIZATION_UNLOCK_EVENINGS = 3;

export interface CareerSpecializationSpec {
  id: CareerSpecializationId;
  name: string;
  shortName: string;
  route: CareerRoute;
  title: string;
  summary: string;
  tradeoff: string;
  effectLabel: string;
  compactEffectLabel: string;
}

export const CAREER_SPECIALIZATIONS: readonly CareerSpecializationSpec[] = [
  {
    id: "freelance-specialist",
    name: "Client craft",
    shortName: "Client",
    route: "freelance",
    title: "Client craft",
    summary: "Turn the rig into dependable paid delivery.",
    tradeoff: "Cup progress slows while you protect cash work.",
    effectLabel: "+18% freelance gross · −14% Cup progress",
    compactEffectLabel: "+18% cash · −14% Cup",
  },
  {
    id: "competition-specialist",
    name: "Cup contender",
    shortName: "Cup",
    route: "competition",
    title: "Cup contender",
    summary: "Push evidence and public reputation further.",
    tradeoff: "Deskflow build and released revenue stay behind.",
    effectLabel: "+22% Cup progress · −16% Deskflow build · −12% revenue",
    compactEffectLabel: "+22% Cup · −16% build · −12% rev",
  },
  {
    id: "product-specialist",
    name: "Product studio",
    shortName: "Studio",
    route: "product",
    title: "Product studio",
    summary: "Build a durable Deskflow service from the bedroom.",
    tradeoff: "Freelance gross is lower while product work compounds.",
    effectLabel: "+20% build · +14% released revenue · −16% freelance gross",
    compactEffectLabel: "+20% build · +14% rev · −16% cash",
  },
] as const;

export interface CareerSpecializationEffects {
  freelanceGross: number;
  competitionProgress: number;
  productBuild: number;
  productRevenue: number;
}

const GENERALIST_EFFECTS: CareerSpecializationEffects = {
  freelanceGross: 1,
  competitionProgress: 1,
  productBuild: 1,
  productRevenue: 1,
};

const SPECIALIZATION_EFFECTS: Readonly<
  Record<CareerSpecializationId, CareerSpecializationEffects>
> = {
  "freelance-specialist": {
    freelanceGross: 1.18,
    competitionProgress: 0.86,
    productBuild: 1,
    productRevenue: 1,
  },
  "competition-specialist": {
    freelanceGross: 1,
    competitionProgress: 1.22,
    productBuild: 0.84,
    productRevenue: 0.88,
  },
  "product-specialist": {
    freelanceGross: 0.84,
    competitionProgress: 1,
    productBuild: 1.2,
    productRevenue: 1.14,
  },
};

export function isCareerSpecializationId(
  value: unknown,
): value is CareerSpecializationId {
  return (
    typeof value === "string" &&
    CAREER_SPECIALIZATIONS.some((specialization) => specialization.id === value)
  );
}

export function careerSpecializationSpec(
  id: CareerSpecializationId,
): CareerSpecializationSpec {
  return CAREER_SPECIALIZATIONS.find(
    (specialization) => specialization.id === id,
  )!;
}

export function careerSpecializationEffects(
  id: CareerSpecializationId | null | undefined,
): CareerSpecializationEffects {
  if (!id) return GENERALIST_EFFECTS;
  return SPECIALIZATION_EFFECTS[id] ?? GENERALIST_EFFECTS;
}

export function careerSpecializationAvailable(
  state: Pick<SimulationState, "career">,
): boolean {
  return (
    state.career.specialization == null &&
    state.career.schedule.completedEvenings >=
      CAREER_SPECIALIZATION_UNLOCK_EVENINGS
  );
}
