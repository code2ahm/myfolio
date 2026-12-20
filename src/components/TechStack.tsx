import { useEffect, useRef, useState } from "react";
import { MdVolumeOff, MdVolumeUp, MdArrowOutward, MdArrowBack, MdArrowForward } from "react-icons/md";
import { icons } from "./stackIcons";
import { useStartupScene } from "./utils/useStartupScene";
import "./styles/Techstack.css";

const projects = {
  "Atlas Coup": "https://atlscoup.web.app",
  CrawlScope: "https://crawlscope.vercel.app",
  "ASE Kashmir": "https://ase-kashmir.web.app",
  "Assister Bot": "https://assisterbot.xyz",
  DcodeFuture: "https://dcodefuture.com",
  "This portfolio": "/#",
};

type Tool = {
  name: string;
  svg: string;
  category: string;
  description: string;
  projects?: (keyof typeof projects)[];
};

const tools: Tool[] = [
  {
    name: "React",
    svg: icons.react,
    category: "Frontend",
    description:
      "I build interfaces from reusable components, from habit trackers to this interactive keyboard.",
    projects: ["Atlas Coup", "This portfolio", "DcodeFuture"],
  },
  {
    name: "Next.js",
    svg: icons.nextjs,
    category: "Frontend",
    description:
      "In CrawlScope, the dashboard and the audit API live in the same Next.js app.",
    projects: ["CrawlScope"],
  },
  {
    name: "TypeScript",
    svg: icons.typescript,
    category: "Frontend",
    description:
      "I use types to keep data consistent between components, API responses and 3D scenes.",
    projects: ["This portfolio", "CrawlScope"],
  },
  {
    name: "JavaScript",
    svg: icons.javascript,
    category: "Frontend",
    description:
      "I connect clicks, timers and live updates to the interface, like the Pomodoro timer in Atlas Coup.",
    projects: ["Atlas Coup", "ASE Kashmir", "DcodeFuture"],
  },
  {
    name: "Tailwind",
    svg: icons.tailwind,
    category: "Frontend",
    description:
      "I use utility classes to keep spacing, colors and responsive layouts consistent across screens.",
    projects: ["Atlas Coup", "CrawlScope"],
  },
  {
    name: "Vite",
    svg: icons.vite,
    category: "Tools",
    description:
      "I use Vite for fast local previews and to split production builds into smaller files.",
    projects: ["This portfolio", "Atlas Coup", "DcodeFuture"],
  },
  {
    name: "Node.js",
    svg: icons.nodejs,
    category: "Backend",
    description:
      "I use JavaScript on the server to handle requests, work with files and automate build tasks.",
  },
  {
    name: "Express",
    svg: icons.express,
    category: "Backend",
    description:
      "I organize API routes and use middleware to validate requests and handle errors.",
  },
  {
    name: "MongoDB",
    svg: icons.mongodb,
    category: "Database",
    description:
      "I model data as documents when related records have different shapes or nested fields.",
  },
  {
    name: "MySQL",
    svg: icons.mysql,
    category: "Database",
    description:
      "I structure related data in tables and use joins to query it across the application.",
  },
  {
    name: "PostgreSQL",
    svg: icons.postgresql,
    category: "Database",
    description:
      "I use constraints and transactions to keep linked records consistent during updates.",
  },
  {
    name: "Firebase",
    svg: icons.firebase,
    category: "Backend",
    description:
      "Firebase handles sign-in and keeps habits, tasks and journal entries in sync across devices.",
    projects: ["Atlas Coup", "ASE Kashmir"],
  },
  {
    name: "HTML5",
    svg: icons.html5,
    category: "Frontend",
    description:
      "I build pages with semantic landmarks, accessible forms and native controls.",
    projects: ["ASE Kashmir", "DcodeFuture"],
  },
  {
    name: "CSS3",
    svg: icons.css3,
    category: "Frontend",
    description:
      "I shape responsive layouts, typography and transitions, including the project previews above.",
    projects: ["This portfolio", "ASE Kashmir", "DcodeFuture"],
  },
  {
    name: "Python",
    svg: icons.python,
    category: "Backend",
    description:
      "I built Assister Bot with Python to automate Discord moderation and handle server commands.",
    projects: ["Assister Bot"],
  },
  {
    name: "REST APIs",
    svg: icons.restapi,
    category: "Backend",
    description:
      "I connect interfaces to backend services, like the endpoint that runs a CrawlScope audit.",
    projects: ["CrawlScope"],
  },
  {
    name: "Git",
    svg: icons.git,
    category: "Tools",
    description:
      "I track changes in small commits and use branches to develop and review features.",
    projects: ["This portfolio"],
  },
  {
    name: "Docker",
    svg: icons.docker,
    category: "Tools",
    description:
      "I package services and dependencies into containers for repeatable development environments.",
  },
];

function playSwitch(audio: AudioContext) {
  const buffer = audio.createBuffer(
    1,
    Math.ceil(audio.sampleRate * 0.06),
    audio.sampleRate,
  );
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) {
    const t = i / audio.sampleRate;
    samples[i] =
      (Math.random() - 0.5) * Math.exp(-t * 500) * 0.26 +
      Math.sin(2 * Math.PI * 330 * t) * Math.exp(-t * 100) * 0.11;
  }
  const source = audio.createBufferSource();
  source.buffer = buffer;
  source.connect(audio.destination);
  source.start();
}

const loadScene = () =>
  import("./utils/keyboard3D").then((module) => module.createKeyboard);

const TechStack = () => {
  const stage = useRef<HTMLDivElement>(null);
  const board = useStartupScene("keyboard", stage, loadScene);
  const audio = useRef<AudioContext | null>(null);
  const [sound, setSound] = useState(false);
  const [selected, setSelected] = useState(0);
  const [preview, setPreview] = useState<number | null>(null);
  const active = preview ?? selected;
  const tool = tools[active];

  useEffect(
    () => () => {
      audio.current?.close();
      audio.current = null;
    },
    [],
  );

  useEffect(() => {
    board.current?.highlight(active, preview !== null);
  }, [active, preview, board]);

  function toggleSound() {
    if (!sound) {
      audio.current ??= new AudioContext();
      void audio.current.resume();
      playSwitch(audio.current);
    }
    setSound(!sound);
  }

  function selectTool(index: number) {
    const next = (index + tools.length) % tools.length;
    setSelected(next);
    setPreview(null);
    board.current?.press(next);
    if (sound && audio.current) playSwitch(audio.current);
  }

  return (
    <section
      className="techstack section-container"
      aria-labelledby="stack-title"
    >
      <div className="stack-heading">
        <h2 id="stack-title">
          My <span>Tech Stack</span>
        </h2>
        {typeof AudioContext !== "undefined" && (
          <button
            className="stack-audio"
            type="button"
            onClick={toggleSound}
            aria-pressed={sound}
            aria-label="Key sounds"
            data-cursor="disable"
          >
            {sound ? <MdVolumeUp /> : <MdVolumeOff />}
            <span>Sound {sound ? "on" : "off"}</span>
          </button>
        )}
      </div>
      <div className="stack-layout">
        <div
          className="stack-board"
          ref={stage}
          role="group"
          aria-label="Technology keyboard"
          onPointerLeave={() => setPreview(null)}
          data-cursor="disable"
        >
          <canvas aria-hidden="true" />
          {tools.map((item, index) => (
            <button
              type="button"
              className="stack-key"
              key={item.name}
              aria-label={item.name}
              aria-pressed={index === selected}
              data-active={index === active}
              data-related={item.category === tool.category}
              onPointerMove={(e) => {
                if (e.pointerType === "mouse" && window.innerWidth > 960)
                  setPreview(index);
              }}
              onFocus={(e) => {
                if (e.currentTarget.matches(":focus-visible"))
                  setPreview(index);
              }}
              onBlur={() => setPreview(null)}
              onClick={() => selectTool(index)}
            >
              <span
                aria-hidden="true"
                className="stack-symbol"
                dangerouslySetInnerHTML={{ __html: item.svg }}
              />
              <span>{item.name}</span>
            </button>
          ))}
        </div>
        <div className="stack-info">
          <div
            className="stack-browse"
            data-cursor="disable"
            onMouseDown={(event) => event.preventDefault()}
            onPointerDown={(event) => {
              // Keep a tap on its original arrow while smooth scrolling settles.
              if (event.target instanceof HTMLButtonElement && event.button === 0) {
                event.target.setPointerCapture(event.pointerId);
              }
            }}
          >
            <button type="button" aria-label="Previous technology" onClick={() => selectTool(selected - 1)}>
              <MdArrowBack />
            </button>
            <button type="button" aria-label="Next technology" onClick={() => selectTool(selected + 1)}>
              <MdArrowForward />
            </button>
          </div>
          <div aria-live="polite" aria-atomic="true">
            <div className="stack-category">
              <span>{tool.category}</span>
              <span>
                {String(active + 1).padStart(2, "0")} / {tools.length}
              </span>
            </div>
            <h3>{tool.name}</h3>
            <p>{tool.description}</p>
          </div>
          {tool.projects && (
            <div className="stack-projects">
              <strong>Used in</strong>
              {tool.projects.map((name) => (
                <a
                  key={name}
                  href={projects[name]}
                  data-cursor="disable"
                  target={name === "This portfolio" ? undefined : "_blank"}
                  rel="noopener noreferrer"
                >
                  {name} <MdArrowOutward aria-hidden="true" />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default TechStack;
