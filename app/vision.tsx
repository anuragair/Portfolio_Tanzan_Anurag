"use client";
import { useState } from "react";

const landmarks = [
  [122, 146],
  [154, 140],
  [186, 146],
  [218, 146],
  [249, 140],
  [276, 146],
  [132, 170],
  [156, 163],
  [177, 170],
  [223, 170],
  [246, 163],
  [268, 170],
  [185, 219],
  [202, 221],
  [220, 219],
  [174, 247],
  [202, 242],
  [231, 247],
  [202, 261],
  [113, 205],
  [128, 270],
  [159, 294],
  [201, 307],
  [244, 293],
  [275, 264],
  [286, 205],
];

export default function Vision() {
  const [scanned, setScanned] = useState(false);
  return (
    <div className="demo">
      <div className="display scan-display">
        <div className="sample" data-scanned={scanned}>
          <img
            loading="lazy"
            width="400"
            height="400"
            src="/marks/vision.webp"
            alt="Illustration of a classical marble head"
            draggable="false"
          />
          <svg viewBox="0 0 400 400" fill="none" stroke="currentColor" aria-hidden="true">
            <path strokeWidth="4" d="M86 146v-36h36m155 0h36v36M86 274v36h36m155 0h36v-36" />
            {scanned && (
              <g className="landmarks">
                <path
                  strokeWidth="1.4"
                  d="M122 146l32-6 32 6 32 0 31-6 27 6-8 24-22-7-23 7-5-24 2 73-18 2-17-2 1-73-9 24-21-7-24 7-10-24M132 170l-19 35 15 65 31 24 42 13 43-14 31-29 11-59-18-35M113 205l61 42 28-5 29 5 55-42M174 247l28 14 29-14-11-28 26-56m-90 0 29 56-11 28m28 14-1 46"
                />
                {landmarks.map(([x, y]) => (
                  <circle key={x + "-" + y} cx={x} cy={y} r="4" fill="currentColor" />
                ))}
              </g>
            )}
          </svg>
          {scanned && <i className="scan-beam" />}
        </div>
      </div>
      <div className="demo-controls">
        <button className="solid" aria-pressed={scanned} onClick={() => setScanned(!scanned)}>
          {scanned ? "Reset scan" : "Scan sample"}
        </button>
        <output>{scanned ? landmarks.length + " sample landmarks" : "Face landmarks"}</output>
      </div>
    </div>
  );
}
