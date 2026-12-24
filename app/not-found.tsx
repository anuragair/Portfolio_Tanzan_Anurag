import { Arrow, Star } from "./ink";
import "./portfolio.css";
import "./street.css";
import "./workshop.css";

export default function NotFound() {
  return (
    <main className="missing">
      <div>
        <p className="eyebrow">
          <Star /> Route unavailable
        </p>
        <h1>
          404<b>.</b>
        </h1>
        <p className="lede">This page took a wrong turn. You can get back to my projects from here.</p>
        <div className="actions">
          <a href="/" className="solid">
            <Arrow angle={180} /> Home
          </a>
          <a href="/#repobrain" className="text-link">
            View work <Arrow />
          </a>
        </div>
      </div>
      <img
        alt="The workshop mascot with a red telephone"
        src="/marks/phone.webp"
        width="1254"
        height="1254"
      />
    </main>
  );
}
