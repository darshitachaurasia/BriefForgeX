import type { BriefScreenProps } from "../hooks/use-brief-project";
import { FolderOpen } from "lucide-react";
import { Button, Pill, PageHeading } from "@/components/common/BriefPrimitives";
import {
  defaultWorkspaceRoute,
  wasSubmitted,
} from "@/features/brief/workspace";
export function BriefProjects({ controller, navigate }: BriefScreenProps) {
  const { project, projects } = controller;
  const client = project.role === "client";
  const visible = client ? projects : projects.filter(wasSubmitted);
  return (
    <>
      <PageHeading
        title={client ? "My projects" : "Incoming projects"}
        label="Projects"
        description={
          client
            ? "Open a saved design or start a new request."
            : "Review submitted briefs and their latest revisions."
        }
        actions={
          client ? (
            <Button
              extraClassName="mobile-project-action"
              primary
              onClick={() => navigate("intake")}
            >
              Start a request
            </Button>
          ) : (
            <Button primary onClick={() => navigate("technical")}>
              Project proposal
            </Button>
          )
        }
      />
      {!visible.length ? (
        <div className="panel empty-projects">
          <span className="empty-icon">
            <FolderOpen size={34} strokeWidth={1.65} />
          </span>
          <h2>{client ? "No projects yet" : "No incoming projects yet"}</h2>
          <p className="muted">
            {client
              ? "Describe your project to generate an editable brief and proposed design."
              : "Approved client requests appear here."}
          </p>
        </div>
      ) : (
        <section className="panel">
          {visible.map((item) => {
            const open = item.questions.filter((q) => !q.answer.trim()).length;
            return (
              <div className="project-row" key={item.localId}>
                <div className="row">
                  <div className="project-avatar">
                    {item.title.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3>{item.title}</h3>
                    <div className="small muted">
                      Revision {item.revision} ·{" "}
                      {item.approved
                        ? "Approved"
                        : open
                          ? "Needs clarification"
                          : "Draft"}
                    </div>
                  </div>
                </div>
                <div className="project-status">
                  <Pill kind={item.approved ? "done" : open ? "open" : ""}>
                    {item.approved
                      ? "Approved"
                      : open
                        ? `${open} open questions`
                        : "Draft"}
                  </Pill>
                </div>
                <div className="project-date small muted">
                  {item.questions.length - open}/{item.questions.length}{" "}
                  answered
                </div>
                <Button
                  onClick={() => {
                    if (item.localId) controller.openProject(item.localId);
                    navigate(
                      defaultWorkspaceRoute({
                        ...item,
                        role: project.role,
                        roleChosen: true,
                      }),
                    );
                  }}
                >
                  Open
                </Button>
              </div>
            );
          })}
        </section>
      )}
    </>
  );
}
