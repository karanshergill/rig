// Animated flowchart of main agents and the subagents they delegated to. The card layout, the
// routed connectors and the camera (drag to pan, wheel or buttons to zoom, fit) are Paperclip's
// org chart (ui/src/pages/OrgChart.tsx and org-chart/layout.ts, MIT; see PAPERCLIP-LICENSE).
// Animation uses anime.js: new cards and connectors draw in, a working agent's card pulses, a dot
// travels along the connector into a working subagent, and a changed activity line fades in.
import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type Ref,
} from "react";
import { animate, stagger, svg, utils, type JSAnimation } from "animejs";
import { Card } from "@/components/ui/card";
import type { OrgChartActions } from "@/components/OrgChartControls";
import { layoutOrganization, routeReportingEdges, type ChartGeometry, type LayoutNode, type ReportingRoute } from "@/components/org-chart/layout";
import type { OrgNode } from "@/components/org-chart/types";
import { cn } from "@/lib/utils";

export interface FlowNode {
  id: string;
  children: FlowNode[];
}

const MIN_ZOOM = 0.2;
const MAX_ZOOM = 2;
const FIT_PADDING = 16;
// Every agent gets the same compact card, so the chart reads well in the side panel.
const GEOMETRY: ChartGeometry = {
  leaderWidth: 224, leaderHeight: 84,
  managerWidth: 224, managerHeight: 84,
  memberWidth: 224, memberHeight: 84,
  gap: 20, levelGap: 40, padding: 20, taskHeight: 0,
  sparsePadding: 20, fitZoomMax: 1, sparseFitZoomMax: 1,
};

interface Point {
  x: number;
  y: number;
}

/** Flatten layout tree to list of nodes. (Paperclip's OrgChart) */
function flattenLayout(nodes: LayoutNode[]): LayoutNode[] {
  const result: LayoutNode[] = [];
  function walk(n: LayoutNode) {
    result.push(n);
    n.children.forEach(walk);
  }
  nodes.forEach(walk);
  return result;
}

function clampZoom(value: number): number {
  return Math.min(Math.max(value, MIN_ZOOM), MAX_ZOOM);
}

// Paperclip's fitChartToViewport, without the toolbar inset.
function fitChartToViewport(
  containerWidth: number,
  containerHeight: number,
  bounds: { width: number; height: number; maxFitZoom: number },
): { zoom: number; pan: Point } | null {
  if (containerWidth <= FIT_PADDING || containerHeight <= FIT_PADDING || bounds.width <= 0 || bounds.height <= 0) return null;
  const scaleX = (containerWidth - FIT_PADDING) / bounds.width;
  const scaleY = (containerHeight - FIT_PADDING) / bounds.height;
  const zoom = clampZoom(Math.min(scaleX, scaleY, bounds.maxFitZoom));
  return {
    zoom,
    pan: { x: (containerWidth - bounds.width * zoom) / 2, y: (containerHeight - bounds.height * zoom) / 2 },
  };
}

function toOrgNodes(nodes: FlowNode[]): OrgNode[] {
  return nodes.map((node) => ({ id: node.id, name: node.id, role: "", status: "", reports: toOrgNodes(node.children) }));
}

const edgeKey = (route: ReportingRoute) => `${route.parent.id}>${route.child.id}`;

export function AgentFlowchart({ roots, selectedId, onSelect, working, activity, renderCard, actionsRef }: {
  roots: FlowNode[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  /** Agents working right now: their card pulses and a dot runs along the connector into them. */
  working: ReadonlySet<string>;
  /** Each card's bottom line, such as "working: bash ls"; a change fades in. */
  activity: ReadonlyMap<string, string>;
  renderCard: (id: string) => ReactNode;
  actionsRef?: Ref<OrgChartActions>;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [viewport, setViewport] = useState({ width: 400, height: 600 });
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const measure = () => setViewport((previous) => {
      const width = container.clientWidth, height = container.clientHeight;
      return width === previous.width && height === previous.height ? previous : { width, height };
    });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  // The listing is polled; lay the chart out again only when its shape changes.
  const shape = JSON.stringify(roots);
  const arrangement = useMemo(
    () => layoutOrganization(toOrgNodes(JSON.parse(shape) as FlowNode[]), viewport, GEOMETRY),
    [shape, viewport],
  );
  const allNodes = useMemo(() => flattenLayout(arrangement.roots), [arrangement]);
  const edges = useMemo(() => routeReportingEdges(arrangement.roots, GEOMETRY.gap), [arrangement]);
  const bounds = useMemo(
    () => ({ width: arrangement.width, height: arrangement.height, maxFitZoom: arrangement.maxFitZoom }),
    [arrangement],
  );

  // Camera (Paperclip's OrgChart): fit on first load and whenever the chart's shape changes.
  const [pan, setPan] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const fitToScreen = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const fitted = fitChartToViewport(container.clientWidth, container.clientHeight, bounds);
    if (!fitted) return;
    setZoom(fitted.zoom);
    setPan(fitted.pan);
  }, [bounds]);
  useEffect(() => {
    fitToScreen();
  }, [fitToScreen]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest("[data-org-card], button, a")) return;
    setDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
  }, [pan]);
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!dragging) return;
    setPan({ x: dragStart.current.panX + e.clientX - dragStart.current.x, y: dragStart.current.panY + e.clientY - dragStart.current.y });
  }, [dragging]);
  const handleMouseUp = useCallback(() => setDragging(false), []);
  const zoomTowardPoint = useCallback((newZoom: number, point: Point) => {
    const clamped = clampZoom(newZoom);
    const scale = clamped / zoom;
    setPan({ x: point.x - scale * (point.x - pan.x), y: point.y - scale * (point.y - pan.y) });
    setZoom(clamped);
  }, [zoom, pan]);
  const handleWheel = useCallback((e: React.WheelEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    zoomTowardPoint(zoom * (e.deltaY < 0 ? 1.1 : 0.9), { x: e.clientX - rect.left, y: e.clientY - rect.top });
  }, [zoom, zoomTowardPoint]);
  useImperativeHandle(actionsRef, () => ({
    zoomIn: () => zoomTowardPoint(zoom * 1.2, { x: viewport.width / 2, y: viewport.height / 2 }),
    zoomOut: () => zoomTowardPoint(zoom * 0.8, { x: viewport.width / 2, y: viewport.height / 2 }),
    fit: fitToScreen,
  }), [zoomTowardPoint, zoom, viewport, fitToScreen]);

  const reduceMotion = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  const seen = useRef(new Set<string>());
  const loops = useRef(new Map<string, JSAnimation>());
  const shownActivity = useRef(new Map<string, string>());

  // Draw in the cards and connectors that are new since the last render.
  useLayoutEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const firstTime = <T,>(items: T[], key: (item: T) => string) => items.filter((item) => !seen.current.has(key(item)));
    const newCards = firstTime(allNodes, (node) => node.id)
      .map((node) => root.querySelector<HTMLElement>(`[data-node="${node.id}"]`))
      .filter((el): el is HTMLElement => Boolean(el));
    const newEdges = firstTime(edges, edgeKey)
      .map((route) => root.querySelector<SVGPathElement>(`[data-edge="${edgeKey(route)}"]`))
      .filter((el): el is SVGPathElement => Boolean(el));
    allNodes.forEach((node) => seen.current.add(node.id));
    edges.forEach((route) => seen.current.add(edgeKey(route)));
    if (reduceMotion) return;
    if (newCards.length) {
      utils.set(newCards, { opacity: 0, scale: 0.92 });
      animate(newCards, { opacity: 1, scale: 1, duration: 420, delay: stagger(60), ease: "outQuad" });
    }
    if (newEdges.length) {
      const drawables = svg.createDrawable(newEdges);
      utils.set(drawables, { draw: "0 0" });
      animate(drawables, { draw: "0 1", duration: 650, delay: stagger(80, { start: 200 }), ease: "inOutQuad" });
    }
  }, [allNodes, edges, reduceMotion]);

  // Pulse working cards and run a dot along each connector into a working subagent.
  useEffect(() => {
    const root = containerRef.current;
    if (!root || reduceMotion) return;
    const wanted = new Set<string>();
    for (const id of working) {
      const ring = root.querySelector<HTMLElement>(`[data-pulse="${id}"]`);
      const key = `pulse:${id}`;
      if (!ring) continue;
      wanted.add(key);
      if (!loops.current.has(key)) {
        loops.current.set(key, animate(ring, { opacity: [0.8, 0], scale: [1, 1.06], duration: 1400, loop: true, ease: "outQuad" }));
      }
    }
    for (const route of edges) {
      if (!working.has(route.child.id)) continue;
      const path = root.querySelector<SVGPathElement>(`[data-edge="${edgeKey(route)}"]`);
      const dot = root.querySelector<SVGCircleElement>(`[data-flow="${edgeKey(route)}"]`);
      // A new route (after the chart is laid out again) needs a new motion path.
      const key = `flow:${edgeKey(route)}:${route.path}`;
      if (!path || !dot) continue;
      wanted.add(key);
      if (!loops.current.has(key)) {
        loops.current.set(key, animate(dot, { ...svg.createMotionPath(path), duration: 1500, loop: true, ease: "linear" }));
      }
    }
    for (const [key, loop] of loops.current) {
      if (wanted.has(key)) continue;
      loop.revert();
      loops.current.delete(key);
    }
  }, [working, edges, reduceMotion]);
  useEffect(() => () => {
    for (const loop of loops.current.values()) loop.revert();
    loops.current.clear();
  }, []);

  // Fade in an activity line when it changes, for example when the agent starts another tool.
  useLayoutEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    for (const [id, text] of activity) {
      const previous = shownActivity.current.get(id);
      shownActivity.current.set(id, text);
      if (reduceMotion || previous === undefined || previous === text) continue;
      const line = root.querySelector<HTMLElement>(`[data-activity="${id}"]`);
      if (line) animate(line, { opacity: [0, 1], translateY: [4, 0], duration: 320, ease: "outQuad" });
    }
  }, [activity, reduceMotion]);

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full overflow-hidden"
      style={{ cursor: dragging ? "grabbing" : "grab", touchAction: "none", overscrollBehavior: "contain" }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onWheel={handleWheel}
    >
      {/* SVG layer for connectors and the dots that travel along them */}
      <svg className="absolute inset-0 pointer-events-none" style={{ width: "100%", height: "100%" }}>
        <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
          {edges.map((route) => (
            <path
              key={edgeKey(route)}
              data-edge={edgeKey(route)}
              data-active={working.has(route.child.id) || undefined}
              d={route.path}
              fill="none"
              className="org-reporting-edge"
            />
          ))}
          {edges.filter((route) => working.has(route.child.id)).map((route) => (
            <circle
              key={`${edgeKey(route)}:${route.path}`}
              data-flow={edgeKey(route)}
              r={3.5}
              className="fill-blue-400"
              transform={`translate(${route.points[0].x} ${route.points[0].y})`}
            />
          ))}
        </g>
      </svg>

      {/* Card layer */}
      <div
        className="absolute inset-0"
        style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, transformOrigin: "0 0" }}
      >
        {allNodes.map((node) => (
          <Card
            key={node.id}
            data-org-card
            data-node={node.id}
            interactive
            role="button"
            tabIndex={0}
            className={cn(
              "org-chart-agent-card absolute gap-0 select-none p-3",
              selectedId === node.id && "border-ring ring-2 ring-ring/50",
            )}
            style={{ left: node.x, top: node.y, width: node.width, height: node.height }}
            onClick={() => onSelect(node.id)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && event.target === event.currentTarget) onSelect(node.id);
            }}
          >
            {working.has(node.id) ? (
              <span
                data-pulse={node.id}
                aria-hidden
                className="pointer-events-none absolute -inset-1 rounded-[calc(var(--radius-lg)+4px)] border-2 border-blue-400/70"
              />
            ) : null}
            {renderCard(node.id)}
            <div
              data-activity={node.id}
              className={cn(
                "mt-auto truncate text-[11px]",
                working.has(node.id) ? "text-blue-400" : "text-muted-foreground",
              )}
              title={activity.get(node.id)}
            >
              {activity.get(node.id)}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
