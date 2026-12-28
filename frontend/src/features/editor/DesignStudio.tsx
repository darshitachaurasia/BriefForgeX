import { useRef, useState } from "react";
import type { CSSProperties, DragEvent } from "react";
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
  reorderBlocks,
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
  onDropBlock?: (id: string, target: string) => void;
  onAdd?: (type: CanvasBlock["type"]) => void;
}) {
  function drop(event: DragEvent, target: string) {
    event.preventDefault();
    event.stopPropagation();
    if (!editable) return;
    const data = event.dataTransfer.getData("text/plain");
    if (data.startsWith("block:")) onDropBlock(data.slice(6), target);
    if (
      data.startsWith("palette:") &&
      blockTypes.includes(data.slice(8) as CanvasBlock["type"])
    )
      onAdd(data.slice(8) as CanvasBlock["type"]);
  }
  return (
    <div
      className="studio-site"
      onDragOver={(e) => {
        if (editable) e.preventDefault();
      }}
      onDrop={(e) => drop(e, blocks.at(-1)?.id ?? "")}
    >
      <div className="site-nav">
        <strong>{title || "Untitled project"}</strong>
        <span>Website preview</span>
      </div>
      {blocks.map((block) => {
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
            className={`live-block type-${block.type.toLowerCase()} ${selectedBlock && element === "block" ? "block-selected" : ""}`}
            style={block.style ? cssStyle(block.style) : undefined}
            onClick={() => onSelect(block.id, "block")}
            onDragOver={(e) => {
              if (editable) e.preventDefault();
            }}
            onDrop={(e) => drop(e, block.id)}
          >
            {editable && (
              <button
                type="button"
                className="drag-handle"
                draggable
                onDragStart={(e) =>
                  e.dataTransfer.setData("text/plain", `block:${block.id}`)
                }
                aria-label={`Drag ${block.title} to reorder`}
              >
                ⠿
              </button>
            )}
            {text("title", "live-title")}
            {text("body", "live-body")}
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
  function move(id: string, target: string) {
    if (!editable || id === target) return;
    controller.rememberDesign();
    controller.commitProject("Design reordered", "Moved block", (current) => ({
      ...current,
      blocks: reorderBlocks(current.blocks, id, target),
      selected: id,
    }));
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
                ＋ Elements
              </Button>
            )}
            <Button onClick={() => setPreview((p) => !p)}>
              {preview ? "Exit preview" : "Preview"}
            </Button>
          </div>
        </div>
        <div className="studio-proposed">
          ✧{" "}
          {project.approved
            ? "Client-approved design"
            : "Starter design · proposed, not yet approved"}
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
              {blockTypes.map((type) => (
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
                  {type}
                </button>
              ))}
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
                  Undo
                </Button>
                <Button
                  small
                  disabled={!project.designRedo.length}
                  onClick={() => controller.restoreDesign("redo")}
                >
                  Redo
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
              Desktop
            </Button>
            <Button
              small
              primary={device === "mobile"}
              onClick={() => setDevice("mobile")}
            >
              Mobile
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
            <h2>Design</h2>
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
                Layers
              </button>
            </div>
            {tab === "layers" ? (
              <div className="stack">
                {project.blocks.map((b) => (
                  <button
                    className={`layer-row ${b.id === project.selected ? "active" : ""}`}
                    key={b.id}
                    onClick={() => select(b.id, "block")}
                  >
                    {b.type} · {b.title || "Untitled"}
                  </button>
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
                    value={style.color || "#142139"}
                    onChange={(e) => updateStyle({ color: e.target.value })}
                  />
                </label>
                <label>
                  Fill
                  <input
                    type="color"
                    value={style.background || "#f3efe5"}
                    onChange={(e) =>
                      updateStyle({ background: e.target.value })
                    }
                  />
                </label>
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
                <div className="row wrap">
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
                    onClick={() => updateStyle({ underline: !style.underline })}
                  >
                    U
                  </Button>
                </div>
                <div className="row wrap">
                  <Button small onClick={() => controller.moveBlock(-1)}>
                    Move up
                  </Button>
                  <Button small onClick={() => controller.moveBlock(1)}>
                    Move down
                  </Button>
                  <Button small danger onClick={remove}>
                    Delete
                  </Button>
                </div>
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
            <h2>Decisions needed</h2>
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
