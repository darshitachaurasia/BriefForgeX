import { useState } from "react";
import { Button, Field } from "@/components/common/BriefPrimitives";
import type { BriefController } from "../hooks/use-brief-project";
export function Deliverables({
  controller,
  compact = false,
}: {
  controller: BriefController;
  compact?: boolean;
}) {
  const [adding, setAdding] = useState(false);
  const { project } = controller;
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState<string>();
  const items = project.analysis?.deliverables ?? [];
  function saveDeliverable() {
    const name = draft.trim();
    if (!name || items.includes(name)) {
      controller.showToast("Enter a new deliverable.");
      return;
    }
    controller.commitProject(
      editing ? "Deliverable renamed" : "Deliverable added",
      name,
      (current) =>
        current.analysis
          ? {
              ...current,
              analysis: {
                ...current.analysis,
                deliverables: editing
                  ? items.map((item) => (item === editing ? name : item))
                  : [...items, name],
              },
              deliverablesCompleted: current.deliverablesCompleted.filter(
                (value) => value !== editing,
              ),
            }
          : current,
    );
    setAdding(false);
    setDraft("");
    setEditing(undefined);
  }
  return (
    <>
      {items.map((item) => (
        <div key={item} className="row wrap checklist-item">
          <label className="row">
            <input
              type="checkbox"
              disabled={project.role !== "client"}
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
            <span>
              {item}
              {compact && (
                <small className="small muted" style={{ display: "block" }}>
                  {project.deliverablesCompleted.includes(item)
                    ? "Confirmed"
                    : "Needs confirmation"}
                </small>
              )}
            </span>
          </label>
          <details className="item-tools">
            <summary aria-label={"Manage " + item}>•••</summary>
            <div className="row wrap">
              <Button
                small
                onClick={() => {
                  setEditing(item);
                  setDraft(item);
                }}
              >
                Rename
              </Button>
              <Button
                small
                disabled={item === editing}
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
                              deliverables:
                                current.analysis.deliverables.filter(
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
          </details>
        </div>
      ))}
      {compact && !adding && !editing ? (
        <button
          className="text-action add-output"
          onClick={() => setAdding(true)}
        >
          + Add deliverable
        </button>
      ) : (
        <div className="deliverable-editor">
          <Field label={editing ? "Deliverable name" : "New deliverable"}>
            <input
              maxLength={500}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
            />
          </Field>
          <Button
            small
            disabled={!draft.trim() || (!editing && items.length >= 100)}
            onClick={saveDeliverable}
          >
            {editing ? "Save deliverable" : "Add deliverable"}
          </Button>
          {(editing || adding) && (
            <Button
              small
              onClick={() => {
                setAdding(false);
                setEditing(undefined);
                setDraft("");
              }}
            >
              {editing ? "Cancel rename" : "Cancel"}
            </Button>
          )}
        </div>
      )}
    </>
  );
}
