import { useRef, useState } from "react";
import type { CSSProperties, DragEvent, PointerEvent } from "react";
import {
  GripVertical,
  CheckCircle2,
  ChevronDown,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Eye,
  Plus,
  Undo2,
  Redo2,
  Monitor,
  Smartphone,
  SlidersHorizontal,
  Layers,
  Bell,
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
  allPages,
  elementStyle,
  moveBlockAt,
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

function InlineText({
  value,
  editable,
  onSave,
  onSelect,
  className,
  style,
}: {
  value: string;
  editable: boolean;
  onSave: (text: string) => void;
  onSelect: () => void;
  className?: string;
  style: CSSProperties;
}) {
  return (
    <span
      className={className}
      style={style}
      contentEditable={editable}
      suppressContentEditableWarning={editable}
      role={editable ? "textbox" : undefined}
      aria-label={editable ? "Edit canvas text" : undefined}
      tabIndex={editable ? 0 : undefined}
      onClick={(event) => {
        event.stopPropagation();
        onSelect();
      }}
      onFocus={onSelect}
      onBlur={(event) => {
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
    padding: `${style.paddingY}px ${style.paddingX}px`,
    margin: style.margin,
    textAlign: style.align,
    width: style.width ? `${style.width}%` : "fit-content",
    minHeight: style.minHeight || undefined,
    fontWeight: style.bold ? 700 : undefined,
    fontStyle: style.italic ? "italic" : undefined,
    textDecoration: style.underline ? "underline" : undefined,
    maxWidth: "100%",
  };
}

export function DesignCanvas({
  blocks,
  title,
  editable = false,
  selected = "",
  element = "block",
  onSelect = () => {},
  onText = () => {},
  onDropBlock = () => {},
  onAdd = () => {},
}: {
  blocks: CanvasBlock[];
  title: string;
  editable?: boolean;
  selected?: string;
  element?: CanvasElement;
  onSelect?: (id: string, element: CanvasElement) => void;
  onText?: (
    id: string,
    field: "title" | "body" | "button",
    value: string,
  ) => void;
  onDropBlock?: (id: string, target: string, edge: "before" | "after") => void;
  onAdd?: (type: CanvasBlock["type"]) => void;
}) {
  type DropTarget = { id: string; edge: "before" | "after" };
  type PointerDrag = {
    id: string;
    pointerId: number;
    x: number;
    y: number;
    active: boolean;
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
    const bounds = canvas.getBoundingClientRect();
    if (
      x < bounds.left - 24 ||
      x > bounds.right + 24 ||
      y < bounds.top - 24 ||
      y > bounds.bottom + 24
    )
      return null;
    const sections = [
      ...canvas.querySelectorAll<HTMLElement>("[data-canvas-block]"),
    ].filter((section) => section.dataset.canvasBlock !== id);
    for (const section of sections) {
      const rect = section.getBoundingClientRect();
      if (y < rect.top + rect.height / 2)
        return { id: section.dataset.canvasBlock!, edge: "before" };
    }
    const last = sections.at(-1);
    return last ? { id: last.dataset.canvasBlock!, edge: "after" } : null;
  }
  function begin(event: PointerEvent<HTMLButtonElement>, id: string) {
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
      target: null,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function track(event: PointerEvent<HTMLButtonElement>) {
    const current = pointer.current;
    if (!current || current.pointerId !== event.pointerId) return;
    if (
      !current.active &&
      Math.hypot(event.clientX - current.x, event.clientY - current.y) < 5
    )
      return;
    current.active = true;
    current.target = targetAt(event.clientX, event.clientY, current.id);
    setDragging({
      id: current.id,
      x: event.clientX,
      y: event.clientY,
      target: current.target,
    });
    if (event.clientY > window.innerHeight - 70) window.scrollBy(0, 18);
    else if (event.clientY < 100) window.scrollBy(0, -18);
  }
  function finish(event: PointerEvent<HTMLButtonElement>, cancel = false) {
    const current = pointer.current;
    if (!current || current.pointerId !== event.pointerId) return;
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
  function drop(event: DragEvent) {
    if (!editable) return;
    event.preventDefault();
    event.stopPropagation();
    const data = event.dataTransfer.getData("text/plain");
    if (
      data.startsWith("palette:") &&
      blockTypes.includes(data.slice(8) as CanvasBlock["type"])
    )
      onAdd(data.slice(8) as CanvasBlock["type"]);
  }
  return (
    <div
      ref={canvasRef}
      className={`studio-site ${editable ? "editing-site" : ""} ${dragging ? "is-dragging" : ""}`}
      onDragOver={(e) => {
        if (editable) e.preventDefault();
      }}
      onDrop={drop}
    >
      <div className="site-nav">
        <strong>{title || "Untitled project"}</strong>
        <span>Website preview</span>
      </div>
      {blocks.map((block, index) => {
        const selectedBlock = editable && block.id === selected;
        const text = (key: "title" | "body" | "button", className: string) => (
          <InlineText
            value={block[key]}
            editable={editable}
            onSave={(value) => onText(block.id, key, value)}
            onSelect={() => onSelect(block.id, key)}
            style={cssStyle(elementStyle(block, key))}
            className={`${className} ${selectedBlock && element === key ? "element-selected" : ""}`}
          />
        );
        return (
          <section
            key={block.id}
            data-canvas-block={block.id}
            className={`live-block type-${block.type.toLowerCase()} ${selectedBlock && element === "block" ? "block-selected" : ""} ${dragging?.id === block.id ? "drag-source" : ""} ${dragging?.target?.id === block.id ? "drop-" + dragging.target.edge : ""}`}
            style={block.style ? cssStyle(block.style) : undefined}
            onClick={() => onSelect(block.id, "block")}
            onDragOver={(e) => {
              if (editable) e.preventDefault();
            }}
            onDrop={drop}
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
                  onPointerMove={track}
                  onPointerUp={(event) => finish(event)}
                  onPointerCancel={(event) => finish(event, true)}
                  onLostPointerCapture={(event) => finish(event, true)}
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
                {block.body.split(" · ").map((item, index) => (
                  <div className="live-feature" key={index}>
                    <CheckCircle2 size={22} />
                    <InlineText
                      value={item}
                      editable={editable}
                      className={`live-feature-text ${selectedBlock && element === "body" ? "element-selected" : ""}`}
                      style={cssStyle(elementStyle(block, "body"))}
                      onSelect={() => onSelect(block.id, "body")}
                      onSave={(value) =>
                        onText(
                          block.id,
                          "body",
                          block.body
                            .split(" · ")
                            .map((entry, i) => (i === index ? value : entry))
                            .join(" · "),
                        )
                      }
                    />
                  </div>
                ))}
              </div>
            ) : (
              text("body", "live-body")
            )}
            {block.type === "Form" && (
              <div className="preview-form" aria-label="Proposed form fields">
                <span>Name</span>
                <span>Email</span>
                <small>Fields need confirmation</small>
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
      {dragging && (
        <div
          className="drag-ghost"
          style={{ left: dragging.x + 14, top: dragging.y + 12 }}
          aria-hidden="true"
        >
          <GripVertical size={16} />
          {blocks.find((item) => item.id === dragging.id)?.type} section
        </div>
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
  const [palette, setPalette] = useState(false);
  const [preview, setPreview] = useState(false);
  const [tab, setTab] = useState<"properties" | "layers">("properties");
  const [element, setElement] = useState<CanvasElement>("block");
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const fileRef = useRef<HTMLDivElement>(null);
  const pages = allPages(project);
  const page = pages.find((p) => p.id === project.activePageId) ?? pages[0];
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
    controller.rememberDesign();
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
    controller.rememberDesign();
    controller.commitProject("Design reordered", "Moved block", (current) => ({
      ...current,
      blocks: moveBlockAt(current.blocks, id, target, edge),
      selected: id,
    }));
    setElement("block");
  }
  function remove() {
    if (!block || !editable) return;
    controller.rememberDesign();
    controller.commitProject("Element removed", block.title, (current) => ({
      ...current,
      blocks: current.blocks.filter((b) => b.id !== block.id),
      selected: "",
    }));
  }
  const numberFields = [
    ["fontSize", "Size", 8, 96],
    ["paddingY", "Padding (vertical)", 0, 100],
    ["paddingX", "Padding (horizontal)", 0, 100],
    ["margin", "Margin", 0, 80],
    ["width", "Width % (0 = auto)", 0, 100],
    ["minHeight", "Minimum height", 0, 500],
  ] as const;
  return (
    <div className="studio-grid">
      <div className="studio-center">
        <div className="studio-heading">
          <div className="row">
            <h1>{page?.name ?? "Design"}</h1>
            <Pill>
              {project.pageScopeConfirmed ? "Proposed design" : "Draft"}
            </Pill>
          </div>
          <div className="row wrap">
            {editable && (
              <Button primary onClick={() => setPalette((p) => !p)}>
                <Plus size={18} /> Elements
              </Button>
            )}
            <Button onClick={() => setPreview((p) => !p)}>
              <Eye size={18} /> {preview ? "Exit preview" : "Preview"}
            </Button>
          </div>
        </div>
        <div className="studio-proposed">
          <span>
            {project.approved
              ? "Client-approved design"
              : "Starter design · proposed, not yet approved"}
          </span>
          {!project.approved && (
            <button
              className="status-questions"
              onClick={() => navigate("questions")}
            >
              <Bell size={15} /> {open} open questions <ArrowRight size={15} />
            </button>
          )}
        </div>
        {!editable && (
          <div className="row wrap studio-page-tabs">
            {pages.map((p) => (
              <Button
                key={p.id}
                small
                primary={p.id === page?.id}
                onClick={() =>
                  controller.updateProject((c) => switchPage(c, p.id))
                }
              >
                {p.name}
              </Button>
            ))}
          </div>
        )}
        {editable && palette && (
          <div className="studio-palette panel" ref={fileRef}>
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
                    onDragStart={(e) =>
                      e.dataTransfer.setData("text/plain", `palette:${type}`)
                    }
                    onClick={() => {
                      if (page) controller.addBlock(type);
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
        <div className="row between studio-canvas-tools">
          <div className="row">
            {editable && !preview && (
              <>
                <Button
                  small
                  disabled={!project.designUndo.length}
                  onClick={() => controller.restoreDesign("undo")}
                >
                  <Undo2 size={15} /> Undo
                </Button>
                <Button
                  small
                  disabled={!project.designRedo.length}
                  onClick={() => controller.restoreDesign("redo")}
                >
                  <Redo2 size={15} /> Redo
                </Button>
              </>
            )}
          </div>
          <div className="row">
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
        </div>
        <div
          className={`design-preview ${device === "mobile" ? "mobile-preview" : ""}`}
        >
          <DesignCanvas
            title={project.title}
            blocks={project.blocks}
            editable={editable && !preview}
            selected={project.selected}
            element={element}
            onSelect={select}
            onText={(id, field, value) =>
              editBlock(id, (b) => ({ ...b, [field]: value }))
            }
            onDropBlock={move}
            onAdd={controller.addBlock}
          />
        </div>
      </div>
      <aside className="studio-right">
        {editable && !preview ? (
          <section className="studio-panel panel">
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
                  {block.type} · {element === "block" ? "Section" : element}
                </div>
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
                <label>
                  Font
                  <select
                    value={style.fontFamily}
                    onChange={(e) =>
                      updateStyle({ fontFamily: e.target.value })
                    }
                  >
                    <option>Inter</option>
                    <option>Georgia</option>
                    <option>Arial</option>
                    <option>monospace</option>
                  </select>
                </label>
                <label>
                  Text color
                  <input
                    type="color"
                    value={
                      style.color ||
                      (block.type === "Hero" && element !== "button"
                        ? "#ffffff"
                        : "#173b32")
                    }
                    onChange={(e) => updateStyle({ color: e.target.value })}
                  />
                </label>
                <label>
                  Fill
                  <input
                    type="color"
                    value={
                      style.background ||
                      (element === "button"
                        ? "#dcefe1"
                        : block.type === "Hero"
                          ? "#173b32"
                          : "#ffffff")
                    }
                    onChange={(e) =>
                      updateStyle({ background: e.target.value })
                    }
                  />
                </label>
                <div className="studio-number-grid">
                  {numberFields
                    .filter(([key]) => key === "fontSize" || key === "margin")
                    .map(([key, label, min, max]) => (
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
                  {numberFields
                    .filter(([key]) => key === "paddingY" || key === "paddingX")
                    .map(([key, , min, max]) => (
                      <label key={key}>
                        {key === "paddingY" ? "Padding V" : "Padding H"}
                        <input
                          aria-label={
                            key === "paddingY"
                              ? "Vertical padding"
                              : "Horizontal padding"
                          }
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
                <label>
                  Alignment
                  <select
                    value={style.align}
                    onChange={(e) =>
                      updateStyle({
                        align: e.target.value as BlockStyle["align"],
                      })
                    }
                  >
                    <option value="left">Left</option>
                    <option value="center">Center</option>
                    <option value="right">Right</option>
                  </select>
                </label>
                <div className="row between wrap">
                  <div className="row style-format">
                    <Button
                      small
                      primary={style.bold}
                      onClick={() => updateStyle({ bold: !style.bold })}
                    >
                      B
                    </Button>
                    <Button
                      small
                      primary={style.italic}
                      onClick={() => updateStyle({ italic: !style.italic })}
                    >
                      I
                    </Button>
                    <Button
                      small
                      primary={style.underline}
                      onClick={() =>
                        updateStyle({ underline: !style.underline })
                      }
                    >
                      U
                    </Button>
                  </div>
                  <Button small danger onClick={remove}>
                    <Trash2 size={15} /> Delete
                  </Button>
                </div>
                <details className="studio-sizing">
                  <summary>
                    Width & height <ChevronDown size={15} />
                  </summary>
                  <div className="studio-number-grid">
                    {numberFields
                      .filter(([key]) => key === "width" || key === "minHeight")
                      .map(([key, label, min, max]) => (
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
              </div>
            ) : (
              <p className="small muted">
                Click an element on the page to edit its properties.
              </p>
            )}
          </section>
        ) : (
          <section className="studio-panel panel">
            <h2>{editable ? "Page preview" : "Client design"}</h2>
            <p className="small muted">
              {editable
                ? "Editing is paused."
                : "Read-only design review. The client owns the design."}
            </p>
          </section>
        )}
        <section className="studio-panel panel decision-card">
          <div className="row between">
            <h2 className="icon-heading">
              <Bell size={19} /> Decisions needed
            </h2>
            <span className="question-count">
              {open + (project.pageScopeConfirmed ? 0 : 1)}
            </span>
          </div>
          <div className="progress">
            <i
              style={{
                width: `${project.questions.length ? ((project.questions.length - open) / project.questions.length) * 100 : 100}%`,
              }}
            />
          </div>
          <p className="small muted">
            {project.questions.length - open} of {project.questions.length}{" "}
            answered
          </p>
          {!project.pageScopeConfirmed && (
            <div className="notice">
              <button className="text-link" onClick={() => navigate("scope")}>
                Page count needs confirmation
              </button>
            </div>
          )}
          <Button primary onClick={() => navigate("questions")}>
            Review questions
          </Button>
        </section>
      </aside>
    </div>
  );
}
