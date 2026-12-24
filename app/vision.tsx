"use client";

import { useState } from "react";
import { Expression } from "./ink";
import capture from "./vision-sample.json";

const [top, right, bottom, left] = capture.box;
const features = Object.values(capture.features);
const labels: Record<string, string> = { unknown: "Unknown", new: "Matched", cooldown: "Cooldown" };
const controls = ["Replay scan", "Register & scan", "Scan again", "Reset"];

export default function Vision() {
  const [frame, setFrame] = useState(0);
  const event = capture.steps[frame - 1];
  return (
    <div className="demo">
      <div className="display scan-display">
        {event && <Expression mood={event.status === "unknown" ? "alert" : "happy"} />}
        <div className="sample" data-scanned={!!event}>
          <img
            loading="lazy"
            width={capture.size}
            height={capture.size}
            src="/marks/vision.webp"
            alt="Illustration of a classical marble head"
            draggable="false"
          />
          <svg
            viewBox={"0 0 " + capture.size + " " + capture.size}
            fill="none"
            stroke="currentColor"
            aria-hidden="true"
          >
            <rect
              x={left}
              y={top}
              width={right - left}
              height={bottom - top}
              strokeWidth="4"
              strokeDasharray="30 188 60 184 60 188 60 184 30"
            />
            {event && (
              <g className="landmarks">
                {features.map((points, i) => (
                  <g key={i}>
                    <polyline
                      strokeWidth="2"
                      points={points.map((point) => point.join(",")).join(" ")}
                    />
                    {points.map(([x, y], j) => (
                      <circle key={j} cx={x} cy={y} r="3" fill="currentColor" />
                    ))}
                  </g>
                ))}
              </g>
            )}
          </svg>
          {event && <i key={frame} className="scan-beam" />}
        </div>
      </div>
      <div className="demo-controls">
        <button className="solid" onClick={() => setFrame((frame + 1) % controls.length)}>
          {controls[frame]}
        </button>
        <output>
          {event
            ? labels[event.status] + " · " + event.rows + (event.rows === 1 ? " row" : " rows")
            : "Recorded · dlib"}
        </output>
      </div>
    </div>
  );
}
