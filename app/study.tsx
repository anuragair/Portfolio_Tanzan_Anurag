"use client";

import { useState } from "react";
import { Arrow, GitHub } from "./ink";
import { sources } from "./links";
import { OpenPanel } from "./workshop-ui";
import capture from "./vision-sample.json";
import { nextBackend } from "./workshop/routing";

const studies = {
  brain: {
    stack: "React · Express · MongoDB Atlas · Gemini",
    goal: "Where should I start reading a new repository? I wanted an answer I could check against the code.",
    path: ["GitHub tree", "Code chunks", "Vector search", "Cited answer"],
    decision:
      "I index chunks with their original paths. For each question, Atlas searches up to 150 candidates and returns up to 10 matches. The prompt pairs each excerpt with its path so a reader can check the answer.",
    limit:
      "A missing chunk can hide a dependency. I ask the model to flag missing context and return source snippets alongside the answer. The guided portfolio examples are written in advance and run locally.",
    file: "packages/server/src/services/query.service.js",
    revision: "7f9dc8c27e90591acd25b00df1a39c14b888701b",
  },
  vision: {
    stack: "Python · OpenCV · dlib · SQLite · Flask",
    goal: "A camera can see the same person many times in a minute. The attendance log should only record one check-in.",
    path: ["Camera", "128-D encoding", "Match", "SQLite"],
    decision:
      "I process alternate frames at a quarter of the original width and height. A match needs an embedding distance of 0.45 or less. SQLite checks the previous hour for that identity before inserting a row.",
    limit:
      "Smaller frames can obscure distant faces. This replay uses one drawing at two resolutions. The distance is specific to that example. Real-world accuracy needs a labeled image set.",
    file: "database.py",
    revision: "2f5beef6001eb485d2605a98a1a4460bd8808e11",
  },
  routing: {
    stack: "C++17 · Standalone Asio · YAML · CMake",
    goal: "How can a TCP proxy keep accepting connections when one of its backends disappears?",
    path: ["TCP listener", "Round robin", "Async connect", "Relay bytes"],
    decision:
      "I separated server selection from the session that relays bytes. When a connection fails, the proxy marks that backend unhealthy. The next client skips it without inspecting the protocol inside the TCP stream.",
    limit:
      "The first failed connection closes. There is no transparent retry or automatic health recovery. The browser simulator demonstrates selection after a failure has been detected.",
    file: "src/core/session.cpp",
    revision: "e5369c09d97e6a574287b9fce2613fbf920f96e3",
  },
};

function ContextCheck() {
  const [offline, setOffline] = useState(true);
  const result = nextBackend(0, !offline);
  return (
    <div className="evidence">
      <p>Example / check a citation</p>
      <h3>Which server follows 01?</h3>
      <p>
        Guided answer · The next server is 0{result + 1} because 02 is {offline ? "offline" : "online"}.
      </p>
      <pre>
        app/workshop/routing.ts{"\n"}nextBackend(0, {String(!offline)}) → {result}
        {"\n"}Displayed server → 0{result + 1}
      </pre>
      <button className="switch" aria-pressed={offline} onClick={() => setOffline(!offline)}>
        {offline ? "Restore" : "Disable"} 02
      </button>
      <OpenPanel className="text-link" panel="tour" example="routing">
        Check the function <Arrow />
      </OpenPanel>
    </div>
  );
}

function AttendanceCheck() {
  const [step, setStep] = useState(4);
  const events = ["A", "A", "B", "A"];
  const rows = events.slice(0, step);
  return (
    <div className="evidence">
      <p>SQLite / recorded test</p>
      <h3>
        {new Set(rows).size} {step > 2 ? "rows" : "row"} from {step}{" "}
        {step === 1 ? "check-in" : "check-ins"}
      </h3>
      <ol className="checkins" aria-live="polite">
        {events.map((id, i) => (
          <li key={i}>
            0{i + 1} · ID {id}{" "}
            <span>{i >= step ? "Pending" : rows.indexOf(id) === i ? "Logged" : "Cooldown"}</span>
          </li>
        ))}
      </ol>
      <button className="switch" onClick={() => setStep(step === events.length ? 1 : step + 1)}>
        {step === events.length ? "Replay test" : "Next check-in"}
      </button>
      <a download className="text-link" href="/evidence/attendance_check.py">
        Download test <Arrow angle={90} />
      </a>
    </div>
  );
}

function Benchmark() {
  return (
    <div className="evidence">
      <p>Local benchmark / macOS</p>
      <h3>6,495 connections/s</h3>
      <p>
        I ran the release build on loopback. After 30 warm-ups, 999 sequential one-byte exchanges across
        three backends took 0.1538 seconds.
      </p>
      <pre>
        Before{"\n"}1 2 3 1 2 3{"\n\n"}Stopping 2{"\n"}1 closed 3 1 3 1 3 1
      </pre>
      <a className="text-link" download href="/evidence/route_check.py">
        Download benchmark <Arrow angle={90} />
      </a>
    </div>
  );
}

export default function Study({ id }: { id: keyof typeof studies }) {
  const item = studies[id];
  return (
    <div className="study">
      <p className="tour-subtitle">{item.stack}</p>
      <ol className="pipeline">
        {item.path.map((part, i) => (
          <li key={part}>
            <small>0{i + 1}</small>
            {part}
            {i < 3 && <Arrow />}
          </li>
        ))}
      </ol>
      <div className="study-grid">
        <div>
          <h3>{item.goal}</h3>
          <p>{item.decision}</p>
          {id === "vision" && (
            <div className="record">
              <h4>Recorded scan</h4>
              <p>
                I enrolled the illustration at {capture.size} px. At {capture.size / 4} px, dlib
                returned a distance of {capture.distance}. The first match added a row and the repeat
                triggered the cooldown.
              </p>
              <a className="text-link" download href="/evidence/vision_check.py">
                Download scan test <Arrow angle={90} />
              </a>
            </div>
          )}
          <h4>Trade-offs</h4>
          <p>{item.limit}</p>
          <div className="project-links">
            <a href={sources[id]} className="text-link" target="_blank" rel="noreferrer">
              <GitHub /> Repository
            </a>
            <a
              className="text-link"
              target="_blank"
              rel="noreferrer"
              href={sources[id] + "/blob/" + item.revision + "/" + item.file}
            >
              {item.file.split("/").pop()} <Arrow angle={-45} />
            </a>
          </div>
        </div>
        {id === "vision" ? <AttendanceCheck /> : id === "routing" ? <Benchmark /> : <ContextCheck />}
      </div>
    </div>
  );
}
