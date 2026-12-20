import type { RelationshipId } from "../simulation/types";

const palette = {
  ink: "#111b2e",
  skin: "#efc7a6",
  shadow: "#ba765b",
  gold: "#e6b85c",
  blue: "#5c8fb3",
  rose: "#bd6f78",
  teal: "#4e9a92",
  hair: "#25334e",
};

export function RelationshipPortrait({
  id,
  size = "compact",
}: {
  id: RelationshipId;
  size?: "compact" | "large";
}) {
  const accent =
    id === "mara-client"
      ? palette.gold
      : id === "oren-rival"
        ? palette.blue
        : id === "ivo-researcher"
          ? palette.teal
          : id === "sana-creator"
            ? palette.rose
            : palette.gold;
  const width = size === "large" ? 116 : 54;
  const height = size === "large" ? 116 : 54;
  return (
    <svg
      className={`relationship-portrait relationship-portrait-${id}`}
      width={width}
      height={height}
      viewBox="0 0 116 116"
      role="img"
      aria-label="Character portrait"
    >
      <rect
        x="3"
        y="3"
        width="110"
        height="110"
        rx="26"
        fill="#18263d"
        stroke={accent}
        strokeWidth="3"
      />
      <path
        d="M20 111c3-26 20-40 38-40s35 14 38 40"
        fill={accent}
        opacity=".8"
      />
      {id === "mara-client" ? (
        <path
          d="M28 34c4-17 18-25 31-25 17 0 29 10 30 28l-8 16-6-21c-9 5-24 7-39 6l-4 19-7-10z"
          fill={palette.hair}
        />
      ) : null}
      {id === "oren-rival" ? (
        <path
          d="M31 38c2-20 13-29 28-29 17 0 28 11 28 31l-8-7-4-10-7 11-13-8-12 12z"
          fill={palette.hair}
        />
      ) : null}
      {id === "ivo-researcher" ? (
        <path
          d="M29 43c0-22 13-34 30-34 18 0 29 13 28 34l-8 16-7-14-13 8-11-8-11 16z"
          fill={palette.teal}
        />
      ) : null}
      {id === "sana-creator" ? (
        <path
          d="M30 43c0-23 13-34 29-34 14 0 24 8 28 21l-5 15-7-12-10 8-15-9-13 14z"
          fill={palette.rose}
        />
      ) : null}
      {id === "celia-maintainer" ? (
        <path
          d="M31 43c1-21 12-33 28-33 15 0 27 11 27 31l-7-8-7 9-10-8-12 8-12-4z"
          fill={palette.hair}
        />
      ) : null}
      <path d="M35 72c3 7 11 12 23 12s20-5 23-12v25H35z" fill={palette.skin} />
      <ellipse cx="58" cy="49" rx="25" ry="29" fill={palette.skin} />
      {id === "mara-client" ? (
        <path
          d="M31 47l-7 16 9 3M85 47l7 16-9 3"
          stroke={palette.hair}
          strokeWidth="5"
          fill="none"
        />
      ) : null}
      {id === "oren-rival" ? (
        <path
          d="M38 47h20v10H38zM61 47h20v10H61zM58 51h3"
          stroke={palette.blue}
          strokeWidth="2.5"
          fill="none"
        />
      ) : null}
      {id === "ivo-researcher" ? (
        <path
          d="M37 48h20v14H37zM61 48h20v14H61zM57 53h4"
          stroke={palette.teal}
          strokeWidth="2.5"
          fill="none"
        />
      ) : null}
      {id === "sana-creator" ? (
        <path
          d="M87 31l8 8-8 8-8-8zM29 69l3 5M87 69l-3 5"
          fill={accent}
          stroke={accent}
          strokeWidth="2"
        />
      ) : null}
      {id === "celia-maintainer" ? (
        <path
          d="M48 82h20l5 14H43zM58 16v13M51 23h14"
          stroke={accent}
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
      ) : null}
      <path
        d="M39 54c5 4 10 5 15 5M63 59c5 0 10-2 14-6"
        stroke={palette.shadow}
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="48" cy="49" r="2.5" fill={palette.ink} />
      <circle cx="69" cy="49" r="2.5" fill={palette.ink} />
      <path
        d={
          id === "oren-rival"
            ? "M51 67c5 4 10 4 15 0"
            : id === "sana-creator"
              ? "M52 67c3 2 7 2 10 0"
              : "M52 67c4 3 9 3 13 0"
        }
        stroke={palette.ink}
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}
