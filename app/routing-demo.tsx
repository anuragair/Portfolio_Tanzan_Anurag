"use client";
import { useState } from "react";
export default function RoutingDemo() {
  const [healthy,setHealthy]=useState(true);
  const [traffic,setTraffic]=useState({count:0,last:-1,log:[] as string[]});
  function send(){
    setTraffic(old=>{
      let backend=(old.last+1)%3;
      if(backend===1 && !healthy) backend=2;
      const count=old.count+1;
      const line=`req #${count} → backend 0${backend+1}`;
      return {count,last:backend,log:[line,...old.log].slice(0,4)};
    });
  }
  return <section className="router" aria-label="Interactive round-robin load balancer">
    <div><h3>Route a request.</h3><p>Take backend 02 offline and watch the proxy skip it.</p>
    <button onClick={send}>Send request →</button> <button aria-pressed={!healthy} onClick={()=>setHealthy(!healthy)}>{healthy?"Kill":"Restore"} backend 02</button></div>
    <div><div className="route-path"><b>TCP</b><div className="destinations">{[0,1,2].map(i=><span key={i} className={traffic.last===i?"chosen":""}>{traffic.last===i&&<i key={traffic.count}/>}0{i+1} · {i===1&&!healthy?"offline":"online"}</span>)}</div></div>
    <div className="request-log" role="log" aria-label="Request history">{traffic.log.length?traffic.log.map(line=><div key={line}>{line}</div>):"Waiting for a request"}</div></div></section>;
}
