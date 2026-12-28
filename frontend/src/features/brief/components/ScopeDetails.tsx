import { Pill } from "@/components/common/BriefPrimitives";
import type { BriefController } from "../hooks/use-brief-project";
export function ScopeDetails({ controller }: { controller: BriefController }) {
  const { project } = controller;
  return (
    <div className="stack">
      <h3>Summary</h3>
      <p>{project.analysis?.summary}</p>
      <h3>Visual design</h3>
      {project.blocks.map((item) => (
        <div className="req" key={item.id}>
          <strong>
            {item.type} · {item.title}
          </strong>
          <p>{item.body}</p>
          {item.button && <Pill>{item.button}</Pill>}
        </div>
      ))}
      <h3>Technical plan</h3>
      <p style={{ whiteSpace: "pre-wrap" }}>
        {project.technicalPlan || "No implementation notes yet."}
      </p>
      <span className="small muted">
        {project.planReviewed
          ? "Developer reviewed"
          : "Developer review pending"}
      </span>
    </div>
  );
}
