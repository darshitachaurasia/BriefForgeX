import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BriefForgePage } from "@/pages/BriefForgePage";
import "@/styles.css";
import "@/features/editor/studio.css";
const root = document.getElementById("root");
if (!root) throw new Error("Missing application root");
createRoot(root).render(
  <StrictMode>
    <BriefForgePage />
  </StrictMode>,
);
