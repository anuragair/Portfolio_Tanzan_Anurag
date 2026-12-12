import { expertise, projects } from "./data";
import { Cursor, Landscape, Nav } from "./components";
import RoutingDemo from "./routing-demo";
import HeroScene from "./hero-scene";
import ExperienceLayer from "./experience-layer";
import type { CSSProperties } from "react";
import "./hero/hero.css";

export default function Home() {
 return <main id="top"><Nav/><Cursor/><ExperienceLayer/>
  <section className="hero" aria-labelledby="hero-title"><Landscape/><HeroScene/>
    <div className="hero-kicker"><span>ANURAG SINGH</span><span>ENGINEERING PORTFOLIO</span><span>ANURAGAIR.ME</span></div>
    <h1 id="hero-title"><span className="hero-small">ENGINEERING</span><span className="hero-name-mask"><span className="hero-name">ANURAG</span></span></h1>
    <p className="hero-subtitle" aria-label="Software Developer"><span aria-hidden="true">{Array.from("Software Developer").map((letter, index) => <span key={index} style={{ "--character": index } as CSSProperties}>{letter === " " ? "\u00a0" : letter}</span>)}</span></p>
    <div className="hero-bottom"><p>I build network services in C++, web applications in JavaScript, and interactive worlds with Three.js.</p><a href="#work" className="scroll hero-journey"><span>EXPLORE MY WORK</span><svg viewBox="0 0 64 94" fill="none" aria-hidden="true"><path className="hero-coil-track" d="M31 27c16-14 34 4 22 18C37 63 5 49 10 30 16 8 48 5 54 24c7 25-35 28-30 10 3-10 17-8 17 1 0 12-21 15-13 33l5 17m-8-5 8 7 4-10"/><path className="hero-coil" pathLength="1" d="M31 27c16-14 34 4 22 18C37 63 5 49 10 30 16 8 48 5 54 24c7 25-35 28-30 10 3-10 17-8 17 1 0 12-21 15-13 33l5 17m-8-5 8 7 4-10"/></svg></a></div>
  </section>

  <section className="manifesto" id="about"><p className="eyebrow">01 / FIELD NOTES</p><div className="manifesto-grid"><h2>Behind<br/><em>the build.</em></h2><div><p className="lead">I’m Anurag Singh. I like software that lets you see how it works.</p><p>A TCP connection moving through a proxy and a pointer moving across a 3D map pose a similar question for me. What should the system do next, and how will the person using it know?</p><a className="text-link" href="#work">DISCOVER THE WORK <span>↘</span></a></div></div><div className="animal-track" aria-hidden="true">●　·　●　·　●</div></section>

  <section className="work" id="work"><header className="section-head"><p className="eyebrow">02 / SELECTED EXPEDITIONS</p><h2>Work from<br/>the field.</h2></header>
   <div className="projects">{projects.map((p)=><article className={`project ${p.tone}`} key={p.id}>
    <div className="project-meta"><span>{p.id}</span><span>{p.year}</span><span>{p.category}</span></div>
    <div className="project-visual" data-project={p.id} aria-hidden="true"><div className="visual-orbit"/><div className="visual-lines"/><span>{p.id === "01" ? "⇄" : p.id === "02" ? "§" : "A°"}</span></div>
    <div className="project-copy"><h3>{p.title}</h3><p>{p.description}</p><div><small>{p.tech}</small>{p.id === "01" && <a href="#experience">TRY ROUTING ↓</a>}<a href={p.href} aria-label={`View ${p.title} project`}>VIEW SOURCE <span>↗</span></a></div></div>
   </article>)}</div>
  </section>

  <section className="expertise" id="expertise"><p className="eyebrow">03 / SURVIVAL KIT</p><div className="expertise-intro"><h2>Capabilities for<br/><em>unfamiliar terrain.</em></h2><p>These are the areas I explore across the three projects above.</p></div><ol>{expertise.map((item,i)=><li key={item}><span>0{i+1}</span><h3>{item}</h3></li>)}</ol></section>

  <section className="experience" id="experience"><div className="sticky-title"><p className="eyebrow">04 / INTERACTIVE LAB</p><h2>Inside<br/>the proxy.</h2><a className="text-link" href="https://github.com/anuragair/LoadBalancer">READ THE C++ SOURCE ↗</a></div><RoutingDemo/></section>

  <section className="contact" id="contact"><div className="contact-sun" aria-hidden="true"/><p className="eyebrow">05 / BASECAMP</p><p className="contact-note">SOFTWARE ENGINEERING OPPORTUNITIES</p><h2>Let’s build<br/>something <em>alive.</em></h2><a href="mailto:s.anurag9934@gmail.com" className="contact-link">EMAIL ANURAG <span>↗</span></a></section>
  <footer><a className="mark" href="#top">A<span>°</span></a><p>ENGINEERED WITH INTENT<br/>© 2026 ANURAG</p><div><a href="https://github.com/anuragair">GITHUB</a><a href="#top">BACK TO TOP ↑</a></div></footer>
 </main>;
}
