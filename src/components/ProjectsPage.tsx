import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { FaGithub } from "react-icons/fa";
import {
  MdArrowBack, MdArrowForward, MdArrowOutward, MdGridView,
  MdLayers, MdLink, MdViewList, MdVolumeOff, MdVolumeUp,
} from "react-icons/md";
import { useLoading } from "../context/LoadingProvider";
import { projects, serial } from "../data/archive";
import type { createArchive } from "./utils/archive3D";
import Cursor from "./Cursor";
import Navbar from "./Navbar";
import SocialIcons from "./SocialIcons";
import "./styles/ProjectsPage.css";

const fromUrl = () => projects.findIndex(project => "#" + project.slug === location.hash);
const wrap = (index: number) => (index + projects.length) % projects.length;
const tint = (index: number) => ({ "--disk-color": projects[index].color } as CSSProperties);

function driveSound(ctx: AudioContext, eject: boolean, duration: number) {
  // The disk crosses the slot during the second half of insertion and first half of ejection.
  const start = ctx.currentTime + (eject ? 0 : duration * 0.33);
  const end = start + duration * 0.65;
  const peak = eject ? start + 0.065 : end - 0.075;
  const noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * (end - start)), ctx.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const air = ctx.createBufferSource();
  air.buffer = noise;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = 0.95;
  filter.frequency.setValueAtTime(eject ? 1800 : 240, start);
  filter.frequency.exponentialRampToValueAtTime(eject ? 240 : 1800, end);
  const rush = ctx.createGain();
  rush.gain.setValueAtTime(0, start);
  rush.gain.linearRampToValueAtTime(0.38, peak);
  rush.gain.linearRampToValueAtTime(0, end);
  air.connect(filter).connect(rush).connect(ctx.destination);
  air.start(start);

  const motor = ctx.createOscillator();
  motor.frequency.setValueAtTime(eject ? 195 : 68, start);
  motor.frequency.exponentialRampToValueAtTime(eject ? 68 : 195, end);
  const level = ctx.createGain();
  level.gain.setValueAtTime(0, start);
  level.gain.linearRampToValueAtTime(0.078, peak);
  level.gain.linearRampToValueAtTime(0, end);
  motor.connect(level).connect(ctx.destination);
  motor.start(start);
  motor.stop(end);
}

function Study({ index, close, change }: {
  index: number; close: () => void; change: (index: number) => void;
}) {
  const project = projects[index];
  const dialog = useRef<HTMLDialogElement>(null);
  const [copy, setCopy] = useState("Copy link");
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  useEffect(() => {
    document.title = project.name + " | Ahmar Yaseen";
    dialog.current?.scrollTo(0, 0);
    setCopy("Copy link");
  }, [project]);
  async function share() {
    try {
      await navigator.clipboard.writeText(location.href);
      setCopy("Copied");
    } catch {
      setCopy("Select link");
    }
  }
  return (
    <dialog ref={dialog} className="study" aria-labelledby="study-title" style={tint(index)}
      onCancel={e => { e.preventDefault(); close(); }}>
      <div className="study-nav">
        <button type="button" onClick={close}><MdArrowBack /> Back</button>
        <span className="archive-mono">{serial(index)} / {serial(projects.length - 1)}</span>
        <div>
          <button aria-label="Previous project" onClick={() => change(wrap(index - 1))}><MdArrowBack /></button>
          <button aria-label="Next project" onClick={() => change(wrap(index + 1))}><MdArrowForward /></button>
        </div>
      </div>
      <article className="study-body" key={project.slug}>
        <div className="study-intro">
          <div>
            <div className="archive-mono">{project.category} / {project.year}</div>
            <h1 id="study-title">{project.name}</h1>
            <p>{project.description}</p>
            <div className="study-actions">
              <a href={project.live} target="_blank" rel="noopener noreferrer">Live site <MdArrowOutward /></a>
              <a href={project.source} target="_blank" rel="noopener noreferrer"><FaGithub /> GitHub</a>
              <button onClick={share} aria-live="polite"><MdLink /> {copy}</button>
            </div>
            {copy === "Select link" && <input aria-label="Project URL" readOnly onFocus={e => e.target.select()} value={location.href} />}
          </div>
          <img src={project.image} alt={project.name + " preview"} />
        </div>
        <section className="study-overview">
          <div><h2>Overview</h2><p>{project.details}</p></div>
          <div><h2>My role</h2><p>{project.role}</p>
            <h2>Tech stack</h2>
            <div className="study-tools">{Array.from(new Set([...project.stack, ...project.tags])).map(tag => <span key={tag}>{tag}</span>)}</div>
          </div>
        </section>
        <section className="study-notes">
          <div><h2>Highlights</h2><ul>{project.highlights.map(point => <li key={point}>{point}</li>)}</ul></div>
          <div><h2>Build details</h2><ul>{project.architecture.map(point => <li key={point}>{point}</li>)}</ul></div>
        </section>
        <button className="study-next" onClick={() => change(wrap(index + 1))}>
          <span className="archive-mono">Next project</span>{projects[wrap(index + 1)].name} <MdArrowForward />
        </button>
      </article>
    </dialog>
  );
}

export default function ProjectsPage() {
  const { isLoading, report } = useLoading();
  const canvas = useRef<HTMLCanvasElement>(null);
  const shelf = useRef<HTMLDivElement>(null);
  const scene = useRef<ReturnType<typeof createArchive> | null>(null);
  const audio = useRef<AudioContext | null>(null);
  const [sound, setSound] = useState(true);
  const [small, setSmall] = useState(() => matchMedia("(max-width: 680px)").matches);
  const [mode, setMode] = useState<"disks" | "grid" | "index">("disks");
  const [current, setCurrent] = useState(() => Math.max(0, fromUrl()));
  const [opened, setOpened] = useState(fromUrl);
  const [transition, setTransition] = useState("");
  const [ready, setReady] = useState(false);
  const stack = small && mode === "disks";
  const indexView = mode === "index";
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const entry = useRef<HTMLElement | null>(null);
  const busy = useRef(false);

  useEffect(() => {
    let disposed = false;
    const originalTitle = document.title;
    const media = matchMedia("(max-width: 680px)");
    const resize = () => setSmall(media.matches);
    media.addEventListener("change", resize);
    let count = 0;
    const decode = async (url: string) => {
      const image = new Image();
      image.src = url;
      try { await image.decode(); }
      catch { console.warn("Archive preview unavailable", url); }
      return image;
    };
    const previews = projects.map(project => decode(project.image).then(image => {
      if (!disposed) report("previews", ++count * 100 / projects.length);
      return image;
    }));
    const page = Promise.all([document.fonts.ready, decode("/images/ahm.png")]).then(() => {
      if (!disposed) report("page", 100);
    });
    async function prepare() {
      try {
        const module = await import("./utils/archive3D");
        if (disposed) return;
        report("disks", 25);
        await page;
        if (disposed) return;
        const slots = Array.from(shelf.current!.querySelectorAll<HTMLElement>(".archive-disk"));
        scene.current = module.createArchive(canvas.current!, slots);
        setReady(true);
      } catch (error) {
        console.warn("Using the accessible project index", error);
        if (!disposed) setMode("index");
      } finally {
        if (!disposed) report("disks", 100);
      }
    }
    void prepare();
    void Promise.all(previews);
    return () => {
      disposed = true;
      document.title = originalTitle;
      media.removeEventListener("change", resize);
      scene.current?.dispose();
      scene.current = null;
      void audio.current?.close();
      audio.current = null;
    };
  }, [report]);

  useEffect(() => {
    scene.current?.layout(stack, current, indexView);
  }, [current, indexView, stack, ready]);
  useEffect(() => {
    if (!isLoading) scene.current?.enter();
  }, [isLoading]);
  useEffect(() => {
    if (opened < 0) document.title = "Project archive | Ahmar Yaseen";
    const navigate = () => {
      if (!busy.current) setOpened(fromUrl());
    };
    window.addEventListener("popstate", navigate);
    return () => window.removeEventListener("popstate", navigate);
  }, [opened]);

  function travel(i: number, eject: boolean, finish: () => void) {
    const model = scene.current;
    if (indexView || !model || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }
    busy.current = true;
    setTransition(eject ? "Ejecting disk" : "Reading disk");
    const duration = eject ? 0.63 : 0.94;
    if (sound && typeof AudioContext !== "undefined") {
      try {
        const ctx = audio.current ??= new AudioContext();
        void ctx.resume().catch(() => setSound(false));
        driveSound(ctx, eject, duration);
      } catch {
        setSound(false);
      }
    }
    model.travel(i, eject, duration, () => {
      busy.current = false;
      setTransition("");
      finish();
    });
  }
  function open(i: number, event: MouseEvent<HTMLElement>) {
    if (busy.current || (swiped.current && event.detail)) return;
    setCurrent(i);
    entry.current = event.currentTarget;
    scene.current?.focus(-1);
    travel(i, false, () => {
      history.pushState({ archive: true }, "", "#" + projects[i].slug);
      setOpened(i);
    });
  }
  function change(i: number) {
    history.replaceState(history.state, "", "#" + projects[i].slug);
    setOpened(i);
  }
  function close() {
    if (busy.current) return;
    const i = opened;
    setCurrent(i);
    setOpened(-1);
    if (history.state?.archive) history.back();
    else history.replaceState(null, "", location.pathname + location.search);
    travel(i, true, () => entry.current?.focus({ preventScroll: true }));
  }
  function switchMode(view: typeof mode) {
    scene.current?.focus(-1);
    setMode(view);
  }
  function step(delta: number) {
    scene.current?.focus(-1);
    setCurrent(prev => wrap(prev + delta));
  }

  return (
    <div className="projects-page" data-busy={!!transition}>
      <Cursor />
      <Navbar />
      <SocialIcons />
      <div className="archive-shell">
        <a className="archive-back archive-mono" data-cursor="disable" href="/#work"><MdArrowBack /> Back to work</a>
        <header className="archive-heading">
          <h1>Project <span>archive.</span></h1>
          <div className="archive-controls" data-cursor="disable">
            {ready && <>
              <button aria-label={small ? "Stack view" : "Disk view"} title={small ? "Stack view" : "Disk view"}
                aria-pressed={stack || (!small && !indexView)} onClick={() => switchMode("disks")}>
                {small ? <MdLayers /> : <MdGridView />}{!small && "Disks"}
              </button>
              {small && <button aria-label="Grid view" aria-pressed={mode === "grid"} onClick={() => switchMode("grid")}><MdGridView /></button>}
              <button aria-label="Index view" title="Index view" aria-pressed={indexView} onClick={() => switchMode("index")}><MdViewList />{!small && "Index"}</button>
            </>}
            {typeof AudioContext !== "undefined" && <button className="drive-audio" aria-label="Drive sounds" title="Drive sounds" aria-pressed={sound}
              onClick={() => setSound(!sound)}>{sound ? <MdVolumeUp /> : <MdVolumeOff />}</button>}
          </div>
        </header>
        <div className="archive-strip archive-mono">
          <span>{serial(projects.length - 1)} projects</span>
          <span>{stack ? "Swipe to browse" : indexView ? "Project index" : "Select a disk"}</span>
        </div>
        <div ref={shelf} className={"archive-shelf " + (stack ? "archive-stack" : "")} hidden={indexView}
          onPointerDown={e => {
            swiped.current = false;
            if (!stack || !e.isPrimary) return;
            swipe.current = { x: e.clientX, y: e.clientY };
            (e.target as HTMLElement).setPointerCapture(e.pointerId);
          }}
          onPointerCancel={() => { swipe.current = null; }}
          onPointerUp={e => {
            if (!swipe.current) return;
            const dx = e.clientX - swipe.current.x;
            const dy = e.clientY - swipe.current.y;
            swipe.current = null;
            if (Math.abs(dx) > Math.max(32, 1.3 * Math.abs(dy))) {
              swiped.current = true;
              step(dx < 0 ? 1 : -1);
            }
          }}>
          <canvas className="archive-canvas" ref={canvas} aria-hidden="true" />
          {projects.map((p,i) => (
            <button key={p.slug} className="archive-disk" style={tint(i)} data-cursor="disable"
              hidden={stack && i !== current} aria-label={"Open " + p.name} onClick={e => open(i,e)}
              onPointerMove={e => {
                if (e.pointerType !== "mouse" || stack || busy.current) return;
                const r = e.currentTarget.getBoundingClientRect();
                scene.current?.focus(i, ((e.clientX-r.left)/r.width - 0.5)*0.48, ((e.clientY-r.top)/r.height - 0.5)*0.45);
              }}
              onPointerLeave={() => scene.current?.focus(-1)}
              onFocus={e => { if (e.currentTarget.matches(":focus-visible")) scene.current?.focus(i); }}
              onBlur={() => scene.current?.focus(-1)}
            />
          ))}
        </div>
        {stack && <div className="archive-pager" data-cursor="disable">
          <button aria-label="Previous disk" onClick={() => step(-1)}><MdArrowBack /></button>
          <button aria-live="polite" onPointerDown={() => { swiped.current = false; }} onClick={e => open(current,e)}>
            <small className="archive-mono">{serial(current)} / {serial(projects.length - 1)}</small>
            Open {projects[current].name} <MdArrowOutward />
          </button>
          <button aria-label="Next disk" onClick={() => step(1)}><MdArrowForward /></button>
        </div>}
        {indexView && <div className="archive-index" data-cursor="disable">
          {projects.map((p,i) => <div key={p.slug} style={tint(i)}>
            <button onPointerDown={() => { swiped.current = false; }} onClick={e => open(i,e)}>
              <small>{serial(i)}</small><strong>{p.name}</strong><span>{p.category}</span><time>{p.year}</time>
            </button>
            <a aria-label={"Visit " + p.name} href={p.live} target="_blank" rel="noopener noreferrer"><MdArrowOutward /></a>
            <a aria-label={p.name + " source"} href={p.source} target="_blank" rel="noopener noreferrer"><FaGithub /></a>
          </div>)}
        </div>}
        <footer className="projects-footer">
          <p>That is the working shelf for now.</p>
          <h2>More builds are always loading in.</h2>
          <div className="projects-footer-actions">
            <a href="/#work" data-cursor="disable">Back to work <MdArrowOutward /></a>
            <a href="/#contact" data-cursor="disable">Start something</a>
          </div>
        </footer>
      </div>
      {transition && <div role="status" className="archive-reading archive-mono">{transition} {serial(current)}...</div>}
      {!isLoading && opened >= 0 && <Study index={opened} close={close} change={change} />}
    </div>
  );
}
