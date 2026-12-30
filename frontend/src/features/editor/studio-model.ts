import type {
  BriefProject,
  CanvasBlock,
  DesignPage,
  BlockStyle,
  CanvasElement,
} from "@/features/brief/types";
import type { BriefAnalysis } from "@bfx/shared";

export const newId = () => globalThis.crypto.randomUUID();

export const defaultBlockStyle: BlockStyle = {
  fontFamily: "Inter",
  fontSize: 16,
  color: "",
  background: "",
  paddingX: 16,
  paddingY: 12,
  margin: 0,
  align: "left",
  width: 100,
  minHeight: 0,
  bold: false,
  italic: false,
  underline: false,
};

export function elementStyle(
  block: CanvasBlock,
  element: CanvasElement,
): BlockStyle {
  const card = element.startsWith("card-");
  const field = element === "field-name" || element === "field-email";
  const padding = card ? 12 : field ? 8 : 0;
  const base = {
    ...defaultBlockStyle,
    fontSize:
      element === "brand"
        ? 23
        : element === "field-note"
          ? 13
          : field
            ? 14
            : element === "title"
              ? block.type === "Hero"
                ? 58
                : 32
              : block.type === "Hero" &&
                  (element === "body" || element === "button")
                ? 22
                : 16,
    bold:
      element === "title" ||
      element === "button" ||
      element === "brand" ||
      element.startsWith("link-"),
    paddingX: element === "button" ? 24 : padding,
    paddingY: element === "button" ? 12 : padding,
    width: element === "block" || card || field ? 100 : 0,
  };
  return {
    ...base,
    ...(element.startsWith("feature-") ? block.elementStyles?.body : {}),
    ...(element === "block" ? block.style : block.elementStyles?.[element]),
  };
}

export function allPages(project: BriefProject): DesignPage[] {
  const saved =
    project.designPages ??
    (project.blocks.length
      ? [{ id: "home", name: "Home", blocks: project.blocks }]
      : []);
  const active = project.activePageId ?? saved[0]?.id;
  return saved.map((page) =>
    page.id === active ? { ...page, blocks: project.blocks } : page,
  );
}

export function activePage(pages: DesignPage[], id?: string) {
  return pages.find((page) => page.id === id) ?? pages[0];
}

export function switchPage(project: BriefProject, id: string): BriefProject {
  const pages = allPages(project);
  const next = pages.find((page) => page.id === id);
  if (!next) return project;
  return {
    ...project,
    designPages: pages,
    activePageId: id,
    blocks: next.blocks,
    selected: next.blocks[0]?.id ?? "",
  };
}

export function addPage(project: BriefProject, name: string): BriefProject {
  const clean = name.trim();
  if (!clean) return project;
  const page = { id: newId(), name: clean.slice(0, 80), blocks: [] };
  return {
    ...project,
    designPages: [...allPages(project), page],
    activePageId: page.id,
    blocks: [],
    selected: "",
    pageScopeConfirmed: false,
  };
}

export function reorderBlocks(
  blocks: CanvasBlock[],
  source: string,
  target: string,
): CanvasBlock[] {
  const from = blocks.findIndex((block) => block.id === source);
  const to = blocks.findIndex((block) => block.id === target);
  if (from < 0 || to < 0 || from === to) return blocks;
  const next = [...blocks];
  const [block] = next.splice(from, 1);
  if (!block) return blocks;
  next.splice(to, 0, block);
  return next;
}

/** Insert at an explicit boundary. A drop next to itself is a no-op. */
export function moveBlockAt(
  blocks: CanvasBlock[],
  source: string,
  target: string,
  edge: "before" | "after",
): CanvasBlock[] {
  const block = blocks.find((item) => item.id === source);
  if (!block || source === target || !blocks.some((item) => item.id === target))
    return blocks;
  const next = blocks.filter((item) => item.id !== source);
  const index = next.findIndex((item) => item.id === target);
  next.splice(index + (edge === "after" ? 1 : 0), 0, block);
  return next.every((item, i) => item === blocks[i]) ? blocks : next;
}

function makeBlock(
  type: CanvasBlock["type"],
  title: string,
  body = "",
  button = "",
): CanvasBlock {
  return { id: newId(), type, title, body, button };
}

/** These are editable layout suggestions, never evidence of customer approval. */
export function proposePages(analysis: BriefAnalysis): DesignPage[] {
  const text = analysis.originalRequest.toLowerCase();
  const event = /\bevents?\b/.test(text);
  const registration =
    /\b(register|registration|sign[ -]?up)\b/.test(text) &&
    !/\b(no|without|exclude|avoid|omit|do not include)\s+(?:user\s+)?(?:registration|sign[ -]?up|register)\b/.test(
      text,
    );
  const singlePage = /\b(?:one|single|1)[ -]page\b/.test(text);
  const pages: DesignPage[] = [
    {
      id: newId(),
      name: "Home",
      blocks: [
        makeBlock(
          "Hero",
          analysis.projectTitle,
          analysis.summary,
          registration ? "Register now" : "Learn more",
        ),
        makeBlock(
          "Features",
          event ? "What to expect" : "Explore the project",
          analysis.deliverables.slice(0, 3).join(" · "),
        ),
      ],
    },
  ];
  if (singlePage) return pages;
  if (event)
    pages.push({
      id: newId(),
      name: "Event details",
      blocks: [
        makeBlock(
          "Text",
          "Event details",
          "Date, location and schedule to confirm.",
        ),
      ],
    });
  if (registration)
    pages.push({
      id: newId(),
      name: "Registration",
      blocks: [
        makeBlock(
          "Form",
          "Registration",
          "Registration fields to confirm.",
          "Register",
        ),
      ],
    });
  // Suggest additional pages only when the analyzed scope mentions them.
  for (const value of analysis.deliverables) {
    const match = value.match(/^(.{1,55}?)\s+page\b/i);
    const name = match?.[1]?.trim();
    if (name && /^(home|landing)$/i.test(name)) continue;
    if (
      name &&
      !pages.some((page) => page.name.toLowerCase() === name.toLowerCase())
    ) {
      pages.push({
        id: newId(),
        name,
        blocks: [makeBlock("Text", name, "Content to confirm.")],
      });
    }
  }
  return pages;
}

export function spacingSides(
  style: BlockStyle,
  key: "paddingSides" | "marginSides",
): [number, number, number, number] {
  const { margin, paddingY, paddingX } = style;
  return (
    style[key] ??
    (key === "paddingSides"
      ? [paddingY, paddingX, paddingY, paddingX]
      : [margin, margin, margin, margin])
  );
}

export function sectionDropTarget(
  rows: { id: string; top: number; bottom: number }[],
  y: number,
  moving?: string,
) {
  const source = rows.find((s) => s.id === moving);
  const candidates = rows.filter((s) => s.id !== moving);
  // Swap on entering another section. New elements use the nearest gap.
  for (const item of candidates) {
    const boundary = source
      ? item.top < source.top
        ? item.bottom
        : item.top
      : (item.top + item.bottom) / 2;
    if (y < boundary) return { id: item.id, edge: "before" as const };
  }
  const last = candidates.at(-1);
  return last ? { id: last.id, edge: "after" as const } : null;
}

// Keep stable keys so removing a card never transfers its styles to its neighbour.
export function removeSelection(
  project: BriefProject,
  element: CanvasElement,
): BriefProject {
  const block = project.blocks.find((b) => b.id === project.selected);
  if (!block || project.role !== "client") return project;
  const key = element.startsWith("feature-")
    ? (element.replace("feature-", "card-") as CanvasElement)
    : element;
  if (block.removedElements?.includes(key)) return project;
  const blocks =
    key === "block"
      ? project.blocks.filter((b) => b.id !== block.id)
      : project.blocks.map((b) =>
          b.id !== block.id
            ? b
            : { ...b, removedElements: [...(b.removedElements ?? []), key] },
        );
  return { ...project, blocks, selected: "" };
}
