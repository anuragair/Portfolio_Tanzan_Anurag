"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";

const scenes = ["Workshop", "RepoBrain", "Projects", "Background", "Contact"];

export default function SceneRail({ children }: { children: ReactNode }) {
  const rail = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  function move(index: number) {
    const root = rail.current;
    if (!root || index < 0 || index >= scenes.length) return;
    root.scrollTo({ left: index * root.clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  useEffect(() => {
    const root = rail.current;
    if (!root) return;
    const viewport = root;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) entry.target.classList.add("visited");
      }
    });
    Array.from(root.children).forEach(panel => observer.observe(panel));
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let target = 0;
    let previous = 0;

    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
    }

    function advance(now: number) {
      const dt = Math.min(64, Math.max(1, now - previous));
      previous = now;
      const remaining = target - viewport.scrollLeft;
      if (Math.abs(remaining) < 1 || reduced.matches) {
        viewport.scrollLeft = target;
        frame = 0;
        return;
      }
      viewport.scrollLeft += remaining * (1 - Math.exp(-dt / 70));
      // Browsers can round fractional scroll positions to whole pixels.
      if (Math.abs(remaining) < 5) viewport.scrollLeft = target;
      frame = requestAnimationFrame(advance);
    }

    function wheel(event: WheelEvent) {
      if (event.ctrlKey || event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) {
        stop();
        return;
      }
      const panel = (event.target as HTMLElement).closest<HTMLElement>(".scene");
      if (!panel) return;
      const down = event.deltaY > 0;
      if (down ? panel.scrollTop + panel.clientHeight < panel.scrollHeight - 2 : panel.scrollTop > 1) {
        stop();
        return;
      }
      event.preventDefault();
      viewport.dataset.wheel = "true";
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.clientWidth : 1;
      if (!frame) target = viewport.scrollLeft;
      target = Math.max(0, Math.min(viewport.scrollWidth - viewport.clientWidth, target + event.deltaY * unit));
      if (!frame) {
        previous = performance.now();
        frame = requestAnimationFrame(advance);
      }
    }

    function restoreTouch() {
      stop();
      delete viewport.dataset.wheel;
    }
    viewport.addEventListener("wheel", wheel, { passive: false });
    document.addEventListener("pointerdown", stop, true);
    document.addEventListener("keydown", stop, true);
    viewport.addEventListener("touchstart", restoreTouch, { passive: true });
    return () => {
      stop();
      observer.disconnect();
      viewport.removeEventListener("wheel", wheel);
      document.removeEventListener("pointerdown", stop, true);
      document.removeEventListener("keydown", stop, true);
      viewport.removeEventListener("touchstart", restoreTouch);
    };
  }, []);

  return <><main id="main" className="scene-rail" ref={rail} tabIndex={0}
    aria-label="Portfolio scenes" onScroll={e => { const el=e.currentTarget; el.style.setProperty("--travel", String(Math.min(1,el.scrollLeft/el.clientWidth))); setActive(Math.round(el.scrollLeft/el.clientWidth)); }}
    onKeyDown={e => {
      if (e.altKey || e.ctrlKey || e.metaKey || !["ArrowRight","ArrowLeft"].includes(e.key)) return;
      e.preventDefault();
      const index = Math.min(scenes.length-1,Math.max(0,active+(e.key==="ArrowRight"?1:-1)));
      move(index);
      (rail.current?.children[index] as HTMLElement)?.focus({ preventScroll:true });
    }}>
    {Children.toArray(children).map((child,i)=><div className="scene" key={scenes[i]} role="region" aria-label={scenes[i]} tabIndex={-1}><div className="scene-content">{child}</div></div>)}
  </main><nav className="rail-controls" aria-label="Scene navigation">
    <span aria-live="polite">{String(active+1).padStart(2,"0")} / 05　{scenes[active]}</span>
    <div className="rail-track" aria-hidden="true">{scenes.map((name,i)=><i key={name} className={i===active?"current":""}/>)}</div>
    <button type="button" aria-label="Previous scene" disabled={!active} onClick={()=>move(active-1)}>←</button>
    <button type="button" aria-label="Next scene" disabled={active===scenes.length-1} onClick={()=>move(active+1)}>→</button>
  </nav></>;
}
