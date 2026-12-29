import { ClipboardList, ClipboardCheck, Download } from "lucide-react";
import { allPages } from "@/features/editor/studio-model";
import {
  Panel,
  Button,
  PageHeading,
  Pill,
} from "@/components/common/BriefPrimitives";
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
  const deliverables = project.analysis?.deliverables ?? [];
  function approve() {
    if (!canApproveScope(project)) return;
    controller.updateProject((current) => approveScope(current));
    controller.showToast("Scope approved and ready for developer review.");
  }
  return (
    <>
      <PageHeading
        label={project.title}
        badge={
          <Pill kind={project.approved ? "done" : "open"}>
            {project.approved ? "Approved" : "In review"}
          </Pill>
        }
        title="Review & export"
        description=""
        actions={
          <>
            <Button onClick={() => navigate("studio")}>View design</Button>
            <Button onClick={controller.copyBriefMarkdown}>
              Copy complete brief
            </Button>
            <Button primary onClick={() => navigate("handoff")}>
              View handoff
            </Button>
          </>
        }
      />
      <div className="overview-grid scope-layout">
        <div className="scope-column">
          <Panel icon={ClipboardCheck} title="Approval checklist">
            {[
              [
                "Confirm project requirements",
                "Check each item against the original request.",
                "Review",
                "brief",
              ],
              [
                "Answer client questions",
                open + " open decisions",
                "Answer",
                "questions",
              ],
              [
                "Confirm page scope",
                allPages(project).length + " proposed pages",
                "View pages",
                "scope",
              ],
              [
                "Review the draft design",
                "Check the copy and layout before approval.",
                "Preview",
                "studio",
              ],
            ].map(([title, detail, action, target]) => (
              <div key={target} className="row between wrap scope-entry">
                <div>
                  <h3>{title}</h3>
                  <p className="small muted">{detail}</p>
                </div>
                <button
                  className="text-action"
                  onClick={() => navigate(target!)}
                >
                  {action}
                </button>
              </div>
            ))}
          </Panel>
          <Panel icon={ClipboardList} title="Deliverables">
            <Deliverables controller={controller} compact />
          </Panel>
          <details className="panel scope-disclosure">
            <summary>Review full scope and evidence</summary>
            <div className="stack">
              <ScopeDetails controller={controller} navigate={navigate} />
            </div>
          </details>
        </div>
        <aside className="stack">
          <Panel icon={Download} title="Export options">
            <div className="row between wrap scope-entry">
              <div>
                <h3>Complete brief</h3>
                <p className="small muted">
                  Markdown with evidence and decisions
                </p>
              </div>
              <Button small onClick={() => controller.download("md")}>
                Download
              </Button>
            </div>
            <div className="row between wrap scope-entry">
              <div>
                <h3>Project data</h3>
                <p className="small muted">Structured JSON</p>
              </div>
              <Button small onClick={() => controller.download("json")}>
                Download
              </Button>
            </div>
            <div className="row wrap">
              <Button small onClick={controller.copyBriefMarkdown}>
                Copy complete brief
              </Button>
              <Button small onClick={() => window.print()}>
                Print / PDF
              </Button>
            </div>
          </Panel>
          <Panel
            icon={ClipboardCheck}
            title="Scope approval"
            status={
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
            }
          >
            {open > 0 && (
              <Button onClick={() => navigate("questions")}>
                {project.role === "client"
                  ? "Answer open questions"
                  : "View client questions"}{" "}
                ({open})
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
            {project.role === "developer" ? (
              <p className="small muted">Only the client can approve scope.</p>
            ) : (
              <>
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
                    I confirm that the brief and design reflect the agreed
                    project scope.
                  </span>
                </label>
                <Button
                  primary
                  disabled={!canApproveScope(project)}
                  onClick={approve}
                >
                  {project.approved ? "Scope approved" : "Approve scope"}
                </Button>
              </>
            )}
          </Panel>
        </aside>
      </div>
    </>
  );
}
