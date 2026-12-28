import { useState } from "react";
import { Button, Field } from "@/components/common/BriefPrimitives";
import type { BriefController } from "../hooks/use-brief-project";
export function Deliverables({ controller }: { controller: BriefController }) {
  const { project } = controller;
  const [draft, setDraft] = useState("");
  const items = project.analysis?.deliverables ?? [];
  function add() {
    const name = draft.trim();
    if (!name || items.includes(name)) {
      controller.showToast("Enter a new deliverable.");
      return;
    }
    controller.commitProject("Deliverable added", name, (current) =>
      current.analysis
        ? {
            ...current,
            analysis: { ...current.analysis, deliverables: [...items, name] },
          }
        : current,
    );
    setDraft("");
  }
  return (
    <>
      {items.map((item) => (
        <div key={item} className="row between req">
          <label className="row">
            <input
              type="checkbox"
              checked={project.deliverablesCompleted.includes(item)}
              onChange={(event) => {
                const checked = event.target.checked;
                controller.commitProject(
                  checked ? "Deliverable completed" : "Deliverable reopened",
                  item,
                  (current) => ({
                    ...current,
                    deliverablesCompleted: checked
                      ? [...current.deliverablesCompleted, item]
                      : current.deliverablesCompleted.filter(
                          (value) => value !== item,
                        ),
                  }),
                );
              }}
            />
            <span>{item}</span>
          </label>
          <Button
            small
            danger
            onClick={() =>
              controller.commitProject(
                "Deliverable removed",
                item,
                (current) =>
                  current.analysis
                    ? {
                        ...current,
                        analysis: {
                          ...current.analysis,
                          deliverables: current.analysis.deliverables.filter(
                            (value) => value !== item,
                          ),
                        },
                        deliverablesCompleted:
                          current.deliverablesCompleted.filter(
                            (value) => value !== item,
                          ),
                      }
                    : current,
              )
            }
          >
            Remove
          </Button>
        </div>
      ))}
      <Field label="New deliverable">
        <input
          maxLength={500}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
      </Field>
      <Button
        small
        disabled={!draft.trim() || items.length >= 100}
        onClick={add}
      >
        Add deliverable
      </Button>
    </>
  );
}
