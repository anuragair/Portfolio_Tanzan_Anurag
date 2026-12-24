"use client";
import { useEffect, useRef, useState } from "react";
import { Arrow } from "./ink";
import { drawType } from "./draw-type";

const shortcuts = [
  ["RepoBrain", "Gemini / Node.js", "#repobrain"],
  ["Face Recognizer", "Python / Computer vision", "#vision"],
  ["Load Balancer", "C++17 / Asio", "#routing"],
];

export default function Inspector() {
  const [open, setOpen] = useState(false);
  const source = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const ready = useRef(false);
  const [ink, setInk] = useState(false);
  const eyes = useRef<SVGGElement>(null);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: no-preference) and (pointer: fine)");
    function look(e: PointerEvent) {
      if (
        !motion.matches ||
        e.pointerType !== "mouse" ||
        !eyes.current ||
        !eyes.current.closest(".visible")
      )
        return;
      const dx = (e.clientX / innerWidth - 0.65) * 8;
      const dy = (e.clientY / innerHeight - 0.35) * 7;
      eyes.current.setAttribute("transform", "translate(" + dx + " " + dy + ")");
    }
    function toggleInk() {
      if (!source.current?.closest(".scene.visible")) return;
      prepare();
      setInk((previous) => !previous);
    }
    document.addEventListener("pointermove", look);
    window.addEventListener("workshop:ink", toggleInk);
    return () => {
      document.removeEventListener("pointermove", look);
      window.removeEventListener("workshop:ink", toggleInk);
    };
  }, []);

  // Keep a single rasterized layer so pointer movement only changes the clip.
  function prepare() {
    if (ready.current || !source.current?.naturalWidth || !canvas.current) return;
    drawType(source.current, canvas.current);
    ready.current = true;
  }

  useEffect(() => {
    if (!open) return;
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus({ preventScroll: true });
    }
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [open]);

  return (
    <div className="poster workshop-art" data-inspecting={open} data-ink={ink}>
      <div className="runner">
        <button
          ref={trigger}
          className="inspect"
          aria-controls="stack"
          aria-expanded={open}
          aria-labelledby="stack-label"
          onClick={() => {
            prepare();
            setOpen(!open);
          }}
          onPointerMove={(event) => {
            if (event.pointerType !== "mouse" || open) return;
            prepare();
            const rect = event.currentTarget.getBoundingClientRect();
            event.currentTarget.style.setProperty("--x", event.clientX - rect.left + "px");
            event.currentTarget.style.setProperty("--y", event.clientY - rect.top + "px");
          }}
        >
          <img
            ref={source}
            onLoad={() => {
              if (open) prepare();
            }}
            fetchPriority="high"
            src="/marks/runner.webp"
            alt="A grinning CRT computer in red headphones and sneakers sprinting with a laptop"
            width="1254"
            height="1254"
            draggable="false"
          />
          <svg className="runner-eyes" viewBox="0 0 500 500" aria-hidden="true">
            <path d="M162 118L169 105L198 98L198 124L162 132ZM203 121L204 91L242 84L241 115Z" />
            <g ref={eyes}>
              <path
                d="M166 129Q169 108 183 106Q195 105 195 121Q193 125 191 121Q182 103 168 129ZM208 118Q211 98 225 95Q238 92 239 110Q237 115 234 109Q225 94 210 118Z"
                fill="white"
              />
            </g>
          </svg>
          <canvas ref={canvas} aria-hidden="true" width="1188" height="1188" />
          <span className="inspect-label" id="stack-label">
            <span aria-hidden="true">{open ? "×" : ink ? "ASCII /" : "< />"}</span>
            {open ? "Close" : "View stack"}
          </span>
        </button>
        <nav id="stack" aria-label="Projects by technology" hidden={!open}>
          {shortcuts.map(([name, tools, href]) => (
            <a key={name} href={href} onClick={() => setOpen(false)}>
              <span>
                {name}
                <small>{tools}</small>
              </span>
              <Arrow />
            </a>
          ))}
        </nav>
      </div>
      <div className="runner-shadow" aria-hidden="true" />
    </div>
  );
}
