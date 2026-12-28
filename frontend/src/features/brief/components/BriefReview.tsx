import { allPages } from "@/features/editor/studio-model";
import { Button, PageHeading, Pill } from "@/components/common/BriefPrimitives";
import {
  approveScope,
  canApproveScope,
} from "@/features/brief/utils/project-workflow";
import { Deliverables } from "./Deliverables";
import { ScopeDetails } from "./ScopeDetails";
import type { BriefScreenProps } from "../hooks/use-brief-project";
export function BriefReview({ controller, navigate }: BriefScreenProps) {
  const { project } = controller;
  const open = project.questions.filter(
    (question) => !question.answer.trim(),
  ).length;
  const answered = project.questions.filter((question) =>
    question.answer.trim(),
  );
  const deliverables = project.analysis?.deliverables ?? [];
  function approve() {
    if (!canApproveScope(project)) return;
    controller.updateProject((current) => approveScope(current));
    controller.showToast("Scope approved and ready for developer review.");
  }
  return (
    <>
      <PageHeading
        label="Scope approval"
        title="Review and approve scope"
        description="Confirm the requirements, client answers and visual design before creating the agreed brief."
        actions={
          <>
            <Button onClick={() => navigate("studio")}>View design</Button>
            <Button primary onClick={() => navigate("handoff")}>
              View handoff
            </Button>
          </>
        }
      />
      <div className="overview-grid">
        <div className="panel">
          <div className="panel-head">
            <h2>What you are agreeing to</h2>
            <Pill kind={project.approved ? "done" : ""}>
              {project.approved ? "Approved" : `Revision ${project.revision}`}
            </Pill>
          </div>
          <div className="panel-body stack gap24">
            <div>
              <ScopeDetails controller={controller} />
              <h3>Confirmed requirements</h3>
              {project.requirements.map((requirement) => (
                <div className="req" key={requirement.id}>
                  <strong>{requirement.name}</strong>
                  <div className="small muted">
                    Source: “{requirement.quote}”
                  </div>
                </div>
              ))}
            </div>
            <div>
              <h3>Client decisions</h3>
              {answered.map((question) => (
                <div className="req" key={question.id}>
                  <span className="small muted">{question.name}</span>
                  <p className="strong">{question.answer}</p>
                </div>
              ))}
            </div>
            <div className="stack">
              <h3>Deliverables checklist</h3>
              <Deliverables controller={controller} />
            </div>
          </div>
        </div>
        <aside className="stack">
          <div className="card stack">
            <div className="row between">
              <h2>Approval checklist</h2>
              <Pill
                kind={
                  project.approved
                    ? "done"
                    : canApproveScope(project)
                      ? "done"
                      : "open"
                }
              >
                {project.approved
                  ? "Approved"
                  : canApproveScope(project)
                    ? "Ready"
                    : "Blocked"}
              </Pill>
            </div>
            {project.role !== "client" && (
              <Button onClick={() => controller.setRole("client")}>
                Switch to client
              </Button>
            )}
            {open > 0 && (
              <Button onClick={() => navigate("questions")}>
                Answer open questions ({open})
              </Button>
            )}
            <p className="small muted">
              {allPages(project).length} pages ·{" "}
              {!project.pageScopeConfirmed ? "Needs confirmation" : "Confirmed"}
            </p>
            {!project.pageScopeConfirmed && (
              <Button onClick={() => navigate("scope")}>
                Confirm page scope
              </Button>
            )}
            {!allPages(project).some((page) => page.blocks.length) && (
              <Button onClick={() => navigate("studio")}>
                Add a canvas section
              </Button>
            )}
            {deliverables.some(
              (item) => !project.deliverablesCompleted.includes(item),
            ) && (
              <p className="small muted">
                Complete every deliverable before approval.
              </p>
            )}
            <label className="row" style={{ alignItems: "start" }}>
              <input
                type="checkbox"
                checked={project.reviewCheck}
                disabled={project.approved || project.role !== "client"}
                onChange={(event) =>
                  controller.updateProject((current) => ({
                    ...current,
                    reviewCheck: event.target.checked,
                  }))
                }
              />
              <span className="small">
                I confirm that the brief and design reflect the agreed project
                scope.
              </span>
            </label>
            <Button
              primary
              disabled={!canApproveScope(project)}
              onClick={approve}
            >
              {project.approved ? "Scope approved" : "Approve scope"}
            </Button>
          </div>
        </aside>
      </div>
    </>
  );
}
