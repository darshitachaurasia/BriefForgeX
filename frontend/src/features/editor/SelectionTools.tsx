import {
  useLayoutEffect,
  useRef,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { GripVertical } from "lucide-react";
import type { BlockStyle, ElementPosition } from "@/features/brief/types";
import { constrainPosition, resizeElement } from "./element-position";
import "./selection-tools.css";

type Mode = "move" | "width" | "height" | "both";
type Props = {
  canvas: RefObject<HTMLDivElement | null>;
  tools: ReactNode;
  origin: ElementPosition | undefined;
  section: boolean;
  move: (point: ElementPosition) => void;
  resize: (values: Partial<BlockStyle>) => void;
};

export function SelectionTools({
  canvas,
  tools,
  origin,
  section,
  move,
  resize,
}: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const toolbar = useRef<HTMLDivElement>(null);
  const gesture = useRef<
    ((event: PointerEvent, finish: boolean, cancel: boolean) => void) | null
  >(null);
  function target() {
    return canvas.current?.querySelector<HTMLElement>(
      ".element-selected,.block-selected",
    );
  }
  useLayoutEffect(() => {
    const node = target(),
      outline = frame.current,
      bar = toolbar.current;
    const viewport = node?.closest(".canvas-viewport");
    if (!node || !outline || !bar || !viewport) return;
    function sync() {
      if (!node || !outline || !bar || !viewport) return;
      const r = node.getBoundingClientRect(),
        v = viewport.getBoundingClientRect();
      const left = Math.max(0, v.left),
        right = Math.min(window.innerWidth, v.right),
        top = Math.max(0, v.top),
        bottom = Math.min(window.innerHeight, v.bottom);
      const visible =
        r.right > left &&
        r.left < right &&
        r.bottom > top &&
        r.top < bottom &&
        r.width > 0;
      outline.hidden = bar.hidden = !visible;
      if (!visible) return;
      Object.assign(outline.style, {
        left: r.left + "px",
        top: r.top + "px",
        width: r.width + "px",
        height: r.height + "px",
        clipPath:
          "inset(" +
          [
            top - r.top - 2,
            r.right - right - 2,
            r.bottom - bottom - 2,
            left - r.left - 2,
          ]
            .map((n) => Math.max(-9, n) + "px")
            .join(" ") +
          ")",
      });
      bar.style.maxWidth = Math.max(0, right - left - 8) + "px";
      bar.style.left =
        Math.max(left + 4, Math.min(r.left, right - bar.offsetWidth - 4)) +
        "px";
      const above = r.top - bar.offsetHeight - 10;
      bar.style.top =
        (above >= top
          ? above
          : Math.max(
              top + 3,
              Math.min(r.bottom + 10, bottom - bar.offsetHeight - 3),
            )) + "px";
    }
    sync();
    const size = new ResizeObserver(sync);
    const preview = node.closest(".design-preview");
    if (preview) size.observe(preview);
    [node, viewport, bar].forEach((n) => size.observe(n));
    const changes = new MutationObserver(sync);
    if (preview)
      changes.observe(preview, {
        attributes: true,
        attributeFilter: ["style"],
      });
    changes.observe(node, { attributes: true, attributeFilter: ["style"] });
    window.addEventListener("scroll", sync, true);
    window.addEventListener("resize", sync);
    return () => {
      changes.disconnect();
      size.disconnect();
      window.removeEventListener("scroll", sync, true);
      window.removeEventListener("resize", sync);
    };
  });
  function start(e: PointerEvent<HTMLButtonElement>, mode: Mode) {
    const node = target(),
      page = canvas.current,
      parent = node?.parentElement;
    if (!node || !page || !parent || e.button !== 0 || gesture.current) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const bounds = page.getBoundingClientRect(),
      box = node.getBoundingClientRect(),
      scale = bounds.width / page.offsetWidth;
    const css = getComputedStyle(parent);
    const available =
      parent.clientWidth -
      parseFloat(css.paddingLeft) -
      parseFloat(css.paddingRight);
    const { width, minHeight, translate } = node.style;
    const { clientX, clientY, pointerId } = e;
    gesture.current = (event, finish, cancel) => {
      if (event.pointerId !== pointerId) return;
      const delta = { x: event.clientX - clientX, y: event.clientY - clientY };
      const point = constrainPosition(
        origin ?? { x: 0, y: 0 },
        delta,
        box,
        bounds,
        scale,
      );
      const patch = resizeElement(box, delta, scale, available, mode);
      if (finish) {
        gesture.current = null;
        Object.assign(node.style, { width, minHeight, translate });
        if (cancel || Math.hypot(delta.x, delta.y) < 2) return;
        if (mode === "move") move(point);
        else resize(patch);
      } else if (mode === "move")
        node.style.translate = point.x + "px " + point.y + "px";
      else {
        if (patch.width) node.style.width = patch.width + "%";
        if (patch.minHeight) node.style.minHeight = patch.minHeight + "px";
      }
    };
  }
  function handle(mode: Mode) {
    const label =
      mode === "move"
        ? "Move element"
        : "Resize " + (mode === "both" ? "width and height" : mode);
    return (
      <button
        key={mode}
        type="button"
        aria-label={label}
        title={label}
        className={"selection-" + mode}
        onPointerDown={(e) => start(e, mode)}
        onPointerMove={(e) => gesture.current?.(e, false, false)}
        onPointerUp={(e) => gesture.current?.(e, true, false)}
        onLostPointerCapture={(e) => gesture.current?.(e, true, true)}
        onPointerCancel={(e) => gesture.current?.(e, true, true)}
      >
        {mode === "move" && <GripVertical size={17} />}
      </button>
    );
  }
  return createPortal(
    <div
      className="selection-ui"
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div hidden ref={frame} className="selection-outline">
        {handle("width")}
        {handle("height")}
        {handle("both")}
      </div>
      <div
        hidden
        ref={toolbar}
        className="inline-tools"
        role="group"
        aria-label="Selection formatting"
      >
        {!section && handle("move")}
        {tools}
      </div>
    </div>,
    document.body,
  );
}
