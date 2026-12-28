import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BriefForgePage } from "@/pages/BriefForgePage";
import "@fontsource-variable/instrument-sans";
import "@fontsource-variable/jost";
import "@/styles.css";
import "@/features/editor/studio.css";
import "@/workspace.css";
const root = document.getElementById("root");
if (!root) throw new Error("Missing application root");
createRoot(root).render(
  <StrictMode>
    <BriefForgePage />
  </StrictMode>,
);
