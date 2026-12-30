import { useState } from "react";
import {
  AlignCenter,
  ChevronDown,
  Plus,
  Trash2,
  Type,
  Undo2,
} from "lucide-react";

export function ElementPractice() {
  const [stage, setStage] = useState<
    "start" | "palette" | "added" | "tools" | "styled" | "deleted"
  >("start");
  const tips = {
    start: "Select + Elements to open the menu.",
    palette: "Choose Text to add a section to the page.",
    added: "Your new section is selected. Open Advanced design tools.",
    tools: "Under Properties, choose Align center to move the text.",
    styled: "Nicely done. Try Delete section, or select Next to continue.",
    deleted: "The section is gone. Choose Undo to bring it back.",
  };
  const added = stage === "added" || stage === "tools" || stage === "styled";
  const tools = stage === "tools" || stage === "styled";
  return (
    <section
      className="element-practice"
      aria-label="Practice editing a sample page"
    >
      <p role="status">{tips[stage]}</p>
      <div>
        <button
          className="exercise-target"
          onClick={() => setStage("palette")}
          disabled={stage !== "start"}
        >
          <Plus size={16} /> Elements
        </button>
        {stage === "palette" && (
          <button className="exercise-target" onClick={() => setStage("added")}>
            <Type size={16} />
            Text
          </button>
        )}
        {stage === "styled" && (
          <button
            className="exercise-target"
            onClick={() => setStage("deleted")}
          >
            <Trash2 size={15} /> Delete section
          </button>
        )}
        {stage === "deleted" && (
          <button
            className="exercise-target"
            onClick={() => setStage("styled")}
          >
            <Undo2 size={16} /> Undo
          </button>
        )}
      </div>
      <article
        className={added ? "inserted" : ""}
        style={{ textAlign: stage === "styled" ? "center" : "left" }}
      >
        {added ? (
          <>
            <strong>About</strong>
            <br />
            Add a short description.
          </>
        ) : (
          "Your practice page"
        )}
      </article>
      {added && (
        <button
          className="exercise-target"
          aria-expanded={tools}
          onClick={() => setStage("tools")}
          disabled={tools}
        >
          <ChevronDown size={16} />
          Advanced design tools
        </button>
      )}
      {tools && (
        <div>
          <span>Properties · Alignment</span>
          <button
            className="exercise-target"
            aria-pressed={stage === "styled"}
            onClick={() => setStage("styled")}
          >
            <AlignCenter size={16} /> Align center
          </button>
        </div>
      )}
    </section>
  );
}
