import { useEffect, useRef, useState, type PointerEvent } from "react";
import { FaGithub } from "react-icons/fa";
import { MdArrowBack, MdArrowForward, MdArrowOutward } from "react-icons/md";
import { useStartupScene } from "./utils/useStartupScene";
import { catalog } from "../data/projects";
import "./styles/Work.css";

const projects = [
  { ...catalog.atlas, subtitle: "Growth tracker platform" },
  { ...catalog.crawl, subtitle: "Website auditing tool" },
  { ...catalog.stroke, subtitle: "Typing speed and rhythm" },
  { ...catalog.ase, name: "Endeavours App", subtitle: "Education management" },
  { ...catalog.assister, subtitle: "Discord bot" },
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
  const hoverTimer = useRef<number>();
  const swipe = useRef<{ x: number; y: number; id: number } | null>(null);

  useEffect(() => () => {
    window.clearTimeout(hoverTimer.current);
  }, []);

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
            View all <span>projects</span> <MdArrowOutward aria-hidden="true" />
          </a>
        </div>

        <div className="work-showcase">
          <div className="work-list">
            {projects.map((item, i) => (
              <button type="button" key={item.name} className="work-item"
                aria-pressed={index === i} data-cursor="disable"
                onPointerMove={(e) => {
                  if (e.pointerType !== "mouse" || index === i || hoverTimer.current) return;
                  hoverTimer.current = window.setTimeout(() => {
                    hoverTimer.current = undefined;
                    setIndex(i);
                  }, 55);
                }}
                onPointerLeave={() => {
                  window.clearTimeout(hoverTimer.current);
                  hoverTimer.current = undefined;
                }}
                onFocus={() => setIndex(i)}
                onClick={() => setIndex(i)}>
                <span className="work-index">{number(i)}</span>
                <span>
                  <strong>{item.name}</strong>
                  <span className="work-category">{item.subtitle}</span>
                </span>
              </button>
            ))}
          </div>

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
              <div aria-live="polite" aria-atomic="true">
                <span className="work-index">{number(index)} / {projects.length.toString().padStart(2, "0")}</span>
                <strong>{project.name}</strong>
                <span className="work-category">{project.subtitle}</span>
              </div>
              <button type="button" aria-label="Next project" onClick={() => step(1)} data-cursor="disable">
                <MdArrowForward />
              </button>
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
