export const canvasWidths = { desktop: 1024, mobile: 390 };
export type ZoomMode = "width" | "fit" | number;

export function canvasScale(
  mode: ZoomMode,
  width: number,
  height: number,
  canvasWidth: number,
  canvasHeight: number,
) {
  if (typeof mode === "number") return mode;
  if (!width || !height || !canvasHeight) return 1;
  const widthScale = width / canvasWidth;
  return Math.min(
    widthScale,
    mode === "fit" ? height / canvasHeight : Infinity,
    canvasWidth === canvasWidths.mobile ? 1 : 2,
  );
}

export function zoomStep(scale: number, direction: 1 | -1) {
  const steps = [0.1, 0.25, 0.5, 0.67, 0.75, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2];
  return direction === 1
    ? (steps.find((value) => value > scale + 0.001) ?? 2)
    : (steps.findLast((value) => value < scale - 0.001) ??
        Math.min(scale, 0.1));
}
