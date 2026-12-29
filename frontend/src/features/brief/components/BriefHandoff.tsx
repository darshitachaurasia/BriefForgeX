import { useState } from "react";
import { Download, ClipboardList, FolderOpen } from "lucide-react";
import {
  Panel,
  Button,
  PageHeading,
} from "@/components/common/BriefPrimitives";
import { ScopeDetails } from "./ScopeDetails";
import type { BriefScreenProps } from "../hooks/use-brief-project";
export function BriefHandoff({ controller, navigate }: BriefScreenProps) {
  const { project } = controller;
  const [source, setSource] = useState(project.links?.source ?? "");
  const [demo, setDemo] = useState(project.links?.demo ?? "");
  const editable = project.role === "developer";
  function saveLinks() {
    if (!editable) return;
    const links = { source: source.trim(), demo: demo.trim() };
    for (const value of Object.values(links)) {
      if (!value) continue;
      const url = URL.canParse(value) ? new URL(value) : null;
      if (!url || url.protocol !== "https:" || url.username || url.password) {
        controller.showToast("Use an HTTPS link without credentials.");
        return;
      }
    }
    controller.updateProject((current) => ({ ...current, links }));
    controller.showToast("Project links saved locally");
  }
  return (
    <>
      <PageHeading
        label={project.title}
        badge={
          <span className="small muted">
            {project.approved ? "Approved" : "Draft"}
          </span>
        }
        title="Final handoff"
        description=""
        actions={
          <>
            <Button onClick={() => navigate("review")}>Review scope</Button>
            <Button primary onClick={() => void controller.copyBriefMarkdown()}>
              Copy complete brief
            </Button>
          </>
        }
      />
      <div className="overview-grid scope-layout">
        <article className="scope-column">
          <Panel icon={ClipboardList} title="Delivery checklist">
            {[
              ["Scope and milestones reviewed", project.approved, "review"],
              ["Technical plan reviewed", project.planReviewed, "plan"],
              [
                "Project links prepared",
                project.links?.source && project.links.demo,
                "links",
              ],
            ].map(([label, ready, route]) => (
              <div className="scope-entry row between wrap" key={String(route)}>
                <h3>{label}</h3>
                <button
                  className="text-action"
                  onClick={() =>
                    route === "links"
                      ? document.getElementById("links")?.scrollIntoView()
                      : navigate(String(route))
                  }
                >
                  {ready ? "Reviewed" : "Review"}
                </button>
              </div>
            ))}
          </Panel>
          <div id="links">
            <Panel icon={FolderOpen} title="Project links">
              {editable ? (
                <>
                  <label className="field">
                    Source repository
                    <input
                      type="url"
                      value={source}
                      placeholder="https://"
                      onChange={(e) => setSource(e.target.value)}
                    />
                  </label>
                  <label className="field">
                    Live project
                    <input
                      type="url"
                      placeholder="https://"
                      value={demo}
                      onChange={(e) => setDemo(e.target.value)}
                    />
                  </label>
                  <Button onClick={saveLinks}>Save links</Button>
                </>
              ) : null}
              {Object.entries(project.links ?? {}).map(([key, url]) =>
                url && url.startsWith("https://") ? (
                  <a
                    key={key}
                    className="text-action"
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {key === "source" ? "Open repository" : "Open live project"}{" "}
                    ↗
                  </a>
                ) : null,
              )}
            </Panel>
          </div>
          <details className="panel scope-disclosure">
            <summary>Review full scope and evidence</summary>
            <div className="stack">
              <ScopeDetails controller={controller} navigate={navigate} />
            </div>
          </details>
        </article>
        <aside className="scope-column">
          <Panel icon={Download} title="Export options">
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
          </Panel>
          <Panel icon={ClipboardList} title="Deliverables">
            {!project.analysis?.deliverables.length && (
              <p className="muted">No deliverables recorded.</p>
            )}
            {project.analysis?.deliverables.map((item) => (
              <div key={item} className="scope-entry">
                <div className="row between wrap">
                  <strong>{item}</strong>
                  <span className="small muted">
                    {project.deliverablesCompleted.includes(item)
                      ? "Scope checked"
                      : "Scope pending"}{" "}
                    ·{" "}
                    {project.developerCompleted?.includes(item)
                      ? "Delivered"
                      : "Delivery pending"}
                  </span>
                </div>
              </div>
            ))}
          </Panel>

          <Panel icon={FolderOpen} title="Project documents">
            <Button onClick={() => navigate("technical")}>View proposal</Button>
            <Button onClick={() => navigate("studio")}>View design</Button>
            <Button onClick={() => navigate("plan")}>
              View technical plan
            </Button>
          </Panel>
        </aside>
      </div>
    </>
  );
}
