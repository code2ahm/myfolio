import "./styles/WaterFill.css";
import { useEffect, useRef, useState } from "react";
import { MdVolumeOff, MdVolumeUp, MdArrowOutward, MdArrowBack, MdArrowForward } from "react-icons/md";
import { icons } from "./stackIcons";
import { useStartupScene } from "./utils/useStartupScene";
import "./styles/Techstack.css";

const projects = {
  Playparcel: "https://playparcel.in",
  "Stroke it": "https://strokeit.vercel.app",
  "Atlas Coup": "https://atlscoup.web.app",
  CrawlScope: "https://crawlscope.vercel.app",
  "ASE Kashmir": "https://ase-kashmir.web.app",
  "Assister Bot": "https://assisterbot.xyz",
  "This portfolio": "/#",
};

type Tool = {
  name: keyof typeof icons;
  category: string;
  description: string;
  projects?: (keyof typeof projects)[];
};

const tools: Tool[] = [
  {
    name: "React",
    category: "Frontend",
    description:
      "I build interfaces from reusable components, from habit trackers to this interactive keyboard. I keep the selected tool in one place so a single tap updates the key, the description and its project links together.",
    projects: ["Playparcel", "Atlas Coup", "This portfolio"],
  },
  {
    name: "Next.js",
    category: "Frontend",
    description:
      "In CrawlScope, the dashboard and the audit API live in the same Next.js app. With the App Router, I can change how a scan runs without moving the dashboard to a separate service.",
    projects: ["Playparcel", "CrawlScope", "Stroke it"],
  },
  {
    name: "TypeScript",
    category: "Frontend",
    description:
      "I use types to keep data consistent between components, API responses and 3D scenes. A partial scan can omit a metric. Typing that field as optional makes me handle it before I render the score.",
    projects: ["Playparcel", "This portfolio", "CrawlScope", "Stroke it"],
  },
  {
    name: "JavaScript",
    category: "Frontend",
    description:
      "I connect clicks, timers and live updates to the interface, like the Pomodoro timer in Atlas Coup. I calculate elapsed time from timestamps so a background tab can catch up when it becomes active again.",
    projects: ["Atlas Coup", "ASE Kashmir"],
  },
  {
    name: "Tailwind",
    category: "Frontend",
    description:
      "I use utility classes to keep spacing, colors and responsive layouts consistent across screens. In Stroke it, the desktop toolbar and phone controls share the same visual cues even though their layouts differ.",
    projects: ["Atlas Coup", "CrawlScope", "Stroke it"],
  },
  {
    name: "Vite",
    category: "Tools",
    description:
      "I use Vite for fast local previews and to split production builds into smaller files. This site has separate HTML entries for the project archive and the resume, so link previews work before React starts.",
    projects: ["This portfolio", "Atlas Coup"],
  },
  {
    name: "Node.js",
    category: "Backend",
    description:
      "I use JavaScript on the server to handle requests, work with files and automate build tasks. I put time limits on slow work and release resources when a request finishes or gets cancelled.",
  },
  {
    name: "Express",
    category: "Backend",
    description:
      "I organize API routes and use middleware to validate requests and handle errors. I keep request parsing at the edge so the same application logic can also run in a test without a web server.",
  },
  {
    name: "MongoDB",
    category: "Database",
    description:
      "I model data as documents when related records have different shapes or nested fields. I start with the queries a screen needs, then decide which fields belong together and which deserve their own collection.",
  },
  {
    name: "MySQL",
    category: "Database",
    description:
      "I structure related data in tables and use joins to query it across the application. I check how a query uses its indexes before adding more of them, especially on tables that get frequent writes.",
  },
  {
    name: "PostgreSQL",
    category: "Database",
    description:
      "I use constraints and transactions to keep linked records consistent during updates. I use foreign keys for relationships and unique constraints for rules that must hold even under concurrent writes.",
  },
  {
    name: "Firebase",
    category: "Backend",
    description:
      "Firebase handles sign-in and keeps habits, tasks and journal entries in sync across devices. I keep account state separate from the feature stores so a change to a goal can update just the relevant views.",
    projects: ["Atlas Coup", "ASE Kashmir"],
  },
  {
    name: "HTML5",
    category: "Frontend",
    description:
      "I build pages with semantic landmarks, accessible forms and native controls. The project archive uses a native dialog so keyboard navigation stays inside an open case study.",
    projects: ["ASE Kashmir"],
  },
  {
    name: "CSS3",
    category: "Frontend",
    description:
      "I shape responsive layouts, typography and transitions, including the project previews above. I use fluid type and media queries to keep the same hierarchy on a phone, and respect reduced motion preferences.",
    projects: ["This portfolio", "ASE Kashmir"],
  },
  {
    name: "Python",
    category: "Backend",
    description:
      "I built Assister Bot with Python to automate Discord moderation and handle server commands. I split listeners and commands into cogs so I can change voice room behavior independently of moderation.",
    projects: ["Assister Bot"],
  },
  {
    name: "REST APIs",
    category: "Backend",
    description:
      "I connect interfaces to backend services, like the endpoint that runs a CrawlScope audit. I design the response to distinguish a partial result from a failed request, so the UI can explain what ran.",
    projects: ["CrawlScope"],
  },
  {
    name: "Git",
    category: "Tools",
    description:
      "I track changes in small commits and use branches to develop and review features. I separate changes by purpose so a visual tweak can be reviewed or reverted independently of a behavior fix.",
    projects: ["This portfolio"],
  },
  {
    name: "Docker",
    category: "Tools",
    description:
      "I package services and dependencies into containers for repeatable development environments. I keep build tools out of the final image where possible and pass environment settings in at runtime.",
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
  // Keep a click pinned while the pointer crosses other keys on its way out.
  const pinned = useRef(false);
  const active = preview ?? selected;
  const tool = tools[active];
  const ActiveIcon = icons[tool.name];
  const swipe = useRef<{ x:number; y:number } | null>(null);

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
    pinned.current = true;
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
          onPointerLeave={() => { pinned.current = false; setPreview(null); }}
          ref={stage}
          role="group"
          aria-label="Technology keyboard"
          data-cursor="disable"
        >
          <canvas aria-hidden="true" />
          {tools.map((item, index) => {
            const Icon = icons[item.name];
            return (
              <button
                type="button"
                className="stack-key"
                key={item.name}
                aria-label={item.name}
                aria-pressed={index === selected}
                data-active={index === active}
                data-related={item.category === tool.category}
                onPointerEnter={(e) => {
                  if (!pinned.current && e.pointerType === "mouse" && window.innerWidth > 960)
                    setPreview(index);
                }}
                onPointerLeave={() => setPreview(null)}
                onFocus={(e) => {
                  if (e.currentTarget.matches(":focus-visible"))
                    setPreview(index);
                }}
                onBlur={() => setPreview(null)}
                onClick={() => selectTool(index)}
              >
                <span className="stack-symbol" aria-hidden="true"><Icon /></span>
                <span>{item.name}</span>
              </button>
            );
          })}
        </div>
        <div className="stack-info"
          onTouchStart={e => {
            const touch = e.touches[0];
            swipe.current = e.touches.length === 1 ? {x:touch.clientX,y:touch.clientY} : null;
          }}
          onTouchEnd={e => {
            if (!swipe.current || window.innerWidth > 599) return;
            const dx = e.changedTouches[0].clientX - swipe.current.x;
            const dy = e.changedTouches[0].clientY - swipe.current.y;
            swipe.current = null;
            if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.6)) selectTool(selected + (dx < 0 ? 1 : -1));
          }}>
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
            <div className="stack-detail" key={tool.name}>
            <span className="stack-emblem" aria-hidden="true"><ActiveIcon /></span>
            <div className="stack-category">
              <span>{tool.category}</span>
              <span>
                {String(active + 1).padStart(2, "0")} / {tools.length}
              </span>
            </div>
            <h3>{tool.name}</h3>
            <p>{tool.description}</p>
            </div>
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
                  <span>{name}</span> <MdArrowOutward aria-hidden="true" />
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
