import type { RelationshipId } from "../simulation/types";
import maraPortrait from "../assets/portraits/mara.jpg?inline";
import maraFocusedPortrait from "../assets/portraits/mara-focused.jpg?inline";
import orenPortrait from "../assets/portraits/oren.jpg?inline";
import orenFocusedPortrait from "../assets/portraits/oren-focused.jpg?inline";
import ivoPortrait from "../assets/portraits/ivo.jpg?inline";
import ivoFocusedPortrait from "../assets/portraits/ivo-focused.jpg?inline";
import sanaPortrait from "../assets/portraits/sana.jpg?inline";
import sanaFocusedPortrait from "../assets/portraits/sana-focused.jpg?inline";
import celiaPortrait from "../assets/portraits/celia.jpg?inline";
import celiaFocusedPortrait from "../assets/portraits/celia-focused.jpg?inline";

const portraitArtwork: Record<RelationshipId, string> = {
  "mara-client": maraPortrait,
  "oren-rival": orenPortrait,
  "ivo-researcher": ivoPortrait,
  "sana-creator": sanaPortrait,
  "celia-maintainer": celiaPortrait,
};

const portraitFocusedArtwork: Record<RelationshipId, string> = {
  "mara-client": maraFocusedPortrait,
  "oren-rival": orenFocusedPortrait,
  "ivo-researcher": ivoFocusedPortrait,
  "sana-creator": sanaFocusedPortrait,
  "celia-maintainer": celiaFocusedPortrait,
};

/* The generated focused sheet is a 350×875 portrait strip; the neutral
 * portraits are either 370×570 or 570×675. Keep the 30% cover crop explicit so
 * the face, mouth, and chin survive the square UI frame at every size. */
const portraitArtworkHeights: Record<
  RelationshipId,
  { neutral: number; focused: number }
> = {
  "mara-client": { neutral: (110 * 570) / 370, focused: (110 * 875) / 350 },
  "oren-rival": { neutral: (110 * 570) / 370, focused: (110 * 875) / 350 },
  "ivo-researcher": { neutral: (110 * 570) / 370, focused: (110 * 875) / 350 },
  "sana-creator": { neutral: (110 * 675) / 570, focused: (110 * 875) / 350 },
  "celia-maintainer": {
    neutral: (110 * 675) / 570,
    focused: (110 * 875) / 350,
  },
};

type PortraitParts = {
  name: string;
  accent: string;
  skin: string;
  hair: string;
  hairPath: string;
  backHairPath: string;
  outfit: string;
  collarPath: string;
  browPath: string;
  eyePath: string;
  eyeHighlight: string;
  mouthPath: string;
};

const portraits: Record<RelationshipId, PortraitParts> = {
  "mara-client": {
    name: "Mara Venn",
    accent: "#e6b85c",
    skin: "#efc7a6",
    hair: "#24334d",
    hairPath:
      "M27 45c1-25 16-36 33-36 18 0 31 12 31 34l-7 21-8-18c-12 8-29 9-44 4l-3 16-8-10z",
    backHairPath:
      "M29 40c-8 9-8 26-3 38l13 8-4-26zM87 39c8 10 8 25 3 39l-13 8 4-28z",
    outfit: "#b67a46",
    collarPath: "M36 93l22-12 22 12v20H36z",
    browPath: "M37 45c7-5 13-5 19-1M64 44c7-4 13-4 19 1",
    eyePath:
      "M38 52c5-7 12-7 18 0-5 8-13 8-18 0zM63 52c5-7 12-7 18 0-5 8-13 8-18 0z",
    eyeHighlight: "M48 51a3 3 0 1 0 0 .1M73 51a3 3 0 1 0 0 .1",
    mouthPath: "M51 68c4 4 10 4 14 0",
  },
  "oren-rival": {
    name: "Oren Vale",
    accent: "#6e9fc6",
    skin: "#d89d7d",
    hair: "#162943",
    hairPath:
      "M28 45c-1-22 12-36 30-36 19 0 31 14 31 34l-8-6-4-17-9 13-12-9-13 14-7-8z",
    backHairPath:
      "M29 43c-7 11-5 31 4 42l11-2-7-28zM88 42c7 12 5 31-4 42l-11-2 7-29z",
    outfit: "#35597c",
    collarPath: "M34 93l24-12 24 12v20H34z",
    browPath: "M37 44l19-3M64 41l19 3",
    eyePath:
      "M37 52c6-5 13-5 19 0-6 5-13 5-19 0zM63 52c6-5 13-5 19 0-6 5-13 5-19 0z",
    eyeHighlight: "M49 51a2 2 0 1 0 0 .1M74 51a2 2 0 1 0 0 .1",
    mouthPath: "M51 69c5 2 9 2 14 0",
  },
  "ivo-researcher": {
    name: "Ivo Sato",
    accent: "#55a89f",
    skin: "#f1c9ab",
    hair: "#344f62",
    hairPath:
      "M29 48c-2-25 12-39 30-39 18 0 29 14 27 37l-7 13-7-20-10 7-13-7-12 19z",
    backHairPath:
      "M30 43c-8 13-6 34 3 45l13-8-6-29zM87 43c7 12 6 33-3 45l-13-8 6-29z",
    outfit: "#39716f",
    collarPath: "M36 92l22-11 22 11v21H36z",
    browPath: "M37 43c6-3 12-3 18 1M63 44c6-4 12-4 18-1",
    eyePath:
      "M37 52c5-9 13-9 19 0-5 7-14 7-19 0zM63 52c5-9 13-9 19 0-5 7-14 7-19 0z",
    eyeHighlight: "M48 50a4 4 0 1 0 0 .1M73 50a4 4 0 1 0 0 .1",
    mouthPath: "M51 69c4 2 10 2 14 0",
  },
  "sana-creator": {
    name: "Sana Reyes",
    accent: "#d17b86",
    skin: "#c98368",
    hair: "#552d4a",
    hairPath:
      "M28 46c1-24 13-37 31-37 17 0 28 11 29 33l-7 20-8-18-11 7-10-11-15 17-6-18z",
    backHairPath:
      "M30 40c-10 13-7 35 6 46l10-9-8-26zM87 40c9 12 7 34-6 46l-10-9 8-26z",
    outfit: "#9e4f69",
    collarPath: "M35 94l23-13 23 13v19H35z",
    browPath: "M37 45c6-5 12-5 18-2M63 43c7-3 13-3 19 2",
    eyePath:
      "M37 52c5-7 12-7 19 0-5 7-14 8-19 0zM63 52c5-7 12-7 19 0-5 7-14 8-19 0z",
    eyeHighlight: "M48 50a3 3 0 1 0 0 .1M73 50a3 3 0 1 0 0 .1",
    mouthPath: "M51 67c4 5 10 5 14 0",
  },
  "celia-maintainer": {
    name: "Celia Noor",
    accent: "#d8ad5a",
    skin: "#6e4b46",
    hair: "#182238",
    hairPath:
      "M29 48c-2-23 11-39 29-39 19 0 30 14 29 38l-8 11-4-17-9 8-9-8-13 12-7-16z",
    backHairPath:
      "M29 43c-8 12-6 35 4 46l13-6-7-31zM87 43c8 12 6 35-4 46l-13-6 7-31z",
    outfit: "#6b527b",
    collarPath: "M35 93l23-12 23 12v20H35z",
    browPath: "M37 45c6-3 12-3 18 0M63 45c6-3 12-3 18 0",
    eyePath:
      "M38 52c5-5 12-5 18 0-6 5-13 5-18 0zM63 52c5-5 12-5 18 0-6 5-13 5-18 0z",
    eyeHighlight: "M49 52a2 2 0 1 0 0 .1M74 52a2 2 0 1 0 0 .1",
    mouthPath: "M51 68c4 2 10 2 14 0",
  },
};

export function RelationshipPortrait({
  id,
  size = "compact",
  expression = "neutral",
}: {
  id: RelationshipId;
  size?: "compact" | "large";
  expression?: "neutral" | "focused" | "warm" | "guarded";
}) {
  const portrait = portraits[id];
  const artwork =
    expression === "neutral" ? portraitArtwork[id] : portraitFocusedArtwork[id];
  const imageHeight =
    portraitArtworkHeights[id][
      expression === "neutral" ? "neutral" : "focused"
    ];
  const cropTop = Math.max(0, (imageHeight - 110) * 0.3);
  const width = size === "large" ? 132 : 58;
  const height = size === "large" ? 132 : 58;
  return (
    <svg
      className={`relationship-portrait relationship-portrait-${id} relationship-expression-${expression}`}
      width={width}
      height={height}
      viewBox="0 0 116 116"
      role="img"
      aria-label={`${portrait.name} portrait`}
      data-expression={expression}
    >
      <rect
        x="3"
        y="3"
        width="110"
        height="110"
        rx="25"
        fill="#18263d"
        stroke={portrait.accent}
        strokeWidth="3"
      />
      <svg
        x="3"
        y="3"
        width="110"
        height="110"
        viewBox={`0 ${cropTop} 110 110`}
        overflow="hidden"
        clipPath="inset(0 round 25px)"
        aria-hidden="true"
      >
        <image
          href={artwork}
          x="0"
          y="0"
          width="110"
          height={imageHeight}
          preserveAspectRatio="none"
        />
      </svg>
      <rect
        x="3"
        y="3"
        width="110"
        height="110"
        rx="25"
        fill="none"
        stroke={portrait.accent}
        strokeWidth="3"
      />
      <circle
        className="relationship-expression-dot"
        cx="99"
        cy="99"
        r="7"
        fill={portrait.accent}
        stroke="#08101d"
        strokeWidth="2"
      />
      <g className="relationship-portrait-fallback" aria-hidden="true">
        <path d={portrait.backHairPath} fill={portrait.hair} />
        <path d={portrait.collarPath} fill={portrait.outfit} />
        <path
          d="M35 73c3 7 11 12 23 12s20-5 23-12v25H35z"
          fill={portrait.skin}
        />
        <ellipse cx="58" cy="50" rx="25" ry="29" fill={portrait.skin} />
        <path d={portrait.hairPath} fill={portrait.hair} />
        <path
          d={portrait.browPath}
          stroke="#2b1f2c"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d={portrait.eyePath}
          fill="#f8efe2"
          stroke="#2b1f2c"
          strokeWidth="1.5"
        />
        <path
          d={portrait.eyeHighlight}
          fill={portrait.accent}
          stroke="#2b1f2c"
          strokeWidth="1.5"
        />
        <path
          d={portrait.mouthPath}
          stroke="#6e3840"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
        {id === "mara-client" ? (
          <path
            d="M27 42l-8 16 10 4M89 42l8 16-10 4"
            stroke={portrait.hair}
            strokeWidth="5"
            fill="none"
          />
        ) : null}
        {id === "oren-rival" ? (
          <path
            d="M35 47h22v11H35zM61 47h22v11H61zM57 51h4"
            stroke={portrait.accent}
            strokeWidth="2.5"
            fill="none"
          />
        ) : null}
        {id === "ivo-researcher" ? (
          <path
            d="M35 47h22v15H35zM61 47h22v15H61zM57 53h4"
            stroke={portrait.accent}
            strokeWidth="2.5"
            fill="none"
          />
        ) : null}
        {id === "sana-creator" ? (
          <path
            d="M90 28l9 9-9 9-9-9zM25 79l6-6 6 6-6 6z"
            fill={portrait.accent}
            stroke="#f1d8da"
            strokeWidth="1.5"
          />
        ) : null}
        {id === "celia-maintainer" ? (
          <path
            d="M58 14v15M50.5 21.5h15M45 90h26l4 14H41z"
            stroke={portrait.accent}
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
        ) : null}
        <path
          d="M16 99h84"
          stroke={portrait.accent}
          strokeWidth="2"
          opacity=".55"
        />
      </g>
    </svg>
  );
}
