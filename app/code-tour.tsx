"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { drawType } from "./draw-type";
import RoutingDemo from "./routing-demo";
import { nextPosition } from "./workshop/motion";

const examples = {
  glyph: {
    label: "ASCII lens",
    title: "Pixels to type",
    detail: "The mascot’s shadows use dense characters. Highlights become spaces. Change the grid resolution to see how much detail survives.",
  },
  motion: {
    label: "Scrolling",
    title: "Smooth stops",
    detail: "Move the target. Each frame closes part of the gap based on elapsed time, so the rail settles at a similar pace across refresh rates.",
  },
  routing: {
    label: "Routing",
    title: "Skip a server",
    detail: "Send a request, disable server 02 and send another. The simulator counts from zero, so index 1 represents the second server.",
  },
};

type Example = keyof typeof examples;
type Snippets = Record<Example, string>;

function SourceCode({ source }: { source: string }) {
  const tokens = source.split(/("[^"]*"|\b(?:export|function|const|if|return|number|boolean)\b|\b\d+(?:\.\d+)?\b)/g);
  return (
    <pre>
      <code>
        {tokens.map((token, index) => {
          if (index % 2 === 0) return token;
          const style = /^["0-9]/.test(token) ? "literal" : "keyword";
          return <span className={style} key={index}>{token}</span>;
        })}
      </code>
    </pre>
  );
}

function GlyphPreview() {
  const [columns, setColumns] = useState(62);
  const surface = useRef<HTMLCanvasElement>(null);
  const source = useRef<HTMLImageElement>(null);

  const render = useCallback(() => {
    if (surface.current && source.current?.naturalWidth) {
      drawType(source.current, surface.current, columns);
    }
  }, [columns]);

  useEffect(render, [render]);

  return (
    <div className="source-example">
      <div className="tour-stage">
        <img ref={source} hidden alt="" onLoad={render} src="/marks/runner.webp" />
        <canvas ref={surface} role="img" aria-label="Mascot rendered in ASCII characters" />
      </div>
      <label>
        <span>Grid columns</span>
        <input type="range" min="18" max="132" value={columns}
          onChange={(event) => setColumns(event.currentTarget.valueAsNumber)} />
        <output>{columns}</output>
      </label>
    </div>
  );
}

function MotionPreview() {
  const [target, setTarget] = useState(75);
  const point = useRef<HTMLSpanElement>(null);
  const position = useRef(0);

  useEffect(() => {
    let time = performance.now();
    let frame = 0;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const end = target * 10;
    function move(now: number) {
      const elapsed = Math.max(1, Math.min(50, now - time));
      time = now;
      position.current = reduced.matches ? end : nextPosition(position.current, end, elapsed);
      if (point.current) point.current.style.left = position.current / 10 + "%";
      if (position.current !== end) frame = requestAnimationFrame(move);
    }
    frame = requestAnimationFrame(move);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  return (
    <div className="source-example">
      <div className="tour-stage">
        <div className="motion-track" aria-hidden="true">
          <i style={{ left: target + "%" }} />
          <span ref={point} />
        </div>
      </div>
      <label>
        <span>Target</span>
        <input type="range" value={target} min="0" max="100"
          onChange={(event) => setTarget(event.currentTarget.valueAsNumber)} />
        <output>{target}%</output>
      </label>
    </div>
  );
}

export default function CodeTour({ snippets }: { snippets: Snippets }) {
  const modal = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<Example | null>(null);

  function open() {
    setSelected("glyph");
    modal.current?.showModal();
  }

  return (
    <>
      <button className="tour-trigger" onClick={open} aria-haspopup="dialog">
        <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18" />
        </svg>
        Code tour
      </button>
      <dialog ref={modal} className="code-tour" aria-labelledby="tour-title" onClose={() => setSelected(null)}>
        <header>
          <h2 id="tour-title">Inside the code<b>.</b></h2>
          <button className="tour-close" aria-label="Close code tour" onClick={() => modal.current?.close()}>
            <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2">
              <path d="M5 5l14 14M19 5 5 19" />
            </svg>
          </button>
        </header>
        <div className="steps" role="group" aria-label="Choose an implementation">
          {(Object.keys(examples) as Example[]).map((key) => (
            <button key={key} aria-pressed={selected === key} onClick={() => setSelected(key)}>
              {examples[key].label}
            </button>
          ))}
        </div>
        {selected && (
          <div className="tour-content" key={selected}>
            <div className="tour-notes" aria-live="polite">
              <h3>{examples[selected].title}</h3>
              <p>{examples[selected].detail}</p>
            </div>
            {selected === "glyph" && <GlyphPreview />}
            {selected === "motion" && <MotionPreview />}
            {selected === "routing" && <RoutingDemo />}
            <figure className="tour-code">
              <figcaption>app/workshop/{selected}.ts</figcaption>
              <SourceCode source={snippets[selected]} />
            </figure>
          </div>
        )}
      </dialog>
    </>
  );
}
