import { ElementPractice } from "./ElementPractice";
import { useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, CodeXml, UserRound } from "lucide-react";
import { mountPractice } from "./drag-practice";
import css from "./tour-scenes.css?raw";
import sample from "./tour-scenes.json?raw";

// Only the fixed demo markup exported from the approved walkthrough is rendered.
// No project content or user input is inserted in the shadow tree.
const { screens, tours, symbols } = JSON.parse(sample) as {
  screens: Record<number, string>;
  tours: [
    [number, string, string, string][],
    [number, string, string, string][],
  ];
  symbols: string[];
};
export default function StudioTour({
  role,
  finish,
}: {
  role: "client" | "developer";
  finish: () => void;
}) {
  const [index, setIndex] = useState(0);
  const steps = tours[role === "client" ? 0 : 1];
  const practice = role === "client" && index === 0;
  const [screen, selector, title, body] = steps[index]!;
  const demo = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null),
    stage = useRef<HTMLDivElement>(null),
    beam = useRef<HTMLDivElement>(null),
    coach = useRef<HTMLDivElement>(null),
    next = useRef<HTMLButtonElement>(null);
  const last = index === steps.length - 1;
  const advance = () => (last ? finish() : setIndex(index + 1));
  useLayoutEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  useLayoutEffect(() => {
    const host = stage.current!,
      root = host.shadowRoot ?? host.attachShadow({ mode: "open" });
    root.innerHTML =
      "<style>" +
      css +
      "</style>" +
      screens[screen]!.replace(
        /\{\{(\d+)\}\}/g,
        (_, id) => symbols[Number(id)]!,
      );
    const active = root.querySelector(
      selector.startsWith("@")
        ? 'main [data-act="' + selector.slice(1).replace(/[!^]/g, "") + '"]'
        : selector,
    )!;
    const target =
      (selector.endsWith("!")
        ? active.closest("section")
        : selector.endsWith("^")
          ? active.closest(".line")
          : active) ?? active;
    const box = coach.current!,
      ring = beam.current!;
    if (practice) {
      const cleanup = mountPractice(demo.current!, target, box, css);
      next.current?.focus({ preventScroll: true });
      return cleanup;
    }
    function place() {
      const W = host.clientWidth,
        H = host.clientHeight,
        w = box.offsetWidth,
        h = box.offsetHeight;
      let anchor = target,
        r = anchor.getBoundingClientRect();
      if (r.height > H - h - 54 && r.width + w + 60 > W) {
        anchor = target.querySelector(".head,h3,.row") ?? target;
        r = anchor.getBoundingClientRect();
      }
      const side = r.left > w + 32 || W - r.right > w + 32;
      host.scrollTop +=
        r.top -
        (side ? (H - r.height) / 2 : Math.max(14, (H - h - r.height - 24) / 2));
      r = anchor.getBoundingClientRect();
      Object.assign(ring.style, {
        left: r.left - 5 + "px",
        top: r.top - 5 + "px",
        width: r.width + 10 + "px",
        height: r.height + 10 + "px",
      });
      const x = side
        ? r.left > w + 32
          ? r.left - w - 20
          : r.right + 20
        : r.left + (r.width - w) / 2;
      const y = side
        ? r.top + (r.height - h) / 2
        : r.bottom + h + 32 < H
          ? r.bottom + 18
          : r.top - h - 18;
      box.style.left = Math.max(12, Math.min(x, W - w - 12)) + "px";
      box.style.top = Math.max(12, Math.min(y, H - h - 12)) + "px";
    }
    const observer = new ResizeObserver(place);
    observer.observe(target);
    observer.observe(host);
    observer.observe(box);
    place();
    next.current?.focus({ preventScroll: true });
    return () => observer.disconnect();
  }, [screen, selector, practice]);
  return (
    <dialog
      ref={dialog}
      className={practice ? "tour coaching" : "tour"}
      aria-labelledby="tour-title"
      aria-describedby="tour-body"
      onCancel={(e) => {
        e.preventDefault();
        finish();
      }}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "ArrowRight") advance();
        if (e.key === "ArrowLeft" && index) setIndex(index - 1);
      }}
    >
      <div inert className="tour-scene" ref={stage} />
      <div ref={beam} className="tour-beam" />
      {practice && (
        <div className="tour-practice-overlay">
          <div ref={demo} />
        </div>
      )}
      <div key={index} ref={coach} className="tour-coach" aria-live="polite">
        <div>
          <span>
            {role === "client" ? (
              <UserRound size={18} />
            ) : (
              <CodeXml size={18} />
            )}
            {role === "client" ? "Client" : "Developer"} tour · {index + 1} of{" "}
            {steps.length}
          </span>
          <button onClick={finish}>Skip tour</button>
        </div>
        <h2 id="tour-title">{title}</h2>
        <p id="tour-body">{body}</p>
        {role === "client" && selector === "@elements" && <ElementPractice />}
        {practice && (
          <div className="demo-actions">
            <button id="watch">Watch again</button>
            <button id="undo" disabled>
              ↶ Undo
            </button>
          </div>
        )}
        <div className="tour-track">
          {steps.map((_, i) => (
            <i key={i} className={i <= index ? "hit" : ""} />
          ))}
        </div>
        <div>
          {index ? (
            <button onClick={() => setIndex(index - 1)}>
              <ArrowLeft size={18} />
              Back
            </button>
          ) : (
            <span />
          )}
          <button ref={next} className="forward" onClick={advance}>
            {last ? "Finish" : index || practice ? "Next" : "Show me around"}
            {last ? <Check size={18} /> : <ArrowRight size={18} />}
          </button>
        </div>
      </div>
    </dialog>
  );
}
