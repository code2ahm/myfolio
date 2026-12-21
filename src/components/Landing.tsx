import { type PropsWithChildren, useEffect, useRef, useState } from "react";
import { MdArrowDownward, MdArrowOutward } from "react-icons/md";
import { catalog } from "../data/projects";
import { MdArrowForward, MdArrowBack } from "react-icons/md";
import "./styles/Landing.css";

const localTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit",
});

const featured = [catalog.atlas, catalog.crawl, catalog.stroke];

function Terrain() {
  const terrain = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = terrain.current!;
    const hero = svg.closest<HTMLElement>(".landing-section")!;
    const motion = matchMedia("(pointer:fine) and (prefers-reduced-motion:no-preference)");
    // Change the tilt only when crossing between thirds of the hero.
    const move = (event: PointerEvent) => {
      if (!motion.matches || event.pointerType !== "mouse") return;
      const x = event.clientX / window.innerWidth;
      const side = x < .38 ? "left" : x > .62 ? "right" : "";
      if (svg.dataset.side !== side) svg.dataset.side = side;
    };
    const reset = () => { delete svg.dataset.side; };
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", reset);
    return () => {
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", reset);
    };
  }, []);
  return (
    <svg ref={terrain} className="hero-terrain" viewBox="0 0 1440 800" preserveAspectRatio="none" aria-hidden="true">
      {Array.from({ length: 36 }, (_, i) => (
        <path key={i} d={`M-100 ${310 + i * 12} Q140 ${110 + i * 23} 370 ${290 + i * 10}
          T810 ${280 + i * 9} Q1050 ${30 + i * 20} 1200 ${170 + i * 13} T1600 ${120 + i * 15}`} />
      ))}
    </svg>
  );
}

function ProjectDeck() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      if (window.innerWidth > 1024 && !document.hidden && window.scrollY < window.innerHeight)
        setActive(i => (i + 1) % featured.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [paused]);
  const project = featured[active];
  return (
    <div className="hero-deck" data-cursor="disable"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={e => setPaused(e.target.matches(":focus-visible"))}
      onBlur={() => setPaused(false)}>
      <div className="deck-preview">
        {featured.map((item, i) => (
          <a key={item.slug} href={"/projects#" + item.slug} data-depth={(i - active + 3) % 3}
            tabIndex={active === i ? 0 : -1} aria-hidden={active !== i}>
            <img src={item.image} alt={"Open " + item.name} />
          </a>
        ))}
      </div>
      <div className="deck-controls">
        <div aria-live={paused ? "polite" : "off"}><small>0{active + 1} / 03</small><a href={"/projects#" + project.slug}><strong>{project.name}</strong> <MdArrowOutward aria-hidden="true" /></a></div>
        <button aria-label="Show previous project" onClick={() => setActive((active + 2) % 3)}><MdArrowBack /></button>
        <button aria-label="Show next project" onClick={() => setActive((active + 1) % 3)}><MdArrowForward /></button>
      </div>
    </div>
  );
}

function KashmirClock() {
  const [time, setTime] = useState(() => localTime.format());
  useEffect(() => {
    const timer = window.setInterval(() => setTime(localTime.format()), 10000);
    return () => window.clearInterval(timer);
  }, []);
  return <div className="landing-location">Kashmir <time>{time} IST</time></div>;
}

function HeroName() {
  const [words, setWords] = useState(["AHMAR", "YASEEN"]);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let reset: number;
    const swap = window.setInterval(() => {
      const word = Math.random() < .5 ? 0 : 1;
      setWords(() => {
        const next = ["AHMAR", "YASEEN"];
        const letters = next[word].split("");
        const a = 1 + Math.floor(Math.random() * (letters.length - 1));
        let b = 1 + Math.floor(Math.random() * (letters.length - 2));
        if (b >= a) b++;
        [letters[a], letters[b]] = [letters[b], letters[a]];
        next[word] = letters.join("");
        return next;
      });
      reset = window.setTimeout(() => setWords(["AHMAR", "YASEEN"]), 220);
    }, 1900);
    return () => { window.clearInterval(swap); window.clearTimeout(reset); };
  }, []);
  return (
    <h1 id="hero-name" aria-label="Ahmar Yaseen">
      {words.map((word, index) => {
        const props = { className: "hero-word", "aria-hidden": true as const, "data-glitch": word };
        const letters = Array.from(word, (letter, i) => <i key={i} data-letter={letter}>{letter}</i>);
        return index === 0 ? <span key={index} {...props}>{letters}</span> : <em key={index} {...props}>{letters}</em>;
      })}
    </h1>
  );
}

export default function Landing({ children }: PropsWithChildren) {
  return (
    <section className="landing-section" id="landingDiv" aria-labelledby="hero-name">
      <div className="landing-container">
        <div className="portrait-light" aria-hidden="true" />
        <Terrain />
        <div className="landing-intro">
          <KashmirClock />
          <HeroName />
        </div>
        <div className="landing-info">
          <div className="hero-label"><i /> Full-stack developer</div>
          <p className="mobile-intro">I study biology for NEET and build things for the web. The bugs in my r&eacute;sum&eacute;? Those are there on purpose.</p>
          <ProjectDeck />
          <a className="landing-projects" href="/projects" data-cursor="disable">
            View projects <MdArrowOutward aria-hidden="true" />
          </a>
        </div>
        <a className="landing-scroll" href="/#about" data-href="#about" data-cursor="disable">
          <MdArrowDownward aria-hidden="true" /> More about me
        </a>
      </div>
      {children}
    </section>
  );
}
