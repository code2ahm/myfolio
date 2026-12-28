import { useEffect, useRef, useState, type PointerEvent } from "react";
import { FaGithub } from "react-icons/fa";
import { MdArrowBack, MdArrowForward, MdArrowOutward } from "react-icons/md";
import { useStartupScene } from "./utils/useStartupScene";
import { catalog } from "../data/projects";
import "./styles/Work.css";

const projects = [
  { ...catalog.parcel, summary: "I’m building a way to send someone a playable gift. Pick an experience, add a personal message and share a link they can open on their phone.", tools: "Next.js / Three.js / Supabase" },
  { ...catalog.atlas, summary: "Plan a day, start a focus timer, and see which habits actually stick. I built the dashboard and the scoring logic behind its streaks and habit charts.", tools: "React / Firebase" },
  { ...catalog.crawl, summary: "A browser-based auditor that checks performance and accessibility. I built the scan pipeline, report exports, and checks for blocked pages.", tools: "Next.js / Puppeteer / Lighthouse" },
  { ...catalog.stroke, summary: "A typing test with recorded keyboard sounds. I track each run, plot speed over time, and save personal bests by test format.", tools: "Next.js / TypeScript / Web Audio" },
  { ...catalog.ase, name: "Endeavours App", summary: "A dashboard for teachers and students. I connected marks, fees, and study materials to individual accounts with separate access for staff.", tools: "Firebase / JavaScript" },
  { ...catalog.assister, summary: "A Discord assistant with over 200 commands. I automated moderation, role assignments, and voice rooms that disappear when the last person leaves.", tools: "Python / discord.py" },
];

type Project = (typeof projects)[number];

const number = (index: number) => String(index + 1).padStart(2, "0");

function ProjectLinks({ project }: { project: Project }) {
  return (
    <>
      <a href={project.live} target="_blank" rel="noopener noreferrer" data-cursor="disable">
        Live site <MdArrowOutward aria-hidden="true" />
      </a>
      {project.source && <a href={project.source} target="_blank" rel="noopener noreferrer" data-cursor="disable">
        <FaGithub aria-hidden="true" /> GitHub
      </a>}
    </>
  );
}

const loadScene = () => import("./utils/workMonitor").then(module => module.createMonitor);

const Work = () => {
  const [index, setIndex] = useState(0);
  const project = projects[index];
  const display = useRef<HTMLDivElement>(null);
  const monitor = useStartupScene("monitor", display, loadScene);
  const swipe = useRef<{ x: number; y: number; id: number } | null>(null);


  useEffect(() => {
    monitor.current?.select(index);
  }, [index, monitor]);

  function step(direction: number) {
    setIndex((value) => (value + direction + projects.length) % projects.length);
  }

  function startSwipe(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    swipe.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function endSwipe(event: PointerEvent<HTMLDivElement>) {
    const start = swipe.current;
    if (!start || event.pointerId !== start.id) return;
    swipe.current = null;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > Math.max(36, Math.abs(dy) * 1.5)) step(dx < 0 ? 1 : -1);
  }


  return (
    <section className="work-section" id="work" aria-labelledby="work-title">
      <div className="work-container section-container">
        <div className="work-header">
          <h2 id="work-title">My <span>Work</span> <small>(featured)</small></h2>
          <a href="/projects" className="work-all-projects" aria-label="View all projects" data-cursor="disable">
            <i className="archive-disks" aria-hidden="true">
              {[0,1,2].map(i => (
                <svg key={i} viewBox="0 0 28 28">
                  <path d="M3 1h18l6 6v18q0 2-2 2H3q-2 0-2-2V3q0-2 2-2Z" fill="currentColor" />
                  <path d="M7 1h13v10H7zM5 16h18v10H5z" fill="var(--accentColor)" />
                  <path d="M16 3v6M8 19h12M8 23h8" stroke="currentColor" strokeWidth="1.6" />
                </svg>
              ))}
            </i>
            View all projects <span><MdArrowOutward aria-hidden="true" /></span>
          </a>
        </div>

        <div className="work-showcase" style={{ "--project": project.color } as React.CSSProperties}>
          <div className="work-viewer">
            <div className="work-monitor" ref={display} data-cursor="disable"
              onPointerDown={startSwipe} onPointerUp={endSwipe}
              onPointerCancel={() => { swipe.current = null; }}>
              <div className="work-screen">
                {projects.map((item, i) => (
                  <img key={item.image} src={item.image} draggable={false}
                    loading="eager" decoding="async" alt={`${item.name} preview`}
                    aria-hidden={index !== i} />
                ))}
              </div>
              <canvas aria-hidden="true" />
            </div>
            <div
              className="work-selector"
              onMouseDown={(event) => event.preventDefault()}
              onPointerDown={(event) => {
                const button = (event.target as Element).closest("button");
                if (event.button === 0) button?.setPointerCapture(event.pointerId);
              }}
            >
              <button type="button" aria-label="Previous project" onClick={() => step(-1)} data-cursor="disable">
                <MdArrowBack />
              </button>
              <div className="work-steps">
                {projects.map((item, i) => <button key={item.slug} type="button" aria-label={"Show " + item.name}
                  aria-pressed={i === index} onClick={() => setIndex(i)} data-cursor="disable" />)}
              </div>
              <button type="button" aria-label="Next project" onClick={() => step(1)} data-cursor="disable">
                <MdArrowForward />
              </button>
            </div>
          </div>
          <div aria-live="polite" aria-atomic="true">
            <div key={project.slug} className="work-story">
              <small>{number(index)} / {number(projects.length)} &nbsp; {project.category} &nbsp; {project.year}</small>
              <h3>{project.name}</h3>
              <p>{project.summary}</p>
              <div className="work-tech">{project.tools}</div>
            </div>
            <div className="work-links">
              <ProjectLinks project={project} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Work;
