import { useState } from "react";
import {
  UserRound,
  Layers3, CheckCircle2, Pencil, Monitor,
  Code2,
  CalendarDays,
  Handshake,
  MessageCircle,
  ExternalLink,
  Send,
} from "lucide-react";
import { Button, Field, Pill } from "@/components/common/BriefPrimitives";
import type { useBriefProject } from "@/features/brief/hooks/use-brief-project";
import type { ProjectProposal } from "@/features/brief/types";
import {CanvasViewport} from "@/features/editor/CanvasViewport";
import { activePage, allPages, newId, switchPage } from "@/features/editor/studio-model";
import { DesignCanvas } from "@/features/editor/DesignStudio";
import {
  emptyClientDetails,
  newProposal,
  proposalReady,
} from "./proposal-model";

type Controller = ReturnType<typeof useBriefProject>;
export function ProposalWorkspace({
  controller,
  navigate,
  agreement = false,
}: {
  controller: Controller;
  navigate: (route: string) => void;
  agreement?: boolean;
}) {
  const { project } = controller;
  const proposal = project.proposal ?? newProposal();
  const client = project.clientDetails ?? emptyClientDetails;
  const pages = allPages(project);
 const page=activePage(pages,project.activePageId);
  const open = project.questions.filter((q) => !q.answer.trim()).length;
  const developer = project.role === "developer";
  const [editStack,setEditStack]=useState(false);
  const [feedback, setFeedback] = useState("");
  const [showDetails, setShowDetails] = useState(false);
  const editable = developer && proposal.status !== "accepted";
  function update(patch: Partial<ProjectProposal>) {
    if (!editable) return;
    controller.updateProject((c) => ({
      ...c,
      proposal: { ...(c.proposal ?? newProposal()), ...patch, status: "draft" },
    }));
  }
  function share() {
    if (
      !developer ||
      !proposalReady(proposal) ||
      !project.sentToDeveloper ||
      open > 0
    )
      return;
    controller.updateProject((c) => ({
      ...c,
      proposal: { ...proposal, status: "shared" },
    }));
    controller.showToast("Proposal ready for client review in this workspace.");
  }
  const advance =
    proposal.cost && proposal.advance
      ? (Number(proposal.cost) * Number(proposal.advance)) / 100
      : null;
  return (
    <div className="proposal-layout">
      <div className="proposal-main panel">
        <div className="studio-heading">
          <div>
            <h1>{agreement ? "Agreement" : "Project proposal"}</h1>
            <p className="muted">{project.title || "Untitled project"}</p>
          </div>
          <div className="row wrap">
            <Button onClick={() => navigate("studio")}>
              <ExternalLink size={16} /> View client design
            </Button>
            {developer && (
              <Button
                primary
                disabled={
                  !proposalReady(proposal) ||
                  proposal.status !== "draft" ||
                  !project.sentToDeveloper ||
                  open > 0
                }
                onClick={share}
              >
                <Send size={16} /> Share proposal
              </Button>
            )}
          </div>
        </div>
        <div className="proposal-progress panel">
          <span className="icon-heading">{project.sentToDeveloper?<CheckCircle2 className="ready" size={19}/>:<Layers3 size={19}/>}
            {project.sentToDeveloper
              ? "Client brief received"
              : "Client brief draft"}{" "}
            · {open} open decisions
          </span>
          <div className="proposal-steps">
            <span className={proposal.status === "draft" ? "active" : ""}>
              Draft
            </span>
            <span className={proposal.status === "shared" ? "active" : ""}>
              Feedback
            </span>
            <span className={proposal.status === "accepted" ? "active" : ""}>
              Finalize
            </span>
          </div>
        </div>
        <div className="proposal-sections">
          <section className="panel proposal-card">
            <div className="row">
              <h2 className="icon-heading">
                <Layers3 size={19} /> Scope & estimate
              </h2>
              <Pill>{proposal.status}</Pill>
{editable && <button className="edit-section" onClick={()=>document.getElementById("proposal-scope")?.focus()}><Pencil size={15}/> Edit</button>}
            </div>
            <textarea id="proposal-scope" aria-label="Project summary" rows={1}
                value={proposal.scope}
                placeholder={
                  project.analysis?.summary || "Describe the agreed scope"
                }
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
                </Field>
              ))}
            </div>
            {advance !== null && Number.isFinite(advance) && (
              <p className="small muted">
                Proposed advance: ₹{advance.toLocaleString("en-IN")}
              </p>
            )}
          </section>
          <section className="panel proposal-card">
            <div className="row"><h2 className="icon-heading">
              <Code2 size={19} /> Technology stack
            </h2>
<Pill>{proposal.status}</Pill>{editable && proposal.stack.trim() && <button className="edit-section" onClick={()=>setEditStack(!editStack)}><Pencil size={15}/>{editStack?"Done":"Edit"}</button>}</div>
            {!editStack && proposal.stack.trim()?<div className="row wrap tech-chips">{proposal.stack.split(/[,;\n]+/).map((name,i)=>name.trim()&&<span key={i}>{name.trim()}</span>)}</div>:<Field label="Technologies">
              <input
                value={proposal.stack}
                readOnly={!editable}
                placeholder="Enter the proposed technologies"
                onFocus={()=>setEditStack(true)} onChange={(e) => update({ stack: e.target.value })}
              />
            </Field>}
          </section>
          <section className="panel proposal-card">
            <div className="row between">
              <h2 className="icon-heading">
                <CalendarDays size={19} /> Delivery plan
              </h2>
              <Pill>{proposal.status}</Pill>
              {editable && (
                <Button
                  small
                  onClick={() =>
                    update({
                      milestones: [
                        ...proposal.milestones,
                        { id: newId(), name: "", days: "" },
                      ],
                    })
                  }
                >
                  Add milestone
                </Button>
              )}
            </div>
            {!proposal.milestones.length && (
              <p className="small muted">No milestones proposed.</p>
            )}
            {proposal.milestones.map((m, i) => (
              <div className="milestone" key={m.id}>
                <span>{i + 1}</span>
                <input
                  aria-label="Milestone"
                  value={m.name}
                  readOnly={!editable}
                  onChange={(e) =>
                    update({
                      milestones: proposal.milestones.map((x) =>
                        x.id === m.id ? { ...x, name: e.target.value } : x,
                      ),
                    })
                  }
                />
                <input
                  aria-label="Milestone days"
                  type="number"
                  min={1}
                  value={m.days}
                  readOnly={!editable}
                  onChange={(e) =>
                    update({
                      milestones: proposal.milestones.map((x) =>
                        x.id === m.id ? { ...x, days: e.target.value } : x,
                      ),
                    })
                  }
                />
                <span>days</span>
                {editable && (
                  <Button
                    small
                    onClick={() =>
                      update({
                        milestones: proposal.milestones.filter(
                          (x) => x.id !== m.id,
                        ),
                      })
                    }
                  >
                    ×
                  </Button>
                )}
              </div>
            ))}
          </section>
          <section className="panel proposal-card">
            <details open={agreement || undefined}>
              <summary>
                <strong className="icon-heading">
                  <Handshake size={19} /> Agreement terms <Pill>{proposal.status}</Pill>
                </strong>
                <span className="terms-link">Review terms ›</span>
              </summary>
              <div className="stack">
                <Field label="Risks and dependencies">
                  <textarea
                    value={proposal.risks}
                    readOnly={!editable}
                    onChange={(e) => update({ risks: e.target.value })}
                  />
                </Field>
                <Field label="Payment, revisions and deliverables">
                  <textarea
                    value={proposal.terms}
                    readOnly={!editable}
                    onChange={(e) => update({ terms: e.target.value })}
                  />
                </Field>
              </div>
            </details>{proposal.terms && <p className="terms-summary">{proposal.terms}</p>}
          </section>
          {proposal.feedback && (
            <section className="panel proposal-card">
              <h2 className="icon-heading">
                <MessageCircle size={19} /> Client feedback
              </h2>
              <p>{proposal.feedback}</p>
            </section>
          )}
          {!developer && proposal.status === "shared" && (
            <section className="panel proposal-card">
              <Field label="Request changes">
                <textarea
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                />
              </Field>
              <div className="row wrap">
                <Button
                  disabled={!feedback.trim()}
                  onClick={() =>
                    controller.updateProject((c) => ({
                      ...c,
                      proposal: {
                        ...proposal,
                        feedback: feedback.trim(),
                        status: "draft",
                      },
                    }))
                  }
                >
                  Request changes
                </Button>
                <Button
                  primary
                  disabled={open > 0 || !project.approved}
                  onClick={() =>
                    controller.updateProject((c) => ({
                      ...c,
                      proposal: { ...proposal, status: "accepted" },
                    }))
                  }
                >
                  Accept proposal
                </Button>
              </div>
            </section>
          )}
          {proposal.status === "accepted" && (
            <section className="panel proposal-card">
              <Pill kind="done">Accepted in this workspace</Pill>
            </section>
          )}
          {developer && (!project.sentToDeveloper || open > 0) && (
            <p className="small muted">
              The client must approve scope and resolve outstanding questions
              before the proposal can be shared.
            </p>
          )}
          {developer && !proposalReady(proposal) && (
            <p className="small muted">
              Complete scope, estimate, stack, milestones and terms before
              sharing.
            </p>
          )}
        </div>
      </div>
      <aside className="studio-right">
        <section className="panel studio-panel">
          <h2 className="icon-heading">
            <UserRound size={19} /> Client details
          </h2>
          <div className="client-profile">
            <span className="client-avatar">
              {client.name.trim().charAt(0).toUpperCase() || "?"}
            </span>
            <div>
              <strong>{client.name || "Client name not provided"}</strong>
              <div className="small muted">
                {client.organization || "Organization not provided"}
              </div>
            </div>
          </div>
          {(
            [
              ["email", "Email"],
              ["goal", "Project goal"],
              ["budget", "Budget expectation"],
              ["deadline", "Preferred deadline"],
            ] as const
          ).map(([key, label]) => (
            <div className="client-info" key={key}>
              <strong>{label}</strong>
              <span>{client[key] || "To confirm"}</span>
            </div>
          ))}
          <Button onClick={() => setShowDetails((v) => !v)}>
            <UserRound size={17}/>{showDetails ? "Close client profile" : "View client profile"}
          </Button>
          {showDetails && (
            <div className="stack">
              <strong>Original request</strong>
              <p>{project.raw || "Not provided"}</p>
            </div>
          )}
        </section>
        <section className="panel studio-panel">
          <h2 className="icon-heading">
            <Monitor size={19} /> Client design
          </h2>
          {page && <>
          <div className="preview-picker">
             <select aria-label="Client design page" value={page.id} onChange={event=>{
               const id=event.target.value;
               controller.updateProject(current=>switchPage(current,id));
             }}>{pages.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select>
             <span className="small muted">{pages.length} {project.pageScopeConfirmed?"confirmed":"proposed"} {pages.length===1?"page":"pages"}</span>
          </div>
          <div className="proposal-thumbnail">
           {page.blocks.length ? <CanvasViewport device="desktop" thumbnail pageId={page.id}>
            <DesignCanvas title={project.title} blocks={page.blocks}/>
           </CanvasViewport>:<p className="small muted">No sections on this page yet.</p>}
          </div>
          </>}
          <Button onClick={() => navigate("studio")}><ExternalLink size={17}/>Open design</Button>
        </section>
      </aside>
    </div>
  );
}
