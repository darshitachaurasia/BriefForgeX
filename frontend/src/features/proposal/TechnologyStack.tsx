import { useRef, useState } from "react";
import { Code2, Database, Braces, Pencil, Plus, X } from "lucide-react";
import { Button } from "@/components/common/BriefPrimitives";
import type { ProjectProposal } from "@/features/brief/types";
import { parseStack, suggestTechnologies } from "./proposal-model";
import "./technology-stack.css";

export function TechnologyStack({
  editable,
  proposal,
  onChange,
}: {
  editable: boolean;
  proposal: ProjectProposal;
  onChange: (stack: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const names = parseStack(proposal.stack);
  const expanded = editable && (editing || !names.length);
  const suggestions = suggestTechnologies(names, query);
  const merged = parseStack([proposal.stack, query].join(","));
  const canAdd = merged.length > names.length;
  function add(value: string) {
    const next = parseStack([proposal.stack, value].join(","));
    if (next.length > names.length) onChange(next.join(", "));
    setQuery("");
    setEditing(true);
    input.current?.focus();
  }
  return (
    <section className="panel proposal-card">
      <div className="row">
        <h2 className="icon-heading">
          <Code2 size={19} /> Technology stack
        </h2>

        {editable && names.length > 0 && (
          <button
            className="edit-section"
            onClick={() => {
              if (expanded && query.trim()) add(query);
              setEditing(!expanded);
            }}
          >
            <Pencil size={15} />
            {expanded ? "Done" : "Edit"}
          </button>
        )}
      </div>
      {names.length > 0 ? (
        <div className="row wrap tech-chips">
          {names.map((name) => (
            <span key={name}>
              {/sql|mongo|redis|firebase|supabase/i.test(name) ? (
                <Database size={19} />
              ) : (
                <Braces size={19} />
              )}
              {name}
              {expanded && (
                <button
                  type="button"
                  aria-label={"Remove " + name}
                  onClick={() =>
                    onChange(names.filter((item) => item !== name).join(", "))
                  }
                >
                  <X size={14} />
                </button>
              )}
            </span>
          ))}
        </div>
      ) : (
        !editable && <p>No technologies proposed yet.</p>
      )}
      {expanded && (
        <div className="technology-picker">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (canAdd) add(query);
            }}
          >
            <input
              ref={input}
              aria-label="Technologies"
              placeholder="Search or type a technology"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onPaste={(event) => {
                const text = event.clipboardData.getData("text");
                if (/[,;\n]/.test(text)) {
                  event.preventDefault();
                  add(text);
                }
              }}
              onKeyDown={(event) => {
                if (event.nativeEvent.isComposing) return;
                if (event.key === "Escape") setQuery("");
                if (event.key === "," || event.key === ";") {
                  event.preventDefault();
                  if (query.trim()) add(query);
                }
              }}
            />
            <Button small primary disabled={!canAdd} type="submit">
              <Plus size={15} /> Add
            </Button>
          </form>
          <small>
            {query.trim() && !canAdd
              ? "Already in the stack."
              : "Press Enter to add a custom technology or paste a comma-separated list."}
          </small>
          {suggestions.length > 0 && (
            <div
              className="row wrap technology-options"
              role="group"
              aria-label="Suggested technologies"
            >
              {suggestions.map((name) => (
                <button type="button" key={name} onClick={() => add(name)}>
                  <Plus size={13} />
                  {name}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
