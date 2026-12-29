import { ClipboardList } from "lucide-react";
import type { BriefScreenProps } from "@/features/brief/hooks/use-brief-project";
import { toggleDeveloperDelivery } from "./proposal-model";

export function DeveloperDeliverables({
  controller,
  navigate,
}: BriefScreenProps) {
  const { project, updateProject } = controller;
  const items = project.analysis?.deliverables ?? [];
  const completed = project.developerCompleted ?? [];
  return (
    <section
      className="panel sidebar-card developer-deliverables"
      aria-label="Developer deliverables"
    >
      <div className="row between">
        <strong className="icon-heading">
          <ClipboardList size={18} />
          Deliverables
        </strong>
        {!!items.length && (
          <span className="small muted">
            {completed.length}/{items.length}
          </span>
        )}
      </div>
      {items.length > 0 ? (
        <div className="delivery-items">
          {items.map((item) => (
            <label key={item}>
              <input
                type="checkbox"
                checked={completed.includes(item)}
                onChange={() =>
                  updateProject((current) =>
                    toggleDeveloperDelivery(current, item),
                  )
                }
              />
              <span>{item}</span>
            </label>
          ))}
        </div>
      ) : (
        <p className="small muted">
          {project.analysis
            ? "No deliverables in the brief yet."
            : "Select a project to track delivery."}
        </p>
      )}
      {project.analysis && (
        <button
          className="text-link"
          onClick={() => navigate("brief?deliverables")}
        >
          Edit scope items
        </button>
      )}
    </section>
  );
}
