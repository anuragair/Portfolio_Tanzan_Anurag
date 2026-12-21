"use client";

import { useState } from "react";
import { Arrow } from "./ink";

const stages = [
  {
    label: "Repository",
    heading: "Gather the source files",
    detail: "An Express service fetches the GitHub tree and prepares repository files for analysis.",
    sample: [
      "src/",
      "├─ api/       request handlers",
      "├─ services/  analysis logic",
      "└─ views/     dashboard components",
    ],
  },
  {
    label: "Prompt",
    heading: "Ask for evidence",
    detail: "A structured prompt gives Gemini the code and a consistent format for its explanation.",
    sample: [
      "Trace one request through the application.",
      "List the modules involved and their roles.",
      "Cite the paths that support each step.",
      "Flag any missing evidence.",
    ],
  },
  {
    label: "Overview",
    heading: "Follow a request",
    detail: "A React dashboard presents the analysis as a starting point for reading the source.",
    sample: [
      "01  api/       accepts a repository URL",
      "02  services/  analyzes the code",
      "03  views/     presents the findings",
    ],
  },
];

export default function RepoFeature() {
  const [selected, setSelected] = useState(0);
  const stage = stages[selected];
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
          A guide to unfamiliar codebases. RepoBrain maps how a GitHub project fits together and where
          to start reading.
        </p>
        <div className="steps" role="group" aria-label="RepoBrain walkthrough">
          {stages.map((item, i) => (
            <button key={item.label} aria-pressed={i === selected} onClick={() => setSelected(i)}>
              {item.label}
            </button>
          ))}
        </div>
        <div className="stage" aria-live="polite">
          <div key={selected}>
            <h3>{stage.heading}</h3>
            <p>{stage.detail}</p>
            <pre aria-label="Illustrative example">{stage.sample.join("\n")}</pre>
          </div>
        </div>
        <a className="text-link" href="#work">
          More projects <Arrow />
        </a>
      </div>
    </section>
  );
}
