import { expertise, experience, projects } from "./data";
import { Cursor, Landscape, Nav } from "./components";
import HeroScene from "./hero-scene";
import ExperienceLayer from "./experience-layer";
import CapabilityGate from "./capability-gate";
import type { CSSProperties } from "react";
import "./hero/hero.css";

export default function Home() {
 return <CapabilityGate><main id="top"><Nav/><Cursor/><ExperienceLayer/>
  <section className="hero" aria-labelledby="hero-title"><Landscape/><HeroScene/>
    <div className="hero-kicker"><span>07.9169° S</span><span>DIGITAL TERRITORY</span><span>39.2243° E</span></div>
    <h1 id="hero-title"><span className="hero-small">ENGINEERING</span><span className="hero-name-mask"><span className="hero-name">ANURAG</span></span></h1>
    <p className="hero-subtitle" aria-label="Digital Craftsman • Tanzania"><span aria-hidden="true">{Array.from("Digital Craftsman • Tanzania").map((letter, index) => <span key={index} style={{ "--character": index } as CSSProperties}>{letter === " " ? "\u00a0" : letter}</span>)}</span></p>
    <div className="hero-bottom"><p>Developer &amp; engineer shaping digital systems with precision, patience, and a little wild instinct.</p><a href="#about" className="scroll hero-journey"><span>BEGIN THE JOURNEY</span><svg viewBox="0 0 64 94" fill="none" aria-hidden="true"><path className="hero-coil-track" d="M31 27c16-14 34 4 22 18C37 63 5 49 10 30 16 8 48 5 54 24c7 25-35 28-30 10 3-10 17-8 17 1 0 12-21 15-13 33l5 17m-8-5 8 7 4-10"/><path className="hero-coil" pathLength="1" d="M31 27c16-14 34 4 22 18C37 63 5 49 10 30 16 8 48 5 54 24c7 25-35 28-30 10 3-10 17-8 17 1 0 12-21 15-13 33l5 17m-8-5 8 7 4-10"/></svg></a></div>
  </section>

  <section className="manifesto" id="about"><p className="eyebrow">01 / FIELD NOTES</p><div className="manifesto-grid"><h2>Built with the<br/><em>logic of nature.</em></h2><div><p className="lead">The best technology does not demand attention. It adapts, connects and endures—like an ecosystem.</p><p>I’m Anurag, an engineer working across product, infrastructure and intelligence. I turn difficult technical terrain into experiences that feel inevitable.</p><a className="text-link" href="#work">DISCOVER THE WORK <span>↘</span></a></div></div><div className="animal-track" aria-hidden="true">●　·　●　·　●</div></section>

  <section className="work" id="work"><header className="section-head"><p className="eyebrow">02 / SELECTED EXPEDITIONS</p><h2>Work from<br/>the field.</h2></header>
   <div className="projects">{projects.map((p,i)=><article className={`project ${p.tone}`} key={p.id}>
    <div className="project-meta"><span>{p.id}</span><span>{p.year}</span><span>{p.category}</span></div>
    <div className="project-visual" data-project={p.id} aria-hidden="true"><div className="visual-orbit"/><div className="visual-lines"/><span>{p.title.substring(0,1)}</span></div>
    <div className="project-copy"><h3>{p.title}</h3><p>{p.description}</p><div><small>{p.tech}</small><a href={p.href} aria-label={`View ${p.title} project`}>VIEW CASE <span>↗</span></a></div></div>
   </article>)}</div>
  </section>

  <section className="expertise" id="expertise"><p className="eyebrow">03 / SURVIVAL KIT</p><div className="expertise-intro"><h2>Capabilities for<br/><em>unfamiliar terrain.</em></h2><p>From first sketch to global scale, I build systems whose inner workings are as considered as their surface.</p></div><ol>{expertise.map((item,i)=><li key={item}><span>0{i+1}</span><h3>{item}</h3><b>↗</b></li>)}</ol></section>

  <section className="experience" id="experience"><div className="sticky-title"><p className="eyebrow">04 / MIGRATION</p><h2>A path<br/>through<br/>the years.</h2></div><div className="timeline">{experience.map((e,i)=><article key={e.period}><span className="timeline-dot">{i+1}</span><p className="period">{e.period}</p><h3>{e.role}</h3><p className="place">{e.place}</p><p>{e.detail}</p></article>)}</div></section>

  <section className="contact" id="contact"><div className="contact-sun" aria-hidden="true"/><p className="eyebrow">05 / BASECAMP</p><p className="contact-note">THE HORIZON IS OPEN</p><h2>Let’s build<br/>something <em>alive.</em></h2><a href="mailto:hello@anurag.dev" className="contact-link">START A CONVERSATION <span>↗</span></a></section>
  <footer><a className="mark" href="#top">A<span>°</span></a><p>ENGINEERED WITH INTENT<br/>© 2026 ANURAG</p><div><a href="#">LINKEDIN</a><a href="#">GITHUB</a><a href="#top">BACK TO TOP ↑</a></div></footer>
 </main></CapabilityGate>;
}
