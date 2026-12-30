import { describe, expect, it } from "vitest";
import {
  UX_AUDIT_VIEWPORTS,
  UX_MIN_TARGET_PX,
  findTouchTargetViolations,
  hasHorizontalOverflow,
  isTouchTarget,
} from "./uxGuardrails";

describe("shared UX guardrails", () => {
  it("keeps the audit matrix explicit and portrait-first", () => {
    expect(UX_AUDIT_VIEWPORTS.slice(0, 3).map(({ width }) => width)).toEqual([
      320, 393, 430,
    ]);
    expect(UX_AUDIT_VIEWPORTS).toHaveLength(6);
  });

  it("accepts 44px targets with browser rounding but rejects smaller controls", () => {
    expect(isTouchTarget({ width: UX_MIN_TARGET_PX, height: 43.98 })).toBe(
      true,
    );
    expect(isTouchTarget({ width: 43.8, height: UX_MIN_TARGET_PX })).toBe(
      false,
    );
    expect(
      findTouchTargetViolations([
        { width: 44, height: 44 },
        { width: 43, height: 44 },
        { width: 48, height: 42 },
      ]),
    ).toEqual([1, 2]);
  });

  it("allows sub-pixel layout noise but flags real horizontal overflow", () => {
    expect(hasHorizontalOverflow(393.6, 393)).toBe(false);
    expect(hasHorizontalOverflow(394.1, 393)).toBe(true);
  });
});
