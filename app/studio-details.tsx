"use client";
import { useEffect, useRef, useState } from "react";

const clock = new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Kolkata",hour:"2-digit",minute:"2-digit",second:"2-digit"});
export function Signature() {
  const [time,setTime]=useState("");
  useEffect(()=>{
    const tick=()=>setTime(clock.format(new Date()));
    tick();
    const timer=setInterval(tick,1000);
    return ()=>clearInterval(timer);
  },[]);
  return <div className="signature"><strong aria-hidden="true">ANURAG</strong><span>JAIPUR / {time || "IST"}</span></div>;
}

export function Stats() {
  const [progress,setProgress]=useState(1);
  const ref=useRef<HTMLDListElement>(null);
  useEffect(()=>{
    if(!ref.current || matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    let frame=0;
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return;
      observer.disconnect();
      const start=performance.now();
      function tick(now:number){
        const ratio=Math.min(1,(now-start)/550);
        setProgress(ratio);
        if(ratio<1)frame=requestAnimationFrame(tick);
      }
      frame=requestAnimationFrame(tick);
    });
    observer.observe(ref.current);
    return ()=>{observer.disconnect();cancelAnimationFrame(frame)};
  },[]);
  return <dl ref={ref} className="stats">{[[3,"Featured builds"],[2,"Coding profiles"],[1,"Experimental studio"]].map(([value,label])=><div key={label}><dt>{label}</dt><dd>{Math.round(Number(value)*progress)}</dd></div>)}</dl>;
}
