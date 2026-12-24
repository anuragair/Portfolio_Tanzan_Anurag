"use client";
import { Expression } from "./ink";
import { useState } from "react";
import { nextBackend } from "./workshop/routing";

const routes = ["M94 98 C180 98 170 30 265 30", "M94 98 H265", "M94 98 C180 98 170 166 265 166"];

export default function RoutingDemo() {
  const [healthy, setHealthy] = useState(true);
  const [traffic, setTraffic] = useState({ count: 0, last: -1 });
  function send() {
    setTraffic((old) => {
      return { count: old.count + 1, last: nextBackend(old.last, healthy) };
    });
  }
  return (
    <div className="demo">
      <div className="display routing-display">
        {(!healthy || traffic.count > 0) && <Expression mood={healthy ? "happy" : "alert"} />}
        <svg
          viewBox="0 0 370 196"
          role="img"
          aria-label={
            "TCP routing to three backends. Backend 02 is " + (healthy ? "online" : "offline")
          }
        >
          <rect x="8" y="72" width="86" height="52" rx="7" fill="#111" />
          <text x="51" y="104" fill="white">
            TCP
          </text>
          {routes.map((path, i) => {
            const offline = i === 1 && !healthy;
            const selected = i === traffic.last && !offline;
            const y = 30 + i * 68;
            return (
              <g className={offline ? "offline" : selected ? "selected" : ""} key={path}>
                <path
                  d={path}
                  stroke="currentColor"
                  strokeWidth={selected ? 3 : 1.5}
                  strokeDasharray={offline ? "5 4" : undefined}
                  fill="none"
                />
                <rect
                  x="265"
                  y={y - 22}
                  width="96"
                  height="44"
                  rx="6"
                  stroke="currentColor"
                  strokeWidth="2"
                  fill={selected ? "currentColor" : "none"}
                />
                <text x="300" y={y + 6} fill={selected ? "white" : "currentColor"}>
                  0{i + 1}
                </text>
                <circle cx="340" cy={y} r="4" fill={selected ? "white" : "currentColor"} />
                {offline && <path d="M274 119l78-42" stroke="currentColor" strokeWidth="2" />}
                {selected && (
                  <circle
                    className="packet"
                    key={traffic.count}
                    r="6"
                    fill="currentColor"
                    style={{ offsetPath: 'path("' + path + '")' }}
                  />
                )}
              </g>
            );
          })}
        </svg>
      </div>
      <div className="demo-controls">
        <button className="solid" onClick={send}>
          Send request
        </button>
        <button className="switch" aria-pressed={!healthy} onClick={() => setHealthy(!healthy)}>
          {healthy ? "Disable" : "Restore"} 02
        </button>
      </div>
      <output className="traffic">
        {traffic.count
          ? "Request #" + traffic.count + " → backend 0" + (traffic.last + 1)
          : "Round-robin routing"}
        {healthy ? "" : " · 02 offline"}
      </output>
    </div>
  );
}
