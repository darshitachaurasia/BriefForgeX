import { FileText, Monitor, Code2 } from "lucide-react";
import { technicalSections } from "../utils/technical-details";
import { allPages } from "@/features/editor/studio-model";
import { Panel, Pill } from "@/components/common/BriefPrimitives";
import type { BriefScreenProps } from "../hooks/use-brief-project";
import { ScopeEvidence } from "./ScopePanel";

export function ScopeDetails({ controller, navigate }: BriefScreenProps) {
  const { project } = controller;
  const pages = allPages(project);
  return (
    <>
      <Panel
        icon={FileText}
        title={project.title}
        status={
          <Pill kind={project.approved ? "done" : "open"}>
            {project.approved ? "Approved" : "Draft"} · Revision{" "}
            {project.revision}
          </Pill>
        }
      >
        <p>{project.analysis?.summary}</p>
        <div className="scope-entry">
          <h3>Original request</h3>
          <blockquote>{project.raw}</blockquote>
        </div>
      </Panel>
      <ScopeEvidence controller={controller} navigate={navigate} />
      <Panel
        collapsible
        icon={Monitor}
        title={
          "Visual design · " +
          pages.length +
          (pages.length === 1 ? " page" : " pages")
        }
        status={
          <Pill>
            {project.pageScopeConfirmed
              ? "Page scope confirmed"
              : "Proposed pages"}
          </Pill>
        }
      >
        {pages.map((page) => (
          <div className="scope-entry" key={page.id}>
            <h3>{page.name}</h3>
            {!page.blocks.length && (
              <p className="small muted">No sections yet.</p>
            )}
            {page.blocks.map((block) => (
              <div className="scope-block" key={block.id}>
                <span className="small muted">{block.type}</span>
                <div>
                  <strong>{block.title}</strong>
                  {block.body && <p>{block.body}</p>}
                  {block.button && <Pill>{block.button}</Pill>}
                </div>
              </div>
            ))}
          </div>
        ))}
      </Panel>
      <Panel
        collapsible
        icon={Code2}
        title="Technical plan"
        status={
          <Pill kind={project.planReviewed ? "done" : ""}>
            {project.planReviewed ? "Developer reviewed" : "Review pending"}
          </Pill>
        }
      >
        <p>{project.technicalPlan || "No implementation notes yet."}</p>
        {technicalSections(project).map(
          ({ key, label, text }) =>
            text.trim() && (
              <div className="scope-entry" key={key}>
                <h3>{label}</h3>
                <p>{text}</p>
              </div>
            ),
        )}
      </Panel>
    </>
  );
}
