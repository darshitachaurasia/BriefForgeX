import practiceCss from "./practice.css?raw";
// Mount only a copy of the walkthrough canvas. No project mutations or design history.
export function mountPractice(
  host: HTMLElement,
  anchor: Element,
  coach: HTMLElement,
  css: string,
) {
  const root = host.shadowRoot ?? host.attachShadow({ mode: "open" });
  const style = document.createElement("style");
  style.textContent = css + practiceCss;
  const practice = anchor.cloneNode(true) as HTMLElement;
  practice.id = "practice";
  root.replaceChildren(style, practice);
  let runId = 0;
  const pause = (ms: number) =>
    new Promise<void>((resolve) => setTimeout(resolve, ms));
  const hero = practice.querySelector<HTMLElement>(".banner")!;
  const events = practice.querySelector<HTMLElement>(".pad")!;
  const explain = coach.querySelector<HTMLElement>("#tour-body")!;
  const undo = coach.querySelector<HTMLButtonElement>("#undo")!;
  const watch = coach.querySelector<HTMLButtonElement>("#watch")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const history: boolean[] = [];
  let busy = false,
    drag: { id: number; y: number } | null = null;
  const first = () => practice.querySelector(".movable");
  const other = (a: HTMLElement) => (a === events ? hero : events);
  const reset = () => {
    for (const a of [events, hero]) {
      a.classList.remove("lift", "over-top", "over-bottom");
      a.style.transform = "";
      a.getAnimations().forEach((x) => x.cancel());
    }
    practice.querySelector("#finger")?.remove();
    busy = false;
    watch.textContent = "Watch again";
  };
  const prompt = () => {
    explain.textContent =
      "Your turn. Drag the Move handle on the lower section above the first one. Release at the orange line.";
  };
  function swap(a: HTMLElement, manual: boolean) {
    const b = other(a),
      wasTop = a === first();
    const y = b.getBoundingClientRect().top;
    if (manual) history.push(first() === hero);
    reset();
    if (wasTop) b.after(a);
    else b.before(a);
    if (!reduced)
      b.animate(
        [
          {
            transform:
              "translateY(" + (y - b.getBoundingClientRect().top) + "px)",
          },
          { transform: "none" },
        ],
        { duration: 240, easing: "ease-out" },
      );
    undo.disabled = !history.length;
    if (manual)
      explain.textContent =
        "You moved a whole section. Its text, buttons and layout moved together. Try another move or choose Undo.";
  }
  function mark(a: HTMLElement, dy: number) {
    const b = other(a),
      up = first() !== a;
    const hit = up ? dy < -b.offsetHeight * 0.42 : dy > b.offsetHeight * 0.42;
    b.classList.toggle(up ? "over-top" : "over-bottom", hit);
    a.style.transform =
      "translateY(" +
      Math.min(
        up ? 0 : b.offsetHeight,
        Math.max(up ? -b.offsetHeight : 0, dy),
      ) +
      "px)";
    return hit;
  }
  for (const a of [hero, events]) {
    a.classList.add("movable");
    const handle = document.createElement("button");
    handle.className = "grip";
    handle.innerHTML =
      '<svg viewBox="0 0 12 18" fill="currentColor">' +
      [3, 9, 15]
        .map((y) =>
          [3, 9]
            .map((x) => '<circle cx="' + x + '" cy="' + y + '" r="1.55"/>')
            .join(""),
        )
        .join("") +
      "</svg>Move";
    handle.setAttribute(
      "aria-label",
      "Move " + (a === hero ? "welcome section" : "campus events"),
    );
    handle.title = "Drag to reorder, or use the up and down arrow keys";
    a.append(handle);
    handle.onpointerdown = (e) => {
      if (!e.isPrimary || e.button !== 0 || drag) return;
      runId++;
      reset();
      handle.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, y: e.clientY };
      a.classList.add("lift");
      explain.textContent =
        "Drag " +
        (first() === a ? "down" : "up") +
        " until the orange line appears, then release to drop the section.";
    };
    handle.onpointermove = (e) => {
      if (drag?.id === e.pointerId) mark(a, e.clientY - drag.y);
    };
    handle.onpointerup = (e) => {
      if (drag?.id !== e.pointerId) return;
      const hit = mark(a, e.clientY - drag.y);
      drag = null;
      if (hit) swap(a, true);
      else {
        reset();
        prompt();
      }
    };
    handle.onlostpointercapture = handle.onpointercancel = (e) => {
      if (drag?.id === e.pointerId) {
        drag = null;
        reset();
        prompt();
      }
    };
    handle.onkeydown = (e) => {
      if (["ArrowUp", "ArrowDown", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        runId++;
        reset();
        if (e.key === (first() === a ? "ArrowUp" : "ArrowDown")) return;
        swap(a, true);
        handle.focus({ preventScroll: true });
      }
    };
  }
  undo.onclick = () => {
    if (!history.length) return;
    runId++;
    reset();
    const old = history.pop() ? hero : events;
    if (first() !== old) swap(old, false);
    undo.disabled = !history.length;
    prompt();
  };
  async function demo() {
    const id = ++runId;
    reset();
    busy = true;
    history.length = 0;
    undo.disabled = true;
    events.before(hero);
    explain.textContent =
      "Watch how dragging Move puts campus events above the welcome section. You can rearrange the page the same way.";
    watch.textContent = "Try it now";
    if (!reduced) {
      events.insertAdjacentHTML(
        "beforeend",
        '<svg id="finger" viewBox="0 0 24 28"><path d="M2 2L21 16L13 17L18 25L13 27L9 19L3 25Z" fill="#23211f" stroke="white" stroke-width="1.8" stroke-linejoin="round"/></svg>',
      );
      await pause(850);
      if (id !== runId) return;
      events.classList.add("lift");
      const t = performance.now();
      await new Promise<void>((resolve) => {
        function frame(now: number) {
          if (id !== runId) return resolve();
          const f = Math.min(1, Math.max(0, (now - t) / 1400));
          mark(events, -hero.offsetHeight * 0.89 * (f * f * (3 - 2 * f)));
          if (f < 1) requestAnimationFrame(frame);
          else resolve();
        }
        requestAnimationFrame(frame);
      });
      await pause(350);
      if (id !== runId) return;
    }
    swap(events, false);
    prompt();
  }
  watch.onclick = () => {
    if (busy) {
      runId++;
      reset();
      prompt();
    } else demo();
  };

  const observer = new ResizeObserver(positionPractice);
  observer.observe(anchor);
  observer.observe(coach);
  observer.observe(practice);
  window.addEventListener("resize", positionPractice);
  positionPractice();
  if (reduced) prompt();
  else void demo();
  return () => {
    runId++;
    reset();
    observer.disconnect();
    window.removeEventListener("resize", positionPractice);
    root.replaceChildren();
  };

  function positionPractice() {
    const W = host.parentElement!.clientWidth,
      H = host.parentElement!.clientHeight,
      side = W >= 920 && H >= 575;
    practice.classList.toggle("compact", !side || H < 605);
    const width = side
      ? Math.min(anchor.getBoundingClientRect().width, W - 422)
      : Math.min(W - 32, 520);
    host.style.width = width + "px";
    const h = practice.offsetHeight,
      w = coach.offsetWidth,
      ch = coach.offsetHeight;
    const origin = anchor.getBoundingClientRect();
    const x = side
      ? Math.max(16, Math.min(origin.left, W - width - w - 54))
      : (W - width) / 2;
    const y = side
      ? Math.max(18, Math.min(origin.top, H - h - 18))
      : Math.max(12, (H - h - ch - 20) / 2);
    host.style.left = x + "px";
    host.style.top = y + "px";
    coach.style.left = (side ? x + width + 24 : (W - w) / 2) + "px";
    coach.style.top =
      (side
        ? Math.max(12, Math.min(H - ch - 12, y + (h - ch) / 2))
        : y + h + 18) + "px";
    if (!side && H - y - h < 166) {
      host.style.top = "12px";
      coach.style.top = "auto";
      coach.style.bottom = "10px";
      coach.style.maxHeight = Math.max(110, H * 0.48) + "px";
      host.parentElement!.style.paddingBottom = coach.offsetHeight + 30 + "px";
    } else {
      coach.style.bottom = "";
      coach.style.maxHeight = side ? "" : H - y - h - 28 + "px";
      host.parentElement!.style.paddingBottom = "";
    }
  }
}
