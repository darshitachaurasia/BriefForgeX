import { expect, test } from "vitest";
import { canvasScale, canvasWidths, zoomStep } from "./canvas-zoom";

test.each([
  [802, 577],
  [842, 701],
  [906, 668],
  [1252, 871],
])("fit preserves proportions within %i × %i", (width, height) => {
  for (const contentHeight of [300, 1800]) {
    const scale = canvasScale(
      "fit",
      width,
      height,
      canvasWidths.desktop,
      contentHeight,
    );
    expect(scale * canvasWidths.desktop).toBeLessThanOrEqual(width);
    expect(scale * contentHeight).toBeLessThanOrEqual(height);
    expect(scale).toBe(Math.min(width / 1024, height / contentHeight));
  }
});
test("preview zoom remains independent of canvas height while editing", () => {
  expect(canvasScale("width", 768, 500, 1024, 3000)).toBe(0.75);
  expect(canvasScale("width", 768, 500, 390, 400)).toBe(1);
  expect(canvasScale(1.25, 768, 500, 390, 3000)).toBe(1.25);
});
test("zoom steps bracket fitted scales and stop at bounds", () => {
  expect(zoomStep(0.78, 1)).toBe(0.9);
  expect(zoomStep(0.78, -1)).toBe(0.75);
  expect(zoomStep(2, 1)).toBe(2);
  expect(zoomStep(0.1, -1)).toBe(0.1);
});
