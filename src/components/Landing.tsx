import { type PropsWithChildren, useEffect, useState } from "react";
import { MdArrowDownward, MdArrowOutward } from "react-icons/md";
import { useLoading } from "../context/LoadingProvider";
import { icons } from "./stackIcons";
import "./styles/Landing.css";

const localTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit",
});

const backgroundSource = `import { useMemo, useState } from "react";

export default function ProjectGallery({ projects }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");

  const categories = useMemo(() => {
    return ["All", ...new Set(projects.map(item => item.category))];
  }, [projects]);

  const visibleProjects = useMemo(() => {
    const term = query.trim().toLowerCase();
    return projects.filter(project => {
      const matchesName = project.name.toLowerCase().includes(term);
      const matchesType = category === "All" || project.category === category;
      return matchesName && matchesType;
    });
  }, [projects, query, category]);

  return (
    <section className="project-gallery">
      <header className="gallery-header">
        <h2>Selected projects</h2>
        <input value={query} onChange={event => setQuery(event.target.value)} />
      </header>
      <div className="gallery-filters">
        {categories.map(name => (
          <button key={name} onClick={() => setCategory(name)}>{name}</button>
        ))}
      </div>
      <div className="gallery-grid">
        {visibleProjects.map(project => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </section>
  );
}`;

function highlightLine(line: string) {
  const tokens = line.split(/("[^"]*"|'[^']*'|\b(?:import|from|export|default|function|const|return|new)\b|\b(?:useMemo|useState|map|filter|includes|trim|toLowerCase|setQuery|setCategory)\b|<\/?[\w.-]+)/g);
  return tokens.map((token, index) => {
    const kind = /^["']/.test(token) ? "string"
      : /^(import|from|export|default|function|const|return|new)$/.test(token) ? "keyword"
      : token.startsWith("<") ? "tag"
      : /^(useMemo|useState|map|filter|includes|trim|toLowerCase|setQuery|setCategory)$/.test(token) ? "function" : "plain";
    return <span key={index} className={`syntax-${kind}`}>{token}</span>;
  });
}

function CodeBackdrop() {
  const { isLoading } = useLoading();
  return (
    <div className="hero-editor" aria-hidden="true" data-ready={!isLoading}>
      {backgroundSource.split("\n").map((line, index) => (
        <div className="hero-editor-line" key={index} style={{ "--row": index } as React.CSSProperties}>
          <span className="hero-editor-number">{String(index + 1).padStart(2, "0")}</span>
          <span className="hero-editor-source">{highlightLine(line || " ")}</span>
        </div>
      ))}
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
        <CodeBackdrop />
        <div className="landing-intro">
          <KashmirClock />
          <HeroName />
        </div>
        <div className="landing-info">
          <div className="hero-label"><i /> Full-stack developer</div>
          <h2>Design meets{" "}<br /><span>engineering.</span></h2>
          <p>I build tools for tracking habits, practicing typing and finding issues on the web.</p>
          <div className="hero-specialties" aria-label="Core technologies">
            {(["React", "TypeScript", "Python"] as const).map(name => {
              const Icon = icons[name];
              return <span key={name} title={name} aria-label={name}><Icon aria-hidden="true" /></span>;
            })}
            <small>15+ more</small>
          </div>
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
