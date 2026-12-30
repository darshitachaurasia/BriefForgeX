import { useState, useEffect, lazy, Suspense } from "react";
import {
  FileText,
  MessageCircle,
  Layers3,
  ClipboardCheck,
  FolderOpen,
  ListChecks,
  Handshake,
  Bell,
  Check,
  ChevronDown,
  Menu,
  Moon,
  Sun,
  Plus,
  UsersRound,
  Inbox,
  Monitor,
  Flag,
  Scale,
  FileCheck2,
  Code2,
  House,
  Clock3,
  BookOpen,
  Workflow,
  ArrowLeft,
} from "lucide-react";
import type { ReactNode } from "react";
import type { BriefProject } from "@/features/brief/types";
import {
  defaultWorkspaceRoute,
  hasProject,
  shouldShowProjectNavigation,
} from "@/features/brief/workspace";
import "./tour.css";
import { CircleHelp } from "lucide-react";
const StudioTour = lazy(() => import("./StudioTour"));
const viewed = new Set<string>();
import type { SyncStatus } from "@/store/brief-store";

const clientNav = [
  ["brief", FileText, "Project brief"],
  ["questions", MessageCircle, "Client questions"],
  ["scope", Layers3, "Page scope"],
  ["studio", Monitor, "Design"],
  ["review", ClipboardCheck, "Review & export"],
] as const;
const devNav = [
  ["projects", Inbox, "Incoming projects"],
  ["requirements", ListChecks, "Requirements"],
  ["studio", Monitor, "Client design"],
  ["questions", MessageCircle, "Questions"],
  ["technical", Layers3, "Project proposal"],
  ["plan", Workflow, "Technical plan"],
  ["handoff", Flag, "Final handoff"],
] as const;
export interface BriefShellProps {
  route: string;
  project: BriefProject;
  mobileOpen: boolean;
  onMenu: () => void;
  onNavigate: (route: string) => void;
  onToggleTheme: () => void;
  onRoleChange: (role: BriefProject["role"]) => void;
  syncStatus: SyncStatus;
  children: ReactNode;
  pageHeader?: ReactNode;
  sidebarPanel?: ReactNode;
}
export function BriefShell({
  route,
  project,
  mobileOpen,
  onMenu,
  onNavigate,
  onToggleTheme,
  onRoleChange,
  syncStatus,
  children,
  pageHeader,
  sidebarPanel,
}: BriefShellProps) {
  const [menu, setMenu] = useState(false);
  const key = "bfx.tour.v1." + project.role;
  const [tour, setTour] = useState(false);
  const ready = route !== "welcome" && route !== "loading";
  useEffect(() => {
    if (!ready || viewed.has(key)) return;
    try {
      if (localStorage.getItem(key) === "1") return;
    } catch {
      // If storage is blocked, the in-memory set still tracks this session.
    }
    setTour(true);
  }, [ready, key]);
  function finish() {
    viewed.add(key);
    try {
      localStorage.setItem(key, "1");
    } catch {
      // The tour can still close without persistent storage.
    }
    setTour(false);
  }
  const welcome = route === "welcome";
  const intake = route === "intake";
  const open = project.questions.filter((q) => !q.answer.trim()).length;
  const hasActiveProject = hasProject(project);
  const showProjectNavigation = shouldShowProjectNavigation(route, project);
  const nav = intake
    ? []
    : project.role === "client"
      ? showProjectNavigation
        ? clientNav
        : []
      : devNav;
  const saved =
    syncStatus === "synced"
      ? "Synced"
      : syncStatus === "saved"
        ? "Saved locally"
        : syncStatus === "offline"
          ? "Storage unavailable"
          : syncStatus === "recovered"
            ? "Recovered locally"
            : syncStatus === "idle"
              ? "Guest workspace"
              : "Saving…";
  const steps = [
    hasActiveProject,
    project.requirements.every((r) => r.kind === "confirmed") && open === 0,
    project.pageScopeConfirmed,
    project.approved,
  ];
  const completed = steps.filter(Boolean).length;
  const status = project.approved
    ? "Approved"
    : open
      ? "Needs clarification"
      : "Draft";
  return (
    <>
      {ready && tour && (
        <Suspense fallback={null}>
          <StudioTour key={key} role={project.role} finish={finish} />
        </Suspense>
      )}
      <header className="topbar approved-topbar">
        <div className="row topbar-left">
          {!welcome && (
            <button
              className="btn icon mobile-toggle"
              onClick={onMenu}
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
          )}
          <a className="brand" href="#welcome">
            <span className="mark">BF</span>BriefForgeX
          </a>
          {!welcome && showProjectNavigation && (
            <div className="project-switch">
              <button
                onClick={() => setMenu((v) => !v)}
                className="project-title-button"
                aria-expanded={menu}
              >
                {project.title || "Your project"} <ChevronDown size={14} />
              </button>
              {menu && (
                <div className="project-dropdown panel">
                  {[
                    ["projects", "Projects"],
                    ["intake", "New request"],
                    ["history", "Revision history"],
                    ["architecture", "Studio guide"],
                    ["welcome", "Change workspace"],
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
                  <UsersRound size={16} /> <span>Client Studio</span>
                </button>
                <button
                  className={project.role === "developer" ? "active" : ""}
                  onClick={() => onRoleChange("developer")}
                >
                  <Code2 size={16} /> <span>Developer Studio</span>
                </button>
              </div>
              <button
                className="take-tour"
                aria-label="Take tour"
                onClick={() => setTour(true)}
              >
                <CircleHelp size={18} />
                <span>Take tour</span>
              </button>
              {showProjectNavigation && (
                <button
                  className="header-questions"
                  onClick={() => onNavigate("questions")}
                  aria-label={`${open} unanswered questions`}
                >
                  <Bell size={20} />
                  {open > 0 && <span>{open}</span>}
                </button>
              )}
              <span className="header-save" role="status">
                <Check size={16} /> {saved}
              </span>
            </>
          )}
          <button
            className="theme-toggle"
            onClick={onToggleTheme}
            aria-label="Toggle color theme"
          >
            {project.theme === "light" ? <Moon size={19} /> : <Sun size={19} />}
          </button>
        </div>
      </header>
      {welcome ? (
        children
      ) : (
        <div
          data-screen={route}
          className={`layout approved-layout${pageHeader ? " layout-with-heading" : ""}`}
        >
          {pageHeader && (
            <div className="workspace-page-heading">{pageHeader}</div>
          )}
          <div
            className={`mobile-overlay ${mobileOpen ? "open" : ""}`}
            onClick={onMenu}
          />
          <nav
            key={intake ? "intake" : "workspace"}
            className={`sidebar approved-sidebar ${mobileOpen ? "open" : ""}`}
            aria-label="Workspace navigation"
          >
            {project.role === "client" && (
              <div className="panel sidebar-card client-project-nav">
                <button
                  type="button"
                  className="btn primary new-project-button"
                  aria-current={intake ? "page" : undefined}
                  onClick={() => onNavigate("intake")}
                >
                  <Plus size={18} /> New project
                </button>
                <button
                  type="button"
                  className={`navitem ${route === "projects" ? "active" : ""}`}
                  onClick={() => onNavigate("projects")}
                >
                  <span className="navicon" aria-hidden="true">
                    <FolderOpen size={18} />
                  </span>{" "}
                  My projects
                </button>
              </div>
            )}
            {intake && hasActiveProject && (
              <div className="panel sidebar-card intake-resume">
                <button
                  type="button"
                  className="navitem intake-resume-button"
                  onClick={() => onNavigate(defaultWorkspaceRoute(project))}
                  title={project.title}
                >
                  <ArrowLeft size={18} aria-hidden="true" />
                  <span>
                    <strong>Back to current project</strong>
                    <small>{project.title}</small>
                  </span>
                </button>
              </div>
            )}
            {nav.length > 0 && (
              <div className="panel sidebar-card side-group">
                <div className="studio-nav-title">Workspace</div>
                {nav.map(([screen, Icon, label]) => (
                  <button
                    key={screen}
                    type="button"
                    disabled={
                      !hasActiveProject &&
                      screen !== "projects" &&
                      screen !== "technical"
                    }
                    aria-current={route === screen ? "page" : undefined}
                    className={`navitem ${route === screen ? "active" : ""}`}
                    onClick={() => onNavigate(screen)}
                  >
                    <span className="navicon" aria-hidden="true">
                      <Icon size={18} strokeWidth={1.8} />
                    </span>
                    {label}
                    {screen === "questions" && open > 0 && (
                      <span className="question-count">{open}</span>
                    )}
                  </button>
                ))}
                {project.role === "client" && hasActiveProject && (
                  <button
                    className={`navitem ${route === "technical" ? "active" : ""}`}
                    onClick={() => onNavigate("technical")}
                  >
                    <span className="navicon" aria-hidden="true">
                      <Handshake size={18} strokeWidth={1.8} />
                    </span>{" "}
                    Developer proposal
                  </button>
                )}
              </div>
            )}
            {showProjectNavigation && (
              <div className="panel sidebar-card side-group studio-tools">
                <button
                  className={route === "history" ? "navitem active" : "navitem"}
                  onClick={() => onNavigate("history")}
                >
                  <Clock3 size={18} />
                  Revision history
                </button>
                <button
                  className={
                    route === "architecture" ? "navitem active" : "navitem"
                  }
                  onClick={() => onNavigate("architecture")}
                >
                  <BookOpen size={18} />
                  Studio guide
                </button>
              </div>
            )}
            {showProjectNavigation ? (
              <div className="panel sidebar-card project-mini">
                <strong className="icon-heading">
                  <ListChecks size={17} />
                  Brief progress
                </strong>
                <div className="review-meter" aria-hidden="true">
                  {steps.map((_, i) => (
                    <span key={i} className={i < completed ? "complete" : ""} />
                  ))}
                </div>
                <span className="small muted">
                  {completed} of 4 steps complete
                </span>
                {project.role === "developer" ? (
                  <>
                    <button
                      className="summary-link"
                      aria-label="Project brief"
                      onClick={() => onNavigate("brief")}
                    >
                      <FileCheck2 size={17} />
                      {project.sentToDeveloper
                        ? "Client brief received"
                        : "Client brief draft"}
                    </button>
                    <button
                      className="summary-link"
                      onClick={() => onNavigate("questions")}
                    >
                      <Scale size={17} />
                      {open} open decisions
                    </button>
                  </>
                ) : (
                  <span className="small muted">
                    {open
                      ? "Confirm the requirements and answer the open questions."
                      : status}
                  </span>
                )}
              </div>
            ) : null}
            {!hasActiveProject && project.role === "developer" && !intake && (
              <div className="panel sidebar-card project-mini">
                <strong>Project summary</strong>
                <span className="small muted">No client brief selected</span>
                <button
                  className="summary-link"
                  onClick={() => onNavigate("projects")}
                >
                  <Inbox size={17} />
                  Browse incoming projects
                </button>
              </div>
            )}
            {sidebarPanel}
            {!showProjectNavigation && (
              <div className="panel sidebar-card sidebar-utility">
                <button
                  className="navitem"
                  onClick={() => onNavigate("welcome")}
                >
                  <span className="navicon">
                    <House size={18} />
                  </span>{" "}
                  Change workspace
                </button>
                <button
                  className="navitem"
                  onClick={() => onNavigate("architecture")}
                >
                  <BookOpen size={18} /> Studio guide
                </button>
              </div>
            )}
          </nav>
          <main
            className={`main ${["studio", "technical"].includes(route) ? "studio-main" : ""}`}
          >
            {children}
          </main>
        </div>
      )}
    </>
  );
}
