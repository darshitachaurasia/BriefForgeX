import { useEffect, useState } from "react";
import {
  Button,
  Field,
  PageHeading,
  Pill,
} from "@/components/common/BriefPrimitives";
import { blockTypes } from "@/features/brief/types";
import type { BriefScreenProps } from "../hooks/use-brief-project";
export function BriefStudio({ controller, navigate }: BriefScreenProps) {
  const { project } = controller;
  const selected = project.blocks.find(
    (block) => block.id === project.selected,
  );
  const [title, setTitle] = useState(selected?.title ?? "");
  const [body, setBody] = useState(selected?.body ?? "");
  const [button, setButton] = useState(selected?.button ?? "");
  useEffect(() => {
    setTitle(selected?.title ?? "");
    setBody(selected?.body ?? "");
    setButton(selected?.button ?? "");
  }, [selected?.id, selected?.title, selected?.body, selected?.button]);
  function selectBlock(id: string) {
    const block = project.blocks.find((item) => item.id === id);
    controller.updateProject((current) => ({ ...current, selected: id }));
    if (block) {
      setTitle(block.title);
      setBody(block.body);
      setButton(block.button);
    }
  }
  function applyBlock() {
    if (!selected || !title.trim()) {
      controller.showToast("Block title is required.");
      return;
    }
    if (
      title.trim() === selected.title &&
      body === selected.body &&
      button === selected.button
    ) {
      controller.showToast("No design changes.");
      return;
    }

    controller.commitProject(
      "Design updated",
      `${selected.type} block edited`,
      (current) => ({
        ...current,
        blocks: current.blocks.map((block) =>
          block.id === current.selected
            ? { ...block, title: title.trim(), body, button }
            : block,
        ),
      }),
    );
    controller.showToast("Design changes saved");
  }
  function removeBlock() {
    if (!selected) return;

    controller.commitProject(
      "Design block removed",
      `${selected.type} removed`,
      (current) => ({
        ...current,
        blocks: current.blocks.filter((block) => block.id !== current.selected),
        selected:
          current.blocks.find((block) => block.id !== current.selected)?.id ||
          "",
      }),
    );
    controller.showToast("Block removed");
  }
  return (
    <>
      <PageHeading
        label="Client Studio"
        title="Shape your page visually"
        description="Add, reorder and edit sections without code. Every design change updates the project revision."
        actions={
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
            <Button primary onClick={() => navigate("review")}>
              Review scope
            </Button>
          </>
        }
      />
      <div className="editor">
        <aside className="editor-sidebar">
          <h2>Add blocks</h2>
          <p className="small muted" style={{ margin: "8px 0 15px" }}>
            Drag onto the canvas or click to add.
          </p>
          <div className="palette">
            {blockTypes.map((type, index) => (
              <button
                key={type}
                className="blocktile"
                draggable
                onDragStart={(event) =>
                  event.dataTransfer.setData("text/plain", `palette:${type}`)
                }
                onClick={() => controller.addBlock(type)}
              >
                <span aria-hidden="true">
                  {["▧", "≡", "▤", "▦", "◉", "▱"][index]}
                </span>
                {type}
              </button>
            ))}
          </div>
        </aside>
        <section
          className="editor-canvas"
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            const data = event.dataTransfer.getData("text/plain");
            const target = (event.target as HTMLElement).closest<HTMLElement>(
              "[data-block]",
            );
            const targetId = target?.dataset.block ?? null;
            if (data.startsWith("palette:")) {
              const type = blockTypes.find((item) => item === data.slice(8));
              if (type) controller.addBlock(type, targetId);
            } else if (data.startsWith("block:")) {
              const id = data.slice(6);
              if (id !== targetId) controller.moveBlockTo(id, targetId);
            }
          }}
        >
          <div className="canvas-top">
            <div>
              <span className="label">Page canvas</span>
              <div className="small muted">{project.title}</div>
            </div>
            <div className="tabbar">
              <Button
                small
                primary={project.device === "desktop"}
                onClick={() =>
                  controller.updateProject((current) => ({
                    ...current,
                    device: "desktop",
                  }))
                }
              >
                Desktop
              </Button>
              <Button
                small
                primary={project.device === "mobile"}
                onClick={() =>
                  controller.updateProject((current) => ({
                    ...current,
                    device: "mobile",
                  }))
                }
              >
                Mobile
              </Button>
            </div>
          </div>
          <div
            className={`canvas-paper ${project.device === "mobile" ? "phone" : ""}`}
          >
            {project.blocks.map((block) => (
              <div
                key={block.id}
                data-block={block.id}
                draggable
                className={`pageblock ${block.id === project.selected ? "selected" : ""}`}
                onDragStart={(event) =>
                  event.dataTransfer.setData("text/plain", `block:${block.id}`)
                }
                onClick={() => selectBlock(block.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ")
                    selectBlock(block.id);
                }}
                role="button"
                tabIndex={0}
              >
                {block.type === "Hero" ? (
                  <div className="sample-hero">
                    <span className="eyebrow">{block.body}</span>
                    <h2>{block.title}</h2>
                    {block.button && (
                      <span className="fakebutton">{block.button}</span>
                    )}
                  </div>
                ) : (
                  <div className="sample-block">
                    <span className="eyebrow muted">{block.type}</span>
                    <h3>{block.title}</h3>
                    <p className="small">{block.body}</p>
                    {block.button && <Pill>{block.button}</Pill>}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
        <aside className="inspector">
          <h2>Block properties</h2>
          {selected ? (
            <div className="stack">
              <Field label="Title">
                <input
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                />
              </Field>
              <Field
                label={selected.type === "Hero" ? "Eyebrow" : "Description"}
              >
                <textarea
                  rows={3}
                  value={body}
                  onChange={(event) => setBody(event.target.value)}
                />
              </Field>
              {(selected.type === "Hero" || selected.type === "CTA") && (
                <Field label="Button label">
                  <input
                    value={button}
                    onChange={(event) => setButton(event.target.value)}
                  />
                </Field>
              )}
              <Button primary onClick={applyBlock}>
                Apply changes
              </Button>
              <div className="block-controls">
                <Button
                  small
                  disabled={project.blocks[0] === selected}
                  onClick={() => controller.moveBlock(-1)}
                >
                  Move up
                </Button>
                <Button
                  small
                  disabled={project.blocks.at(-1) === selected}
                  onClick={() => controller.moveBlock(1)}
                >
                  Move down
                </Button>
              </div>
              <Button danger onClick={removeBlock}>
                Remove block
              </Button>
            </div>
          ) : (
            <p className="small muted">
              Choose a section or add one from the palette.
            </p>
          )}
        </aside>
      </div>
    </>
  );
}
