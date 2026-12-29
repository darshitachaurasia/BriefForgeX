import type { BriefScreenProps } from "../hooks/use-brief-project";
import {
  ArrowRight,
  UsersRound,
  Code2,
  FileText,
  MessageCircle,
  PanelsTopLeft,
  ClipboardCheck,
  ShieldCheck,
} from "lucide-react";
import { defaultWorkspaceRoute } from "@/features/brief/workspace";
export function BriefWelcome({ controller, navigate }: BriefScreenProps) {
  function enter(role: "client" | "developer") {
    controller.setRole(role);
    navigate(
      defaultWorkspaceRoute({
        ...controller.project,
        role,
        roleChosen: true,
      }),
    );
  }
  return (
    <main className="role-welcome">
      <header className="welcome-title">
        <h1>Welcome to BriefForgeX</h1>
        <p className="muted">
          From a project idea to a clear, agreed plan. Choose your workspace to
          get started.
        </p>
      </header>
      <div className="role-cards">
        <button className="role-choice panel" onClick={() => enter("client")}>
          <span className="role-choice-icon">
            <UsersRound size={30} strokeWidth={1.7} />
          </span>
          <h2>I'm a client</h2>
          <p className="muted">
            Describe what you want to build and shape it before handing it to a
            developer.
          </p>
          <ul className="role-task-list">
            <li>
              <FileText size={19} /> Create a project brief
            </li>
            <li>
              <MessageCircle size={19} /> Answer important questions
            </li>
            <li>
              <PanelsTopLeft size={19} /> Edit your website design
            </li>
          </ul>
          <span className="role-choice-action primary-choice">
            Open Client Studio <ArrowRight size={19} />
          </span>
        </button>
        <button
          className="role-choice panel"
          onClick={() => enter("developer")}
        >
          <span className="role-choice-icon">
            <Code2 size={30} strokeWidth={1.7} />
          </span>
          <h2>I'm a developer</h2>
          <p className="muted">
            Review a client's brief, work through technical details and prepare
            a proposal.
          </p>
          <ul className="role-task-list">
            <li>
              <ClipboardCheck size={19} /> Review client requirements
            </li>
            <li>
              <MessageCircle size={19} /> Ask technical questions
            </li>
            <li>
              <FileText size={19} /> Share a plan and estimate
            </li>
          </ul>
          <span className="role-choice-action">
            Open Developer Studio <ArrowRight size={19} />
          </span>
        </button>
      </div>
      <div className="welcome-note">
        <ShieldCheck size={19} /> Guest workspace · your drafts are saved on
        this device. You can switch roles anytime.
      </div>
    </main>
  );
}
