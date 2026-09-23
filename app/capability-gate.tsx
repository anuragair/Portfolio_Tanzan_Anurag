"use client";

import { useEffect, useState } from "react";

const rendererBlacklist = /swiftshader|llvmpipe|software rasterizer|microsoft basic render/i;

function capabilityFailure() {
  if (matchMedia("(pointer: coarse)").matches || (navigator.maxTouchPoints > 0 && !matchMedia("(pointer: fine)").matches)) return "touch";
  if (innerWidth < 1024) return "viewport";
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { powerPreference: "high-performance" }) as WebGL2RenderingContext | null;
  if (!gl) return "webgl";
  const debug = gl.getExtension("WEBGL_debug_renderer_info");
  const renderer = debug ? String(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)) : "";
  return rendererBlacklist.test(renderer) ? "gpu" : null;
}

function DesktopGate() {
  return <main className="desktop-gate" aria-labelledby="desktop-gate-title">
    <div className="desktop-gate-hud"><span>ACCESS / DESKTOP TERRITORY</span><span>07.9169° S&nbsp;&nbsp; / &nbsp;&nbsp;39.2243° E</span></div>
    <div className="desktop-gate-landscape" aria-hidden="true"><i className="gate-sun"/><i className="gate-mountain gate-mountain-one"/><i className="gate-mountain gate-mountain-two"/><i className="gate-grass"/></div>
    <div className="desktop-gate-copy"><p className="eyebrow">FIELD ACCESS / 01</p><h1 id="desktop-gate-title">This expedition is mapped for desktop explorers.</h1><p>Mouse and keyboard required to navigate the living map.</p><a className="desktop-gate-email" href="mailto:hello@anurag.dev">EMAIL THE BASECAMP <span>↗</span></a></div>
    <nav className="desktop-gate-links" aria-label="Text navigation"><a href="mailto:hello@anurag.dev">EMAIL</a><a href="https://www.linkedin.com/" rel="noreferrer">LINKEDIN</a><a href="https://github.com/" rel="noreferrer">GITHUB</a><span>SECTIONS / HOME · ABOUT · WORK · EXPERTISE · EXPERIENCE · CONTACT</span></nav>
  </main>;
}

export default function CapabilityGate({ children }: { children: React.ReactNode }) {
  const [failure, setFailure] = useState<string | null>("checking");
  useEffect(() => setFailure(capabilityFailure()), []);
  return failure === null ? <>{children}</> : <DesktopGate />;
}
