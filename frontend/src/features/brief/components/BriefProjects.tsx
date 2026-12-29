import { useState } from "react";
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
  const [search, setSearch] = useState("");
  const visible = client ? projects : projects.filter(wasSubmitted);
  const matches = visible.filter((item) =>
    item.title.toLowerCase().includes(search.trim().toLowerCase()),
  );
  return (
    <>
      <PageHeading
        title={client ? "My projects" : "Incoming projects"}
        label={client ? "Client Studio" : "Developer Studio"}
        description=""
        actions={
          client ? (
            <Button primary onClick={() => navigate("intake")}>
              + New project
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
        <div className="overview-grid">
          <section className="panel">
            <div className="panel-head">
              <h2 className="icon-heading">
                <FolderOpen size={18} />
                {client ? "Recent projects" : "Client requests"}
              </h2>
            </div>
            <div className="panel-body">
              <input
                type="search"
                aria-label="Search projects"
                placeholder="Search projects"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            {!matches.length && (
              <p className="panel-body muted">No matching projects</p>
            )}
            {matches.map((item) => {
              const open = item.questions.filter(
                (q) => !q.answer.trim(),
              ).length;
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
          <aside className="panel">
            <div className="panel-head">
              <h2>Workspace activity</h2>
            </div>
            <div className="panel-body stack">
              {visible.slice(0, 5).map((item) => (
                <div key={item.localId} className="scope-entry">
                  <strong>{item.title}</strong>
                  <p className="small muted">
                    {item.history[0]?.label ?? "Draft"} · Revision{" "}
                    {item.revision}
                  </p>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
