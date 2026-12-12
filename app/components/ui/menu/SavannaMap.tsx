"use client";

import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";

export type MapSection = "home" | "about" | "work" | "expertise" | "experience" | "contact";
export type SavannaMapController = { focus: (section: MapSection) => void; setQuality: (quality: "low" | "high") => void; dispose: () => void };

const sections: Array<{ id: MapSection; label: string; number: string; x: string; y: string; detail: string }> = [
  { id: "home", label: "Home", number: "00", x: "45%", y: "67%", detail: "Return to the origin point." },
  { id: "about", label: "About", number: "01", x: "55%", y: "44%", detail: "Field notes on the engineer behind the work." },
  { id: "work", label: "Selected work", number: "02", x: "65%", y: "57%", detail: "Systems and products built in unfamiliar terrain." },
  { id: "expertise", label: "Expertise", number: "03", x: "74%", y: "35%", detail: "The tools for moving from idea to scale." },
  { id: "experience", label: "Routing lab", number: "04", x: "83%", y: "55%", detail: "Try the load balancer’s routing algorithm." },
  { id: "contact", label: "Contact", number: "05", x: "92%", y: "72%", detail: "Start a conversation at basecamp." },
];

function LowMap() {
  return <svg className="savanna-map-fallback" viewBox="0 0 1000 700" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="map-ground" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#9ca88d"/><stop offset=".58" stopColor="#7c896b"/><stop offset="1" stopColor="#4e5d43"/></linearGradient></defs>
    <rect width="1000" height="700" fill="url(#map-ground)"/>
    <path d="M0 180 Q180 80 350 170 T700 125 T1000 160 V0 H0Z" fill="#b7bba0" opacity=".7"/>
    <path d="M0 430 Q180 290 340 350 T690 275 T1000 350 V0 H0Z" fill="#68745b" opacity=".55"/>
    <path d="M0 690 C145 530 245 580 355 500 S560 520 640 410 S820 400 1000 300" fill="none" stroke="#d8c8a7" strokeWidth="17" opacity=".58"/>
    <path d="M0 690 C145 530 245 580 355 500 S560 520 640 410 S820 400 1000 300" fill="none" stroke="#7b795a" strokeWidth="2" opacity=".8"/>
    <g fill="#26382b" opacity=".75"><path d="M120 620v-95l-22-35 12-4 19 22 24-28 12 7-21 39v94z"/><path d="M805 430v-90l-19-26 11-5 18 18 26-20 9 7-21 31v85z"/></g>
  </svg>;
}

export default function SavannaMap({ open, onControllerReady, onSelect, onHover, active, firstMarkerRef }: {
  open: boolean;
  onControllerReady?: (controller: SavannaMapController | null) => void;
  onSelect: (section: MapSection) => void;
  onHover: (section: MapSection) => void;
  active: MapSection | null;
  firstMarkerRef?: RefObject<HTMLButtonElement | null>;
}) {
  const [quality, setQualityState] = useState<"low" | "high">("high");
  const [mounted, setMounted] = useState(false);
  const hostRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<SavannaMapController | null>(null);

  useEffect(() => {
    if (open) setMounted(true);
    else { const timer = window.setTimeout(() => setMounted(false), 650); return () => window.clearTimeout(timer); }
  }, [open]);

  useEffect(() => {
    if (!mounted) return;
    const host = hostRef.current;
    if (!host) return;
    let cancelled = false;
    let controller: SavannaMapController | null = null;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const compact = matchMedia("(pointer: coarse), (max-width: 760px)").matches;
    const initial = reduced || compact ? "low" : "high";
    import("./savanna-map-scene").then(({ createSavannaMap }) => {
      if (cancelled) return;
      controller = createSavannaMap(host, { quality: initial, reducedMotion: reduced, onQuality: setQualityState });
      controllerRef.current = controller; setQualityState(initial); onControllerReady?.(controller);
    }).catch(() => setQualityState("low"));
    return () => { cancelled = true; controller?.dispose(); controllerRef.current = null; onControllerReady?.(null); controller = null; };
  }, [mounted, onControllerReady]);

  const changeQuality = (value: "low" | "high") => { controllerRef.current?.setQuality(value); setQualityState(value); };
  const selected = sections.find(section => section.id === active) ?? sections[0];
  if (!mounted) return null;
  return <div className="savanna-map" aria-label="Interactive savanna map">
    <div ref={hostRef} className="savanna-map-canvas" aria-hidden="true" />
    <LowMap />
    <div className="map-grid" aria-hidden="true" />
    <div className="map-asset-label" aria-hidden="true"><span>MODEL / TERRAIN STUDY</span><strong>PINE FOREST<br />MOUNTAIN ENVIRONMENT</strong><small>FIELD ASSET 01<br />LANDSCAPE / ELEVATION</small></div>
    <div className="map-readout" aria-live="polite"><span>ROUTE / {selected.number}</span><strong>{selected.label}</strong><p>{selected.detail}</p></div>
    <div className="map-compass" aria-hidden="true"><span>N</span><i>↗</i></div>
    <div className="map-markers">
      {sections.map((section, index) => <button key={section.id} ref={index === 0 ? firstMarkerRef : undefined} className={active === section.id ? "map-marker active" : "map-marker"} style={{ left: section.x, top: section.y }} onMouseEnter={() => { onHover(section.id); controllerRef.current?.focus(section.id); }} onFocus={() => { onHover(section.id); controllerRef.current?.focus(section.id); }} onClick={() => onSelect(section.id)} aria-label={`Go to ${section.label}`}><span className="marker-stem"/><span className="marker-dot"/><span className="marker-label"><b>{section.number}</b>{section.label}</span></button>)}
    </div>
    <div className="map-quality" role="group" aria-label="Scene quality"><span>RENDER</span>{(["low", "high"] as const).map(value => <button type="button" key={value} aria-pressed={quality === value} onClick={() => changeQuality(value)}>{value}</button>)}</div>
  </div>;
}
