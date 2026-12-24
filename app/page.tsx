import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Commands, OpenPanel, Workshop } from "./workshop-ui";
import Journal from "./journal";
import { github, email, linkedin, resume, sources } from "./links";
import Inspector from "./inspector";
import { Arrow, GitHub, Star, Sweep } from "./ink";
import { CopyEmail, Sound } from "./studio-details";
import SceneRail from "./scene-rail";
import RepoFeature from "./repo-feature";
import RoutingDemo from "./routing-demo";
import Vision from "./vision";
import "./portfolio.css";
import "./street.css";
import "./code-tour.css";
import "./workshop.css";

const profiles = [
  ["GitHub", github],
  ["LinkedIn", linkedin],
  ["LeetCode", "https://leetcode.com/u/anuragair/"],
  ["Codeforces", "https://codeforces.com/profile/anuragair"],
];

function Header() {
  return (
    <header className="mast">
      <a className="brand" href="#workshop" aria-label="a. Anurag, home">
        a<span>.</span>
      </a>
      <nav aria-label="Main navigation">
        <a href="#workshop">Home</a>
        <a href="#repobrain">Work</a>
        <a href="#notes">Notes</a>
        <a href="#about">About</a>
      </nav>
      <div className="tools">
        <Sound />
        <Commands />
        <a className="contact-button" href="#contact">
          Let’s talk <Arrow angle={-45} />
        </a>
      </div>
    </header>
  );
}

// Only embed the public examples and the build step. No runtime GitHub token is required.
function readExamples() {
  const source = join(process.cwd(), "app", "workshop");
  return {
    glyph: readFileSync(join(source, "glyph.ts"), "utf8").trimEnd(),
    motion: readFileSync(join(source, "motion.ts"), "utf8").trimEnd(),
    routing: readFileSync(join(source, "routing.ts"), "utf8").trimEnd(),
    deploy:
      readFileSync(join(process.cwd(), ".github/workflows/deploy-pages.yml"), "utf8")
        .match(/      - name: Install dependencies[\s\S]*?path: \.\/out/)?.[0]
        .replace(/^      /gm, "") ?? "",
  };
}

function Resume() {
  return (
    <a className="text-link resume" href={resume} download>
      Résumé <Arrow angle={90} />
    </a>
  );
}

function Opening() {
  return (
    <section id="workshop" className="opening split" aria-labelledby="intro-title">
      <div className="intro">
        <p className="eyebrow">
          <Star />
          Software &amp; AI Developer
        </p>
        <h1 id="intro-title">
          <span className="line">
            <span>
              Anurag<b>.</b>
            </span>
            <Sweep />
          </span>
        </h1>
        <p className="lede">
          I build AI tools for reading code, computer vision apps and C++ backend systems.
        </p>
        <p className="availability">
          <span>Open to internships &amp; junior roles</span> <span>Class of 2027</span>
        </p>
        <div className="actions">
          <a className="solid" href="#repobrain">
            Explore work <Arrow />
          </a>
          <Resume />
          <OpenPanel panel="tour" className="tour-trigger">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              width="21"
              height="21"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18" />
            </svg>
            Code tour
          </OpenPanel>
          <a className="github" href={github} aria-label="GitHub profile" title="GitHub profile">
            <GitHub />
          </a>
        </div>
      </div>
      <Inspector />
    </section>
  );
}

function Projects() {
  return (
    <section id="work" className="projects" aria-labelledby="projects-title">
      <header className="project-heading">
        <h2 id="projects-title">
          Inside the lab<b>.</b>
        </h2>
        <a className="text-link" href={github}>
          All repositories <Arrow angle={-45} />
        </a>
      </header>
      <div className="experiment-grid">
        <article id="vision">
          <div className="project-name">
            <h3>Face Recognizer</h3>
            <a href={sources.vision} aria-label="Face Recognizer source on GitHub">
              <GitHub />
              <Arrow angle={-45} />
            </a>
          </div>
          <p>
            Replay my Python attendance system on this illustration, from unknown face to repeat
            check-in. <OpenPanel panel="vision">Read case study ↗</OpenPanel>
          </p>
          <Vision />
        </article>
        <article id="routing">
          <div className="project-name">
            <h3>TCP Load Balancer</h3>
            <a href={sources.routing} aria-label="TCP Load Balancer source on GitHub">
              <GitHub />
              <Arrow angle={-45} />
            </a>
          </div>
          <p>
            My C++17 proxy routes TCP connections. Try the round-robin simulator below.{" "}
            <OpenPanel panel="routing">Read case study ↗</OpenPanel>
          </p>
          <RoutingDemo />
        </article>
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="about" className="about split" aria-labelledby="about-title">
      <div className="studio-art">
        <img
          loading="lazy"
          draggable="false"
          width="1400"
          height="933"
          alt="The workshop mascot at a desk with a keyboard, lamp, and servers"
          src="/marks/workbench.webp"
        />
        <a className="field-link" href="#notes">
          <Star /> Read my engineering notes <Arrow />
        </a>
      </div>
      <div>
        <p className="eyebrow">
          <Star />
          Jaipur, India
        </p>
        <h2 id="about-title">
          About me<b>.</b>
        </h2>
        <p className="bio">
          I’m Anurag, a final-year IT student at Arya College of Engineering and IT in Jaipur. I like to
          follow a request all the way through a system, from a click in React to the code that picks a
          server.
        </p>
        <p className="bio">
          During my 2025 industrial training at TechForce Academy, I designed Salesforce data models.
          These days I’m exploring how to make AI answers easier to verify, and practicing algorithms in
          C++.
        </p>
        <div className="profiles">
          {profiles.map(([name, href]) => (
            <a className="text-link" key={name} href={href}>
              {name}
              <Arrow angle={-45} />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section id="contact" className="contact split" aria-labelledby="contact-title">
      <div>
        <p className="eyebrow">
          <Star />
          Open to internships &amp; junior roles
        </p>
        <h2 id="contact-title">
          Let’s <br />
          talk<b>.</b>
        </h2>
        <a className="email" href={"mailto:" + email}>
          <span className="address">{email}</span> <Arrow angle={-45} />
        </a>
        <div className="actions">
          <CopyEmail email={email} />
          <Resume />
          <a className="text-link" href={linkedin}>
            LinkedIn <Arrow angle={-45} />
          </a>
        </div>
      </div>
      <div className="poster">
        <img
          src="/marks/phone.webp"
          alt="The workshop mascot answering a red rotary phone"
          width="1254"
          height="1254"
          loading="lazy"
          draggable="false"
        />
        <span className="cheer" aria-hidden="true">
          <Star /> Copied! <Star />
        </span>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Workshop snippets={readExamples()}>
        <Header />
        <SceneRail>
          <Opening />
          <RepoFeature />
          <Projects />
          <Journal />
          <About />
          <Contact />
        </SceneRail>
      </Workshop>
    </>
  );
}
