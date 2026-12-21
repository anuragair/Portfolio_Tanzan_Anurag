import { readFileSync } from "node:fs";
import { join } from "node:path";
import CodeTour from "./code-tour";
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

const github = "https://github.com/anuragair";
const email = "s.anurag9934@gmail.com";
const linkedin = "https://www.linkedin.com/in/anuragair1/";
const profiles = [
  ["GitHub", github],
  ["LinkedIn", linkedin],
  ["LeetCode", "https://leetcode.com/u/anuragair/"],
  ["Codeforces", "https://codeforces.com/profile/anuragair"],
];

function Header() {
  return (
    <header className="mast">
      <a className="brand" href="#workshop" aria-label="Anurag, home">
        a<span>.</span>
      </a>
      <nav aria-label="Main navigation">
        <a href="#workshop">Home</a>
        <a href="#repobrain">Work</a>
        <a href="#about">About</a>
      </nav>
      <div className="tools">
        <Sound />
        <a className="contact-button" href="#contact">
          Let’s talk <Arrow angle={-45} />
        </a>
      </div>
    </header>
  );
}

// Embed the exact demo functions in the static export. Only these three public files are read.
function Opening() {
  const source = join(process.cwd(), "app", "workshop");
  const snippets = {
    glyph: readFileSync(join(source, "glyph.ts"), "utf8").trimEnd(),
    motion: readFileSync(join(source, "motion.ts"), "utf8").trimEnd(),
    routing: readFileSync(join(source, "routing.ts"), "utf8").trimEnd(),
  };
  return (
    <section id="workshop" className="opening split" aria-labelledby="intro-title">
      <div className="intro">
        <p className="eyebrow">
          <Star />
          Software &amp; AI Developer
        </p>
        <h1 id="intro-title">
          <span className="line">
            <span>Anurag<b>.</b></span>
            <Sweep />
          </span>
        </h1>
        <p className="lede">
          I build software that explains codebases, recognizes faces, and routes network traffic.
        </p>
        <div className="actions">
          <a className="solid" href="#repobrain">
            Explore work <Arrow />
          </a>
          <CodeTour snippets={snippets} />
          <a className="github" href={github} aria-label="GitHub profile">
            <GitHub />
            <span>GitHub</span> <Arrow angle={-45} />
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
            <a
              href={github + "/FACE_RECOGNIZER_ATTENDANCE"}
              aria-label="Face Recognizer source on GitHub"
            >
              <GitHub />
              <Arrow angle={-45} />
            </a>
          </div>
          <p>
            Python matches faces from a live camera feed to automate attendance. Try the illustrated
            scan below.
          </p>
          <Vision />
        </article>
        <article id="routing">
          <div className="project-name">
            <h3>TCP Load Balancer</h3>
            <a href={github + "/LoadBalancer"} aria-label="TCP Load Balancer source on GitHub">
              <GitHub />
              <Arrow angle={-45} />
            </a>
          </div>
          <p>
            My C++ proxy distributes connections across healthy servers. Send a request, then take a
            server offline.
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
        <a className="studio" href="https://wildstudio.live">
          <img src="/marks/wild-studio.webp" width="190" height="38" alt="Wild Studio" />
          Visit studio <Arrow angle={-45} />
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
          I’m Anurag, a final-year Information Technology student at Arya College of Engineering and IT
          in Jaipur. I work across applied AI, computer vision, and backend systems.
        </p>
        <p className="bio">
          I worked on Salesforce data models during training at TechForce Academy. Outside class, I
          practice algorithms in C++ and publish experiments through Wild Studio.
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
      <Header />
      <SceneRail>
        <Opening />
        <RepoFeature />
        <Projects />
        <About />
        <Contact />
      </SceneRail>
    </>
  );
}
