import { Button, PageHeading, Pill } from "@/components/common/BriefPrimitives";
import type { BriefScreenProps } from "../hooks/use-brief-project";
export function BriefHistory({ controller, navigate }: BriefScreenProps) {
  const { project } = controller;
  const open = project.questions.filter(
    (question) => !question.answer.trim(),
  ).length;
  const status = project.approved
    ? "Approved"
    : open
      ? "Needs clarification"
      : "Ready for review";
  return (
    <>
      <PageHeading
        label="Revision history"
        title="Project decisions"
        description="Every meaningful change stays attached to the project. A new revision invalidates previous approval."
        actions={
          <Button onClick={() => navigate("brief")}>Back to brief</Button>
        }
      />
      <div className="overview-grid">
        <section className="panel">
          <div className="panel-head">
            <h2>Activity log</h2>
            <span className="small muted">Latest first</span>
          </div>
          <div className="panel-body timeline">
            {project.history.map((entry, index) => (
              <div className="event" key={`${entry.label}-${index}`}>
                <span className="eventdot">•</span>
                <div>
                  <div className="row between wrap">
                    <h3>
                      {entry.revision && `R${entry.revision} · `}
                      {entry.label}
                    </h3>
                    <span className="small muted">{entry.time}</span>
                  </div>
                  <p className="small muted">{entry.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
        <aside className="card stack">
          <h2>Current revision</h2>
          <div className="stat" style={{ fontSize: "2.7rem", fontWeight: 700 }}>
            {project.revision}
          </div>
          <Pill kind={project.approved ? "done" : open ? "open" : "done"}>
            {status}
          </Pill>
          <Button onClick={() => navigate("review")}>Review scope</Button>
        </aside>
      </div>
    </>
  );
}
