import { BenchArt, Ink, Mascot, Ticker } from "./ink";
import "./portfolio.css";
import "./street.css";
import { Signature, Stats } from "./studio-details";
import SceneRail from "./scene-rail";
import RepoFeature from "./repo-feature";
import RoutingDemo from "./routing-demo";


const links = [
  ["GitHub","https://github.com/anuragair"],["LinkedIn","https://www.linkedin.com/in/anuragair1/"],
  ["LeetCode","https://leetcode.com/u/anuragair/"],["Codeforces","https://codeforces.com/profile/anuragair"],
  ["Wild Studio","https://wildstudio.live"]
];

export default function Home() {
  return <><a className="skip" href="#main">Skip to content</a><header className="mast"><a className="brand" href="#workshop"><b aria-hidden="true">ak.</b> anuragair.me</a><nav aria-label="Main navigation"><a href="#work">Work</a><a href="#about">About</a><a className="nav-contact" href="#contact">Contact ↗</a></nav></header>
  <SceneRail><section id="workshop" className="opening" aria-labelledby="intro-title">
    <div className="opening-copy"><p className="label">ANURAG KUMAR / SOFTWARE &amp; AI</p><h1 id="intro-title">Inside <span className="marked">my<Ink shape="circle"/></span><br/> <em>workshop.<Ink shape="sweep"/></em></h1><p className="opening-note">I’m Anurag. I build software that reads code, recognizes faces, and keeps network traffic moving.</p><a className="ink-link" href="#repobrain">Open the first project <Ink shape="arrow"/></a></div>
    <figure className="bench"><BenchArt/><figcaption><a href="#repobrain">RepoBrain ↘</a><a href="#vision">Vision ↘</a><a href="#routing">Routing ↘</a></figcaption></figure><Ticker/>
    </section>
  <RepoFeature/>
  <section id="work"><header className="section-heading"><div><p className="label">ENGINEERING PROJECTS</p><h2>Systems in practice.<Mascot/></h2></div><a href={links[0][1]}>GitHub ↗</a></header>
  <div className="projects">
    <article id="vision"><div className="visual face" aria-hidden="true"><div className="scan"><div className="mesh"/></div></div><p className="label">COMPUTER VISION</p><h3>Face Recognizer</h3><p>A Python attendance system that matches faces from a live camera feed and records attendance automatically.</p><small>Python · Machine learning</small><a href="https://github.com/anuragair/FACE_RECOGNIZER_ATTENDANCE">View source ↗</a></article>
    <article id="routing"><div className="visual proxy" aria-hidden="true"><div className="flow">TCP</div><div className="branches"><span>01　●</span><span>02　●</span><span>03　●</span></div></div><p className="label">NETWORK SYSTEMS</p><h3>TCP Load Balancer</h3><p>An asynchronous C++ proxy that rotates connections across healthy backends and forwards traffic in both directions.</p><small>C++17 · Asio · CMake</small><a href="https://github.com/anuragair/LoadBalancer">View source ↗</a></article>
  </div><RoutingDemo/></section>
  <div id="about"><Stats/><a className="studio" href="https://wildstudio.live"><div><p className="label">EXPERIMENTAL STUDIO</p><img src="/marks/wild-studio.webp" width="340" height="56" alt="Wild Studio"/></div><span>Visit the studio ↗</span></a>
  <section className="about"><div><p className="label">ABOUT</p><h2>Background.</h2></div><div><p>I’m a final-year Information Technology student at Arya College of Engineering and IT in Jaipur. My work spans LLM integration, computer vision and backend systems.</p><p>During industrial training at TechForce Academy, I worked on Salesforce data schemas and application architecture. I also practice algorithms in C++ and publish experiments through Wild Studio.</p><div className="profiles">{links.slice(0,4).map(([title,href])=><a key={title} href={href}>{title} ↗</a>)}</div></div></section></div>
  <section className="contact" id="contact"><p className="label"><i/> CONTACT</p><h2>Work with me.</h2><p className="availability">Open to internships &amp; junior roles — 2026</p><a href="mailto:s.anurag9934@gmail.com">s.anurag9934@gmail.com ↗</a><Mascot/><Signature/></section></SceneRail></>;
}
