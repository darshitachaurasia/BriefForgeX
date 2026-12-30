import { useState } from "react";
import { PanelsTopLeft, UserRound, Plus, Eye } from "lucide-react";
import {
  Button,
  Field,
  PageHeading,
  Pill,
} from "@/components/common/BriefPrimitives";
import type { useBriefProject } from "@/features/brief/hooks/use-brief-project";
import { addPage, allPages, switchPage } from "./studio-model";
import { emptyClientDetails } from "@/features/proposal/proposal-model";

type Controller = ReturnType<typeof useBriefProject>;
export function PageScope({
  controller,
  navigate,
}: {
  controller: Controller;
  navigate: (route: string) => void;
}) {
  const { project } = controller;
  const [name, setName] = useState("");
  const pages = allPages(project);
  const client = project.clientDetails ?? emptyClientDetails;
  const isClient = project.role === "client";
  return (
    <>
      <PageHeading
        label={project.title}
        title="Page scope"
        description=""
        actions={
          <>
            {isClient && (
              <Button
                onClick={() => document.getElementById("page-name")?.focus()}
              >
                <Plus size={16} />
                Add page
              </Button>
            )}
            <Button primary onClick={() => navigate("studio")}>
              <Eye size={17} />
              Open design
            </Button>
          </>
        }
      />
      <div className="overview-grid">
        <div className="stack">
          <section className="panel">
            <div className="panel-head">
              <h2 className="icon-heading">
                <PanelsTopLeft size={19} /> Proposed pages
              </h2>
              <Pill kind={project.pageScopeConfirmed ? "done" : "open"}>
                {project.pageScopeConfirmed
                  ? "Confirmed"
                  : `${pages.length} proposed`}
              </Pill>
            </div>
            <div className="panel-body stack">
              {pages.map((page) => (
                <div className="row wrap" key={page.id}>
                  <input
                    aria-label="Page name"
                    className="scope-page-name"
                    readOnly={!isClient}
                    value={page.name}
                    onChange={(event) =>
                      controller.commitProject(
                        "Page renamed",
                        event.target.value,
                        (current) => ({
                          ...current,
                          designPages: allPages(current).map((p) =>
                            p.id === page.id
                              ? { ...p, name: event.target.value }
                              : p,
                          ),
                          pageScopeConfirmed: false,
                        }),
                      )
                    }
                  />
                  <Button
                    small
                    onClick={() => {
                      controller.updateProject((c) => switchPage(c, page.id));
                      navigate("studio");
                    }}
                  >
                    Design
                  </Button>
                  {isClient && (
                    <Button
                      small
                      danger
                      onClick={() => {
                        controller.commitProject(
                          "Page removed",
                          page.name,
                          (current) => {
                            const remaining = allPages(current).filter(
                              (p) => p.id !== page.id,
                            );
                            const next =
                              remaining.find(
                                (p) => p.id === current.activePageId,
                              ) ?? remaining[0];
                            return {
                              ...current,
                              designPages: remaining,
                              activePageId: next?.id,
                              blocks: next?.blocks ?? [],
                              selected: next?.blocks[0]?.id ?? "",
                              pageScopeConfirmed: false,
                            };
                          },
                        );
                      }}
                    >
                      Remove
                    </Button>
                  )}
                </div>
              ))}
              {isClient && (
                <>
                  <form
                    className="row"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (name.trim()) {
                        controller.commitProject("Page added", name, (c) =>
                          addPage(c, name),
                        );
                        setName("");
                      }
                    }}
                  >
                    <Field label="New page">
                      <input
                        id="page-name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        maxLength={80}
                        placeholder="e.g. Contact"
                      />
                    </Field>
                    <Button type="submit">
                      <Plus size={17} /> Add page
                    </Button>
                  </form>
                  <Button
                    primary
                    disabled={
                      !pages.length ||
                      pages.some((p) => !p.name.trim()) ||
                      !!project.pageScopeConfirmed
                    }
                    onClick={() =>
                      controller.commitProject(
                        "Page scope confirmed",
                        `${pages.length} pages confirmed by client`,
                        (c) => ({ ...c, pageScopeConfirmed: true }),
                      )
                    }
                  >
                    {project.pageScopeConfirmed
                      ? "Page scope confirmed"
                      : "Confirm page scope"}
                  </Button>
                </>
              )}
            </div>
          </section>
          <section className="panel">
            <div className="panel-head">
              <h2>Page decisions</h2>
            </div>
            <div className="panel-body stack">
              <p>
                {project.pageScopeConfirmed
                  ? "Page scope confirmed."
                  : "Review the proposed pages and their navigation before confirming the scope."}
              </p>
            </div>
          </section>
        </div>
        <aside className="stack">
          <section className="panel">
            <div className="panel-head">
              <h2>Suggested navigation</h2>
            </div>
            <div className="panel-body stack">
              {pages.map((page, i) => (
                <button
                  className="path-button"
                  key={page.id}
                  onClick={() => {
                    controller.updateProject((c) => switchPage(c, page.id));
                    navigate("studio");
                  }}
                >
                  <span>
                    {String(i + 1).padStart(2, "0")}
                    {"\u3000"}
                    {page.name || "Untitled"}
                  </span>
                  <Eye size={16} />
                </button>
              ))}
            </div>
          </section>
          <section className="panel">
            <div className="panel-head">
              <h2>Original request</h2>
            </div>
            <p className="panel-body">{project.raw}</p>
          </section>
          <details className="panel scope-disclosure">
            <summary>Client details</summary>
            <div className="panel-head">
              <h2 className="icon-heading">
                <UserRound size={19} /> Client details
              </h2>
            </div>
            <div className="panel-body stack">
              {(
                [
                  ["name", "Name"],
                  ["organization", "Organization"],
                  ["email", "Email"],
                  ["goal", "Project goal"],
                  ["budget", "Budget expectation"],
                  ["deadline", "Preferred deadline"],
                ] as const
              ).map(([key, label]) => (
                <Field key={key} label={label}>
                  <input
                    value={client[key]}
                    type={key === "email" ? "email" : "text"}
                    readOnly={!isClient}
                    onChange={(e) =>
                      controller.commitProject(
                        "Client details updated",
                        label,
                        (c) => ({
                          ...c,
                          clientDetails: {
                            ...(c.clientDetails ?? emptyClientDetails),
                            [key]: e.target.value,
                          },
                        }),
                      )
                    }
                  />
                </Field>
              ))}
            </div>
          </details>
        </aside>
      </div>
    </>
  );
}
