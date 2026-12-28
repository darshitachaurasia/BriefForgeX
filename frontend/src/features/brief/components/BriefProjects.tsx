import { Button, PageHeading, Pill } from "@/components/common/BriefPrimitives";
import { useBriefStore } from "@/store/brief-store";
import type { BriefScreenProps } from "../hooks/use-brief-project";
export function BriefProjects({ controller, navigate }: BriefScreenProps) {
  const { project } = controller;
  const others = useBriefStore((state) => state.others);
  const projects = [project, ...others];
  const open = projects.reduce(
    (sum, item) => sum + item.questions.filter((q) => !q.answer.trim()).length,
    0,
  );
  return (
    <>
      <PageHeading
        label="Projects"
        title={
          project.role === "client" ? "Your projects" : "Developer workspace"
        }
        description={
          project.role === "client"
            ? "Start with an idea, clarify the details and review the agreed scope."
            : "Find the project brief, see unresolved questions and prepare the implementation plan."
        }
        actions={
          <Button primary onClick={() => navigate("intake")}>
            New request
          </Button>
        }
      />
      {project.raw ? (
        <div className="grid3 metrics">
          <div className="card metric">
            <span className="label">Guest drafts</span>
            <div className="stat">{projects.length}</div>
            <span className="small muted">In this workspace</span>
          </div>
          <div className={`card metric ${open ? "open" : ""}`}>
            <span className="label">Open questions</span>
            <div className="stat">{open}</div>
            <span className="small muted">Need a response</span>
          </div>
          <div className="card metric">
            <span className="label">Briefs approved</span>
            <div className="stat">
              {projects.filter((item) => item.approved).length}
            </div>
            <span className="small muted">Ready to export</span>
          </div>
        </div>
      ) : null}
      {project.raw ? (
        <div className="panel" style={{ marginTop: 22 }}>
          <div className="panel-head">
            <h2>Projects</h2>
            <span className="small muted">{projects.length} local</span>
          </div>
          {projects.map((item, index) => {
            const pending = item.questions.filter(
              (q) => !q.answer.trim(),
            ).length;
            const status = item.approved
              ? "Approved"
              : pending
                ? "Needs clarification"
                : "Ready for review";
            return (
              <div className="project-row" key={index}>
                <div className="row">
                  <div className="project-avatar">
                    {(item.title || "U").charAt(0)}
                  </div>
                  <div>
                    <h3>{item.title || "Untitled project"}</h3>
                    <div className="small muted">
                      Revision {item.revision} · {status}
                    </div>
                  </div>
                </div>
                <div className="project-status">
                  <Pill
                    kind={item.approved ? "done" : pending ? "open" : "done"}
                  >
                    {status}
                  </Pill>
                </div>
                <div className="project-date small muted">
                  {
                    item.questions.filter((question) => question.answer.trim())
                      .length
                  }
                  /{item.questions.length} answered
                </div>
                <Button
                  primary
                  onClick={() => {
                    if (index) useBriefStore.getState().openProject(index - 1);
                    navigate(
                      project.role === "developer" ? "requirements" : "brief",
                    );
                  }}
                >
                  Open
                </Button>
              </div>
            );
          })}{" "}
        </div>
      ) : (
        <div className="card empty stack">
          <h2>No project request yet</h2>
          <p className="muted">
            Start a request to create a brief in this guest workspace.
          </p>
          <div>
            <Button primary onClick={() => navigate("intake")}>
              Create a brief
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
