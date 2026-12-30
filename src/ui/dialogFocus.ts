import { useCallback, useEffect, useRef, type RefObject } from "react";

const dialogFocusableSelector = [
  "button:not([disabled])",
  "[href]",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

function dialogFocusableElements(root: HTMLElement): HTMLElement[] {
  return Array.from(
    root.querySelectorAll<HTMLElement>(dialogFocusableSelector),
  ).filter((element) => {
    if (element.getAttribute("aria-hidden") === "true") return false;
    const style = window.getComputedStyle(element);
    return (
      style.display !== "none" &&
      style.visibility !== "hidden" &&
      element.getClientRects().length > 0
    );
  });
}

/**
 * Shared modal keyboard contract. Keeps normal and reverse Tab inside the
 * active surface, handles Escape, and restores the opener after close.
 * Pointer barriers remain owned by each overlay's visual boundary.
 */
export function useDialogFocusScope({
  rootRef,
  active = true,
  onClose,
  returnFocus,
  initialFocus,
}: {
  rootRef: RefObject<HTMLElement | null>;
  active?: boolean;
  onClose?: () => void;
  returnFocus?: RefObject<HTMLElement | null>;
  initialFocus?: RefObject<HTMLElement | null>;
}) {
  const activeRef = useRef(false);
  const originRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  const returnFocusRef = useRef(returnFocus);
  const initialFocusRef = useRef(initialFocus);
  onCloseRef.current = onClose;
  returnFocusRef.current = returnFocus;
  initialFocusRef.current = initialFocus;

  const restoreFocus = useCallback(() => {
    const target = returnFocusRef.current?.current ?? originRef.current;
    if (!target || !target.isConnected || target.hasAttribute("disabled"))
      return;
    requestAnimationFrame(() => {
      if (target.isConnected && !target.hasAttribute("disabled"))
        target.focus();
    });
  }, []);

  useEffect(() => {
    if (!active) {
      activeRef.current = false;
      return;
    }

    const root = rootRef.current;
    if (!root) return;
    activeRef.current = true;
    originRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const focusFirst = () => {
      const preferred = initialFocusRef.current?.current;
      const focusable = dialogFocusableElements(root);
      if (preferred && focusable.includes(preferred) && preferred.isConnected) {
        preferred.focus();
      } else {
        (focusable[0] ?? root).focus();
      }
    };

    const frame = requestAnimationFrame(focusFirst);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!activeRef.current) return;
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current?.();
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = dialogFocusableElements(root);
      if (focusable.length === 0) {
        event.preventDefault();
        root.focus();
        return;
      }

      event.preventDefault();
      const current = document.activeElement;
      const currentIndex = focusable.indexOf(current as HTMLElement);
      const nextIndex =
        currentIndex < 0
          ? event.shiftKey
            ? focusable.length - 1
            : 0
          : (currentIndex + (event.shiftKey ? -1 : 1) + focusable.length) %
            focusable.length;
      focusable[nextIndex]?.focus();
    };
    const handleFocusIn = (event: FocusEvent) => {
      if (!activeRef.current || root.contains(event.target as Node)) return;
      focusFirst();
    };

    document.addEventListener("keydown", handleKeyDown, true);
    document.addEventListener("focusin", handleFocusIn, true);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("keydown", handleKeyDown, true);
      document.removeEventListener("focusin", handleFocusIn, true);
      activeRef.current = false;
      restoreFocus();
    };
  }, [active, restoreFocus, rootRef]);
}
