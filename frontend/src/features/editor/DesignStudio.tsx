import { SelectionTools } from "./SelectionTools";
import type { CanvasLabel } from "@/features/brief/types";
import { useElementDrag } from "./use-element-drag";
import type { ElementPosition } from "@/features/brief/types";
import { createPortal } from "react-dom";
import {
  ElementLayout,
  TextTools,
  FontControls,
  ColorControl,
} from "./ElementLayout";
import { CanvasViewport } from "./CanvasViewport";
import { BlockContentEditor } from "./BlockContentEditor";
import { useRef, useState } from "react";
import type { CSSProperties, DragEvent, PointerEvent } from "react";
import {
  ClipboardCopy,
  GripVertical,
  CheckCircle2,
  ChevronDown,
  ArrowUp,
  ArrowDown,
  Play,
  Plus,
  Undo2,
  Redo2,
  Monitor,
  Smartphone,
  SlidersHorizontal,
  Layers,
  MessageCircle,
  ArrowRight,
  PanelTop,
  Trash2,
  LayoutTemplate,
  Type,
  ListChecks,
  FormInput,
  MousePointerClick,
  PanelBottom,
} from "lucide-react";
import { Button, Pill } from "@/components/common/BriefPrimitives";
import type { useBriefProject } from "@/features/brief/hooks/use-brief-project";
import type {
  BlockStyle,
  CanvasBlock,
  CanvasElement,
} from "@/features/brief/types";
import {
  activePage,
  spacingSides,
  allPages,
  elementStyle,
  removeSelection,
  moveBlockAt,
  sectionDropTarget,
  switchPage,
} from "./studio-model";

type Controller = ReturnType<typeof useBriefProject>;
const blockTypes: CanvasBlock["type"][] = [
  "Hero",
  "Text",
  "Features",
  "Form",
  "CTA",
  "Footer",
];

const elementIcons = {
  Hero: LayoutTemplate,
  Text: Type,
  Features: ListChecks,
  Form: FormInput,
  CTA: MousePointerClick,
  Footer: PanelBottom,
};

function FeatureCard({
  children,
  active,
  style,
  position,
  onMove,
  onSelect,
}: {
  children: React.ReactNode;
  active: boolean;
  style: CSSProperties;
  position: ElementPosition | undefined;
  onMove: ((point: ElementPosition) => void) | undefined;
  onSelect: () => void;
}) {
  const drag = useElementDrag(position, onMove);
  return (
    <div
      {...drag.handlers}
      onPointerDown={(event) => {
        if (!onMove) return;
        event.stopPropagation();
        if ((event.target as Element).closest("[contenteditable]")) return;
        onSelect();
        drag.handlers.onPointerDown?.(event);
      }}
      onClick={(event) => {
        event.stopPropagation();
        onSelect();
      }}
      className={"live-feature" + (active ? " element-selected" : "")}
      style={{
        ...style,
        position: "relative",
        translate: drag.translate,
        zIndex: drag.layer,
      }}
    >
      <CheckCircle2 size={22} />
      {children}
    </div>
  );
}

function InlineText({
  accessibleName = "Edit canvas text",
  position,
  onMove,
  value,
  required = false,
  editable,
  onSave,
  onSelect,
  className,
  style,
}: {
  accessibleName?: string;
  position: ElementPosition | undefined;
  onMove?: (point: ElementPosition) => void;
  value: string;
  required?: boolean;
  editable: boolean;
  onSave: (text: string) => void;
  onSelect: () => void;
  className?: string;
  style: CSSProperties;
}) {
  const drag = useElementDrag(position, editable ? onMove : undefined);
  return (
    <span
      {...drag.handlers}
      className={className}
      style={{
        ...style,
        translate: drag.translate,
        position: "relative",
        zIndex: drag.layer,
      }}
      contentEditable={editable}
      suppressContentEditableWarning={editable}
      role={editable ? "textbox" : undefined}
      aria-label={editable ? accessibleName : undefined}
      tabIndex={editable ? 0 : undefined}
      onClick={(event) => {
        event.stopPropagation();
        onSelect();
      }}
      onFocus={onSelect}
      onBlur={(event) => {
        if (required && !event.currentTarget.innerText.trim()) {
          event.currentTarget.innerText = value;
          return;
        }
        if (editable && event.currentTarget.innerText !== value)
          onSave(event.currentTarget.innerText);
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          event.currentTarget.blur();
        }
      }}
    >
      {value}
    </span>
  );
}

function cssStyle(style: BlockStyle): CSSProperties {
  return {
    fontFamily: style.fontFamily === "Inter" ? "var(--sans)" : style.fontFamily,
    fontSize: style.fontSize,
    color: style.color || undefined,
    backgroundColor: style.background || undefined,
    padding: spacingSides(style, "paddingSides").join("px ") + "px",
    margin: spacingSides(style, "marginSides").join("px ") + "px",
    textAlign: style.align,
    width: style.width ? `${style.width}%` : "fit-content",
    minHeight: style.minHeight || undefined,
    fontWeight: style.bold ? 700 : undefined,
    fontStyle: style.italic ? "italic" : undefined,
    textDecoration: style.underline ? "underline" : undefined,
    maxWidth: "100%",
    justifySelf:
      style.align === "center"
        ? "center"
        : style.align === "right"
          ? "end"
          : "start",
  };
}

type DropTarget = ReturnType<typeof sectionDropTarget>;
function getTarget(container: Element, y: number, moving?: string) {
  return sectionDropTarget(
    Array.from(
      container.querySelectorAll<HTMLElement>("[data-canvas-block]"),
      (section) => {
        const { top, bottom } = section.getBoundingClientRect();
        return { id: section.dataset.canvasBlock!, top, bottom };
      },
    ),
    y,
    moving,
  );
}

export function DesignCanvas({
  blocks,
  pages = [],
  title,
  editable = false,
  selected = "",
  element = "block",
  textTools,
  onSelect = () => {},
  onText = () => {},
  device = "desktop",
  onPosition,
  onResize,
  onLabel,
  onDropBlock = () => {},
  insertion,
}: {
  blocks: CanvasBlock[];
  pages?: { name: string; id: string }[];
  title: string;
  editable?: boolean;
  selected?: string;
  element?: CanvasElement;
  textTools?: React.ReactNode;
  onSelect?: (id: string, element: CanvasElement) => void;
  onText?: (
    id: string,
    field: "title" | "body" | "button",
    value: string,
  ) => void;
  device?: "desktop" | "mobile";
  onResize?: (values: Partial<BlockStyle>) => void;
  onLabel?: (id: string, key: CanvasLabel, value: string) => void;
  onPosition?: (id: string, key: string, point: ElementPosition) => void;
  onDropBlock?: (id: string, target: string, edge: "before" | "after") => void;
  insertion?: DropTarget;
}) {
  type PointerDrag = {
    id: string;
    pointerId: number;
    x: number;
    y: number;
    active: boolean;
    frame: number;
    target: DropTarget | null;
  };
  const canvasRef = useRef<HTMLDivElement>(null);
  const pointer = useRef<PointerDrag | null>(null);
  const [dragging, setDragging] = useState<{
    id: string;
    x: number;
    y: number;
    target: DropTarget | null;
  } | null>(null);
  function targetAt(x: number, y: number, id: string): DropTarget | null {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const bounds = (
      canvas.closest(".canvas-viewport") ?? canvas
    ).getBoundingClientRect();
    if (
      x < bounds.left ||
      x > bounds.right ||
      y < bounds.top ||
      y > bounds.bottom
    )
      return null;
    return getTarget(canvas, y, id);
  }
  function begin(event: PointerEvent<HTMLElement>, id: string) {
    if (!editable || event.button !== 0 || pointer.current) return;
    event.preventDefault();
    event.stopPropagation();
    onSelect(id, "block");
    pointer.current = {
      id,
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      active: false,
      frame: 0,
      target: null,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function track(event: PointerEvent<HTMLElement>) {
    const current = pointer.current;
    if (!current || current.pointerId !== event.pointerId) return;
    if (
      !current.active &&
      Math.hypot(event.clientX - current.x, event.clientY - current.y) < 5
    )
      return;
    current.active = true;
    current.x = event.clientX;
    current.y = event.clientY;
    if (!current.frame) updateDrag(current);
  }
  function updateDrag(current: PointerDrag) {
    current.frame = 0;
    const canvas = canvasRef.current;
    if (!canvas || pointer.current !== current) return;
    const { x, y, id } = current;
    current.target = targetAt(x, y, id);
    setDragging({ id, x, y, target: current.target });
    const viewport = canvas.closest(".canvas-viewport");
    if (!viewport) return;
    const bounds = viewport.getBoundingClientRect();
    const delta = (position: number, start: number, end: number) =>
      position < start + 36 ? -10 : position > end - 36 ? 10 : 0;
    const { scrollLeft, scrollTop } = viewport;
    viewport.scrollBy(
      delta(x, bounds.left, bounds.right),
      delta(y, bounds.top, bounds.bottom),
    );
    if (
      scrollLeft !== viewport.scrollLeft ||
      scrollTop !== viewport.scrollTop
    ) {
      current.frame = requestAnimationFrame(() => updateDrag(current));
    }
  }
  function finish(event: PointerEvent<HTMLElement>, cancel = false) {
    const current = pointer.current;
    if (!current || current.pointerId !== event.pointerId) return;
    cancelAnimationFrame(current.frame);
    pointer.current = null;
    setDragging(null);
    const target =
      current.active && !cancel
        ? targetAt(event.clientX, event.clientY, current.id)
        : null;
    if (target) onDropBlock(current.id, target.id, target.edge);
  }
  function adjacent(id: string, offset: -1 | 1) {
    const index = blocks.findIndex((item) => item.id === id);
    const target = blocks[index + offset];
    if (target) onDropBlock(id, target.id, offset === -1 ? "before" : "after");
  }
  const marker = dragging?.target ?? insertion;
  const header =
    blocks.find((item) =>
      Object.keys({
        ...Object.fromEntries(
          (item.removedElements ?? []).map((key) => [key, true]),
        ),
        ...item.labels,
        ...item.elementStyles,
        ...item.positions?.desktop,
        ...item.positions?.mobile,
      }).some((k) => k === "brand" || k.startsWith("link-")),
    ) ?? blocks[0];
  function label(
    owner: CanvasBlock | undefined,
    key: CanvasLabel,
    fallback: string,
    save?: (value: string) => void,
  ) {
    if (!owner) return fallback;
    if (owner.removedElements?.includes(key)) return null;
    const style =
      owner.elementStyles?.[key] ??
      (key.startsWith("feature-") ? owner.elementStyles?.body : undefined);
    return (
      <InlineText
        key={key}
        accessibleName={
          key === "brand"
            ? "Edit site name"
            : key.startsWith("link-")
              ? "Edit navigation label " + fallback
              : key.startsWith("field-")
                ? "Edit form label " + fallback
                : "Edit feature " + fallback
        }
        value={owner.labels?.[key] ?? fallback}
        required
        editable={editable}
        position={owner.positions?.[device]?.[key]}
        onMove={(point) => onPosition?.(owner.id, key, point)}
        onSelect={() => onSelect(owner.id, key)}
        onSave={save ?? ((value) => onLabel?.(owner.id, key, value))}
        className={
          (key.startsWith("feature-")
            ? "live-feature-text "
            : "canvas-label ") +
          (editable && owner.id === selected && element === key
            ? "element-selected"
            : "")
        }
        style={style ? cssStyle(style) : {}}
      />
    );
  }
  return (
    <div
      ref={canvasRef}
      className={`studio-site ${editable ? "editing-site" : ""} ${dragging ? "is-dragging" : ""}`}
    >
      <div className="site-nav">
        <strong>{label(header, "brand", title || "Untitled project")}</strong>
        <span className="site-links">
          {pages
            .slice(1, 4)
            .map((page) =>
              label(header, ("link-" + page.id) as CanvasLabel, page.name),
            )}
        </span>
      </div>
      {blocks.map((block, index) => {
        const selectedBlock = editable && block.id === selected;
        const placement = (key: string) => ({
          position: block.positions?.[device]?.[key],
          onMove: (point: ElementPosition) =>
            onPosition?.(block.id, key, point),
        });
        const text = (key: "title" | "body" | "button", className: string) =>
          !block.removedElements?.includes(key) && (
            <InlineText
              {...placement(key)}
              value={block[key]}
              required={key === "title"}
              editable={editable}
              onSave={(value) => onText(block.id, key, value)}
              onSelect={() => onSelect(block.id, key)}
              style={{
                ...cssStyle(elementStyle(block, key)),
                ...(key === "title" &&
                block.type === "Hero" &&
                !block.elementStyles?.title?.width
                  ? { maxWidth: undefined }
                  : {}),
              }}
              className={`${className} ${selectedBlock && element === key ? "element-selected" : ""}`}
            />
          );
        return (
          <section
            key={block.id}
            data-canvas-block={editable ? block.id : undefined}
            onPointerDown={(event) => {
              if (
                event.pointerType === "mouse" &&
                !(event.target as Element).closest(
                  ".block-toolbar, [contenteditable],button,a,input,textarea,select",
                )
              )
                begin(event, block.id);
            }}
            onPointerMove={track}
            onPointerUp={(event) => finish(event)}
            onPointerCancel={(event) => finish(event, true)}
            onLostPointerCapture={(event) => finish(event, true)}

            className={`live-block type-${block.type.toLowerCase()} ${selectedBlock && element === "block" ? "block-selected" : ""} ${dragging?.id === block.id ? "drag-source" : ""} ${marker?.id === block.id ? "drop-" + marker.edge : ""}`}
            style={block.style ? cssStyle(block.style) : undefined}
            onClick={() => onSelect(block.id, "block")}
          >
            {editable && (
              <div
                className="block-toolbar"
                onClick={(event) => event.stopPropagation()}
              >
                <button
                  type="button"
                  className="drag-handle"
                  title="Drag section to reorder"
                  aria-label={`Drag ${block.title} to reorder`}
                  onPointerDown={(event) => begin(event, block.id)}
                  onKeyDown={(event) => {
                    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
                      event.preventDefault();
                      adjacent(block.id, event.key === "ArrowUp" ? -1 : 1);
                    }
                  }}
                  onClick={() => onSelect(block.id, "block")}
                >
                  <GripVertical size={18} />
                  <span>Move</span>
                </button>
                {selectedBlock && (
                  <>
                    <button
                      type="button"
                      className="block-move"
                      aria-label="Move section up"
                      title="Move up"
                      disabled={index === 0}
                      onClick={() => adjacent(block.id, -1)}
                    >
                      <ArrowUp size={16} />
                    </button>
                    <button
                      type="button"
                      className="block-move"
                      aria-label="Move section down"
                      title="Move down"
                      disabled={index === blocks.length - 1}
                      onClick={() => adjacent(block.id, 1)}
                    >
                      <ArrowDown size={16} />
                    </button>
                  </>
                )}
              </div>
            )}
            {text("title", "live-title")}
            {block.type === "Features" && block.body.includes(" · ") ? (
              <div className="live-feature-grid">
                {block.body.split(" · ").map(
                  (item, index) =>
                    !block.removedElements?.includes(`card-${index}`) && (
                      <FeatureCard
                        key={index}
                        active={selectedBlock && element === "card-" + index}
                        style={
                          block.elementStyles?.[
                            ("card-" + index) as CanvasLabel
                          ]
                            ? cssStyle(
                                elementStyle(
                                  block,
                                  ("card-" + index) as CanvasLabel,
                                ),
                              )
                            : {}
                        }
                        position={placement("card-" + index).position}
                        onMove={
                          editable
                            ? placement("card-" + index).onMove
                            : undefined
                        }
                        onSelect={() =>
                          onSelect(block.id, ("card-" + index) as CanvasLabel)
                        }
                      >
                        {label(
                          block,
                          ("feature-" + index) as CanvasLabel,
                          item,
                          (value) =>
                            onText(
                              block.id,
                              "body",
                              block.body
                                .split(" · ")
                                .map((entry, i) =>
                                  i === index ? value : entry,
                                )
                                .join(" · "),
                            ),
                        )}
                      </FeatureCard>
                    ),
                )}
              </div>
            ) : (
              text("body", "live-body")
            )}
            {block.type === "Form" && (
              <div className="preview-form" aria-label="Proposed form fields">
                {label(block, "field-name", "Name")}
                {label(block, "field-email", "Email")}
                <small>
                  {label(block, "field-note", "Fields need confirmation")}
                </small>
              </div>
            )}
            {(block.button ||
              block.type === "CTA" ||
              block.type === "Hero" ||
              block.type === "Form") &&
              text("button", "live-cta")}
          </section>
        );
      })}
      {editable && selected && textTools && onResize && onPosition && (
        <SelectionTools
          key={selected + element}
          canvas={canvasRef}
          section={element === "block"}
          tools={textTools}
          origin={
            blocks.find((item) => item.id === selected)?.positions?.[device]?.[
              element
            ]
          }
          resize={onResize}
          move={(point) => onPosition(selected, element, point)}
        />
      )}
      {dragging &&
        createPortal(
          <div
            className="drag-ghost"
            style={{
              left: Math.min(dragging.x + 14, window.innerWidth - 140),
              top: Math.min(dragging.y + 12, window.innerHeight - 44),
            }}
            aria-hidden="true"
          >
            <GripVertical size={16} />
            {blocks.find((item) => item.id === dragging.id)?.type} section
          </div>,
          document.body,
        )}
      {!blocks.length && (
        <div className="studio-empty">
          {editable
            ? "Add an element to start this page."
            : "No elements on this page yet."}
        </div>
      )}
    </div>
  );
}

export function DesignStudio({
  controller,
  navigate,
}: {
  controller: Controller;
  navigate: (route: string) => void;
}) {
  const { project } = controller;
  const editable = project.role === "client";
  const [adding, setAdding] = useState<CanvasBlock["type"] | null>(null);
  const [insertion, setInsertion] = useState<DropTarget>(null);
  function paletteDrag(event: DragEvent) {
    if (!adding || !editable || preview) return;
    const viewport = (event.target as Element).closest(".canvas-viewport");
    if (!viewport) {
      setInsertion(null);
      return;
    }
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
    const target = getTarget(viewport, event.clientY);
    if (event.type === "drop") {
      const index = project.blocks.findIndex((b) => b.id === target?.id);
      const before =
        target?.edge === "after" ? project.blocks[index + 1]?.id : target?.id;
      if (page) addSection(adding, before ?? null);
      else navigate("scope");
      endPaletteDrag();
    } else setInsertion(target);
  }
  function endPaletteDrag() {
    setAdding(null);
    setInsertion(null);
    setPalette(false);
  }
  const [palette, setPalette] = useState(false);
  const [preview, setPreview] = useState(false);
  const [tab, setTab] = useState<"properties" | "layers">("properties");
  const [element, setElement] = useState<CanvasElement>("block");
  const device = project.device;
  const setDevice = (device: "desktop" | "mobile") =>
    controller.updateProject((current) => ({ ...current, device }));

  const pages = allPages(project);
  const page = activePage(pages, project.activePageId);
  const block = project.blocks.find((b) => b.id === project.selected);
  const open = project.questions.filter((q) => !q.answer.trim()).length;
  const style = block ? elementStyle(block, element) : undefined;
  function select(id: string, target: CanvasElement) {
    if (!editable) return;
    controller.updateProject((current) => ({ ...current, selected: id }));
    setElement(target);
  }
  function editBlock(id: string, update: (block: CanvasBlock) => CanvasBlock) {
    if (!editable) return;
    controller.commitProject(
      "Design updated",
      "Edited a visual element",
      (current) => ({
        ...current,
        blocks: current.blocks.map((b) => (b.id === id ? update(b) : b)),
      }),
    );
  }
  function updateStyle(values: Partial<BlockStyle>) {
    if (!block || !style) return;
    editBlock(block.id, (b) =>
      element === "block"
        ? { ...b, style: { ...style, ...values } }
        : {
            ...b,
            elementStyles: {
              ...b.elementStyles,
              [element]: { ...style, ...values },
            },
          },
    );
  }
  function move(id: string, target: string, edge: "before" | "after") {
    if (
      !editable ||
      moveBlockAt(project.blocks, id, target, edge) === project.blocks
    )
      return;
    controller.commitProject("Design reordered", "Moved block", (current) => ({
      ...current,
      blocks: moveBlockAt(current.blocks, id, target, edge),
      selected: id,
    }));
    setElement("block");
  }

  function addSection(type: CanvasBlock["type"], before: string | null = null) {
    setElement("block");
    setTab("properties");
    controller.addBlock(type, before);
  }
  const deleteLabel = element === "block" ? "Delete section" : "Delete element";
  function remove() {
    if (!block || !editable || preview) return;
    controller.commitProject("Element removed", block.title, (current) =>
      removeSelection(current, element),
    );
    setElement("block");
    controller.showToast(
      element === "block"
        ? "Section deleted. Use Undo to restore."
        : "Element deleted. Use Undo to restore.",
    );
  }
  const numberFields = [
    ["width", "Width % (0 = auto)", 0, 100],
    ["minHeight", "Minimum height", 0, 500],
  ] as const;
  return (
    <div className="studio-grid">
      {" "}
      <div className="studio-heading">
        <div>
          <div className="crumb">{editable ? "Design" : "Client design"}</div>
          <div className="row">
            <h1>{page?.name ?? "Design"}</h1>
            <Pill>
              {project.approved
                ? "Approved"
                : project.pageScopeConfirmed
                  ? "Proposed design"
                  : "Draft"}
            </Pill>
          </div>
        </div>
        <div className="row wrap">
          {editable && !preview && (
            <>
              <Button onClick={() => setPalette((p) => !p)}>
                <Plus size={18} /> Elements
              </Button>
              <Button primary onClick={controller.copyBriefMarkdown}>
                <ClipboardCopy size={17} /> Copy complete brief
              </Button>
            </>
          )}
          {!editable && (
            <>
              <Button onClick={() => navigate("technical")}>
                View proposal
              </Button>
              <Button primary onClick={controller.copyBriefMarkdown}>
                <ClipboardCopy size={17} />
                Copy complete brief
              </Button>
            </>
          )}
          <Button onClick={() => setPreview((p) => !p)}>
            <Play size={18} /> {preview ? "Exit preview" : "Preview"}
          </Button>
        </div>
      </div>
      <div
        className="studio-center"
        onDragOverCapture={paletteDrag}
        onDropCapture={paletteDrag}
        onDragLeave={(e) => {
          if (
            adding &&
            !e.currentTarget.contains(e.relatedTarget as Node | null)
          )
            setInsertion(null);
        }}
      >
        {editable && !preview && palette && (
          <div
            className="studio-palette panel"
            style={adding ? { opacity: 0, pointerEvents: "none" } : undefined}
          >
            <div className="row between">
              <strong>Elements</strong>
              <Button small onClick={() => setPalette(false)}>
                Close
              </Button>
            </div>
            <div className="palette-grid">
              {blockTypes.map((type) => {
                const Icon = elementIcons[type];
                return (
                  <button
                    key={type}
                    type="button"
                    draggable
                    onDragEnd={endPaletteDrag}
                    onDragStart={(e) => {
                      e.dataTransfer.effectAllowed = "copy";
                      e.dataTransfer.setData(
                        "application/x-briefforgex-block",
                        type,
                      );
                      setAdding(type);
                    }}
                    onClick={() => {
                      if (page) addSection(type);
                      else navigate("scope");
                      setPalette(false);
                    }}
                  >
                    <Icon size={23} /> {type}
                  </button>
                );
              })}
            </div>
          </div>
        )}
        <CanvasViewport
          device={device}
          pageId={page?.id}
          key={device}
          tools={
            <>
              <div className="row undo-tools">
                {editable && !preview && (
                  <>
                    <Button
                      small
                      disabled={!project.designUndo.length}
                      onClick={() => {
                        setElement("block");
                        controller.restoreDesign("undo");
                      }}
                    >
                      <Undo2 size={18} />
                      <span className="sr-action">Undo</span>
                    </Button>
                    <Button
                      small
                      disabled={!project.designRedo.length}
                      onClick={() => {
                        setElement("block");
                        controller.restoreDesign("redo");
                      }}
                    >
                      <Redo2 size={18} />
                      <span className="sr-action">Redo</span>
                    </Button>
                    {block && (
                      <Button small danger onClick={remove}>
                        <Trash2 size={15} />
                        {deleteLabel}
                      </Button>
                    )}
                  </>
                )}
              </div>
              <div className="row devices">
                <Button
                  small
                  primary={device === "desktop"}
                  onClick={() => setDevice("desktop")}
                >
                  <Monitor size={15} /> Desktop
                </Button>
                <Button
                  small
                  primary={device === "mobile"}
                  onClick={() => setDevice("mobile")}
                >
                  <Smartphone size={15} /> Mobile
                </Button>
              </div>
              {open > 0 && (
                <button
                  className="status-questions"
                  onClick={() => navigate("questions")}
                >
                  <MessageCircle size={15} />
                  {open} open questions
                </button>
              )}
            </>
          }
        >
          <DesignCanvas
            title={project.title}
            blocks={project.blocks}
            pages={pages}
            textTools={
              style && (
                <>
                  <FontControls style={style} update={updateStyle} />
                  <TextTools style={style} update={updateStyle} />
                </>
              )
            }
            editable={editable && !preview}
            selected={project.selected}
            element={element}
            onSelect={select}
            onText={(id, field, value) =>
              editBlock(id, (b) => ({ ...b, [field]: value }))
            }
            device={device}
            onResize={updateStyle}
            onLabel={(id, key, value) =>
              editBlock(id, (b) => ({
                ...b,
                labels: { ...b.labels, [key]: value },
              }))
            }
            onPosition={(id, key, point) =>
              editBlock(id, (b) => ({
                ...b,
                positions: {
                  ...b.positions,
                  [device]: {
                    ...b.positions?.[device],
                    [key]: {
                      ...point,
                      layer:
                        1 +
                        Math.max(
                          0,
                          ...project.blocks.flatMap((item) =>
                            Object.values(item.positions?.[device] ?? {}).map(
                              (pos) => pos.layer ?? 0,
                            ),
                          ),
                        ),
                    },
                  },
                },
              }))
            }
            onDropBlock={move}
            insertion={insertion}
          />
        </CanvasViewport>
      </div>
      <aside className="studio-right">
        {editable && !preview ? (
          <details className="studio-panel panel inspector-panel">
            <summary>Advanced design tools</summary>
            <h2 className="icon-heading">
              <SlidersHorizontal size={19} /> Design
            </h2>
            <div className="studio-segment">
              <button
                className={tab === "properties" ? "active" : ""}
                onClick={() => setTab("properties")}
              >
                Properties
              </button>
              <button
                className={tab === "layers" ? "active" : ""}
                onClick={() => setTab("layers")}
              >
                <Layers size={15} /> Layers
              </button>
            </div>
            <div className="inspector-scroll" key={tab}>
              {tab === "layers" ? (
                <div className="stack">
                  {project.blocks.map((b, i) => (
                    <div className="layer-line" key={b.id}>
                      <button
                        className={`layer-row ${b.id === project.selected ? "active" : ""}`}
                        onClick={() => select(b.id, "block")}
                      >
                        {b.type} · {b.title || "Untitled"}
                      </button>
                      <button
                        type="button"
                        className="layer-move"
                        title="Move up"
                        aria-label={`Move ${b.title} up`}
                        disabled={i === 0}
                        onClick={() =>
                          move(b.id, project.blocks[i - 1]!.id, "before")
                        }
                      >
                        <ArrowUp size={15} />
                      </button>
                      <button
                        type="button"
                        className="layer-move"
                        title="Move down"
                        aria-label={`Move ${b.title} down`}
                        disabled={i === project.blocks.length - 1}
                        onClick={() =>
                          move(b.id, project.blocks[i + 1]!.id, "after")
                        }
                      >
                        <ArrowDown size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : block && style ? (
                <div className="studio-properties">
                  <div className="studio-selection">
                    {element === "block" ? block.type : element} ·{" "}
                    {element === "block"
                      ? block.title
                      : element === "title" ||
                          element === "body" ||
                          element === "button"
                        ? block[element] || block.type
                        : (block.labels?.[element] ??
                          (element.startsWith("feature-") ||
                          element.startsWith("card-")
                            ? block.body.split(" · ")[
                                Number(element.split("-")[1])
                              ]
                            : "Canvas label"))}
                  </div>
                  <FontControls style={style} update={updateStyle} />
                  <ColorControl
                    label="Text color"
                    value={
                      style.color ||
                      (block.type === "Hero" && element !== "button"
                        ? "#ffffff"
                        : "#0f351e")
                    }
                    onChange={(color) => updateStyle({ color })}
                  />
                  <ColorControl
                    label="Fill"
                    value={
                      style.background ||
                      (element === "button"
                        ? "#d9f3db"
                        : block.type === "Hero"
                          ? "#005430"
                          : "#ffffff")
                    }
                    onChange={(background) => updateStyle({ background })}
                  />
                  <ElementLayout style={style} update={updateStyle} />
                  {block.removedElements?.map((key) => (
                    <Button
                      small
                      key={key}
                      onClick={() =>
                        editBlock(block.id, (b) => ({
                          ...b,
                          removedElements: (b.removedElements ?? []).filter(
                            (k) => k !== key,
                          ),
                        }))
                      }
                    >
                      Restore{" "}
                      {key.startsWith("link-") ? "navigation link" : key}
                    </Button>
                  ))}
                  <div className="row between wrap">
                    <TextTools style={style} update={updateStyle} />{" "}
                    <Button small danger onClick={remove}>
                      <Trash2 size={15} /> {deleteLabel}
                    </Button>
                  </div>
                  <details className="studio-sizing">
                    <summary>
                      Size & position <ChevronDown size={15} />
                    </summary>
                    {block.positions?.[device] && (
                      <Button
                        small
                        onClick={() =>
                          editBlock(block.id, (b) => ({
                            ...b,
                            positions: { ...b.positions, [device]: undefined },
                          }))
                        }
                      >
                        Reset section positions
                      </Button>
                    )}
                    <div className="studio-number-grid">
                      {numberFields.map(([key, label, min, max]) => (
                        <label key={key}>
                          {label}
                          <input
                            type="number"
                            min={min}
                            max={max}
                            value={style[key]}
                            onChange={(e) =>
                              updateStyle({
                                [key]: Math.min(
                                  max,
                                  Math.max(min, Number(e.target.value)),
                                ),
                              })
                            }
                          />
                        </label>
                      ))}
                    </div>
                  </details>
                  <details className="studio-sizing">
                    <summary>
                      Advanced <ChevronDown size={15} />
                    </summary>{" "}
                    <div className="row wrap">
                      {(
                        ["block", "title", "body", "button"] as CanvasElement[]
                      ).map((part) => (
                        <Button
                          key={part}
                          small
                          primary={element === part}
                          onClick={() => setElement(part)}
                        >
                          {part}
                        </Button>
                      ))}
                    </div>
                    <BlockContentEditor
                      controller={controller}
                      selected={block}
                    />
                  </details>
                </div>
              ) : (
                <p className="small muted">
                  Click an element on the page to edit its properties.
                </p>
              )}
            </div>
          </details>
        ) : null}

        <section className="studio-panel panel page-picker">
          <div className="row between">
            <h2 className="icon-heading">
              <Layers size={18} />
              Pages
            </h2>
            {editable && (
              <button className="text-action" onClick={() => navigate("scope")}>
                Manage
              </button>
            )}
          </div>
          {pages.map((p) => (
            <button
              key={p.id}
              className="pick-page"
              aria-pressed={p.id === page?.id}
              onClick={() => {
                setElement("block");
                controller.updateProject((c) => switchPage(c, p.id));
              }}
            >
              <PanelTop size={17} />
              <span>{p.name}</span>
              <small>{p.id === page?.id ? "Selected" : "View"}</small>
            </button>
          ))}
        </section>
        {editable && !preview && block && (
          <section className="studio-panel panel quick-edit">
            <h2 className="icon-heading">
              <SlidersHorizontal size={18} />
              {block.type} section
            </h2>
            <form
              key={block.id + block.title}
              className="stack"
              onSubmit={(e) => {
                e.preventDefault();
                const title = String(
                  new FormData(e.currentTarget).get("headline") ?? "",
                ).trim();
                if (title && title !== block.title)
                  editBlock(block.id, (b) => ({
                    ...b,
                    title,
                    removedElements: (b.removedElements ?? []).filter(
                      (k) => k !== "title",
                    ),
                  }));
              }}
            >
              <label className="field">
                Headline
                <input
                  name="headline"
                  required
                  maxLength={500}
                  defaultValue={block.title}
                />
              </label>
              <div className="row wrap">
                <span className="small muted">Colors</span>
                {["#164d3c", "#dceeb8", "#f3f6ef", "#242422"].map(
                  (color, i) => (
                    <button
                      type="button"
                      key={color}
                      className="paint"
                      aria-label={"Section color " + color}
                      style={{ background: color }}
                      onClick={() =>
                        editBlock(block.id, (b) => ({
                          ...b,
                          style: {
                            ...elementStyle(b, "block"),
                            background: color,
                            color: i === 0 || i === 3 ? "#ffffff" : "#242422",
                          },
                        }))
                      }
                    />
                  ),
                )}
              </div>
              <Button type="submit" small>
                <CheckCircle2 size={15} />
                Apply text
              </Button>
            </form>
          </section>
        )}
        {editable ? (
          <Button onClick={() => navigate("review")}>
            <ArrowRight size={16} />
            Review & export
          </Button>
        ) : (
          <>
            <section className="studio-panel panel">
              <h2>Original request</h2>
              <p>{project.raw}</p>
            </section>
            <Button primary onClick={() => navigate("questions")}>
              Ask about this design
            </Button>
          </>
        )}
      </aside>
    </div>
  );
}
