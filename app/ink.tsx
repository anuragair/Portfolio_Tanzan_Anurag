const strokes = {
  sweep: "M3 30 Q43 14 114 23 Q59 20 9 35",
  circle: "M106 13 C86 -2 5 3 4 23 S106 43 115 20 Q119 7 92 7",
  arrow: "M4 4 Q25 42 106 17 M90 13 L108 17 97 30",
  drip: "M3 10 Q48 6 114 11 M86 10 Q88 41 90 16",
  spark: "M60 1 L64 14 79 18 65 22 60 36 56 22 41 18 55 14 Z"
};
export function Ink({ shape }: { shape: keyof typeof strokes }) {
  return <svg aria-hidden="true" className={'ink ink-'+shape} viewBox="0 0 120 40" fill="none"><path pathLength="1" d={strokes[shape]}/></svg>;
}

export function BenchArt() {
  return <div className="bench-art"><img fetchPriority="high" src="/marks/workbench.webp" width="1400" height="933" alt="Exploded ink drawing of a smiling terminal, keyboard and servers"/>
    {["desk","terminal","keys","server"].map(part=><i aria-hidden="true" key={part} className={'cut '+part}/>)}
    <svg className="bench-details" viewBox="0 0 560 373" aria-hidden="true"><g className="blink" fill="#0c0c0c"><path d="M217 74l33 5 1 22-33-3zM273 85l35 7v24l-35-7z"/></g><g className="steam" fill="none" stroke="#111"><path d="M122 229q-7-7 1-13t0-12m9 23q6-7 0-12"/></g><path className="draw-arrow" pathLength="1" fill="none" stroke="#d0021b" strokeWidth="2" d="M349 29q19-18 38-16l-7-5m7 5-5 8"/></svg></div>;
}
export function Ticker() {
  const copy="SOFTWARE & AI ✳ CODEBASE EXPLORER ✳ COMPUTER VISION ✳ NETWORK SYSTEMS ✳ EXPERIMENTS ✳ ";
  return <div className="ticker" aria-hidden="true"><div>{[0,1].map(i=><span key={i}>{copy}</span>)}</div></div>;
}
