import type { ReactNode } from "react";
import { Button, Pill } from "@/components/common/BriefPrimitives";
import type { BriefProject } from "@/features/brief/types";

const names: Record<string, string> = {
  welcome: "Welcome",
  projects: "Projects",
  intake: "New request",
  brief: "Brief overview",
  questions: "Clarifications",
  studio: "Client Studio",
  review: "Scope approval",
  requirements: "Requirements",
  technical: "Technical plan",
  handoff: "Shared brief",
  history: "Revision history",
  architecture: "Workspace guide",
};

const icons: Record<string, string> = {
  projects: "▦",
  intake: "＋",
  brief: "▤",
  questions: "?",
  studio: "▧",
  review: "✓",
  requirements: "☷",
  technical: "⌘",
  handoff: "⇩",
  history: "◷",
  architecture: "◇",
};

export interface BriefShellProps {
  route: string;
  project: BriefProject;
  mobileOpen: boolean;
  onMenu: () => void;
  onNavigate: (route: string) => void;
  onToggleTheme: () => void;
  onRoleChange: (role: BriefProject["role"]) => void;
  children: ReactNode;
}

export function BriefShell({
  route,
  project,
  mobileOpen,
  onMenu,
  onNavigate,
  onToggleTheme,
  onRoleChange,
  children,
}: BriefShellProps) {
  const welcome = route === "welcome";
  const status = !project.analysis
    ? "No active brief"
    : project.approved
      ? "Approved"
      : project.questions.filter((question) => !question.answer.trim()).length
        ? "Needs clarification"
        : "Ready for review";

  function navItem(screen: string) {
    return (
      <button
        type="button"
        className={`navitem ${route === screen ? "active" : ""}`}
        onClick={() => onNavigate(screen)}
      >
        <span className="navicon" aria-hidden="true">
          {icons[screen]}
        </span>
        {names[screen]}
      </button>
    );
  }

  const topbar = (
    <header className="topbar">
      <div className="row">
        {!welcome && (
          <button
            type="button"
            className="btn icon mobile-toggle"
            onClick={onMenu}
            aria-label="Open menu"
          >
            ☰
          </button>
        )}
        <a className="brand" href="#welcome">
          <span className="mark">BFX</span>
          <span className="brand-name">BriefForgeX</span>
        </a>
        <Pill>Guest</Pill>
      </div>
      <div className="navtools">
        {!welcome && (
          <select
            className="rolepick"
            aria-label="Studio role"
            value={project.role}
            onChange={(event) =>
              onRoleChange(event.target.value as BriefProject["role"])
            }
          >
            <option value="client">Client</option>
            <option value="developer">Developer</option>
          </select>
        )}
        <Button
          small
          extraClassName="desktop-only"
          onClick={() => onNavigate("architecture")}
        >
          Workspace guide
        </Button>
        <Button small onClick={onToggleTheme}>
          {project.theme === "light" ? "Dark" : "Light"}
        </Button>
      </div>
    </header>
  );

  if (welcome)
    return (
      <>
        {topbar}
        {children}
      </>
    );

  return (
    <>
      {topbar}
      <div className="layout">
        <div
          className={`mobile-overlay ${mobileOpen ? "open" : ""}`}
          onClick={onMenu}
        />
        <nav
          className={`sidebar ${mobileOpen ? "open" : ""}`}
          aria-label="Workspace navigation"
        >
          <div className="side-group">
            <div className="side-title">Workspace</div>
            {navItem("projects")}
            {navItem("intake")}
            {navItem("brief")}
          </div>
          <div className="side-group">
            <div className="side-title">
              {project.role === "client"
                ? "Client journey"
                : "Developer journey"}
            </div>
            {project.role === "client" ? (
              <>
                {navItem("questions")}
                {navItem("requirements")}
                {navItem("studio")}
                {navItem("review")}
              </>
            ) : (
              <>
                {navItem("requirements")}
                {navItem("technical")}
                {navItem("studio")}
                {navItem("review")}
                {navItem("questions")}
              </>
            )}
          </div>
          <div className="side-group">
            <div className="side-title">Shared</div>
            {navItem("handoff")}
            {navItem("history")}
            {navItem("architecture")}
          </div>
          <div className="sidefoot project-mini">
            <span className="eyebrow muted">Active project</span>
            <strong>{project.title}</strong>
            <span className="small muted">
              Revision {project.revision} · {status}
            </span>
          </div>
        </nav>
        <main className="main">{children}</main>
      </div>
    </>
  );
}
