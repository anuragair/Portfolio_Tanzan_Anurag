"use client";
import { useEffect } from "react";

export default function ExperienceLayer(){
 useEffect(()=>{
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const touch=matchMedia("(pointer: coarse)").matches;
  const reveals=[...document.querySelectorAll<HTMLElement>(".manifesto-grid,.section-head,.project,.expertise-intro,.expertise li,.timeline article,.contact h2")];
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in-view");io.unobserve(e.target)}}),{threshold:.12,rootMargin:"0px 0px -8%"}); reveals.forEach(e=>{e.classList.add("reveal");io.observe(e)});
  if(reduced)return()=>io.disconnect();
  let raf=0;
  const scroll=()=>{if(raf)return;raf=requestAnimationFrame(()=>{const y=scrollY,h=innerHeight,hero=Math.min(y/h,1);document.documentElement.style.setProperty("--hero-scroll",String(hero));document.documentElement.style.setProperty("--journey",String(y/(document.body.scrollHeight-h)));raf=0})};
  addEventListener("scroll",scroll,{passive:true});scroll();
  const projectMoves: Array<[HTMLElement,(e:PointerEvent)=>void,(e:PointerEvent)=>void]>=[];
  if(!touch) document.querySelectorAll<HTMLElement>(".project").forEach(project=>{const visual=project.querySelector<HTMLElement>(".project-visual");if(!visual)return;const move=(e:PointerEvent)=>{const r=visual.getBoundingClientRect();visual.style.setProperty("--px",`${(e.clientX-r.left)/r.width-.5}`);visual.style.setProperty("--py",`${(e.clientY-r.top)/r.height-.5}`)};const leave=()=>{visual.style.setProperty("--px","0");visual.style.setProperty("--py","0")};project.addEventListener("pointermove",move);project.addEventListener("pointerleave",leave);projectMoves.push([project,move,leave])});
  return()=>{io.disconnect();removeEventListener("scroll",scroll);cancelAnimationFrame(raf);projectMoves.forEach(([p,m,l])=>{p.removeEventListener("pointermove",m);p.removeEventListener("pointerleave",l)})};
 },[]);return null;
}
