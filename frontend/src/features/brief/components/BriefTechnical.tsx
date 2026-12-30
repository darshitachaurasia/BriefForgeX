import { ScopeEvidence } from "./ScopePanel";
import { Code2 } from "lucide-react";
import { technicalSections } from "../utils/technical-details";
import { useState } from "react";
import {
  Panel,
  Button,
  Field,
  PageHeading,
  Pill,
} from "@/components/common/BriefPrimitives";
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
        label={project.title}
        title="Technical plan"
        description=""
        actions={
          <>
            <Button onClick={() => navigate("technical")}>View proposal</Button>
            <Button primary onClick={() => navigate("handoff")}>
              Final handoff
            </Button>
          </>
        }
      />
      <div className="detail-grid scope-layout">
        <Panel
          icon={Code2}
          title="Implementation notes"
          status={<Pill>Revision {project.revision}</Pill>}
        >
          <div className="row wrap">
            <Pill kind={project.approved ? "done" : "open"}>
              {project.approved ? "Client approved" : "Client approval pending"}
            </Pill>
            <Pill kind={project.planReviewed ? "done" : ""}>
              {project.planReviewed ? "Developer reviewed" : "Review pending"}
            </Pill>
            {open > 0 && (
              <span className="small muted">
                Waiting for {open} client responses
              </span>
            )}
          </div>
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
          <div className="technical-fields">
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
          </div>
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
              disabled={!developer || dirty || !!open || !project.technicalPlan}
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
        </Panel>
        <aside className="scope-column">
          <ScopeEvidence controller={controller} navigate={navigate} verify />
        </aside>
      </div>
    </>
  );
}
