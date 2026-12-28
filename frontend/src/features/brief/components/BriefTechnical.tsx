import { technicalSections } from "../utils/technical-details";
import { useState } from "react";
import {
  Button,
  Field,
  PageHeading,
  Pill,
} from "@/components/common/BriefPrimitives";
import { Deliverables } from "./Deliverables";
import type { BriefScreenProps } from "../hooks/use-brief-project";
export function BriefTechnical({ controller, navigate }: BriefScreenProps) {
  const { project } = controller;
  const open = project.questions.filter(
    (question) => !question.answer.trim(),
  ).length;
  const [plan, setPlan] = useState(project.technicalPlan ?? "");
  const [details, setDetails] = useState(project.technicalDetails ?? {});
  const sections = technicalSections(project);
  const dirty =
    sections.some(({ key, text }) => (details[key] ?? "") !== text) ||
    plan.trim() !== (project.technicalPlan ?? "");
  const developer = project.role === "developer";
  return (
    <>
      <PageHeading
        label="Technical plan"
        title="Implementation draft"
        description="Document implementation choices and acceptance tests against the current scope."
        actions={
          <Button primary onClick={() => navigate("handoff")}>
            Shared brief
          </Button>
        }
      />
      <div className="notice" style={{ marginBottom: 20 }}>
        {open
          ? `Waiting for ${open} client responses.`
          : project.approved
            ? "Client approved this revision."
            : "Client approval pending."}{" "}
        {project.planReviewed
          ? "Developer reviewed."
          : "Technical review pending."}
      </div>
      <div className="detail-grid">
        <section className="panel">
          <div className="panel-head">
            <h2>Implementation notes</h2>
            <Pill>Revision {project.revision}</Pill>
          </div>
          <div className="panel-body stack">
            <p>{project.analysis?.summary}</p>
            <Field label="Technical plan">
              <textarea
                rows={4}
                readOnly={!developer}
                placeholder="Describe the approach, data model, interfaces and acceptance tests."
                value={plan}
                onChange={(event) => setPlan(event.target.value)}
              />
            </Field>
            {sections.map(({ key, label }) => (
              <Field key={key} label={label}>
                <textarea
                  rows={3}
                  readOnly={!developer}
                  value={details[key] ?? ""}
                  onChange={(event) =>
                    setDetails({ ...details, [key]: event.target.value })
                  }
                />
              </Field>
            ))}
            {developer ? (
              <Button
                primary
                disabled={!dirty}
                onClick={() => {
                  controller.commitProject(
                    "Technical plan updated",
                    "Implementation notes changed",
                    (current) => ({
                      ...current,
                      technicalPlan: plan.trim(),
                      technicalDetails: details,
                    }),
                  );
                  controller.showToast("Technical plan saved");
                }}
              >
                Save technical plan
              </Button>
            ) : (
              <Button onClick={() => controller.setRole("developer")}>
                Switch to developer
              </Button>
            )}
            <label className="row">
              <input
                type="checkbox"
                checked={project.planReviewed}
                disabled={
                  !developer || dirty || !!open || !project.technicalPlan
                }
                onChange={(event) => {
                  const reviewed = event.target.checked;
                  controller.updateProject((current) => ({
                    ...current,
                    planReviewed: reviewed,
                    history: [
                      {
                        revision: current.revision,
                        label: reviewed
                          ? "Developer reviewed"
                          : "Developer review reopened",
                        detail: "Technical plan",
                        time: new Date().toLocaleString(),
                      },
                      ...current.history,
                    ],
                  }));
                }}
              />
              I have reviewed this plan and the client answers.
            </label>
          </div>
        </section>
        <aside className="stack">
          <div className="card stack">
            <h2>Scope to verify</h2>
            {project.requirements.map((item) => (
              <div key={item.id} className="req">
                {item.name}
              </div>
            ))}
            {project.questions.map((item) => (
              <div key={item.id}>
                <strong>{item.name}</strong>
                <p>{item.answer || "Awaiting response"}</p>
              </div>
            ))}
            <Button onClick={() => navigate("questions")}>
              Clarifications
            </Button>
          </div>
          <div className="card stack">
            <h2>Deliverables</h2>
            <Deliverables controller={controller} />
          </div>
        </aside>
      </div>
    </>
  );
}
