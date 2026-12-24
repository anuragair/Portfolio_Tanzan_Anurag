"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { Arrow } from "./ink";
import { email, github, linkedin, resume } from "./links";
import type { Snippets, Example } from "./code-tour";

const CodeTour = dynamic(() => import("./code-tour"));
const Study = dynamic(() => import("./study"));
const titles = {
  commands: "Quick actions",
  tour: "Inside the code",
  brain: "RepoBrain",
  routing: "TCP Load Balancer",
  vision: "Face Recognizer",
};
type Panel = keyof typeof titles;
type Open = (name: Panel, example?: Example) => void;
const PanelContext = createContext<Open>(() => {});

export function OpenPanel({
  panel,
  example,
  children,
  className = "study-link",
}: {
  panel: Panel;
  example?: Example;
  children: ReactNode;
  className?: string;
}) {
  const open = useContext(PanelContext);
  return (
    <button
      aria-keyshortcuts={panel === "commands" ? "Meta+k Control+k" : undefined}
      className={className}
      onClick={() => open(panel, example)}
      aria-haspopup="dialog"
    >
      {children}
    </button>
  );
}

export function Commands() {
  const [modifier, setModifier] = useState("⌘");
  useEffect(() => {
    if (!/Mac|iPhone|iPad/.test(navigator.platform)) setModifier("Ctrl");
  }, []);
  return (
    <OpenPanel panel="commands" className="command-trigger">
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <circle cx="10" cy="10" r="7" />
        <path d="m15 15 6 6" />
      </svg>
      <span className="sr-only">Quick actions</span>
      <kbd aria-hidden="true">{modifier} K</kbd>
    </OpenPanel>
  );
}

type Action = { name: string; section: string; panel?: Panel; example?: Example; href?: string };
const actions: Action[] = [
  { name: "Explore RepoBrain", section: "Work", href: "#repobrain" },
  { name: "Download résumé", section: "PDF · CV", href: resume },
  { name: "Inspect this website", section: "Code tour", panel: "tour" },
  { name: "Run the load balancer", section: "C++ · TCP", href: "#routing" },
  { name: "Scan a face sample", section: "Vision", href: "#vision" },
  { name: "Copy email address", section: "Contact" },
  { name: "Read engineering notes", section: "Activity", href: "#notes" },
  { name: "Open GitHub", section: "Profile", href: github },
  { name: "View LinkedIn", section: "Profile", href: linkedin },
  { name: "About Anurag", section: "About", href: "#about" },
  { name: "Let’s talk", section: "Contact", href: "#contact" },
  { name: "Go home", section: "Home", href: "#workshop" },
  { name: "RepoBrain architecture", section: "Case study", panel: "brain" },
  { name: "Face Recognizer test", section: "Case study", panel: "vision" },
  { name: "TCP benchmark", section: "Case study", panel: "routing" },
  { name: "How is this deployed?", section: "GitHub Pages", panel: "tour", example: "deploy" },
];

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function Palette({ close }: { close: () => void }) {
  const [term, setTerm] = useState("");
  const [index, setIndex] = useState(0);
  const [message, setMessage] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const open = useContext(PanelContext);
  const results = actions.filter(({ name, section }) =>
    normalize(term.trim())
      .split(/\s+/)
      .every((word) => normalize(name + " " + section).includes(word)),
  );
  useEffect(() => {
    input.current?.focus();
  }, []);
  useEffect(() => {
    document.getElementById("action-" + index)?.scrollIntoView({ block: "nearest" });
  }, [index, term]);

  async function activate(item: Action) {
    if (item.panel) return open(item.panel, item.example);
    if (item.href) {
      close();
      const link = document.createElement("a");
      link.href = item.href;
      if (item.href === resume) link.download = "";
      if (item.href.startsWith("https:")) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }
      document.body.appendChild(link);
      link.click();
      link.remove();
      return;
    }
    try {
      await navigator.clipboard.writeText(email);
      setMessage("Email copied!");
    } catch {
      setMessage(email);
    }
  }

  return (
    <div className="palette">
      <input
        ref={input}
        type="text"
        role="combobox"
        aria-label="Find an action"
        placeholder="Search projects, résumé, links…"
        aria-expanded="true"
        aria-controls="quick-list"
        autoComplete="off"
        aria-activedescendant={results.length ? "action-" + index : undefined}
        value={term}
        onChange={(e) => {
          setTerm(e.target.value);
          setIndex(0);
          setMessage("");
        }}
        onKeyDown={(e) => {
          if (!results.length || e.nativeEvent.isComposing) return;
          if (e.key === "Enter") void activate(results[index]);
          if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
          e.preventDefault();
          setIndex((index + (e.key === "ArrowDown" ? 1 : -1) + results.length) % results.length);
        }}
      />
      <div id="quick-list" role="listbox" aria-label="Matching actions">
        {results.map((item, i) => (
          <button
            key={item.name}
            role="option"
            aria-selected={i === index}
            id={"action-" + i}
            tabIndex={-1}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => void activate(item)}
          >
            {item.name}
            <small>{item.section}</small>
          </button>
        ))}
      </div>
      <p role="status">
        {!results.length
          ? "No match. Try “code” or “work”."
          : message || "↑ ↓  Select     ↵  Open     Esc  Close"}
      </p>
    </div>
  );
}

export function Workshop({ children, snippets }: { children: ReactNode; snippets: Snippets }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState<{ name: Panel; example: Example } | null>(null);
  function open(name: Panel, example: Example = "glyph") {
    setCurrent({ name, example });
  }
  function close() {
    dialog.current?.close();
    setCurrent(null);
  }
  useEffect(() => {
    const modal = dialog.current;
    if (!modal || !current) return;
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
    modal
      .querySelector<HTMLElement>(current.name === "commands" ? "input" : ".tour-close")
      ?.focus({ preventScroll: true });
  }, [current]);

  useEffect(() => {
    let sequence = "";
    function keydown(e: KeyboardEvent) {
      const key = e.key.toLowerCase();
      if ((e.metaKey || e.ctrlKey) && key === "k") {
        e.preventDefault();
        if (dialog.current?.open && dialog.current.querySelector(".palette")) close();
        else open("commands");
      } else if (
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !e.repeat &&
        !dialog.current?.open &&
        !(e.target as Element).closest?.("input,textarea,select,[contenteditable]")
      ) {
        sequence = (sequence + key).slice(-3);
        if (sequence === "ink") {
          sequence = "";
          window.dispatchEvent(new Event("workshop:ink"));
        }
      }
    }
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, []);

  return (
    <PanelContext.Provider value={open}>
      {children}
      <dialog
        ref={dialog}
        className="code-tour"
        data-panel={current?.name}
        aria-labelledby="panel-title"
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClick={(e) => {
          if (e.target !== e.currentTarget) return;
          const r = e.currentTarget.getBoundingClientRect();
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
            close();
        }}
      >
        {current && (
          <>
            <header>
              <h2 id="panel-title">
                {titles[current.name]}
                <b>.</b>
              </h2>
              <button className="tour-close" aria-label="Close dialog" onClick={close}>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  width="24"
                  height="24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M5 5l14 14M19 5 5 19" />
                </svg>
              </button>
            </header>
            {current.name === "commands" ? (
              <Palette close={close} />
            ) : current.name === "tour" ? (
              <CodeTour initial={current.example} snippets={snippets} />
            ) : (
              <Study id={current.name} />
            )}
          </>
        )}
      </dialog>
    </PanelContext.Provider>
  );
}
