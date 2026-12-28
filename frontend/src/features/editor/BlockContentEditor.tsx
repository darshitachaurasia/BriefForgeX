import { useEffect, useState } from "react";
import { Button, Field } from "@/components/common/BriefPrimitives";
import type { BriefController } from "@/features/brief/hooks/use-brief-project";
import type { CanvasBlock } from "@/features/brief/types";
export function BlockContentEditor({
  controller,
  selected,
}: {
  controller: BriefController;
  selected: CanvasBlock;
}) {
  const [title, setTitle] = useState(selected.title ?? "");
  const [body, setBody] = useState(selected.body ?? "");
  const [button, setButton] = useState(selected.button ?? "");
  useEffect(() => {
    setTitle(selected.title ?? "");
    setBody(selected.body ?? "");
    setButton(selected.button ?? "");
  }, [selected.id, selected.title, selected.body, selected.button]);
  function applyBlock() {
    if (!title.trim()) {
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
  return (
    <details>
      <summary>Block properties</summary>
      <div className="stack">
        <Field label="Title">
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </Field>
        <Field label={selected.type === "Hero" ? "Eyebrow" : "Description"}>
          <textarea
            rows={3}
            value={body}
            onChange={(event) => setBody(event.target.value)}
          />
        </Field>
        {(selected.type === "Hero" ||
          selected.type === "CTA" ||
          selected.type === "Form") && (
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
      </div>
    </details>
  );
}
