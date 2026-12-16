/* eslint-disable react-refresh/only-export-components -- semantic registry intentionally co-locates stable tokens and its renderer */
import type { ReactNode } from "react";

/**
 * Stable semantic tokens. The token names are deliberately not the artwork:
 * this renderer owns one compact, offline SVG vocabulary for every surface.
 */
export const glyphs = {
  resource: {
    money: "money",
    time: "time",
    compute: "compute",
    memory: "memory",
    reputation: "reputation",
    savings: "savings",
    electricity: "electricity",
    evidence: "evidence",
  },
  pipeline: {
    input: "pipeline-input",
    preparation: "pipeline-preparation",
    model: "pipeline-model",
    evaluation: "pipeline-evaluation",
    output: "pipeline-output",
    empty: "pipeline-empty",
    bypass: "pipeline-bypass",
  },
  status: {
    active: "status-active",
    queued: "status-queued",
    passed: "status-passed",
    paused: "status-paused",
    locked: "status-locked",
    owned: "status-owned",
    equipped: "status-equipped",
    warning: "status-warning",
    failure: "status-failure",
    directCause: "status-direct-cause",
    contributing: "status-contributing",
    hypothesis: "status-hypothesis",
    unknown: "status-unknown",
  },
  navigation: {
    build: "navigation-build",
    jobs: "navigation-jobs",
    career: "navigation-career",
    upgrades: "navigation-upgrades",
    inspect: "navigation-inspect",
    research: "navigation-research",
    laboratory: "navigation-laboratory",
    world: "navigation-world",
  },
  career: {
    freelance: "career-freelance",
    competition: "career-competition",
    product: "career-product",
    maintenance: "career-maintenance",
  },
  equipment: {
    rig: "equipment-rig",
    module: "equipment-module",
    expansion: "equipment-expansion",
  },
  workload: {
    interactive: "workload-interactive",
    batch: "workload-batch",
    document: "workload-document",
    training: "workload-training",
  },
} as const;

export type Glyph =
  | (typeof glyphs.resource)[keyof typeof glyphs.resource]
  | (typeof glyphs.pipeline)[keyof typeof glyphs.pipeline]
  | (typeof glyphs.status)[keyof typeof glyphs.status]
  | (typeof glyphs.navigation)[keyof typeof glyphs.navigation]
  | (typeof glyphs.career)[keyof typeof glyphs.career]
  | (typeof glyphs.equipment)[keyof typeof glyphs.equipment]
  | (typeof glyphs.workload)[keyof typeof glyphs.workload];

function Svg({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 32"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

function Gear() {
  return (
    <Svg>
      <path d="m12.4 4.2 1.1-1.1h5l1.1 1.1.2 2.2 1.8 1.1 2-.8 1.5 1.5-.8 2 1.1 1.8 2.2.2v5l-2.2.2-1.1 1.8.8 2-1.5 1.5-2-.8-1.8 1.1-.2 2.2h-5l-.2-2.2-1.8-1.1-2 .8-1.5-1.5.8-2-1.1-1.8-2.2-.2v-5l2.2-.2 1.1-1.8-.8-2 1.5-1.5 2 .8 1.8-1.1.2-2.2Z" />
      <circle cx="16" cy="13.7" r="3.6" />
    </Svg>
  );
}

function Chip() {
  return (
    <Svg>
      <rect
        x="8"
        y="8"
        width="16"
        height="16"
        rx="2"
        fill="currentColor"
        opacity=".22"
        stroke="none"
      />
      <rect x="8" y="8" width="16" height="16" rx="2" />
      <rect x="12" y="12" width="8" height="8" rx="1" />
      <path d="M12 4v4M16 4v4M20 4v4M12 24v4M16 24v4M20 24v4M4 12h4M4 16h4M4 20h4M24 12h4M24 16h4M24 20h4" />
    </Svg>
  );
}

function GlyphArtwork({ token }: { token: string }) {
  switch (token) {
    case "money":
      return (
        <Svg>
          <rect x="4" y="8" width="24" height="16" rx="2" />
          <circle cx="16" cy="16" r="3.2" />
          <path d="M8 12h.1M24 20h.1" />
        </Svg>
      );
    case "time":
      return (
        <Svg>
          <circle cx="16" cy="16" r="10.5" />
          <path d="M16 10v6l4 2.5M16 3v2M16 27v2" />
        </Svg>
      );
    case "compute":
      return <Gear />;
    case "memory":
    case "pipeline-model":
      return <Chip />;
    case "reputation":
      return (
        <Svg>
          <path d="m16 4 3.6 7.3 8 .9-5.8 5.4 1.5 7.8-7.3-3.8-7.3 3.8 1.5-7.8-5.8-5.4 8-.9L16 4Z" />
        </Svg>
      );
    case "savings":
      return (
        <Svg>
          <path d="M7 12.5V9.8A2.8 2.8 0 0 1 9.8 7h12.4A2.8 2.8 0 0 1 25 9.8v12.4a2.8 2.8 0 0 1-2.8 2.8H9.8A2.8 2.8 0 0 1 7 22.2v-2.7" />
          <path d="M7 13h7.5a3 3 0 0 1 0 6H7a3 3 0 0 1 0-6ZM25 12h2M21 7V5" />
        </Svg>
      );
    case "electricity":
      return (
        <Svg>
          <path d="M18.5 3 7 17h8l-1.5 12L25 14h-8l1.5-11Z" />
        </Svg>
      );
    case "evidence":
      return (
        <Svg>
          <circle cx="14" cy="14" r="7" />
          <path d="m19 19 7 7M14 10v8M10 14h8" />
        </Svg>
      );
    case "pipeline-input":
      return (
        <Svg>
          <path
            d="M5 6h12v20H5z"
            fill="currentColor"
            opacity=".22"
            stroke="none"
          />
          <path d="M5 6h12v20H5zM17 16h9M21 12l5 4-5 4" />
          <path d="M8 10h5M8 14h5M8 18h5" />
        </Svg>
      );
    case "pipeline-preparation":
      return (
        <Svg>
          <path
            d="m6 22 12-12 5 5L11 27H6v-5Z"
            fill="currentColor"
            opacity=".25"
            stroke="none"
          />
          <path d="m6 22 12-12 5 5L11 27H6v-5ZM18 10l2-2 5 5-2 2" />
          <path d="M9 19 13 23M4 28h10" />
        </Svg>
      );
    case "pipeline-evaluation":
      return (
        <Svg>
          <path
            d="M13 10 7.5 21.5A3 3 0 0 0 10.2 26h11.6a3 3 0 0 0 2.7-4.5L19 10Z"
            fill="currentColor"
            opacity=".24"
            stroke="none"
          />
          <path d="M11 4h10M13 4v6l-5.5 11.5A3 3 0 0 0 10.2 26h11.6a3 3 0 0 0 2.7-4.5L19 10V4" />
          <path d="M10 19h12M13 15h6" />
        </Svg>
      );
    case "pipeline-output":
      return (
        <Svg>
          <path
            d="M27 6H15v20h12z"
            fill="currentColor"
            opacity=".22"
            stroke="none"
          />
          <path d="M27 6H15v20h12zM15 16H6M11 12l-5 4 5 4" />
          <path d="M19 10h5M19 14h5M19 18h5" />
        </Svg>
      );
    case "pipeline-empty":
      return (
        <Svg>
          <path d="m16 4 11 12-11 12L5 16 16 4Z" />
          <path d="M11 16h10" />
        </Svg>
      );
    case "pipeline-bypass":
      return (
        <Svg>
          <path d="M6 9h12a6 6 0 0 1 0 12H9M9 5 5 9l4 4M23 17l4 4-4 4" />
        </Svg>
      );
    case "status-active":
      return (
        <Svg>
          <circle cx="16" cy="16" r="5" fill="currentColor" stroke="none" />
        </Svg>
      );
    case "status-queued":
      return (
        <Svg>
          <path d="M8 7h16M8 13h16M8 19h16M8 25h10" />
        </Svg>
      );
    case "status-passed":
    case "status-owned":
      return (
        <Svg>
          <path d="m7 17 5 5L25 9" />
        </Svg>
      );
    case "status-paused":
      return (
        <Svg>
          <path d="M11 7v18M21 7v18" />
        </Svg>
      );
    case "status-locked":
      return (
        <Svg>
          <rect x="7" y="14" width="18" height="13" rx="2" />
          <path d="M11 14V9a5 5 0 0 1 10 0v5M16 19v3" />
        </Svg>
      );
    case "status-equipped":
      return (
        <Svg>
          <path
            d="m16 4 10 12-10 12L6 16 16 4Z"
            fill="currentColor"
            stroke="none"
          />
        </Svg>
      );
    case "status-warning":
      return (
        <Svg>
          <path d="m16 4 13 24H3L16 4Z" />
          <path d="M16 12v7M16 23v.1" />
        </Svg>
      );
    case "status-failure":
      return (
        <Svg>
          <path d="m8 8 16 16M24 8 8 24" />
        </Svg>
      );
    case "status-direct-cause":
      return (
        <Svg>
          <path d="M5 16h22" />
        </Svg>
      );
    case "status-contributing":
      return (
        <Svg>
          <path d="M5 16h22" strokeDasharray="3 4" />
        </Svg>
      );
    case "status-hypothesis":
      return (
        <Svg>
          <path d="M5 16h22" strokeDasharray="1 5" />
        </Svg>
      );
    case "status-unknown":
      return (
        <Svg>
          <circle cx="16" cy="16" r="11" />
          <path d="M13.5 13a2.7 2.7 0 1 1 4.5 2c-1.5 1.1-2 1.6-2 3M16 22v.1" />
        </Svg>
      );
    case "navigation-build":
    case "career-maintenance":
      return (
        <Svg>
          <path d="m19 6 7 7M22 4l6 6M18 7 7 18l-3 7 7-3L22 11" />
          <path d="M5 5h7v7H5z" />
        </Svg>
      );
    case "navigation-jobs":
      return (
        <Svg>
          <rect x="7" y="5" width="18" height="23" rx="2" />
          <path d="M12 5V3h8v2M11 12h10M11 17h10M11 22h6" />
        </Svg>
      );
    case "navigation-career":
      return (
        <Svg>
          <path d="M24 20.5A10 10 0 1 1 18 5a8 8 0 1 0 6 15.5Z" />
          <path d="m23 7 .7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7.7-2Z" />
        </Svg>
      );
    case "navigation-upgrades":
      return (
        <Svg>
          <path d="M16 27V5M9 12l7-7 7 7" />
          <path d="M7 27h18" />
        </Svg>
      );
    case "navigation-inspect":
      return (
        <Svg>
          <circle cx="13" cy="13" r="7" />
          <path d="m18 18 7 7M13 9v8M9 13h8" />
        </Svg>
      );
    case "navigation-research":
      return (
        <Svg>
          <circle cx="16" cy="16" r="10" />
          <path d="m16 7 2.3 6.7L25 16l-6.7 2.3L16 25l-2.3-6.7L7 16l6.7-2.3L16 7Z" />
        </Svg>
      );
    case "navigation-laboratory":
      return (
        <Svg>
          <path d="M12 4v7l-6 10a4 4 0 0 0 3.5 6h13a4 4 0 0 0 3.5-6l-6-10V4M9 20h14M11 15h10" />
          <path d="M12 4h8" />
        </Svg>
      );
    case "navigation-world":
      return (
        <Svg>
          <circle cx="16" cy="16" r="10" />
          <path d="M6 16h20M16 6c3 3 4 6.3 4 10s-1 7-4 10M16 6c-3 3-4 6.3-4 10s1 7 4 10M16 2v4M16 26v4" />
        </Svg>
      );
    case "career-freelance":
      return (
        <Svg>
          <rect x="5" y="9" width="22" height="16" rx="2" />
          <path d="M11 9V6h10v3M5 15h22M13 15v3h6v-3" />
        </Svg>
      );
    case "career-competition":
    case "workload-training":
      return (
        <Svg>
          <path d="M7 6h18v5a9 9 0 0 1-18 0V6ZM16 20v6M11 28h10M4 8h3M25 8h3" />
        </Svg>
      );
    case "career-product":
      return (
        <Svg>
          <path d="m16 4 11 6-11 6-11-6 11-6ZM5 16l11 6 11-6M5 22l11 6 11-6" />
        </Svg>
      );
    case "equipment-rig":
      return (
        <Svg>
          <rect
            x="4"
            y="5"
            width="24"
            height="16"
            rx="2"
            fill="currentColor"
            opacity=".2"
            stroke="none"
          />
          <rect x="4" y="5" width="24" height="16" rx="2" />
          <path d="M12 27h8M16 21v6M8 25h16" />
        </Svg>
      );
    case "equipment-module":
      return (
        <Svg>
          <path
            d="M7 11h7V5h5v6h6v5h-6v7h-5v-7H7z"
            fill="currentColor"
            opacity=".24"
            stroke="none"
          />
          <path d="M7 11h7V5h5v6h6v5h-6v7h-5v-7H7z" />
          <path d="M7 22h4M21 22h4" />
        </Svg>
      );
    case "equipment-expansion":
      return (
        <Svg>
          <circle
            cx="16"
            cy="16"
            r="5"
            fill="currentColor"
            opacity=".24"
            stroke="none"
          />
          <path d="M4 16h24M16 4v24M4 12l4 4-4 4M28 12l-4 4 4 4M12 4l4 4 4-4M12 28l4-4 4 4" />
        </Svg>
      );
    case "workload-interactive":
      return (
        <Svg>
          <path
            d="M5 7h22v15H13l-6 5v-5H5z"
            fill="currentColor"
            opacity=".22"
            stroke="none"
          />
          <path d="M5 7h22v15H13l-6 5v-5H5z" />
          <path d="M10 13h.1M16 13h.1M22 13h.1" />
        </Svg>
      );
    case "workload-batch":
      return (
        <Svg>
          <path
            d="m8 7 14 4-4 14-14-4L8 7Z"
            fill="currentColor"
            opacity=".22"
            stroke="none"
          />
          <path d="m8 7 14 4-4 14-14-4L8 7Z" />
          <path d="m10 4 14 4M12 12l6 2M11 17l6 2" />
        </Svg>
      );
    case "workload-document":
      return (
        <Svg>
          <path
            d="M8 4h11l5 5v19H8z"
            fill="currentColor"
            opacity=".22"
            stroke="none"
          />
          <path d="M8 4h11l5 5v19H8zM19 4v6h5M12 16h8M12 21h8" />
        </Svg>
      );
    case "settings":
      return <Gear />;
    default:
      return (
        <Svg>
          <rect x="6" y="6" width="20" height="20" rx="4" />
          <path d="M11 16h10M16 11v10" />
        </Svg>
      );
  }
}

export function DecorativeGlyph({ children }: { children: ReactNode }) {
  const token = typeof children === "string" ? children : "unknown";
  return (
    <span className="semantic-glyph" aria-hidden="true" data-glyph={token}>
      <GlyphArtwork token={token} />
    </span>
  );
}

export { GlyphArtwork };

export const navigationItems = [
  ["build", glyphs.navigation.build, "Build", "Build"],
  ["jobs", glyphs.navigation.jobs, "Jobs", "Jobs"],
  ["career", glyphs.navigation.career, "Career", "Career"],
  ["upgrades", glyphs.navigation.upgrades, "Upgrades", "Upg"],
  ["inspect", glyphs.navigation.inspect, "Inspect", "Stats"],
  ["research", glyphs.navigation.research, "Research", "R&D"],
  ["laboratory", glyphs.navigation.laboratory, "Lab", "Lab"],
  ["world", glyphs.navigation.world, "World", "World"],
] as const;

export function pipelineGlyph(role: string, slotType: string): Glyph {
  if (slotType === "source") return glyphs.pipeline.input;
  if (slotType === "sink") return glyphs.pipeline.output;
  if (role === "preparation") return glyphs.pipeline.preparation;
  if (role === "model") return glyphs.pipeline.model;
  if (role === "evaluation") return glyphs.pipeline.evaluation;
  if (role === "delivery") return glyphs.pipeline.output;
  return glyphs.equipment.module;
}

export function careerGlyph(route: string): Glyph {
  if (route === "freelance") return glyphs.career.freelance;
  if (route === "competition") return glyphs.career.competition;
  if (route === "product") return glyphs.career.product;
  return glyphs.career.maintenance;
}

export function workloadGlyph(id: string): Glyph {
  if (id.includes("chat") || id.includes("support"))
    return glyphs.workload.interactive;
  if (id.includes("document") || id.includes("summary"))
    return glyphs.workload.document;
  if (id.includes("competition") || id.includes("training"))
    return glyphs.workload.training;
  return glyphs.workload.batch;
}
