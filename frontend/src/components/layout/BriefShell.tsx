import { useState } from "react";
import type { ReactNode } from "react";
import type { BriefProject } from "@/features/brief/types";
import { hasProject } from "@/features/brief/workspace";
import { allPages } from "@/features/editor/studio-model";
import type { SyncStatus } from "@/store/brief-store";

const clientNav = [
  ["brief", "▤", "Project brief"],
  ["questions", "?", "Client questions"],
  ["scope", "▱", "Page scope"],
  ["studio", "▧", "Design"],
  ["review", "✓", "Review & export"],
] as const;
const devNav = [
  ["projects", "▦", "Incoming projects"],
  ["requirements", "☷", "Requirements"],
  ["studio", "▧", "Client design"],
  ["questions", "?", "Questions"],
  ["technical", "▤", "Project proposal"],
  ["agreement", "◇", "Agreement"],
  ["handoff", "⇩", "Final handoff"],
] as const;
export interface BriefShellProps {
  route: string;
  project: BriefProject;
  mobileOpen: boolean;
  onMenu: () => void;
  onNavigate: (route: string) => void;
  onToggleTheme: () => void;
  onRoleChange: (role: BriefProject["role"]) => void;
  onPageChange: (id: string) => void;
  syncStatus: SyncStatus;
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
  onPageChange,
  syncStatus,
  children,
}: BriefShellProps) {
  const [menu, setMenu] = useState(false);
  const welcome = route === "welcome";
  const open = project.questions.filter((q) => !q.answer.trim()).length;
  const pages = allPages(project);
  const hasActiveProject = hasProject(project);
  const nav =
    project.role === "client"
      ? hasActiveProject
        ? clientNav
        : []
      : hasActiveProject
        ? devNav
        : devNav.slice(0, 1);
  const saved =
    syncStatus === "synced"
      ? "Synced"
      : syncStatus === "saved"
        ? "Saved locally"
        : syncStatus === "offline"
          ? "Local only"
          : syncStatus === "recovered"
            ? "Recovered locally"
            : "Saving…";
  const status = project.approved
    ? "Approved"
    : open
      ? "Needs clarification"
      : "Draft";
  return (
    <>
      <header className="topbar approved-topbar">
        <div className="row topbar-left">
          {!welcome && (
            <button
              className="btn icon mobile-toggle"
              onClick={onMenu}
              aria-label="Open menu"
            >
              ☰
            </button>
          )}
          <a className="brand" href="#projects">
            <span className="mark">BF</span>BriefForgeX
          </a>
          {!welcome && (
            <div className="project-switch">
              <button
                onClick={() => setMenu((v) => !v)}
                className="project-title-button"
                aria-expanded={menu}
              >
                {project.title || "Your project"} ⌄
              </button>
              {menu && (
                <div className="project-dropdown panel">
                  {[
                    ["projects", "Projects"],
                    ["intake", "New request"],
                    ["history", "Revision history"],
                    ["architecture", "Product plan"],
                  ]
                    .filter(
                      ([r]) => r !== "intake" || project.role === "client",
                    )
                    .map(([r, label]) => (
                      <button
                        key={r}
                        onClick={() => {
                          onNavigate(r!);
                          setMenu(false);
                        }}
                      >
                        {label}
                      </button>
                    ))}
                </div>
              )}
            </div>
          )}
        </div>
        <div className="navtools">
          {!welcome && (
            <>
              <div className="role-toggle" aria-label="Preview studio">
                <button
                  className={project.role === "client" ? "active" : ""}
                  onClick={() => onRoleChange("client")}
                >
                  Client Studio
                </button>
                <button
                  className={project.role === "developer" ? "active" : ""}
                  onClick={() => onRoleChange("developer")}
                >
                  Developer Studio
                </button>
              </div>
              {hasActiveProject && (
                <button
                  className="header-questions"
                  onClick={() => onNavigate("questions")}
                  aria-label={`${open} unanswered questions`}
                >
                  ♧{open > 0 && <span>{open}</span>}
                </button>
              )}
              <span className="header-save" role="status">
                ✓ {saved}
              </span>
            </>
          )}
          <button
            className="theme-toggle"
            onClick={onToggleTheme}
            aria-label="Toggle color theme"
          >
            {project.theme === "light" ? "◐" : "☀"}
          </button>
        </div>
      </header>
      {welcome ? (
        children
      ) : (
        <div className="layout approved-layout">
          <div
            className={`mobile-overlay ${mobileOpen ? "open" : ""}`}
            onClick={onMenu}
          />
          <nav
            className={`sidebar approved-sidebar ${mobileOpen ? "open" : ""}`}
            aria-label="Workspace navigation"
          >
            {project.role === "client" && (
              <div className="panel sidebar-card client-project-nav">
                <button
                  type="button"
                  className="btn primary new-project-button"
                  onClick={() => onNavigate("intake")}
                >
                  ＋ New project
                </button>
                <button
                  type="button"
                  className={`navitem ${route === "projects" ? "active" : ""}`}
                  onClick={() => onNavigate("projects")}
                >
                  <span className="navicon" aria-hidden="true">
                    ▦
                  </span>{" "}
                  My projects
                </button>
              </div>
            )}
            {nav.length > 0 && (
              <div className="panel sidebar-card side-group">
                {nav.map(([screen, icon, label]) => (
                  <button
                    key={screen}
                    type="button"
                    className={`navitem ${route === screen ? "active" : ""}`}
                    onClick={() => onNavigate(screen)}
                  >
                    <span className="navicon" aria-hidden="true">
                      {icon}
                    </span>
                    {label}
                    {screen === "questions" && open > 0 && (
                      <span className="question-count">{open}</span>
                    )}
                  </button>
                ))}
                {project.role === "client" && hasActiveProject && (
                  <button
                    className={`navitem ${route === "agreement" ? "active" : ""}`}
                    onClick={() => onNavigate("agreement")}
                  >
                    <span className="navicon" aria-hidden="true">
                      ◇
                    </span>{" "}
                    Developer proposal
                  </button>
                )}
              </div>
            )}
            {project.role === "client" && route === "studio" ? (
              <div className="panel sidebar-card sidebar-pages">
                <div className="row between">
                  <strong>Proposed pages</strong>
                  <span className="small muted">{pages.length} drafts</span>
                </div>
                {pages.map((page) => (
                  <button
                    key={page.id}
                    className={`page-item ${page.id === (project.activePageId ?? pages[0]?.id) ? "active" : ""}`}
                    onClick={() => onPageChange(page.id)}
                  >
                    <span className="page-mini">
                      <i />
                      <b />
                      <i />
                    </span>
                    <span>
                      <strong>{page.name}</strong>
                      <small>
                        {project.pageScopeConfirmed ? "In scope" : "Draft"}
                      </small>
                    </span>
                  </button>
                ))}
                <button className="navitem" onClick={() => onNavigate("scope")}>
                  ＋ Add page
                </button>
                <p className="small muted">
                  {project.pageScopeConfirmed
                    ? "Page scope confirmed"
                    : "Page count not confirmed"}
                </p>
              </div>
            ) : hasActiveProject ? (
              <div className="panel sidebar-card project-mini">
                <strong>{project.title || "New project"}</strong>
                <span className="small muted">
                  {status} · {open} open decisions
                </span>
              </div>
            ) : null}
          </nav>
          <main
            className={`main ${["studio", "technical", "agreement"].includes(route) ? "studio-main" : ""}`}
          >
            {children}
          </main>
        </div>
      )}
    </>
  );
}
