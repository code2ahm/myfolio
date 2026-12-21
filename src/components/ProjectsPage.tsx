import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { FaGithub } from "react-icons/fa";
import {
  MdArrowBack, MdArrowForward, MdArrowOutward, MdGridView,
  MdWarningAmber, MdEject, MdCheck, MdLayers, MdLink, MdViewList, MdVolumeOff, MdVolumeUp,
} from "react-icons/md";
import { useLoading } from "../context/LoadingProvider";
import { projects, serial } from "../data/archive";
import type { createArchive } from "./utils/archive3D";
import { projectIcons } from "./stackIcons";
import ArchiveFooter from "./ArchiveFooter";
import Cursor from "./Cursor";
import Navbar from "./Navbar";
import SocialIcons from "./SocialIcons";
import "./styles/ProjectsPage.css";
import "./styles/WaterFill.css";

const corrupted = (i: number) => projects[i]?.slug === "dcodefuture";
const readable = projects.map((_, i) => i).filter(i => !corrupted(i));
const fromUrl = () => projects.findIndex(project => "#" + project.slug === location.hash);
const wrap = (index: number) => (index + projects.length) % projects.length;
const tint = (index: number) => ({ "--disk-color": projects[index].color } as CSSProperties);

async function decodePreview(url: string) {
  const image = new Image();
  image.src = url;
  try { await image.decode(); }
  catch { console.warn("Archive preview unavailable", url); }
}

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

  // A spring release, the rails catching, then a damped latch.
  const clack = (at: number, pitch: number, strength: number) => {
    const hit = ctx.createBufferSource();
    hit.buffer = noise;
    const body = ctx.createBiquadFilter();
    body.type = "bandpass";
    body.frequency.setValueAtTime(pitch, at);
    body.frequency.exponentialRampToValueAtTime(pitch * .35, at + .05);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(strength, at);
    gain.gain.exponentialRampToValueAtTime(.0001, at + .085);
    hit.connect(body).connect(gain).connect(ctx.destination);
    hit.start(at, 0, .09);
    const thump = ctx.createOscillator();
    const decay = ctx.createGain();
    thump.frequency.setValueAtTime(pitch / 7, at);
    thump.frequency.exponentialRampToValueAtTime(62, at + .078);
    decay.gain.setValueAtTime(strength * .24, at);
    decay.gain.exponentialRampToValueAtTime(.0001, at + .105);
    thump.connect(decay).connect(ctx.destination);
    thump.start(at);
    thump.stop(at + .11);
  };
  clack(eject ? start : start + duration * .22, 2700, .28);
  clack(eject ? start + .075 : end - .064, 1650, .35);
  clack(eject ? start + duration * .42 : end, 980, .48);
}

function errorBuzz(ctx: AudioContext) {
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 920;
  const volume = ctx.createGain();
  filter.connect(volume).connect(ctx.destination);
  const now = ctx.currentTime;
  for (const offset of [0, .21]) {
    const start = now + offset;
    const end = start + (offset ? .36 : .15);
    volume.gain.setValueAtTime(0, start);
    volume.gain.linearRampToValueAtTime(.065, start + .009);
    volume.gain.setValueAtTime(.055, end - .04);
    volume.gain.exponentialRampToValueAtTime(.0001, end);
    for (const hz of [113, 119]) {
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(hz, start);
      osc.frequency.linearRampToValueAtTime(offset ? hz * .61 : hz, end);
      osc.connect(filter);
      osc.start(start);
      osc.stop(end);
    }
  }
}

function readChime(ctx: AudioContext, step: number) {
  const notes = [523, 587, 659, 784, 880, 1047, 1175, 1568];
  const start = ctx.currentTime;
  if (step < 0) return errorBuzz(ctx);
  const length = step === notes.length - 1 ? .72 : .25;
  for (const ratio of [1, 2.01]) {
    const tone = ctx.createOscillator();
    const envelope = ctx.createGain();
    tone.frequency.setValueAtTime(notes[step] * ratio, start);
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(ratio === 1 ? .055 : .009, start + .006);
    envelope.gain.exponentialRampToValueAtTime(.0001, start + length);
    tone.connect(envelope).connect(ctx.destination);
    tone.start(start);
    tone.stop(start + length);
  }
}

function positionTooltip({ currentTarget }: { currentTarget: HTMLSpanElement }) {
  const rect = currentTarget.getBoundingClientRect();
  currentTarget.style.setProperty("--center", (rect.left + rect.width / 2) + "px");
}

function Study({ index, close, change, revealing }: {
  revealing: boolean;
  index: number; close: () => void; change: (index: number) => void;
}) {
  const project = projects[index];
  const position = readable.indexOf(index);
  const previous = readable[(position + readable.length - 1) % readable.length];
  const next = readable[(position + 1) % readable.length];
  const dialog = useRef<HTMLDialogElement>(null);
  const printed = useRef(revealing);
  const [copy, setCopy] = useState("Copy link");
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  useEffect(() => {
    document.title = (corrupted(index) ? "Disk corrupted" : project.name) + " | Ahmar Yaseen";
    dialog.current?.scrollTo(0, 0);
    setCopy("Copy link");
  }, [project, index]);
  async function share() {
    try {
      await navigator.clipboard.writeText(location.href);
      setCopy("Copied");
    } catch {
      setCopy("Select link");
    }
  }
  return (
    <dialog ref={dialog} className="study" data-fault={corrupted(index)} data-print={printed.current} data-revealing={revealing}
      aria-labelledby="study-title" style={tint(index)}
      onKeyDown={e => { if (revealing) e.preventDefault(); }}
      onCancel={e => { e.preventDefault(); close(); }}>
      <Cursor />
      {corrupted(index) ? (
        <article className="study-fault" role="alert">
          <div className="fault-panel">
            <span className="archive-mono">ERR_07 / Read failure</span>
            <MdWarningAmber aria-hidden="true" />
            <h1 id="study-title">Disk corrupted</h1>
            <p>Can't load disk.</p>
            <button data-cursor="disable" onClick={close}><MdEject /> Eject disk</button>
          </div>
        </article>
      ) : <>
      <div className="study-nav" data-cursor="disable">
        <button type="button" onClick={close}><MdArrowBack /> Back</button>
        <span className="archive-mono">{serial(position)} / {serial(readable.length - 1)}</span>
        <div>
          <button aria-label="Previous project" onClick={() => change(previous)}><MdArrowBack /></button>
          <button aria-label="Next project" onClick={() => change(next)}><MdArrowForward /></button>
        </div>
      </div>
      <article className="study-body" key={project.slug}>
        <div className="study-intro">
          <div>
            <div className="archive-mono">{project.category} / {project.year}</div>
            <h1 id="study-title">{project.name}</h1>
            <p>{project.description}</p>
            <div className="study-actions" data-cursor="disable">
              <a href={project.live} target="_blank" rel="noopener noreferrer">Live site <MdArrowOutward /></a>
              {project.source && <a href={project.source} target="_blank" rel="noopener noreferrer"><FaGithub /> GitHub</a>}
              <button onClick={share} aria-live="polite">{copy === "Copied" ? <MdCheck /> : <MdLink />} {copy}</button>
            </div>
            {copy === "Select link" && <input data-cursor="disable" aria-label="Project URL" readOnly onFocus={e => e.target.select()} value={location.href} />}
          </div>
          <img src={project.image} alt={project.name + " preview"} data-project={project.slug} />
        </div>
        <section className="study-overview">
          <div><h2>Overview</h2><p>{project.details}</p></div>
          <div><h2>My role</h2><p>{project.role}</p>
            <h2>Tech stack</h2>
            <div className="study-tools">
              {project.stack.map(tag => {
                const Icon = projectIcons[tag];
                return <span key={tag} role="img" tabIndex={0} aria-label={tag} data-cursor="disable"
                  onPointerEnter={positionTooltip} onFocus={positionTooltip}
                  onPointerDown={event => event.currentTarget.focus({ preventScroll: true })}>
                  <Icon aria-hidden="true" />
                </span>;
              })}
            </div>
          </div>
        </section>
        {project.notes.map(([heading, body], i) => (
          <section className="study-notes" key={heading}>
            <div>
              <span className="archive-mono">Build notes / {serial(i)}</span>
              <h2>{heading}</h2>
            </div>
            <p>{body}</p>
          </section>
        ))}
        <button className="study-next" data-cursor="disable" onClick={() => change(next)}>
          <span className="archive-mono">Next project</span>{projects[next].name} <MdArrowForward />
        </button>
      </article>
      </>}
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
  const revealing = transition === "Disk loaded" || transition === "Closing screen";
  const visibleProject = revealing ? current : opened;
  const [ready, setReady] = useState(false);
  const stack = small && mode === "disks";
  const indexView = mode === "index";
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const entry = useRef<HTMLElement | null>(null);
  const busy = useRef(false);
  const archive = useRef<HTMLDivElement>(null);

  // Keep the mask fully open until React has committed the opaque dialog.
  useLayoutEffect(() => {
    if (!transition) archive.current?.style.removeProperty("--scan");
  }, [transition]);

  useEffect(() => {
    let disposed = false;
    const originalTitle = document.title;
    const media = matchMedia("(max-width: 680px)");
    const resize = () => setSmall(media.matches);
    media.addEventListener("change", resize);
    const initial = fromUrl();
    const page = Promise.all([
      document.fonts.ready,
      readable.includes(initial) ? decodePreview(projects[initial].image) : undefined,
    ]).then(() => {
      if (!disposed) report("page", 100);
    });
    async function prepare() {
      try {
        const module = await import("./utils/archive3D");
        if (disposed) return;
        report("disks", 25);
        await document.fonts.ready;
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
    void page;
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

  function buzz() {
    if (!sound || typeof AudioContext === "undefined") return;
    try {
      const ctx = audio.current ??= new AudioContext();
      void ctx.resume().catch(() => setSound(false));
      errorBuzz(ctx);
    } catch { setSound(false); }
  }
  function travel(i: number, eject: boolean, finish: () => void) {
    const model = scene.current;
    if (indexView || !model || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (!eject && corrupted(i)) buzz();
      finish();
      return;
    }
    // Fetch the selected screenshot during insertion instead of blocking the shelf.
    if (!eject && !corrupted(i)) void decodePreview(projects[i].image);
    busy.current = true;
    setTransition(eject ? "Closing screen" : "Loading disk");
    const duration = eject ? 1.05 : 1.32;
    if (sound && typeof AudioContext !== "undefined") {
      try {
        const ctx = audio.current ??= new AudioContext();
        void ctx.resume().catch(() => setSound(false));
        if (!eject) driveSound(ctx, false, duration);
      } catch {
        setSound(false);
      }
    }
    model.travel(i, eject, duration, corrupted(i), status => {
      setTransition(status);
      if (status === "Ejecting disk" && sound && audio.current?.state === "running") {
        driveSound(audio.current, true, duration);
      }
    }, step => {
      if (sound && audio.current?.state === "running") readChime(audio.current, step);
    }, () => {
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
    // The shelf becomes focusable again after React clears its inert state.
    travel(i, true, () => requestAnimationFrame(() => entry.current?.focus({ preventScroll: true })));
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
    <div className="projects-page" ref={archive} data-busy={!!transition}>
      {(isLoading || visibleProject < 0) && <Cursor />}
      <Navbar />
      <SocialIcons />
      <div className="archive-shell" ref={node => { if (node) node.inert = !!transition; }}>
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
              <small>{serial(i)}</small><strong>{p.name}</strong><span>{corrupted(i) ? "Unreadable" : p.category}</span>{!corrupted(i) && <time>{p.year}</time>}
            </button>
            {!corrupted(i) && <a aria-label={"Visit " + p.name} href={p.live} target="_blank" rel="noopener noreferrer"><MdArrowOutward /></a>}
            {p.source && <a aria-label={p.name + " source"} href={p.source} target="_blank" rel="noopener noreferrer"><FaGithub /></a>}
          </div>)}
        </div>}
        <ArchiveFooter suspended={isLoading || !!transition || opened >= 0} />
      </div>
      {transition && <div role="status" className="archive-reading archive-mono" data-loaded={revealing}>
        {transition === "Disk loaded" ? <div className="drive-terminal">
          <strong>&gt; DISK LOADED<span aria-hidden="true">_</span></strong>
          <small>/dev/fd{serial(current)} &nbsp; ./open {projects[current].slug}</small>
        </div> : <span>{transition} {serial(current)}...</span>}
      </div>}
      {!isLoading && visibleProject >= 0 &&
        <Study index={visibleProject} revealing={revealing} close={close} change={change} />}
    </div>
  );
}
