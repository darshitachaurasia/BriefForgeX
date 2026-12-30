import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Minus, Plus, Maximize } from "lucide-react";
import {
  canvasWidths,
  canvasScale,
  zoomStep,
  type ZoomMode,
} from "./canvas-zoom";

interface CanvasViewportProps {
  device: "desktop" | "mobile";
  tools?: ReactNode;
  thumbnail?: boolean;
  children: ReactNode;
  pageId: string | undefined;
}

export function CanvasViewport({
  device,
  tools,
  thumbnail = false,
  children,
  pageId,
}: CanvasViewportProps) {
  const frame = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<ZoomMode>(thumbnail ? "fit" : "width");
  const [size, setSize] = useState({ width: 0, height: 0, contentHeight: 0 });
  const width = canvasWidths[device];
  const scale = canvasScale(
    mode,
    size.width,
    size.height,
    width,
    size.contentHeight,
  );

  useLayoutEffect(() => {
    const viewport = frame.current,
      canvas = content.current;
    if (!viewport || !canvas) return;
    const measure = () => {
      const width = Math.max(
          1,
          viewport.clientWidth -
            (thumbnail ? 0 : viewport.clientWidth > 520 ? 52 : 18),
        ),
        height = viewport.clientHeight,
        contentHeight = canvas.offsetHeight;
      setSize((old) =>
        old.width === width &&
        old.height === height &&
        old.contentHeight === contentHeight
          ? old
          : { width, height, contentHeight },
      );
    };
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    observer.observe(canvas);
    measure();
    return () => observer.disconnect();
  }, [thumbnail]);
  useLayoutEffect(() => {
    frame.current?.scrollTo(0, 0);
  }, [pageId, device]);
  const previousScale = useRef(scale);
  useLayoutEffect(() => {
    const viewport = frame.current;
    const ratio = scale / previousScale.current;
    previousScale.current = scale;
    if (!viewport || ratio === 1) return;
    if (mode === "fit") {
      viewport.scrollTo(0, 0);
      return;
    }
    // Preserve the visible region when magnifying a scrolled design.
    viewport.scrollTo(viewport.scrollLeft * ratio, viewport.scrollTop * ratio);
  }, [mode, scale]);
  return (
    <>
      {!thumbnail && (
        <div className="row between studio-canvas-tools">
          {tools}
          <div
            className="row canvas-zoom"
            role="group"
            aria-label="Canvas zoom"
          >
            <button
              type="button"
              aria-label="Zoom out"
              disabled={scale <= 0.1}
              onClick={() => setMode(zoomStep(scale, -1))}
            >
              <Minus size={15} />
            </button>
            <button
              type="button"
              className="zoom-value"
              title="Reset to 100%"
              aria-label="Reset zoom to 100%"
              onClick={() => setMode(1)}
            >
              {Math.round(scale * 100)}%
            </button>
            <button
              type="button"
              aria-label="Zoom in"
              disabled={scale >= 2}
              onClick={() => setMode(zoomStep(scale, 1))}
            >
              <Plus size={15} />
            </button>
            <button
              type="button"
              title="Fit to screen"
              aria-label="Fit to screen"
              aria-pressed={mode === "fit"}
              onClick={() => {
                setMode("fit");
                frame.current?.scrollTo(0, 0);
              }}
            >
              <Maximize size={14} />
              Fit
            </button>
          </div>
        </div>
      )}
      <div
        className="canvas-viewport"
        ref={frame}
        role="region"
        aria-label="Design canvas"
        inert={thumbnail}
        tabIndex={thumbnail ? -1 : 0}
      >
        <div
          className="canvas-bounds"
          style={{
            width: Math.floor(width * scale),
            height: Math.ceil(size.contentHeight * scale),
          }}
        >
          <div
            ref={content}
            className={`design-preview ${device === "mobile" ? "mobile-preview" : ""}`}
            style={{ width, transform: `scale(${scale})` }}
          >
            {children}
          </div>
        </div>
      </div>
    </>
  );
}
