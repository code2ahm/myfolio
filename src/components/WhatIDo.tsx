import { useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { gsap } from "gsap";
import { FiArrowUpRight } from "react-icons/fi";
import { icons } from "./stackIcons";
import Motherboard from "./Motherboard";
import "./styles/WhatIDo.css";

const layers = [
  {
    name: "Frontend",
    description: "I build responsive interfaces with React and TypeScript. In Atlas Coup, I designed the habit charts so you can spot gaps in a routine at a glance, then start a focus session from the same dashboard.",
    tools: ["React", "Next.js", "TypeScript", "JavaScript", "Tailwind", "CSS3"],
    project: "Atlas Coup",
    slug: "atlas-coup",
  },
  {
    name: "Backend",
    description: "I build APIs and background jobs. In CrawlScope, I run audits in a headless browser and turn the results into reports. I also check for challenge screens so a blocked scan never looks like a healthy page.",
    tools: ["Node.js", "Express", "Python", "REST APIs"],
    project: "CrawlScope",
    slug: "crawlscope",
  },
  {
    name: "Database",
    description: "I design data models around who needs each record. At ASE, I linked marks, fees and study materials to student accounts in Firebase so teachers can update a class and students can check their own results.",
    tools: ["Firebase", "MongoDB", "PostgreSQL", "MySQL"],
    project: "ASE",
    slug: "ase-kashmir",
  },
] as const;

export default function WhatIDo() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const root = section.current!;
    const scene = stage.current!;
    const media = gsap.matchMedia();
    media.add({
      animated: "(prefers-reduced-motion: no-preference) and (min-height: 600px)",
      smooth: "(min-width: 1025px) and (pointer: fine)",
    }, context => {
      if (!context.conditions?.animated) return;
      const boards = scene.querySelectorAll<HTMLElement>(".pcb-layer");
      // Move within reserved space so ScrollSmoother needs no pin spacer.
      const move = context.conditions.smooth ? gsap.quickSetter(scene, "y", "px") : null;
      let distance = 0;
      let current = -1;
      function update({ progress }: ScrollTrigger) {
        move?.(progress * distance);
        const next = progress < .29 ? 0 : progress < .71 ? 1 : 2;
        boards.forEach(board => {
          const index = Number(board.dataset.layer);
          const start = [0, .29, .71][index];
          const duration = index === 1 ? .34 : .24;
          const build = Math.max(0, Math.min(1, (progress - start) / duration));
          board.style.setProperty("--assembly", build.toFixed(3));
        });
        if (next !== current) {
          current = next;
          setActive(next);
        }
      }
      const trigger = ScrollTrigger.create({
        id: "motherboard",
        trigger: root,
        start: "top top",
        end: () => {
          distance = root.offsetHeight - scene.offsetHeight;
          return "+=" + distance;
        },
        onRefresh: update,
        onUpdate: update,
      });
      return () => {
        trigger.kill();
        boards.forEach(board => board.style.removeProperty("--assembly"));
        if (move) gsap.set(scene, { clearProps: "transform" });
        setActive(0);
      };
    });
    return () => media.revert();
  }, []);

  return (
    <section className="whatIDO" ref={section} aria-labelledby="what-heading">
      <div className="what-stage" ref={stage}>
        <h2 id="what-heading">What <span>I do.</span></h2>
        <Motherboard active={active} />
        <div className="what-copy">
          {layers.map(({ name, description, tools, project, slug }, index) => (
            <article key={name} className={index === active ? "is-current" : ""}>
              <h3><span>0{index + 1}</span>{name}</h3>
              <p>{description}</p>
              <ul className="what-tools" aria-label={name + " technologies"}>
                {tools.map(tool => {
                  const Icon = icons[tool];
                  return (
                    <li key={tool} aria-label={tool}>
                      <Icon aria-hidden="true" />
                      <span aria-hidden="true">{tool}</span>
                    </li>
                  );
                })}
              </ul>
              <a href={`/projects#${slug}`} data-cursor="disable">
                Explore {project} <FiArrowUpRight aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
