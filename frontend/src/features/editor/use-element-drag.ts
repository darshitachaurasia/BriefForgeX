import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { ElementPosition } from "@/features/brief/types";
import { constrainPosition } from "./element-position";

export function useElementDrag(
  position: ElementPosition = { x: 0, y: 0 },
  save?: (point: ElementPosition) => void,
) {
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    box: DOMRect;
    canvas: HTMLElement;
    bounds: DOMRect;
    viewport: HTMLElement | null;
    frame: number;
    clientX: number;
    clientY: number;
    scale: number;
    point?: ElementPosition;
  } | null>(null);
  const [preview, setPreview] = useState<ElementPosition>();
  const point = preview ?? position;
  useEffect(
    () => () => {
      if (drag.current) cancelAnimationFrame(drag.current.frame);
    },
    [],
  );
  function start(e: PointerEvent<HTMLElement>) {
    const node = e.currentTarget;
    const canvas = node.closest<HTMLElement>(".studio-site");
    if (!save || !canvas || !e.isPrimary || e.button !== 0 || drag.current)
      return;
    // Reserve Shift-drag for native text selection, even when already focused.
    if (e.shiftKey) return;
    const selection = window.getSelection();
    if (
      selection &&
      !selection.isCollapsed &&
      node.contains(selection.anchorNode)
    ) {
      selection.removeAllRanges();
    }
    const bounds = canvas.getBoundingClientRect();
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      box: node.getBoundingClientRect(),
      canvas,
      bounds,
      viewport: canvas.closest<HTMLElement>(".canvas-viewport"),
      frame: 0,
      clientX: e.clientX,
      clientY: e.clientY,
      scale: bounds.width / canvas.offsetWidth,
    };
    node.setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent<HTMLElement>) {
    const current = drag.current;
    if (!current || current.id !== e.pointerId) return;
    const delta = { x: e.clientX - current.x, y: e.clientY - current.y };
    if (!current.point && Math.hypot(delta.x, delta.y) < 5) return;
    window.getSelection()?.removeAllRanges();
    current.clientX = e.clientX;
    current.clientY = e.clientY;
    if (!current.frame) update();
  }
  function update() {
    const current = drag.current;
    if (!current) return;
    current.frame = 0;
    const { viewport, clientX, clientY, bounds } = current;
    if (viewport) {
      const rect = viewport.getBoundingClientRect();
      const step = (value: number, min: number, max: number) =>
        value < min + 28 ? -9 : value > max - 28 ? 9 : 0;
      const { scrollLeft, scrollTop } = viewport;
      viewport.scrollBy(
        step(clientX, rect.left, rect.right),
        step(clientY, rect.top, rect.bottom),
      );
      if (
        scrollLeft !== viewport.scrollLeft ||
        scrollTop !== viewport.scrollTop
      )
        current.frame = requestAnimationFrame(update);
    }
    // Include scrolling since pointer-down in the screen-space displacement.
    const live = current.canvas.getBoundingClientRect();
    current.point = constrainPosition(
      position,
      {
        x: clientX - current.x + bounds.left - live.left,
        y: clientY - current.y + bounds.top - live.top,
      },
      current.box,
      bounds,
      current.scale,
    );
    setPreview(current.point);
  }
  function finish(e: PointerEvent<HTMLElement>, cancel = false) {
    const current = drag.current;
    if (!current || current.id !== e.pointerId) return;
    cancelAnimationFrame(current.frame);
    drag.current = null;
    setPreview(undefined);
    if (current.point) {
      e.currentTarget.blur();
      if (
        !cancel &&
        (current.point.x !== position.x || current.point.y !== position.y)
      )
        save?.(current.point);
    }
  }
  return {
    layer: preview
      ? 100002
      : (position.layer ?? (position.x || position.y ? 1 : undefined)),
    translate:
      point.x || point.y ? point.x + "px " + point.y + "px" : undefined,
    handlers: save
      ? {
          onPointerDown: start,
          onPointerMove: move,
          onPointerUp: (e: PointerEvent<HTMLElement>) => finish(e),
          onLostPointerCapture: (e: PointerEvent<HTMLElement>) =>
            finish(e, true),
          onPointerCancel: (e: PointerEvent<HTMLElement>) => finish(e, true),
          onDragStart: (e: React.DragEvent) => e.preventDefault(),
          title:
            "Drag anywhere on the page · Click to edit · Shift-drag to select text",
        }
      : {},
  };
}
