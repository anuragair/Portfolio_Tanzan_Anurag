"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { Arrow, DoodleArrow } from "./ink";
import { JaipurClock } from "./studio-details";
import { nextPosition } from "./workshop/motion";

const scenes = [
  { id: "workshop", name: "Home" },
  { id: "repobrain", name: "RepoBrain" },
  { id: "work", name: "Lab" },
  { id: "notes", name: "Engineering notes" },
  { id: "about", name: "About" },
  { id: "contact", name: "Contact" },
];
const wide = "(min-width: 900px)";
const reduced = "(prefers-reduced-motion: reduce)";

function navigate(index: number) {
  const target = document.getElementById(scenes[index].id);
  target?.scrollIntoView({
    behavior: matchMedia(reduced).matches ? "instant" : "smooth",
    inline: "center",
    block: "start",
  });
}

export default function SceneRail({ children }: { children: ReactNode }) {
  const rail = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const root = rail.current;
    if (!root) return;
    const viewport = root;
    const panels = Array.from(viewport.children) as HTMLElement[];
    const desktop = matchMedia(wide);
    const reduce = matchMedia(reduced);
    let activeIndex = 0;
    let hashTimer = 0;
    let currentFrame = 0;
    let destination = 0;
    let previousTime = 0;
    let settleTimer = 0;
    let wheelOrigin = 0;
    let drag: { x: number; left: number } | null = null;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.classList.toggle("visible", entry.isIntersecting);
          if (entry.isIntersecting) entry.target.classList.add("seen");
        }
      },
      { threshold: 0.08 },
    );
    panels.forEach((panel) => observer.observe(panel));

    function indexAtPosition() {
      if (desktop.matches)
        return Math.max(
          0,
          Math.min(panels.length - 1, Math.round(viewport.scrollLeft / viewport.clientWidth)),
        );
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) return panels.length - 1;
      return Math.max(
        0,
        panels.filter((panel) => panel.getBoundingClientRect().top < innerHeight * 0.42).length - 1,
      );
    }

    function sync() {
      activeIndex = indexAtPosition();
      setActive(activeIndex);
      const position = desktop.matches ? viewport.scrollLeft / viewport.clientWidth : activeIndex;
      viewport.style.setProperty("--position", String(position));
      document.querySelectorAll(".mast a").forEach((link) => {
        const current =
          link.getAttribute("href") === "#" + scenes[activeIndex === 2 ? 1 : activeIndex].id;
        if (current) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
      clearTimeout(hashTimer);
      hashTimer = window.setTimeout(syncHash, 160);
    }

    function syncHash() {
      const anchor = document.getElementById(location.hash.slice(1));
      if (!panels[activeIndex].contains(anchor) && (activeIndex !== 0 || location.hash)) {
        history.replaceState(history.state, "", "#" + scenes[activeIndex].id);
      }
    }

    function stop() {
      cancelAnimationFrame(currentFrame);
      currentFrame = 0;
      clearTimeout(settleTimer);
      settleTimer = 0;
    }

    function scrollImmediately(left: number) {
      viewport.scrollTo({ left, behavior: "instant" });
    }

    function advance(now: number) {
      const dt = Math.min(50, Math.max(1, now - previousTime));
      previousTime = now;
      const next = reduce.matches ? destination : nextPosition(viewport.scrollLeft, destination, dt);
      scrollImmediately(next);
      if (next === destination) {
        currentFrame = 0;
        return;
      }
      currentFrame = requestAnimationFrame(advance);
    }

    function easeTo(left: number) {
      destination = Math.max(0, Math.min(viewport.scrollWidth - viewport.clientWidth, left));
      if (!currentFrame) {
        previousTime = performance.now();
        currentFrame = requestAnimationFrame(advance);
      }
    }

    // Keep wheel and drag motion continuous, then settle on a readable page.
    function settle(origin: number, left: number) {
      const width = viewport.clientWidth;
      const direction = Math.sign(left - origin);
      const nearest = Math.round(left / width);
      const start = Math.round(origin / width);
      const passedThreshold = Math.abs(left - origin) > Math.min(85, width * 0.1);
      easeTo((nearest === start && passedThreshold ? start + direction : nearest) * width);
    }

    function wheel(event: WheelEvent) {
      if (!desktop.matches || event.ctrlKey || !event.cancelable || (event.target as Element).closest("dialog")) return;
      const horizontal = event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY);
      const panel = (event.target as Element).closest<HTMLElement>(".scene");
      if (!horizontal && panel && !settleTimer) {
        const canScroll =
          event.deltaY > 0
            ? panel.scrollTop + panel.clientHeight < panel.scrollHeight - 2
            : panel.scrollTop > 1;
        if (canScroll) return;
      }
      const delta = horizontal && event.deltaX ? event.deltaX : event.deltaY;
      if (!delta) return;
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.clientWidth : 1;
      if (!settleTimer) wheelOrigin = viewport.scrollLeft;
      easeTo((currentFrame ? destination : viewport.scrollLeft) + delta * unit);
      clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => {
        settleTimer = 0;
        settle(wheelOrigin, destination);
      }, 145);
    }

    function startDrag(event: PointerEvent) {
      if (!desktop.matches || event.pointerType !== "mouse" || event.button !== 0) return;
      if ((event.target as Element).closest("button,a,pre,output,input,dialog")) return;
      drag = { x: event.clientX, left: viewport.scrollLeft };
    }
    function pointerMove(event: PointerEvent) {
      if (!desktop.matches || event.pointerType !== "mouse") return;
      if (drag) {
        if (Math.abs(event.clientX - drag.x) < 5 && !viewport.hasPointerCapture(event.pointerId))
          return;
        viewport.setPointerCapture(event.pointerId);
        viewport.dataset.dragging = "true";
        scrollImmediately(drag.left + drag.x - event.clientX);
      } else if (!reduce.matches) {
        viewport.style.setProperty("--mx", String(event.clientX / innerWidth - 0.5));
        viewport.style.setProperty("--my", String(event.clientY / innerHeight - 0.5));
      }
    }
    function endDrag() {
      if (drag && viewport.dataset.dragging) settle(drag.left, viewport.scrollLeft);
      drag = null;
      delete viewport.dataset.dragging;
    }
    function keydown(event: KeyboardEvent) {
      if (!desktop.matches || event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented ||
          (event.target as Element).closest?.("input,textarea,select") || document.querySelector("dialog[open]")) return;
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      stop();
      const index = activeIndex + (event.key === "ArrowRight" ? 1 : -1);
      if (!panels[index]) return;
      navigate(index);
      panels[index].focus({ preventScroll: true });
    }
    let resizeFrame = 0;
    function resize() {
      stop();
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(() => {
        if (desktop.matches) scrollImmediately(viewport.clientWidth * activeIndex);
        sync();
      });
    }
    function changeLayout() {
      panels[activeIndex].scrollIntoView({ behavior: "instant", block: "start", inline: "start" });
    }
    // A project card lives inside a full-width chapter. Center the chapter
    // horizontally and let the card have its own vertical scroll position.
    function jumpToAnchor(smooth: boolean) {
      const anchor = document.getElementById(location.hash.slice(1));
      const panel = anchor?.closest<HTMLElement>(".scene");
      if (!anchor || !panel) return;
      stop();
      const behavior = smooth && !reduce.matches ? "smooth" : "instant";
      if (desktop.matches) {
        viewport.scrollTo({ left: panels.indexOf(panel) * viewport.clientWidth, behavior });
        panel.scrollTo({ top: anchor.matches("article") ? anchor.offsetTop : 0, behavior });
      } else {
        anchor.scrollIntoView({ behavior, block: "start" });
      }
      if (anchor.matches("article")) {
        panel.querySelector(".highlighted")?.classList.remove("highlighted");
        anchor.classList.add("highlighted");
        anchor.addEventListener("animationend", () => anchor.classList.remove("highlighted"), {
          once: true,
        });
      }
    }
    function follow(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.shiftKey
      )
        return;
      const link = (event.target as Element).closest<HTMLAnchorElement>("a[href^='#']");
      if (!link || !document.getElementById(link.hash.slice(1))?.closest(".scene")) return;
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(history.state, "", link.hash);
      jumpToAnchor(true);
      document
        .getElementById(link.hash.slice(1))
        ?.closest<HTMLElement>(".scene")
        ?.focus({ preventScroll: true });
    }
    jumpToAnchor(false);
    sync();
    const controller = new AbortController();
    const { signal } = controller;
    document.addEventListener("click", follow, { signal });
    window.addEventListener("hashchange", () => jumpToAnchor(false), { signal });
    viewport.addEventListener("pointerdown", startDrag, { signal });
    window.addEventListener("pointermove", pointerMove, { signal });
    window.addEventListener("pointerup", endDrag, { signal });
    window.addEventListener("pointercancel", endDrag, { signal });
    viewport.addEventListener("scroll", sync, { signal, passive: true });
    window.addEventListener("scroll", sync, { signal, passive: true });
    window.addEventListener("resize", resize, { signal });
    desktop.addEventListener("change", changeLayout, { signal });
    viewport.addEventListener("wheel", wheel, { signal, passive: false });
    document.addEventListener("pointerdown", stop, { signal, capture: true });
    document.addEventListener("keydown", keydown, { signal });
    return () => {
      stop();
      cancelAnimationFrame(resizeFrame);
      clearTimeout(hashTimer);
      controller.abort();
      observer.disconnect();
    };
  }, []);

  return (
    <>
      <main id="main" className="scene-rail" ref={rail} tabIndex={-1} aria-label="Portfolio">
        {Children.toArray(children).map((child, i) => (
          <div
            className="scene"
            key={scenes[i].id}
            role="region"
            aria-label={scenes[i].name}
            tabIndex={-1}
          >
            {child}
          </div>
        ))}
      </main>
      <footer className="dock">
        <JaipurClock />
        <nav className="progress" aria-label="Jump to section">
          <span aria-live="polite">0{active + 1}</span>
          <div>
            {scenes.map(({ id, name }, i) => (
              <a
                key={id}
                href={"#" + id}
                aria-label={name}
                title={name}
                aria-current={i === active ? "step" : undefined}
              >
                <i />
              </a>
            ))}
          </div>
          <span>0{scenes.length}</span>
        </nav>
        <div className="pager">
          {active === 0 && (
            <span className="tip">
              Scroll to explore <DoodleArrow />
            </span>
          )}
          <button
            aria-label="Previous scene"
            disabled={active === 0}
            onClick={() => navigate(active - 1)}
          >
            <Arrow angle={180} />
          </button>
          <button
            aria-label="Next scene"
            disabled={active === scenes.length - 1}
            onClick={() => navigate(active + 1)}
          >
            <Arrow />
          </button>
        </div>
      </footer>
    </>
  );
}
