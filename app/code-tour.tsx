"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { portfolio, sources } from "./links";
import { repoContext } from "./repo-context";
import { Arrow } from "./ink";
import { drawType } from "./draw-type";
import RoutingDemo from "./routing-demo";
import { nextPosition } from "./workshop/motion";

const examples = {
  glyph: {
    label: "ASCII lens",
    title: "How does the ASCII lens work?",
    detail:
      "The mascot’s shadows use dense characters. Highlights become spaces. Change the grid resolution to see how much detail survives.",
  },
  motion: {
    label: "Scrolling",
    title: "Why does the scroll feel smooth?",
    detail:
      "Move the target. Each frame closes part of the gap based on elapsed time, so the rail settles at a similar pace across refresh rates.",
  },
  routing: {
    label: "Routing",
    title: "What if server 02 is offline?",
    detail:
      "Send a request, disable server 02 and send another. The simulator counts from zero, so index 1 represents the second server.",
  },
  deploy: {
    label: "Deploy",
    title: "How does the site go live?",
    detail:
      "A push to menu-bar-3d starts GitHub Actions. Next.js exports static files to out/. The deploy job publishes that directory to GitHub Pages.",
  },
};

export type Example = keyof typeof examples;
export type Snippets = Record<Example, string>;

function SourceCode({ source }: { source: string }) {
  const tokens = source.split(
    /("[^"]*"|\b(?:export|function|const|if|return|number|boolean)\b|\b\d+(?:\.\d+)?\b)/g,
  );
  return (
    <pre>
      <code>
        {tokens.map((token, index) => {
          if (index % 2 === 0) return token;
          const style = /^["0-9]/.test(token) ? "literal" : "keyword";
          return (
            <span className={style} key={index}>
              {token}
            </span>
          );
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
        <input
          type="range"
          min="18"
          max="132"
          value={columns}
          onChange={(event) => setColumns(event.currentTarget.valueAsNumber)}
        />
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
        <input
          type="range"
          value={target}
          min="0"
          max="100"
          onChange={(event) => setTarget(event.currentTarget.valueAsNumber)}
        />
        <output>{target}%</output>
      </label>
    </div>
  );
}

const paths = {
  glyph: "app/draw-type.ts",
  motion: "app/scene-rail.tsx",
  routing: "app/routing-demo.tsx",
  deploy: "next.config.ts",
};

// These examples are also available in the published v1.3 source, even in offline previews.
const revision = "e87d843899ad8f63fc10445111b40c9f29689b77";

export default function CodeTour({ snippets, initial }: { snippets: Snippets; initial: Example }) {
  const [selected, setSelected] = useState(initial);
  const [context, setContext] = useState(false);
  const path =
    selected === "deploy" ? ".github/workflows/deploy-pages.yml" : "app/workshop/" + selected + ".ts";
  const base = portfolio + "/blob/" + revision + "/";
  return (
    <>
      <p className="tour-subtitle">
        Source walkthrough · <a href={portfolio}>GitHub ↗</a>
      </p>
      <div className="steps" role="group" aria-label="Choose an implementation">
        {(Object.keys(examples) as Example[]).map((key) => (
          <button key={key} aria-pressed={selected === key} onClick={() => setSelected(key)}>
            {examples[key].label}
          </button>
        ))}
      </div>
      <div className="tour-content" key={selected}>
        <div className="tour-notes" aria-live="polite">
          <h3>{examples[selected].title}</h3>
          <p>{examples[selected].detail}</p>
        </div>
        {selected === "glyph" && <GlyphPreview />}
        {selected === "motion" && <MotionPreview />}
        {selected === "routing" && <RoutingDemo />}
        {selected === "deploy" && (
          <ol className="build-steps">
            <li>Install from the lockfile</li>
            <li>Build a static export</li>
            <li>Upload the Pages artifact</li>
            <li>Deploy to anuragair.me</li>
          </ol>
        )}
        <figure className="tour-code">
          <figcaption>
            <a href={base + path} target="_blank" rel="noreferrer">
              {path} ↗
            </a>
          </figcaption>
          <div className="code-mode" role="group" aria-label="Show example as">
            <button aria-pressed={!context} onClick={() => setContext(false)}>
              Source
            </button>
            <button aria-pressed={context} onClick={() => setContext(true)}>
              RepoBrain context
            </button>
          </div>
          <SourceCode source={context ? repoContext(path, snippets[selected]) : snippets[selected]} />
          {context ? (
            <a
              className="related-file"
              target="_blank"
              rel="noreferrer"
              href={
                sources.brain +
                "/blob/7f9dc8c27e90591acd25b00df1a39c14b888701b/packages/server/src/services/query.service.js#L206-L225"
              }
            >
              Inspect context builder <Arrow angle={-45} />
            </a>
          ) : (
            <a className="related-file" href={base + paths[selected]} target="_blank" rel="noreferrer">
              {paths[selected]} <Arrow angle={-45} />
            </a>
          )}
        </figure>
      </div>
    </>
  );
}
