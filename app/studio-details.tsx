"use client";
import { useEffect, useState } from "react";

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
