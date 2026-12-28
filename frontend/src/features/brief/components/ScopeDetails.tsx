import { technicalSections } from "../utils/technical-details";
import { allPages } from "@/features/editor/studio-model";
import { Pill } from "@/components/common/BriefPrimitives";
import type { BriefController } from "../hooks/use-brief-project";
export function ScopeDetails({ controller }: { controller: BriefController }) {
  const { project } = controller;
  return (
    <div className="stack">
      <h3>Summary</h3>
      <p>{project.analysis?.summary}</p>
      <h3>Visual design</h3>
      <Pill>
        {project.pageScopeConfirmed ? "Page scope confirmed" : "Proposed pages"}
      </Pill>
      {allPages(project).map((page) => (
        <section key={page.id}>
          <h3>{page.name}</h3>
          {page.blocks.map((item) => (
            <div className="req" key={item.id}>
              <strong>
                {item.type} · {item.title}
              </strong>
              <p>{item.body}</p>
              {item.button && <Pill>{item.button}</Pill>}
            </div>
          ))}
        </section>
      ))}
      <h3>Technical plan</h3>
      <p style={{ whiteSpace: "pre-wrap" }}>
        {project.technicalPlan || "No implementation notes yet."}
      </p>
      {technicalSections(project).map(
        ({ key, label, text }) =>
          text.trim() && (
            <section key={key}>
              <h3>{label}</h3>
              <p style={{ whiteSpace: "pre-wrap" }}>{text}</p>
            </section>
          ),
      )}
      <span className="small muted">
        {project.planReviewed
          ? "Developer reviewed"
          : "Developer review pending"}
      </span>
    </div>
  );
}
