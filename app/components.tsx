"use client";
import { useCallback, useEffect, useState, useRef } from "react";
import type { RefObject } from "react";
import dynamic from "next/dynamic";
import type { MapSection, SavannaMapController } from "./components/ui/menu/SavannaMap";

const SavannaMap = dynamic(() => import("./components/ui/menu/SavannaMap"), { ssr: false });

function MagneticMenuLink({ href, onClick, onMouseEnter, onFocus, children, linkRef }: {
  href: string;
  onClick: React.MouseEventHandler<HTMLAnchorElement>;
  onMouseEnter: React.MouseEventHandler<HTMLAnchorElement>;
  onFocus: React.FocusEventHandler<HTMLAnchorElement>;
  children: React.ReactNode;
  linkRef?: RefObject<HTMLAnchorElement | null>;
}) {
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const wrap = wrapperRef.current;
    const text = textRef.current;
    if (!wrap || !text) return;

    let x = 0, y = 0, cx = 0, cy = 0, raf = 0;
    let isHovering = false;

    const tick = () => {
      cx += (x - cx) * 0.15;
      cy += (y - cy) * 0.15;
      if (isHovering || Math.abs(cx) > 0.1 || Math.abs(cy) > 0.1) {
        text.style.transform = `translate3d(${cx}px, ${cy}px, 0) skewX(${cx * -0.1}deg)`;
        raf = requestAnimationFrame(tick);
      } else {
        text.style.transform = '';
      }
    };

    const onMove = (e: MouseEvent) => {
      const rect = wrap.getBoundingClientRect();
      const diffX = e.clientX - (rect.left + rect.width / 2);
      const diffY = e.clientY - (rect.top + rect.height / 2);
      x = diffX * 0.2;
      y = diffY * 0.35;
    };

    const onEnter = () => {
      isHovering = true;
      wrap.addEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    };

    const onLeave = () => {
      isHovering = false;
      x = 0;
      y = 0;
      wrap.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    };

    wrap.addEventListener("mouseenter", onEnter);
    wrap.addEventListener("mouseleave", onLeave);

    return () => {
      wrap.removeEventListener("mouseenter", onEnter);
      wrap.removeEventListener("mouseleave", onLeave);
      wrap.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <span className="menu-link-wrapper" ref={wrapperRef}>
      <a ref={linkRef} href={href} onClick={onClick} onMouseEnter={onMouseEnter} onFocus={onFocus}>
        <span ref={textRef} style={{ display: 'inline-block', willChange: 'transform' }}>{children}</span>
      </a>
    </span>
  );
}

export function Nav() {
  const [open, setOpen] = useState(false);
  const savannaMapCtrlRef = useRef<SavannaMapController | null>(null);
  const [activeSection, setActiveSection] = useState<MapSection>("home");
  const menuRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const lastOpenRef = useRef(false);
  const handleControllerReady = useCallback((ctrl: SavannaMapController | null) => {
    savannaMapCtrlRef.current = ctrl;
  }, []);

  useEffect(() => { document.body.classList.toggle("menu-open", open); return () => document.body.classList.remove("menu-open"); }, [open]);

  useEffect(() => {
    let focusFrame = 0;
    if (open) {
      lastOpenRef.current = true;
      focusFrame = requestAnimationFrame(() => firstLinkRef.current?.focus());
    } else if (lastOpenRef.current) {
      lastOpenRef.current = false;
      toggleRef.current?.focus();
    }
    return () => cancelAnimationFrame(focusFrame);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const order: MapSection[] = ["home", "about", "work", "expertise", "experience", "contact"];
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); setOpen(false); return; }
      if (event.key === "ArrowRight" || event.key === "ArrowDown" || event.key === "ArrowLeft" || event.key === "ArrowUp") {
        event.preventDefault();
        const current = Math.max(0, order.indexOf(activeSection ?? "home"));
        const next = event.key === "ArrowRight" || event.key === "ArrowDown" ? (current + 1) % order.length : (current - 1 + order.length) % order.length;
        const section = order[next]; setActiveSection(section); savannaMapCtrlRef.current?.focus(section); menuRef.current?.querySelectorAll<HTMLButtonElement>(".map-marker")[next]?.focus(); return;
      }
      if (event.key !== "Tab") return;
      const focusables = menuRef.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
      if (!focusables?.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, activeSection]);

  const handleLinkHover = (section?: MapSection) => {
    if (section) { setActiveSection(section); savannaMapCtrlRef.current?.focus(section); }
  };

  const closeMenu = () => setOpen(false);
  const selectFromMap = (section: MapSection) => {
    setActiveSection(section); setOpen(false);
    const href = section === "home" ? "#top" : section === "work" ? "#work" : section === "expertise" ? "#expertise" : `#${section}`;
    requestAnimationFrame(() => { window.location.hash = href.slice(1); });
  };

  return <header className="nav">
    <a className="mark" href="#top" aria-label="Anurag, home">A<span>°</span></a>
    <button ref={toggleRef} className="menu-button" onClick={() => setOpen(value => !value)} aria-expanded={open} aria-controls="main-menu"><span>{open ? "CLOSE" : "MENU"}</span><i /></button>
    <nav ref={menuRef} id="main-menu" className={open ? "menu active" : "menu"} aria-hidden={!open} inert={!open} aria-label="Main navigation">
      <div className="menu-shell">
      <div className="menu-heading"><p>EXPLORE / 2026</p><span>07.9169° S&nbsp;&nbsp; / &nbsp;&nbsp;39.2243° E</span></div>
      <div className="menu-body">
      <div className="menu-links">
        <span className="menu-index">00 — ORIGIN</span>
        <MagneticMenuLink href="#top" linkRef={firstLinkRef} onClick={closeMenu} onMouseEnter={() => handleLinkHover("home")} onFocus={() => handleLinkHover("home")}>Home</MagneticMenuLink>
        <span className="menu-index">01 — FIELD NOTES</span>
        <MagneticMenuLink href="#about" onClick={closeMenu} onMouseEnter={() => handleLinkHover("about")} onFocus={() => handleLinkHover("about")}>About</MagneticMenuLink>
        <MagneticMenuLink href="#work" onClick={closeMenu} onMouseEnter={() => handleLinkHover("work")} onFocus={() => handleLinkHover("work")}>Selected work</MagneticMenuLink>
        <MagneticMenuLink href="#expertise" onClick={closeMenu} onMouseEnter={() => handleLinkHover("expertise")} onFocus={() => handleLinkHover("expertise")}>Expertise</MagneticMenuLink>
        <MagneticMenuLink href="#experience" onClick={closeMenu} onMouseEnter={() => handleLinkHover("experience")} onFocus={() => handleLinkHover("experience")}>Routing lab</MagneticMenuLink>
        <span className="menu-index">02 — BASECAMP</span>
        <MagneticMenuLink href="#contact" onClick={closeMenu} onMouseEnter={() => handleLinkHover("contact")} onFocus={() => handleLinkHover("contact")}>Contact</MagneticMenuLink>
      </div>
      <div className="menu-stage" aria-hidden="true"><span className="menu-stage-kicker">LIVE TERRAIN / FIELD 01</span><span className="menu-stage-line"/><SavannaMap open={open} active={activeSection} onHover={setActiveSection} onSelect={selectFromMap} onControllerReady={handleControllerReady} /></div>
      </div>
      <div className="menu-footer"><span>THE HORIZON IS OPEN</span><span>ENGINEERED WITH INTENT <b>↗</b></span></div>
      </div>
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
 useEffect(() => { const el=document.querySelector<HTMLElement>(".cursor"); if(!el) return; let x=0,y=0,cx=0,cy=0,raf=0;const tick=()=>{cx+=(x-cx)*.22;cy+=(y-cy)*.22;el.style.transform=`translate3d(${cx}px,${cy}px,0)`;raf=requestAnimationFrame(tick)}; const move=(e:MouseEvent)=>{x=e.clientX;y=e.clientY};const over=(e:Event)=>el.classList.toggle("cursor-active",!!(e.target as HTMLElement).closest("a,button,.project-visual"));window.addEventListener("mousemove",move);document.addEventListener("mouseover",over);raf=requestAnimationFrame(tick);return()=>{cancelAnimationFrame(raf);window.removeEventListener("mousemove",move);document.removeEventListener("mouseover",over)}},[]);
 return <div className="cursor" aria-hidden="true"/>;
}
