import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  type RefObject,
} from "react";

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
  restoreFocusRef,
}: {
  rootRef: RefObject<HTMLElement | null>;
  active?: boolean;
  onClose?: () => void;
  returnFocus?: RefObject<HTMLElement | null>;
  initialFocus?: RefObject<HTMLElement | null>;
  /** Handoff seams can suppress opener restoration for one close lifecycle. */
  restoreFocusRef?: RefObject<boolean | null>;
}) {
  const activeRef = useRef(false);
  const originRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  const returnFocusRef = useRef(returnFocus);
  const initialFocusRef = useRef(initialFocus);
  const restoreFocusRefRef = useRef(restoreFocusRef);
  onCloseRef.current = onClose;
  returnFocusRef.current = returnFocus;
  initialFocusRef.current = initialFocus;
  restoreFocusRefRef.current = restoreFocusRef;

  const restoreFocus = useCallback(() => {
    if (restoreFocusRefRef.current?.current === false) return;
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
        // A drawer can host one inline DetailsSurface. Let that disclosure
        // consume Escape when focus is inside it; the owning modal remains
        // responsible for Escape everywhere else in its boundary.
        const nestedDetails =
          root.querySelector<HTMLElement>(".details-surface");
        if (nestedDetails?.contains(document.activeElement)) return;
        event.preventDefault();
        onCloseRef.current?.();
        // Schedule the opener immediately as well as from effect cleanup. This
        // keeps Escape deterministic when a caller hides rather than unmounts
        // the modal subtree in the same commit.
        restoreFocus();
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

/**
 * Details are inline disclosures, not dialogs. Keep their Escape affordance
 * and opener return without moving focus or trapping the document while a
 * player compares adjacent details.
 */
export function useDetailsFocusReturn({
  rootRef,
  active = true,
  title,
  onClose,
  returnFocus,
}: {
  rootRef: RefObject<HTMLElement | null>;
  active?: boolean;
  title: string;
  onClose: () => void;
  returnFocus?: RefObject<HTMLElement | null>;
}) {
  const originRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  const returnFocusRef = useRef(returnFocus);
  onCloseRef.current = onClose;
  returnFocusRef.current = returnFocus;

  useLayoutEffect(() => {
    if (!active) return;
    if (document.activeElement instanceof HTMLElement)
      originRef.current = document.activeElement;
  }, [active, title]);

  const restoreFocus = useCallback(() => {
    const target = returnFocusRef.current?.current ?? originRef.current;
    if (!target || !target.isConnected || target.hasAttribute("disabled"))
      return;
    requestAnimationFrame(() => {
      if (target.isConnected && !target.hasAttribute("disabled"))
        target.focus();
    });
  }, []);

  const closeAndRestore = useCallback(() => {
    onCloseRef.current();
    restoreFocus();
  }, [restoreFocus]);

  useEffect(() => {
    if (!active) return;
    const root = rootRef.current;
    if (!root) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      closeAndRestore();
    };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [active, closeAndRestore, rootRef]);

  return closeAndRestore;
}
