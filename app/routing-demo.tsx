"use client";

import { useState } from "react";

export default function RoutingDemo() {
  const [online, setOnline] = useState([true, true, true]);
  const [routing, setRouting] = useState({ last: -1, count: 0 });
  function connect() {
    setRouting(previous => {
      for (let offset = 1; offset <= online.length; offset++) {
        const next = (previous.last + offset) % online.length;
        if (online[next]) return { last: next, count: previous.count + 1 };
      }
      return previous;
    });
  }
  return <div className="routing-demo">
    <p className="eyebrow">ROUND-ROBIN SIMULATOR</p>
    <h3>Route a connection.</h3>
    <p>Toggle backend availability, then send a connection to the next healthy server.</p>
    <div className="server-pool">{online.map((available, index) =>
      <button key={index} aria-pressed={available} onClick={() => setOnline(pool => pool.map((value, i) => i === index ? !value : value))}>
        <strong>TCP / 0{index + 1}</strong>{available ? "Online" : "Offline"}
      </button>
    )}</div>
    <button className="connect" disabled={!online.some(Boolean)} onClick={connect}>Send connection →</button>
    <output aria-live="polite">{!online.some(Boolean) ? "No healthy backends available" : routing.count ? `Connection ${routing.count} → TCP / 0${routing.last + 1}` : "Waiting for first connection"}</output>
  </div>;
}
