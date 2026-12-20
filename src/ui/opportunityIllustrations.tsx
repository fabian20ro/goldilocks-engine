import type { ReactNode } from "react";
import type { OpportunityId } from "../simulation/types";

const ink = "#122438";
const navy = "#213b58";
const gold = "#e7b45b";
const blue = "#8bc9d9";
const coral = "#f27b73";
const paper = "#f5efe5";

function Frame({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 96 72"
      className="opportunity-art"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="96" height="72" rx="12" fill={ink} />
      <path d="M8 57h80" stroke="#3e5a76" strokeWidth="2" />
      {children}
    </svg>
  );
}

export function OpportunityIllustration({ id }: { id: OpportunityId }) {
  switch (id) {
    case "urgent-client":
      return (
        <Frame>
          <path
            d="m15 25 25-13 25 13-25 16Z"
            fill={paper}
            stroke={gold}
            strokeWidth="2"
          />
          <path
            d="m15 25 25 16 25-16M40 41v12"
            fill="none"
            stroke={coral}
            strokeWidth="2"
          />
          <circle
            cx="72"
            cy="42"
            r="11"
            fill={coral}
            stroke={paper}
            strokeWidth="2"
          />
          <path
            d="M72 35v8l5 3"
            fill="none"
            stroke={ink}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M70 18h16M77 12v8"
            stroke={blue}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </Frame>
      );
    case "rival-cup":
      return (
        <Frame>
          <path
            d="M26 16h31v13c0 12-7 19-15 19s-16-7-16-19Z"
            fill={gold}
            stroke={paper}
            strokeWidth="2"
          />
          <path
            d="M26 21H16c0 10 5 15 13 15M57 21h10c0 10-5 15-13 15"
            fill="none"
            stroke={blue}
            strokeWidth="3"
          />
          <path
            d="M42 48v8M30 58h25"
            stroke={paper}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M75 15v38M75 17l11 6-11 5"
            fill="none"
            stroke={coral}
            strokeWidth="2"
          />
          <circle cx="42" cy="25" r="5" fill={paper} />
        </Frame>
      );
    case "deskflow-popularity":
      return (
        <Frame>
          <rect
            x="12"
            y="17"
            width="48"
            height="30"
            rx="3"
            fill={paper}
            stroke={gold}
            strokeWidth="2"
          />
          <path
            d="M19 38h34M24 52h24M32 47v5"
            stroke={blue}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M20 27h22M20 32h15"
            stroke={navy}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M69 17h15v12H69zM63 37h21v12H63z"
            fill={coral}
            stroke={paper}
            strokeWidth="2"
          />
          <path d="M73 29v5M72 49l-5 5" stroke={paper} strokeWidth="2" />
        </Frame>
      );
    case "used-gpu-deal":
      return (
        <Frame>
          <rect
            x="14"
            y="19"
            width="48"
            height="29"
            rx="4"
            fill={navy}
            stroke={gold}
            strokeWidth="2"
          />
          <circle
            cx="29"
            cy="33"
            r="10"
            fill={blue}
            stroke={paper}
            strokeWidth="2"
          />
          <circle cx="29" cy="33" r="3" fill={ink} />
          <path
            d="m29 23 3 7-3 3-3-3ZM39 33l-7 3-3-3 3-3ZM29 43l-3-7 3-3 3 3Z"
            fill={paper}
          />
          <path
            d="M47 25h10M47 31h10M47 37h6"
            stroke={paper}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="m72 15 13 5-5 27-16-4Z"
            fill={coral}
            stroke={paper}
            strokeWidth="2"
          />
          <path d="m73 26 5 2" stroke={ink} strokeWidth="2" />
        </Frame>
      );
    case "research-lead":
      return (
        <Frame>
          <path
            d="M25 51h34M40 18l9 9-5 5-9-9ZM43 31 30 47"
            stroke={paper}
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M53 29 66 42"
            stroke={gold}
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle
            cx="68"
            cy="22"
            r="9"
            fill={blue}
            stroke={paper}
            strokeWidth="2"
          />
          <path
            d="m64 22 3 3 6-7"
            fill="none"
            stroke={ink}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M13 18h13M13 24h7"
            stroke={coral}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </Frame>
      );
    case "creator-review":
      return (
        <Frame>
          <rect
            x="12"
            y="18"
            width="45"
            height="31"
            rx="4"
            fill={coral}
            stroke={paper}
            strokeWidth="2"
          />
          <circle
            cx="34"
            cy="33"
            r="9"
            fill={ink}
            stroke={gold}
            strokeWidth="2"
          />
          <path
            d="m57 26 13-7v28l-13-7Z"
            fill={gold}
            stroke={paper}
            strokeWidth="2"
          />
          <path
            d="M72 20h12M74 27h9M70 50h14"
            stroke={blue}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="78" cy="42" r="4" fill={blue} />
        </Frame>
      );
    case "reliability-audit":
      return (
        <Frame>
          <path
            d="M40 12 65 21v17c0 12-11 18-25 23-14-5-25-11-25-23V21Z"
            fill={blue}
            stroke={paper}
            strokeWidth="2"
          />
          <path
            d="m25 35 10 10 20-21"
            fill="none"
            stroke={ink}
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M71 17h14M74 24h10M72 52h13"
            stroke={gold}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </Frame>
      );
    case "power-window":
      return (
        <Frame>
          <path
            d="M49 13 28 39h15l-5 20 24-31H47Z"
            fill={gold}
            stroke={paper}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M15 22v18M10 28h10M15 40l-5 6M15 40l5 6"
            stroke={blue}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <rect
            x="67"
            y="22"
            width="14"
            height="23"
            rx="3"
            fill={coral}
            stroke={paper}
            strokeWidth="2"
          />
          <path d="M71 29h6M71 35h6" stroke={ink} strokeWidth="2" />
        </Frame>
      );
    case "maintainer-request":
      return (
        <Frame>
          <path
            d="m61 17 10 10-24 24-10 2 2-10Z"
            fill={gold}
            stroke={paper}
            strokeWidth="2"
          />
          <path
            d="m55 23 10 10M29 20l5 5-8 8-5-5ZM26 33l-7 7"
            stroke={blue}
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M14 54h33"
            stroke={paper}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M73 16v31M67 22h12M67 29h8"
            stroke={coral}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </Frame>
      );
    case "client-contract":
      return (
        <Frame>
          <rect
            x="16"
            y="18"
            width="42"
            height="34"
            rx="4"
            fill={paper}
            stroke={gold}
            strokeWidth="2"
          />
          <path
            d="M23 27h28M23 34h21M23 41h15"
            stroke={navy}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="m63 42 10-10 10 10-10 10z"
            fill={gold}
            stroke={paper}
            strokeWidth="2"
          />
          <path d="M73 36v12M67 42h12" stroke={ink} strokeWidth="2" />
        </Frame>
      );
    case "client-retainer":
      return (
        <Frame>
          <path
            d="M19 30h28l7 7-7 7H19l-7-7z"
            fill={gold}
            stroke={paper}
            strokeWidth="2"
          />
          <circle cx="29" cy="37" r="5" fill={ink} />
          <path
            d="M57 18v38M66 27v29M75 36v20"
            stroke={blue}
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path d="M60 18h10M69 27h10M78 36h7" stroke={coral} strokeWidth="2" />
        </Frame>
      );
    case "client-exclusive":
      return (
        <Frame>
          <path
            d="M17 20h30v34H17z"
            fill={navy}
            stroke={blue}
            strokeWidth="2"
          />
          <path
            d="M24 28h16M24 35h16M24 42h10"
            stroke={paper}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="m66 17 17 17-17 17-17-17z"
            fill={coral}
            stroke={paper}
            strokeWidth="2"
          />
          <path
            d="M66 25v18M57 34h18"
            stroke={ink}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </Frame>
      );
    case "rival-ally":
      return (
        <Frame>
          <circle
            cx="29"
            cy="35"
            r="14"
            fill={blue}
            stroke={paper}
            strokeWidth="2"
          />
          <circle
            cx="67"
            cy="35"
            r="14"
            fill={gold}
            stroke={paper}
            strokeWidth="2"
          />
          <path
            d="M35 35h26M40 28l-5 7 5 7M56 28l5 7-5 7"
            fill="none"
            stroke={ink}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M18 57h62"
            stroke={coral}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </Frame>
      );
    case "research-collab":
      return (
        <Frame>
          <path
            d="m25 50 8-24 18 18-24 8z"
            fill={paper}
            stroke={blue}
            strokeWidth="2"
          />
          <path
            d="M35 30 55 15M48 43l18-18"
            stroke={gold}
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle
            cx="74"
            cy="25"
            r="10"
            fill={coral}
            stroke={paper}
            strokeWidth="2"
          />
          <path
            d="M74 20v6l4 3"
            fill="none"
            stroke={ink}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </Frame>
      );
    case "creator-studio":
      return (
        <Frame>
          <rect
            x="14"
            y="18"
            width="48"
            height="34"
            rx="4"
            fill={paper}
            stroke={coral}
            strokeWidth="2"
          />
          <path
            d="M22 43 33 31l8 7 8-10 13 15"
            fill="none"
            stroke={blue}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle
            cx="75"
            cy="28"
            r="10"
            fill={gold}
            stroke={paper}
            strokeWidth="2"
          />
          <path d="M75 22v12M69 28h12" stroke={ink} strokeWidth="2" />
        </Frame>
      );
    case "maintainer-covenant":
      return (
        <Frame>
          <path
            d="m27 48 13-27 13 27z"
            fill={gold}
            stroke={paper}
            strokeWidth="2"
          />
          <path
            d="M40 27v14M34 34h12"
            stroke={ink}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M62 20h22v32H62z"
            fill={navy}
            stroke={blue}
            strokeWidth="2"
          />
          <path
            d="M68 29h10M68 36h10M68 43h7"
            stroke={paper}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </Frame>
      );
    case "benchmark-anomaly":
      return (
        <Frame>
          <path d="M14 52V20M14 52h71" stroke={paper} strokeWidth="2" />
          <path
            d="m20 44 14-7 11 5 12-18 17 8"
            fill="none"
            stroke={blue}
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle
            cx="57"
            cy="24"
            r="5"
            fill={coral}
            stroke={paper}
            strokeWidth="2"
          />
          <path
            d="M75 17h10M80 12v10"
            stroke={gold}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M21 58h17"
            stroke={gold}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </Frame>
      );
  }
}
