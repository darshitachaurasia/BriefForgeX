import { useState } from "react";
import { Layers3, Pencil, Info, Check } from "lucide-react";
import type { ProjectProposal } from "@/features/brief/types";
import { Field } from "@/components/common/BriefPrimitives";
import { formatINR } from "./proposal-model";

export function EstimateCard({
  proposal,
  editable,
  summary,
  blocked,
  update,
}: {
  proposal: ProjectProposal;
  editable: boolean;
  summary: string;
  blocked: boolean;
  update: (patch: Partial<ProjectProposal>) => void;
}) {
  const [editing, setEditing] = useState(false);
  const expanded = editable && editing;
  const advance =
    proposal.cost && proposal.advance
      ? (Number(proposal.cost) * Number(proposal.advance)) / 100
      : null;

  return (
    <section className="panel proposal-card estimate-card">
      <div className="row">
        <h2 className="icon-heading">
          <Layers3 size={19} /> Scope &amp; estimate
        </h2>
        {editable && (
          <button
            className="edit-section"
            aria-expanded={expanded}
            onClick={() => setEditing(!editing)}
          >
            {expanded ? (
              <>
                <Check size={16} />
                Done
              </>
            ) : (
              <>
                <Pencil size={16} />
                Edit
              </>
            )}
          </button>
        )}
      </div>
      {expanded ? (
        <>
          <textarea
            id="proposal-scope"
            aria-label="Project summary"
            rows={1}
            value={proposal.scope}
            placeholder={summary || "Describe the agreed scope"}
            readOnly={!editable}
            onChange={(e) => update({ scope: e.target.value })}
          />
          <div className="estimate-grid">
            {(
              [
                ["cost", "Project cost (INR)"],
                ["days", "Delivery (days)"],
                ["advance", "Advance (%)"],
              ] as const
            ).map(([key, label]) => (
              <Field key={key} label={label}>
                <input
                  type="number"
                  min={key === "days" ? 1 : 0}
                  max={key === "advance" ? 100 : undefined}
                  value={proposal[key]}
                  readOnly={!editable}
                  onChange={(e) => update({ [key]: e.target.value })}
                />
                {key === "advance" &&
                  advance !== null &&
                  Number.isFinite(advance) && (
                    <span className="advance-amount" aria-hidden="true">
                      ₹{advance.toLocaleString("en-IN")}
                    </span>
                  )}
              </Field>
            ))}
          </div>
        </>
      ) : (
        <>
          <p className="scope-description">
            {proposal.scope || summary || "Scope not defined yet."}
          </p>
          <div className="estimate-summary metric-strip">
            <div>
              <span>Project cost</span>
              <strong>
                {proposal.cost ? formatINR(Number(proposal.cost)) : "Not set"}
              </strong>
            </div>
            <div>
              <span>Delivery</span>
              <strong>
                {proposal.days
                  ? proposal.days +
                    (Number(proposal.days) === 1 ? " day" : " days")
                  : "Not set"}
              </strong>
            </div>
            <div>
              <span>Advance</span>
              <strong>
                {proposal.advance ? proposal.advance + "%" : "Not set"}
              </strong>
              {advance !== null && Number.isFinite(advance) && (
                <small>{formatINR(advance)} advance</small>
              )}
            </div>
          </div>
        </>
      )}
      {blocked && (
        <p className="sharing-notice">
          <Info size={20} />
          The client must approve the scope and resolve open questions before
          sharing.
        </p>
      )}
    </section>
  );
}
