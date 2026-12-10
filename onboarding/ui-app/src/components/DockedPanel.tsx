// A panel docked to the right edge of the page, under a title row, holding the page's own list or
// chart. Adapted from Paperclip ui/src/components/PropertiesPanel.tsx (MIT; see PAPERCLIP-LICENSE):
// the frame from its classic panel, and the drag-to-resize grip from its resizable panel. Drag the
// left edge to resize; double-click it for the default width. Each page remembers its own width.
// Arrow keys on the focused edge resize it too, as on Paperclip's sidebar (SidebarShell).
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const MIN_PANE_WIDTH = 260;
/** Keep the page's main column usable while the panel grows. */
const MIN_CENTER_WIDTH = 420;
const KEY_STEP = 16;

function clampPaneWidth(width: number, fittedMax: number | null): number {
  const max = fittedMax ?? Number.POSITIVE_INFINITY;
  return Math.min(Math.max(Math.round(width), MIN_PANE_WIDTH), max);
}

// The widest the panel can be while #main-content keeps MIN_CENTER_WIDTH.
function measureFittedPaneMax(aside: HTMLElement | null): number | null {
  const row = aside?.parentElement;
  const main = row?.querySelector<HTMLElement>("#main-content");
  if (!row || !main) return null;
  const rowRight = row.getBoundingClientRect().right;
  const centerLeft = main.getBoundingClientRect().left;
  if (rowRight <= centerLeft) return null;
  const available = Math.floor(rowRight - centerLeft);
  return Math.max(Math.min(MIN_PANE_WIDTH, available), available - MIN_CENTER_WIDTH);
}

function readStoredPaneWidth(storageKey: string, defaultWidth: number): number {
  try {
    const raw = window.localStorage.getItem(storageKey);
    const parsed = raw === null ? Number.NaN : Number(raw);
    return Number.isFinite(parsed) ? parsed : defaultWidth;
  } catch {
    return defaultWidth;
  }
}

function persistPaneWidth(storageKey: string, width: number) {
  try {
    window.localStorage.setItem(storageKey, String(width));
  } catch {
    // Storage can be unavailable in private windows; resizing still works.
  }
}

function clearStoredPaneWidth(storageKey: string) {
  try {
    window.localStorage.removeItem(storageKey);
  } catch {
    // As above.
  }
}

export function DockedPanel({ id, title, actions, defaultWidth = 320, children }: {
  /** Names the saved width, so each page keeps its own. */
  id: string;
  title: string;
  actions?: ReactNode;
  /** Paperclip's classic panel is 320px. */
  defaultWidth?: number;
  children: ReactNode;
}) {
  const storageKey = `rig.panel.${id}.width`;
  const [width, setWidth] = useState(() => clampPaneWidth(readStoredPaneWidth(storageKey, defaultWidth), null));
  const [dragging, setDragging] = useState(false);
  const asideRef = useRef<HTMLElement | null>(null);
  const [fittedMax, setFittedMax] = useState<number | null>(null);
  const fittedMaxRef = useRef(fittedMax);
  fittedMaxRef.current = fittedMax;
  const displayWidth = fittedMax === null ? width : Math.min(width, fittedMax);
  const widthRef = useRef(width);
  widthRef.current = width;
  const displayWidthRef = useRef(displayWidth);
  displayWidthRef.current = displayWidth;

  useLayoutEffect(() => {
    const row = asideRef.current?.parentElement;
    const main = row?.querySelector<HTMLElement>("#main-content");
    const update = () => setFittedMax(measureFittedPaneMax(asideRef.current));
    update();
    window.addEventListener("resize", update);
    const observer = new ResizeObserver(update);
    if (row) observer.observe(row);
    if (main) observer.observe(main);
    return () => {
      window.removeEventListener("resize", update);
      observer.disconnect();
    };
  }, []);

  const dragStateRef = useRef<{ pointerId: number; startX: number; startWidth: number } | null>(null);
  const previousBodyUserSelectRef = useRef("");

  useEffect(() => () => {
    if (dragStateRef.current !== null) document.body.style.userSelect = previousBodyUserSelectRef.current;
  }, []);

  const endDrag = useCallback(() => {
    if (dragStateRef.current === null) return;
    dragStateRef.current = null;
    setDragging(false);
    document.body.style.userSelect = previousBodyUserSelectRef.current;
    persistPaneWidth(storageKey, widthRef.current);
  }, [storageKey]);

  const handleGripPointerDown = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    // Primary button only (touch/pen report button 0 or -1 for down events).
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStateRef.current = { pointerId: event.pointerId, startX: event.clientX, startWidth: displayWidthRef.current };
    previousBodyUserSelectRef.current = document.body.style.userSelect;
    document.body.style.userSelect = "none";
    setDragging(true);
  }, []);

  const handleGripPointerMove = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (drag === null || drag.pointerId !== event.pointerId) return;
    // The grip sits on the panel's LEFT border: moving left widens the panel.
    const next = clampPaneWidth(drag.startWidth + (drag.startX - event.clientX), fittedMaxRef.current);
    widthRef.current = next;
    setWidth(next);
  }, []);

  const handleGripPointerUp = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (drag === null || drag.pointerId !== event.pointerId) return;
    endDrag();
  }, [endDrag]);

  const handleGripDoubleClick = useCallback(() => {
    setWidth(defaultWidth);
    clearStoredPaneWidth(storageKey);
  }, [defaultWidth, storageKey]);

  const handleGripKeyDown = useCallback((event: React.KeyboardEvent<HTMLDivElement>) => {
    const commit = (next: number) => {
      event.preventDefault();
      const clamped = clampPaneWidth(next, fittedMaxRef.current);
      setWidth(clamped);
      persistPaneWidth(storageKey, clamped);
    };
    if (event.key === "ArrowLeft") commit(displayWidthRef.current + KEY_STEP);
    else if (event.key === "ArrowRight") commit(displayWidthRef.current - KEY_STEP);
    else if (event.key === "Home") commit(MIN_PANE_WIDTH);
    else if (event.key === "End") commit(fittedMaxRef.current ?? displayWidthRef.current);
  }, [storageKey]);

  return (
    <aside
      ref={asideRef}
      className="relative flex h-full shrink-0 flex-col border-l border-border bg-card"
      style={{ width: displayWidth }}
    >
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label={`Resize ${title} panel`}
        aria-valuemin={MIN_PANE_WIDTH}
        aria-valuemax={fittedMax ?? undefined}
        aria-valuenow={displayWidth}
        tabIndex={0}
        data-dragging={dragging ? "" : undefined}
        className="pane-resize-handle group absolute inset-y-0 z-10 max-w-full cursor-col-resize touch-none outline-none"
        style={{ left: -4, width: 8 }}
        onPointerDown={handleGripPointerDown}
        onPointerMove={handleGripPointerMove}
        onPointerUp={handleGripPointerUp}
        onPointerCancel={handleGripPointerUp}
        onLostPointerCapture={endDrag}
        onDoubleClick={handleGripDoubleClick}
        onKeyDown={handleGripKeyDown}
      >
        <div
          className={cn(
            "mx-auto h-full w-0.5 transition-colors",
            dragging ? "bg-ring" : "bg-transparent group-hover:bg-ring group-focus-visible:bg-ring",
          )}
        />
      </div>
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden" style={{ width: displayWidth, minWidth: displayWidth }}>
        <div className="flex items-center justify-between px-4 py-2 border-b border-border">
          <span className="text-sm font-medium">{title}</span>
          {actions}
        </div>
        {children}
      </div>
    </aside>
  );
}
