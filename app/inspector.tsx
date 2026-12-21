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
    <div className="poster workshop-art" data-inspecting={open}>
      <div className="runner">
        <button
          ref={trigger}
          className="inspect"
          aria-controls="stack"
          aria-expanded={open}
          aria-label={open ? "Close technology stack" : "Explore my technology stack"}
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
          <canvas ref={canvas} aria-hidden="true" width="1188" height="1188" />
          <span className="inspect-label">{open ? "× Close" : "< /> View stack"}</span>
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
