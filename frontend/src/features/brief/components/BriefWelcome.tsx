import { Button, Pill } from "@/components/common/BriefPrimitives";
import type { BriefScreenProps } from "../hooks/use-brief-project";
export function BriefWelcome({ controller, navigate }: BriefScreenProps) {
  function enter(role: "client" | "developer") {
    controller.setRole(role);
    navigate("projects");
  }
  return (
    <main className="welcome">
      <div className="eyebrow muted">BriefForgeX / Guest workspace</div>
      <div className="welcome-grid">
        <div className="stack gap24">
          <div>
            <h1>
              Make the brief
              <br />
              <em>build-ready.</em>
            </h1>
            <p className="intro">
              Turn a vague request into a clear project brief. Clarify what
              matters, shape the design together and agree on what gets built.
            </p>
          </div>
          <div className="roles">
            <div className="label muted">Explore your workspace</div>
            <button className="rolecard" onClick={() => enter("client")}>
              <span className="role-ico">▧</span>
              <span className="text">
                <strong>Client Studio</strong>
                <br />
                <span className="small muted">
                  Submit a request, answer questions and design visually.
                </span>
              </span>
              <span className="strong">›</span>
            </button>
            <button className="rolecard" onClick={() => enter("developer")}>
              <span className="role-ico">⌘</span>
              <span className="text">
                <strong>Developer Studio</strong>
                <br />
                <span className="small muted">
                  Inspect evidence, draft technical scope and resolve blockers.
                </span>
              </span>
              <span className="strong">›</span>
            </button>
          </div>
          <div className="row wrap">
            <span className="small muted">
              Guest workspace · your draft stays on this device
            </span>
            <Button small onClick={() => navigate("intake")}>
              Start a request
            </Button>
          </div>
        </div>
        <div className="hero-art">
          <div className="eyebrow" style={{ opacity: 0.8 }}>
            Brief workflow
          </div>
          <div className="quote-art">
            “Make each decision clear, traceable and ready to build.”
          </div>
          <div className="mini-rule" />
          <div className="art-row">
            <div className="art-card">
              <span className="eyebrow">Confirmed</span>
              <h2>Requirements stay traceable</h2>
              <span className="small">Linked to the original request</span>
            </div>
            <div className="art-card open-art">
              <span className="eyebrow accent">Needs clarity</span>
              <h2>Missing decisions surface</h2>
              <span className="small">Ask before implementation.</span>
            </div>
          </div>
          <div className="art-card">
            <div className="row between">
              <h3>Project brief</h3>
              <Pill>Draft</Pill>
            </div>
            <p className="small">
              Visual design + technical requirements + client decisions
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
