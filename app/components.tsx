"use client";
import { useEffect, useState, useRef } from "react";
import dynamic from "next/dynamic";
import type { KilimanjaroController } from "./components/ui/menu/KilimanjaroNight";

const KilimanjaroNight = dynamic(() => import("./components/ui/menu/KilimanjaroNight"), { ssr: false });

export function Nav() {
  const [open, setOpen] = useState(false);
  const kilimanjaroCtrlRef = useRef<KilimanjaroController | null>(null);

  useEffect(() => { document.body.classList.toggle("menu-open", open); return () => document.body.classList.remove("menu-open"); }, [open]);

  const handleLinkHover = () => {
    kilimanjaroCtrlRef.current?.triggerGust(-1);
  };

  return <header className="nav">
    <a className="mark" href="#top" aria-label="Anurag, home">A<span>°</span></a>
    <button className="menu-button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="main-menu"><span>{open ? "CLOSE" : "MENU"}</span><i /></button>
    <nav id="main-menu" className={open ? "menu active" : "menu"} aria-label="Main navigation">
      <p>EXPLORE / 2026</p>
      <a href="#about" onClick={() => setOpen(false)} onMouseEnter={handleLinkHover}>About</a>
      <a href="#work" onClick={() => setOpen(false)} onMouseEnter={handleLinkHover}>Selected work</a>
      <a href="#expertise" onClick={() => setOpen(false)} onMouseEnter={handleLinkHover}>Expertise</a>
      <a href="#contact" onClick={() => setOpen(false)} onMouseEnter={handleLinkHover}>Contact</a>
      <KilimanjaroNight open={open} onControllerReady={(ctrl) => { kilimanjaroCtrlRef.current = ctrl; }} />
    </nav>
  </header>;
}

export function Landscape() {
 return <div className="landscape" aria-hidden="true">
   <div className="sun"/><div className="mountain m1"/><div className="mountain m2"/>
   <svg className="acacia" viewBox="0 0 500 480"><path d="M278 480c-15-105 9-170 11-252 1-45-14-84-25-126h23c7 36 21 79 18 126-5 82-12 163 3 252z"/><path d="M282 145c-46 1-91-7-123-33-59 12-111-2-143-40 54-30 117-32 168-15 29-46 92-65 148-46 9 5 17 11 24 18 53-7 109 8 128 43-29 33-83 45-133 35-23 27-43 34-69 38z"/></svg>
   <div className="grass g1"/><div className="grass g2"/><div className="grain"/>
 </div>;
}

export function Cursor() {
 useEffect(() => { if(matchMedia("(pointer: coarse)").matches)return; const el=document.querySelector<HTMLElement>(".cursor"); if(!el) return; let x=0,y=0,cx=0,cy=0,raf=0;const tick=()=>{cx+=(x-cx)*.22;cy+=(y-cy)*.22;el.style.transform=`translate3d(${cx}px,${cy}px,0)`;raf=requestAnimationFrame(tick)}; const move=(e:MouseEvent)=>{x=e.clientX;y=e.clientY};const over=(e:Event)=>el.classList.toggle("cursor-active",!!(e.target as HTMLElement).closest("a,button,.project-visual"));window.addEventListener("mousemove",move);document.addEventListener("mouseover",over);raf=requestAnimationFrame(tick);return()=>{cancelAnimationFrame(raf);window.removeEventListener("mousemove",move);document.removeEventListener("mouseover",over)}},[]);
 return <div className="cursor" aria-hidden="true"/>;
}
