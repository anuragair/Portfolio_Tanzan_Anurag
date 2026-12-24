"use client";

import { useEffect, useRef, useState } from "react";
import { Arrow, GitHub, Star } from "./ink";
import { portfolio } from "./links";
import { OpenPanel } from "./workshop-ui";

const history = [
  {
    sha: "e87d843899ad8f63fc10445111b40c9f29689b77",
    title: "Redesign the portfolio and add an interactive TypeScript code tour",
  },
  {
    sha: "6ec0186d1702c45c77dba536cd33e9de4028d0ad",
    title: "Stack mobile scenes and optimize offscreen rendering",
  },
  {
    sha: "2e679b52f9d201feca176e51260d072eb88ea3a9",
    title: "Support drag navigation and synchronize scene links",
  },
];

function Changelog() {
  const card = useRef<HTMLDivElement>(null);
  const [commits, setCommits] = useState(history);
  useEffect(() => {
    const controller = new AbortController();
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      fetch(
        "https://api.github.com/repos/anuragair/Portfolio_Tanzan_Anurag/commits?sha=menu-bar-3d&per_page=8",
        { signal: controller.signal, referrerPolicy: "no-referrer", credentials: "omit" },
      )
        .then((response) => (response.ok ? response.json() : []))
        .then((data) => {
          if (!Array.isArray(data)) return;
          const updates = data.flatMap((entry) => {
            const title = entry?.commit?.message
              ?.split("\n")[0]
              ?.replace(/^(feat|refactor|fix|docs)(\(.*?\))?:\s*/i, "");
            if (!title || !/^[a-f\d]{40}$/.test(entry.sha) || /^(Merge |chore:|bump )/i.test(title))
              return [];
            return [{ sha: entry.sha, title: title[0].toUpperCase() + title.slice(1) }];
          });
          if (updates.length) setCommits(updates.slice(0, 3));
        })
        .catch(() => {
          /* Keep the verified export snapshot when offline or rate-limited. */
        });
    });
    if (card.current) observer.observe(card.current);
    return () => {
      observer.disconnect();
      controller.abort();
    };
  }, []);

  return (
    <div className="logbook" ref={card}>
      <a href={portfolio + "/commits/menu-bar-3d/"} className="log-title">
        <GitHub /> Portfolio changelog <Arrow angle={-45} />
      </a>
      {commits.map(({ title, sha }) => (
        <a key={sha} className="commit" href={portfolio + "/commit/" + sha}>
          <code>{sha.slice(0, 7)}</code>
          <span>{title}</span>
          <Arrow angle={-45} />
        </a>
      ))}
    </div>
  );
}

export default function Journal() {
  return (
    <section id="notes" className="journal split" aria-labelledby="notes-title">
      <div>
        <p className="eyebrow">
          <Star /> Currently building
        </p>
        <h2 id="notes-title">
          Engineering
          <br />
          notes<b>.</b>
        </h2>
        <p className="lede">
          I’m turning this portfolio into a code tour. Each example pairs an explanation with a function
          you can run and inspect.
        </p>
        <div className="articles">
          <OpenPanel panel="tour" example="motion" className="note">
            <small>01</small> Scrolling across refresh rates <Arrow />
          </OpenPanel>
          <OpenPanel panel="routing" className="note">
            <small>02</small> The first connection after a failure <Arrow />
          </OpenPanel>
          <OpenPanel panel="vision" className="note">
            <small>03</small> Preventing duplicate check-ins <Arrow />
          </OpenPanel>
        </div>
      </div>
      <div>
        <Changelog />
        <div className="elsewhere">
          <a href="https://github.com/anu11rag/Debsoc-website/pull/1">
            <small>Open source · PR #1</small>Debsoc stylesheet fix <Arrow angle={-45} />
          </a>
          <a href="https://codeforces.com/submissions/anuragair">
            <small>Codeforces · Dec 2026</small>21 problems solved <Arrow angle={-45} />
          </a>
        </div>
      </div>
    </section>
  );
}
