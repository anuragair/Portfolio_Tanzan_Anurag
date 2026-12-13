"use client";

import { Ink } from "./ink";
import { useState } from "react";

const stages = [
  { label: "Repository", heading: "Read the source tree", detail: "An Express service fetches the repository data that will become the model’s context.", sample: ["src/", "  api/        request handlers", "  views/      dashboard components"] },
  { label: "Prompt", heading: "Give the model a contract", detail: "The pipeline asks Gemini for a structured explanation of responsibilities and connections across the codebase.", sample: ["Input     → repository context", "Task      → explain architecture", "Format    → structured response"] },
  { label: "Overview", heading: "Make the result explorable", detail: "The React dashboard presents the analysis so a developer can choose where to start reading.", sample: ["Entry point   API layer", "Data flow     request → analysis", "Presentation  React dashboard"] },
];

export default function RepoFeature() {
  const [selected, setSelected] = useState(0);
  const stage = stages[selected];
  return <section className="feature" id="repobrain" aria-labelledby="feature-title">
    <div className="cover"><div className="cover-line"><span>FEATURED BUILD</span><span>APPLIED AI</span></div>
      <div className="cover-art"><div className="target" aria-hidden="true"/><img src="/marks/repobrain.webp" alt="" width="240" height="240"/></div>
      <div className="cover-title"><h2 id="feature-title">RepoBrain<span>.</span><Ink shape="drip"/></h2><p>Codebase architecture explorer</p></div></div>
    <div className="walk"><p className="label">IMPLEMENTATION WALKTHROUGH</p><h3>From source tree to system map.</h3><p>RepoBrain takes a GitHub repository and explains how its parts fit together.</p>
    <div className="steps" aria-label="Analysis stages">{stages.map((item,i)=><button key={item.label} type="button" aria-pressed={i===selected} onClick={()=>setSelected(i)}>{item.label}</button>)}</div>
    <div className="stage" aria-live="polite"><h4>{stage.heading}</h4><p>{stage.detail}</p><pre aria-label="Illustrative pipeline example">{stage.sample.join("\n")}</pre></div><small>Illustrative example · Gemini API / Express / React</small></div>
  </section>;
}
