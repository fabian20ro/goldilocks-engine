import {
  Children,
  Fragment,
  isValidElement,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
  type RefObject,
} from "react";
import { useDetailsFocusReturn, useDialogFocusScope } from "./dialogFocus";
import { DecorativeGlyph, type Glyph } from "./glyphs";

/** Shared boundary for fixed contextual surfaces and modal overlays. */
export function OverlayBoundary({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      {...props}
      className={`ux-overlay-boundary${className ? ` ${className}` : ""}`}
      data-ux-overlay="true"
    >
      {children}
    </div>
  );
}

export function DetailsSurface({
  title,
  glyph,
  onClose,
  returnFocus,
  autoFocusClose = false,
  modal = false,
  children,
}: {
  title: string;
  glyph: Glyph;
  onClose: () => void;
  returnFocus?: RefObject<HTMLElement | null>;
  autoFocusClose?: boolean;
  modal?: boolean;
  children: ReactNode;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const surfaceRef = useRef<HTMLElement>(null);
  const closeInlineDetails = useDetailsFocusReturn({
    rootRef: surfaceRef,
    active: !modal,
    title,
    onClose,
    returnFocus,
  });
  useDialogFocusScope({
    rootRef: surfaceRef,
    active: modal,
    onClose,
    returnFocus,
    initialFocus: autoFocusClose ? closeRef : undefined,
  });
  return (
    <section
      ref={surfaceRef}
      className="details-surface"
      aria-label={`${title} details`}
    >
      <div className="details-heading">
        <strong>
          <DecorativeGlyph>{glyph}</DecorativeGlyph> {title}
        </strong>
        <button
          ref={closeRef}
          type="button"
          onClick={() => {
            if (modal) onClose();
            else closeInlineDetails();
          }}
          aria-label={`Close ${title} details`}
        >
          Close
        </button>
      </div>
      <div className="details-body">{children}</div>
    </section>
  );
}

/**
 * Fixed-height command deck for destinations with several independent
 * surfaces. Pages are explicit buttons, so a long catalogue never pushes the
 * active action below the primary navigation. Children remain mounted only
 * for the active page, preserving all existing command components and making
 * the current page clear to assistive technology.
 */
export function SurfacePager({
  label,
  initialPage = 0,
  pageAriaLabels,
  headerAction,
  headerActionMaxPage,
  children,
}: {
  label: string;
  initialPage?: number;
  pageAriaLabels?: Partial<Record<number, string>>;
  headerAction?: ReactNode;
  headerActionMaxPage?: number;
  children: ReactNode;
}) {
  const pages = flattenSurfacePages(children);
  const [activePage, setActivePage] = useState(initialPage);
  const boundedPage = Math.min(activePage, Math.max(0, pages.length - 1));
  if (pages.length === 0) return null;
  return (
    <section
      className="surface-pager"
      aria-label={`${label} pages`}
      data-testid="surface-pager"
    >
      <div className="surface-pager-heading">
        <span className="eyebrow">{label}</span>
        <span className="surface-pager-count">
          {boundedPage + 1} / {pages.length}
        </span>
        {headerAction &&
        (headerActionMaxPage === undefined ||
          boundedPage <= headerActionMaxPage)
          ? headerAction
          : null}
      </div>
      <div
        className="surface-pager-tabs"
        role="tablist"
        aria-label={`${label} sections`}
      >
        {pages.map((page, index) => {
          const pageLabel = getSurfacePageLabel(page, index, label);
          const pageAriaLabel =
            pageAriaLabels?.[index]?.trim() || `${label} section ${index + 1}`;
          const pageDescriptionId = `${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-page-description-${index}`;
          return (
            <button
              key={index}
              type="button"
              role="tab"
              aria-selected={boundedPage === index}
              aria-label={pageAriaLabel}
              aria-describedby={pageDescriptionId}
              title={pageLabel}
              data-surface-label={pageLabel}
              onClick={() => setActivePage(index)}
            >
              <span className="surface-pager-tab-index" aria-hidden="true">
                {index + 1}
              </span>
              <span className="surface-pager-tab-label">{pageLabel}</span>
              <span id={pageDescriptionId} className="visually-hidden">
                {pageLabel}
              </span>
            </button>
          );
        })}
      </div>
      <div className="surface-pager-page" role="tabpanel">
        {pages[boundedPage]}
      </div>
      <div className="surface-pager-controls">
        <button
          type="button"
          className="secondary-action"
          disabled={boundedPage === 0}
          onClick={() => setActivePage((page) => Math.max(0, page - 1))}
        >
          Previous
        </button>
        <button
          type="button"
          className="secondary-action"
          disabled={boundedPage === pages.length - 1}
          onClick={() =>
            setActivePage((page) => Math.min(pages.length - 1, page + 1))
          }
        >
          Next
        </button>
      </div>
    </section>
  );
}

function getSurfacePageLabel(
  page: ReactNode,
  index: number,
  label: string,
): string {
  if (
    isValidElement<{
      "aria-label"?: unknown;
      "aria-labelledby"?: unknown;
      label?: unknown;
      title?: unknown;
    }>(page)
  ) {
    const ariaLabel = page.props["aria-label"];
    if (typeof ariaLabel === "string" && ariaLabel.trim()) return ariaLabel;
    const title = page.props.title;
    if (typeof title === "string" && title.trim()) return title;
    const pageLabel = page.props.label;
    if (typeof pageLabel === "string" && pageLabel.trim()) return pageLabel;
    const labelledBy = page.props["aria-labelledby"];
    if (typeof labelledBy === "string" && labelledBy.trim()) {
      const readable = labelledBy
        .replace(/-title$/i, "")
        .replace(/[-_]+/g, " ")
        .trim()
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
      if (readable) return readable;
    }
  }
  return `${label} section ${index + 1}`;
}

/** Treat conditional fragments as page groups, not as one opaque page. */
function flattenSurfacePages(children: ReactNode): ReactNode[] {
  const pages: ReactNode[] = [];
  Children.forEach(children, (child) => {
    if (
      isValidElement<{ children?: ReactNode }>(child) &&
      child.type === Fragment
    ) {
      pages.push(...flattenSurfacePages(child.props.children));
    } else if (child !== null && child !== undefined && child !== false) {
      pages.push(child);
    }
  });
  return pages;
}

export function ItemDetailsDisclosure({
  summary,
  title,
  open,
  onOpen,
  onClose,
  modal = false,
  children,
}: {
  summary: string;
  title: string;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  modal?: boolean;
  children: ReactNode;
}) {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const summaryRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openRef = useRef(open);
  const swallowClickRef = useRef(false);
  const swallowTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  openRef.current = open;
  const compactSummary = summary.startsWith("Compare ") ? "Compare" : null;
  const closeAndRestore = useCallback(() => {
    onClose();
    requestAnimationFrame(() => summaryRef.current?.focus());
  }, [onClose]);

  useDialogFocusScope({
    rootRef: detailsRef,
    active: modal && open,
    onClose: closeAndRestore,
    initialFocus: closeRef,
  });

  useLayoutEffect(() => {
    if (!open || modal) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      closeAndRestore();
    };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [closeAndRestore, modal, open]);

  useLayoutEffect(() => {
    if (!modal) return;
    const isOutside = (event: Event) => {
      const root = detailsRef.current;
      const target = event.target;
      if (!(target instanceof Node) || !root) return true;
      // The drawer's fixed backdrop is rendered by the <details> root. Treat
      // that root as outside; only the summary and opaque body belong to the
      // live modal surface. This keeps a backdrop tap from leaking through to
      // the deck underneath while preserving controls inside the drawer.
      const summaryNode = root.querySelector("summary");
      const bodyNode = root.querySelector(".upgrade-details-body");
      return !(
        summaryNode?.contains(target) === true ||
        bodyNode?.contains(target) === true
      );
    };
    const handleOutsidePointerDown = (event: PointerEvent) => {
      if (!openRef.current || !isOutside(event)) return;
      // This is a modal drawer: close and consume the same pointer gesture so
      // it cannot activate a control underneath the drawer on mobile.
      event.preventDefault();
      event.stopPropagation();
      swallowClickRef.current = true;
      if (swallowTimerRef.current !== null)
        window.clearTimeout(swallowTimerRef.current);
      swallowTimerRef.current = window.setTimeout(() => {
        swallowClickRef.current = false;
        swallowTimerRef.current = null;
      }, 750);
      // Keep the modal open through the click phase. Some touch browsers and
      // automation drivers synthesize click after React has re-rendered; a
      // delayed close lets the capture listener consume that click first.
      if (closeTimerRef.current !== null)
        window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = window.setTimeout(() => {
        closeTimerRef.current = null;
        if (openRef.current) closeAndRestore();
      }, 120);
    };
    const handleOutsideClick = (event: MouseEvent) => {
      if (!isOutside(event)) return;
      if (!openRef.current && !swallowClickRef.current) return;
      event.preventDefault();
      event.stopPropagation();
      swallowClickRef.current = false;
      if (swallowTimerRef.current !== null) {
        window.clearTimeout(swallowTimerRef.current);
        swallowTimerRef.current = null;
      }
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      if (openRef.current) closeAndRestore();
    };
    document.addEventListener("pointerdown", handleOutsidePointerDown, true);
    document.addEventListener("click", handleOutsideClick, true);
    return () => {
      if (swallowTimerRef.current !== null)
        window.clearTimeout(swallowTimerRef.current);
      if (closeTimerRef.current !== null)
        window.clearTimeout(closeTimerRef.current);
      document.removeEventListener(
        "pointerdown",
        handleOutsidePointerDown,
        true,
      );
      document.removeEventListener("click", handleOutsideClick, true);
    };
  }, [closeAndRestore, modal]);

  return (
    <details
      ref={detailsRef}
      className="upgrade-details"
      open={open}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.preventDefault();
        event.stopPropagation();
        closeAndRestore();
      }}
      onToggle={(event) => {
        if (event.currentTarget.open && !open) onOpen();
        if (!event.currentTarget.open && open) onClose();
      }}
    >
      <summary
        ref={summaryRef}
        onClick={(event) => {
          event.preventDefault();
          if (open) onClose();
          else onOpen();
        }}
      >
        {compactSummary ? (
          <>
            <span className="disclosure-summary-compact">{compactSummary}</span>
            <span className="visually-hidden">
              {summary.slice(compactSummary.length)}
            </span>
          </>
        ) : (
          summary
        )}
      </summary>
      <div
        className="upgrade-details-body"
        role={modal ? "dialog" : undefined}
        aria-modal={modal ? true : undefined}
        aria-label={`${title} details`}
      >
        {children}
        <button
          ref={closeRef}
          type="button"
          className="details-close"
          aria-label={`Close ${title} details`}
          onClick={closeAndRestore}
        >
          Close details
        </button>
      </div>
    </details>
  );
}

export function StatusGauge({
  label,
  value,
  display,
  tone = "signal",
}: {
  label: string;
  value: number;
  display: string;
  tone?: "signal" | "warning" | "failure" | "evidence";
}) {
  const bounded = Math.max(0, Math.min(100, value));
  return (
    <div className={`status-gauge ${tone}`}>
      <span>
        {label} <strong>{display}</strong>
      </span>
      <div
        className="gauge-track"
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(bounded)}
      >
        <span style={{ width: `${bounded}%` }} />
      </div>
    </div>
  );
}

export function DecisionSummary({
  decision,
  className,
  compact = false,
}: {
  decision: {
    destination: string;
    currentState: string;
    consequence: string;
    costOrRisk: string;
    nextAction: string;
    detailsHint: string;
  };
  className?: string;
  compact?: boolean;
}) {
  return (
    <section
      className={`destination-decision${className ? ` ${className}` : ""}`}
      aria-label={`${decision.destination} decision summary`}
      data-testid="destination-decision"
      data-editorial-destination={decision.destination}
      data-editorial-state={decision.currentState}
      data-editorial-consequence={decision.consequence}
      data-editorial-cost-risk={decision.costOrRisk}
      data-editorial-next-action={decision.nextAction}
    >
      {compact ? (
        <details className="destination-decision-details">
          <summary>Info · decision detail</summary>
          <div className="destination-decision-detail-grid">
            <div>
              <span className="eyebrow">Current state</span>
              <strong>{decision.currentState}</strong>
            </div>
            <div>
              <span className="eyebrow">Next action</span>
              <strong>{decision.nextAction}</strong>
            </div>
            <div>
              <span className="eyebrow">Consequence</span>
              <strong>{decision.consequence}</strong>
            </div>
            <div>
              <span className="eyebrow">Cost / risk</span>
              <strong>{decision.costOrRisk}</strong>
            </div>
          </div>
          <small className="destination-details-hint">
            {decision.detailsHint}
          </small>
        </details>
      ) : (
        <>
          <div>
            <span className="eyebrow">Current state</span>
            <strong>{decision.currentState}</strong>
          </div>
          <div>
            <span className="eyebrow">Consequence</span>
            <strong>{decision.consequence}</strong>
          </div>
          <div>
            <span className="eyebrow">Cost / risk</span>
            <strong>{decision.costOrRisk}</strong>
          </div>
          <div>
            <span className="eyebrow">Next action</span>
            <strong>{decision.nextAction}</strong>
          </div>
          <small className="destination-details-hint">
            {decision.detailsHint}
          </small>
        </>
      )}
    </section>
  );
}

export function LockedState({
  requirement,
  progress,
  nextAction,
  title,
}: {
  requirement: string;
  progress: string;
  nextAction: string;
  title?: string;
}) {
  return (
    <div className="locked-state" role="status" data-testid="locked-state">
      <strong>{title ?? "Locked · requirement"}</strong>
      <span>{requirement}</span>
      <small>Progress: {progress}</small>
      <small className="locked-state-action">Next action: {nextAction}</small>
    </div>
  );
}

/** Compact signed comparison used by the existing inspection and upgrade views. */
export function ComparisonDelta({
  label,
  current,
  baseline,
  suffix = "",
  inverse = false,
  digits = 2,
}: {
  label: string;
  current: number;
  baseline?: number;
  suffix?: string;
  inverse?: boolean;
  digits?: number;
}) {
  if (baseline === undefined)
    return (
      <span className="delta neutral" aria-label={`${label}: no comparison`}>
        —
      </span>
    );
  const difference = current - baseline;
  const good = inverse ? difference < 0 : difference > 0;
  const display = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
  }).format(difference);
  return (
    <span
      className={`delta ${Math.abs(difference) < 0.005 ? "neutral" : good ? "good" : "bad"}`}
      aria-label={`${label}: ${difference > 0 ? "plus " : ""}${display}${suffix}`}
    >
      {difference > 0 ? "+" : ""}
      {display}
      {suffix}
    </span>
  );
}
