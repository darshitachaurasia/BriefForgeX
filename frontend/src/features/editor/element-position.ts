import type { ElementPosition } from "@/features/brief/types";

type Bounds = Pick<DOMRect, "left" | "top" | "right" | "bottom">;
export function constrainPosition(
  origin: ElementPosition,
  delta: ElementPosition,
  box: Bounds,
  canvas: Bounds,
  scale: number,
): ElementPosition {
  function axis(start: number, change: number, min: number, max: number) {
    return Math.round(start + Math.max(min, Math.min(max, change)) / scale);
  }
  return {
    x: axis(
      origin.x,
      delta.x,
      canvas.left - box.left,
      canvas.right - box.right,
    ),
    y: axis(
      origin.y,
      delta.y,
      canvas.top - box.top,
      canvas.bottom - box.bottom,
    ),
  };
}

export function resizeElement(
  box: Pick<DOMRect, "width" | "height">,
  delta: ElementPosition,
  scale: number,
  available: number,
  mode: "move" | "width" | "height" | "both",
) {
  return {
    ...(mode === "width" || mode === "both"
      ? {
          width: Math.min(
            100,
            Math.max(
              1,
              Math.round(
                ((box.width + delta.x) * 100) / scale / Math.max(1, available),
              ),
            ),
          ),
        }
      : {}),
    ...(mode === "height" || mode === "both"
      ? {
          minHeight: Math.min(
            500,
            Math.max(1, Math.round((box.height + delta.y) / scale)),
          ),
        }
      : {}),
  };
}
