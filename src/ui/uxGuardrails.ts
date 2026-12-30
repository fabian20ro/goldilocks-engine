/** Shared, testable contracts for the touch-first command deck. */
export const UX_MIN_TARGET_PX = 44;

export const UX_AUDIT_VIEWPORTS = [
  { width: 320, height: 693, label: "320x693" },
  { width: 393, height: 742, label: "393x742" },
  { width: 430, height: 932, label: "430x932" },
  { width: 768, height: 1024, label: "768x1024" },
  { width: 1366, height: 768, label: "1366x768" },
  { width: 1920, height: 1080, label: "1920x1080" },
] as const;

export type UxRect = Readonly<{
  width: number;
  height: number;
}>;

/** Treat sub-pixel rounding as valid; browsers commonly report 43.984px. */
export function isTouchTarget(
  rect: UxRect,
  minimum = UX_MIN_TARGET_PX,
): boolean {
  return rect.width + 0.1 >= minimum && rect.height + 0.1 >= minimum;
}

export function hasHorizontalOverflow(
  scrollWidth: number,
  clientWidth: number,
  tolerance = 1,
): boolean {
  return scrollWidth - clientWidth > tolerance;
}

export function findTouchTargetViolations(
  targets: readonly UxRect[],
  minimum = UX_MIN_TARGET_PX,
): number[] {
  return targets.reduce<number[]>((violations, target, index) => {
    if (!isTouchTarget(target, minimum)) violations.push(index);
    return violations;
  }, []);
}
