"use client";

import { useState } from "react";
import { Arrow, GitHub } from "./ink";
import { OpenPanel } from "./workshop-ui";
import { sources } from "./links";

const questions = [
  {
    key: "routing",
    label: "Routing",
    question: "What happens when I click Send request?",
    path: "app/routing-demo.tsx → nextBackend()",
    answer: "The simulator advances to the next server. If 02 is offline, it skips directly to 03.",
  },
  {
    key: "motion",
    label: "Scrolling",
    question: "How does horizontal scrolling settle?",
    path: "app/scene-rail.tsx → nextPosition()",
    answer:
      "The rail measures elapsed time each frame. As the remaining distance shrinks, so does each step.",
  },
  {
    key: "glyph",
    label: "ASCII",
    question: "How does the mascot turn into type?",
    path: "app/draw-type.ts → glyph()",
    answer:
      "A canvas samples the artwork on a grid. Pixel brightness picks the character drawn in each cell.",
  },
  {
    key: "deploy",
    label: "Deploy",
    question: "What publishes a new version?",
    path: ".github/workflows/deploy-pages.yml",
    answer: "A push to menu-bar-3d runs the Next.js build. GitHub Pages serves the exported files.",
  },
] as const;

export default function RepoFeature() {
  const [selected, setSelected] = useState(0);
  const item = questions[selected];
  return (
    <section className="feature split" id="repobrain" aria-labelledby="feature-title">
      <div className="poster">
        <img
          loading="lazy"
          src="/marks/brain.webp"
          alt="A circuit-wired brain perched on a stack of drives and source code"
          width="1254"
          height="1254"
          draggable="false"
        />
      </div>
      <div className="walk">
        <p className="eyebrow">
          <img src="/marks/repobrain.webp" width="32" height="32" alt="" />
          Featured project / Applied AI
        </p>
        <h2 id="feature-title">
          RepoBrain<b>.</b>
        </h2>
        <p className="lede">
          I built RepoBrain to answer questions about unfamiliar code. It searches a repository and
          gives Gemini the relevant code to cite.
        </p>
        <div className="query-card">
          <p>
            Ask about this site <span>Guided demo</span>
          </p>
          <div className="steps" role="group" aria-label="Choose a question about this site">
            {questions.map(({ label }, i) => (
              <button key={label} aria-pressed={i === selected} onClick={() => setSelected(i)}>
                {label}
              </button>
            ))}
          </div>
          <div className="stage" aria-live="polite">
            <div key={selected}>
              <h3>{item.question}</h3>
              <p>{item.answer}</p>
              <code>{item.path}</code>
            </div>
          </div>
          <OpenPanel className="text-link" panel="tour" example={item.key}>
            Try it with the code <Arrow />
          </OpenPanel>
        </div>
        <div className="project-links">
          <OpenPanel className="text-link" panel="brain">
            Case study <Arrow angle={-45} />
          </OpenPanel>
          <a className="text-link" href={sources.brain}>
            <GitHub /> Source
          </a>
          <a className="text-link" href="#work">
            More projects <Arrow />
          </a>
        </div>
      </div>
    </section>
  );
}
