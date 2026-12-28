import { type PropsWithChildren, useEffect, useRef, useState } from "react";
import { MdArrowDownward, MdArrowOutward } from "react-icons/md";
import { catalog } from "../data/projects";
import { MdArrowForward, MdArrowBack } from "react-icons/md";
import "./styles/Landing.css";

const localTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit",
});

const featured = [catalog.parcel, catalog.atlas, catalog.crawl];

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
  const sky = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const field = sky.current!;
    const hero = field.closest("section")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = matchMedia("(max-width: 1024px)");
    const stars = Array.from(field.querySelectorAll("svg"), (star, i) => ({
      star,
      x: parseFloat(star.getAttribute("x")!) / 100,
      y: parseFloat(star.getAttribute("y")!) / 100,
      phase: i * 2.4,
      speed: .32 + (i * 37 % 53) / 100,
      radius: 14 + (i * 17 % 24),
      opacity: Number(star.getAttribute("opacity")),
      pushX: 0, pushY: 0,
    }));
    let frame = 0;
    let visible = false;
    let pointer: { x: number; y: number } | null = null;
    let ripple: { x: number; y: number; start: number } | null = null;
    let last = 0;

    function draw(now: number) {
      frame = requestAnimationFrame(draw);
      if (now - last < 30) return;
      last = now;
      const bounds = field.getBoundingClientRect();
      const compact = mobile.matches;
      if (ripple && now - ripple.start > 1100) ripple = null;
      for (let i = 0; i < stars.length; i += compact ? 2 : 1) {
        const p = stars[i];
        const t = now * .001 * p.speed + p.phase;
        const radius = p.radius * (compact ? .65 : 1);
        let x = radius * Math.sin(t);
        let y = radius * Math.cos(t * .73 + p.phase);
        const left = bounds.left + bounds.width * p.x + x;
        const top = bounds.top + bounds.height * p.y + y;
        let force = 0, dx = 0, dy = 0;
        if (pointer) {
          dx = left - pointer.x;
          dy = top - pointer.y;
          const distance = Math.max(1, Math.hypot(dx, dy));
          force = Math.max(0, 1 - distance / 200) ** 2;
          dx *= 76 * force / distance;
          dy *= 76 * force / distance;
        }
        p.pushX += (dx - p.pushX) * .2;
        p.pushY += (dy - p.pushY) * .2;
        let wave = 0;
        if (ripple) {
          const rx = left - ripple.x, ry = top - ripple.y;
          const distance = Math.max(1, Math.hypot(rx, ry));
          const progress = (now - ripple.start - distance * .85) / 680;
          if (progress > 0 && progress < 1) {
            wave = Math.sin(Math.PI * progress) * Math.max(0, 1 - distance / 480);
            x += rx * wave * 68 / distance;
            y += ry * wave * 68 / distance;
          }
        }
        p.star.style.transform = `translate(${x + p.pushX}px, ${y + p.pushY}px) scale(${1 + wave})`;
        p.star.style.opacity = String(Math.min(1, p.opacity + force + wave));
      }
    }

    function move(event: PointerEvent) {
      if (event.pointerType !== "touch") pointer = { x: event.clientX, y: event.clientY };
    }
    function tap(event: PointerEvent) {
      if (event.isPrimary) ripple = { x: event.clientX, y: event.clientY, start: performance.now() };
    }
    function reset() { pointer = null; }
    function sync() {
      cancelAnimationFrame(frame);
      if (visible && !reduced.matches) frame = requestAnimationFrame(draw);
      else {
        reset();
        ripple = null;
        for (const p of stars) {
          p.pushX = p.pushY = 0;
          p.star.style.transform = "";
          p.star.style.opacity = "";
        }
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(field);
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerdown", tap);
    hero.addEventListener("pointerleave", reset);
    reduced.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerdown", tap);
      hero.removeEventListener("pointerleave", reset);
      reduced.removeEventListener("change", sync);
    };
  }, []);

  return (
    <section className="landing-section" id="landingDiv" aria-labelledby="hero-name">
      <div className="hero-sky" aria-hidden="true">
        <svg ref={sky} width="100%" height="100%">
          {Array.from({ length: 192 }, (_, i) => (
            <svg key={i} x={((i * 61.8034) % 100) + "%"} y={((i * 41.4214) % 100) + "%"}
              width="1" height="1" overflow="visible" opacity={0.25 + (i % 6) / 9}>
              {i % 13 === 1
                ? <path d="M0 -9 Q1 -1 7 0 Q1 1 0 9 Q-1 1 -7 0 Q-1 -1 0 -9" />
                : <circle r={0.7 + (i % 4) * 0.33} />}
            </svg>
          ))}
        </svg>
      </div>
      <div className="landing-container">
        <div className="portrait-light" aria-hidden="true" />
        <div className="landing-intro">
          <KashmirClock />
          <HeroName />
        </div>
        <div className="landing-info">
          <div className="hero-label"><i /> Full-stack developer</div>
          <p className="mobile-intro">I study biology for NEET and build for the web. Right now I’m working on <a href="/projects#playparcel">Playparcel</a>, a way to send playable gifts.</p>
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
