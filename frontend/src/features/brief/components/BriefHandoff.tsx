import { Button, PageHeading, Pill } from "@/components/common/BriefPrimitives";
import { ScopeDetails } from "./ScopeDetails";
import type { BriefScreenProps } from "../hooks/use-brief-project";
export function BriefHandoff({ controller, navigate }: BriefScreenProps) {
  const { project } = controller;
  return (
    <>
      <PageHeading
        label="Shared brief"
        title={
          project.approved ? "Agreed project brief" : "Draft project brief"
        }
        description="A readable handoff for the client and a structured checklist for the developer."
        actions={
          <>
            <Button onClick={() => navigate("review")}>Review scope</Button>
            <Button onClick={() => void controller.copyBriefMarkdown()}>
              Copy complete brief
            </Button>
            <Button primary onClick={() => controller.download("md")}>
              Download brief
            </Button>
          </>
        }
      />
      <div className="overview-grid">
        <article className="panel">
          <div className="panel-head">
            <div>
              <span className="eyebrow muted">
                BriefForgeX · Revision {project.revision}
              </span>
              <h2 style={{ marginTop: 6 }}>{project.title}</h2>
            </div>
            <Pill kind={project.approved ? "done" : "open"}>
              {project.approved ? "Approved" : "Draft"}
            </Pill>
          </div>
          <div className="panel-body stack gap24">
            <div>
              <h3>Deliverables</h3>
              {project.analysis?.deliverables.map((item) => (
                <p key={item}>
                  {project.deliverablesCompleted.includes(item) ? "✓" : "○"}{" "}
                  {item}
                </p>
              ))}
              <h3>Original request</h3>
              <p className="source" style={{ marginTop: 10 }}>
                {project.raw}
              </p>
            </div>
            <div>
              <ScopeDetails controller={controller} />
              <h3>Confirmed requirements</h3>
              {project.requirements.map((requirement) => (
                <div className="req" key={requirement.id}>
                  <strong>{requirement.name}</strong>
                  <div className="small muted">
                    Evidence: “{requirement.quote}”
                  </div>
                </div>
              ))}
            </div>
            <div>
              <h3>Client decisions</h3>
              {project.questions.map((question) => (
                <div className="req" key={question.id}>
                  <div className="small muted">{question.name}</div>
                  <p className={question.answer ? "strong" : "accent"}>
                    {question.answer || "Unanswered"}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </article>
        <aside className="stack">
          <div className="card stack">
            <h2>Export options</h2>
            <p className="small muted">
              {project.approved
                ? "The current approved revision is ready."
                : "This is an editable draft export; approval is still pending."}
            </p>
            <Button primary onClick={() => controller.download("md")}>
              Download Markdown
            </Button>
            <Button onClick={() => controller.download("json")}>
              Download structured JSON
            </Button>
            <Button onClick={() => window.print()}>Print / Save as PDF</Button>
          </div>
          <div className="card stack">
            <h2>Technical handoff</h2>
            <Button onClick={() => navigate("agreement")}>View proposal</Button>
            <Pill kind={project.planReviewed ? "done" : ""}>
              {project.planReviewed ? "Developer reviewed" : "Review pending"}
            </Pill>
            <Button onClick={() => navigate("plan")}>
              View technical plan
            </Button>
          </div>
        </aside>
      </div>
    </>
  );
}
