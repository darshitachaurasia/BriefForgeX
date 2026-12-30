import { it, expect } from "vitest";
import { constrainPosition, resizeElement } from "./element-position";
const canvas = { left: 100, right: 500, top: 20, bottom: 220 };
const box = { left: 120, right: 220, top: 50, bottom: 100 };
it("converts screen movement to canvas coordinates at fit zoom", () => {
  expect(
    constrainPosition({ x: 5, y: 8 }, { x: 25, y: -10 }, box, canvas, 0.5),
  ).toEqual({ x: 55, y: -12 });
});
it("keeps an element within the page edges", () => {
  expect(
    constrainPosition({ x: 0, y: 0 }, { x: -80, y: 400 }, box, canvas, 1),
  ).toEqual({ x: -20, y: 120 });
});

it("allows movement past the source section while scrolling at half zoom", () => {
  const page = { ...canvas, bottom: 1020 };
  expect(
    constrainPosition({ x: 0, y: 0 }, { x: 20, y: 360 }, box, page, 0.5),
  ).toEqual({ x: 40, y: 720 });
});

it("resizes in canvas units without changing the other dimension", () => {
  const box = { width: 60, height: 20 },
    delta = { x: 40, y: 10 };
  expect(resizeElement(box, delta, 0.5, 400, "both")).toEqual({
    width: 50,
    minHeight: 60,
  });
  expect(resizeElement(box, delta, 0.5, 400, "height")).toEqual({
    minHeight: 60,
  });
  expect(resizeElement(box, delta, 0.5, 100, "width")).toEqual({ width: 100 });
});
