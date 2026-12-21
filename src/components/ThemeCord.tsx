import { useEffect, useRef, useState } from "react";
import "./styles/Theme.css";

function readTheme() {
  try {
    return localStorage.getItem("portfolio-theme") === "light";
  } catch {
    return false;
  }
}

function applyTheme(light: boolean) {
  document.documentElement.dataset.theme = light ? "light" : "dark";
}

function ParticleFall() {
  const [particles] = useState(() => Array.from({ length: 24 }, () => {
    const right = Math.random() < .94;
    return {
      x: (Math.random() - .25) * 24,
      drift: right ? 16 + Math.random() * 110 : -5 - Math.random() * 28,
      delay: Math.random() * 2.5,
      duration: 7 + Math.random() * 5,
      size: 7 + Math.random() * 8,
      turn: (Math.random() - .5) * 420,
      snow: Math.random() > .4,
    };
  }));
  return (
    <div className="cord-sparkles" aria-hidden="true">
      {particles.map((p, i) => (
        <i key={i} style={{
          left: p.x + "px",
          animationDelay: p.delay + "s",
          animationDuration: p.duration + "s",
          fontSize: p.size + "px",
          "--drift": p.drift + "px",
          "--turn": p.turn + "deg",
        } as React.CSSProperties}>
          {p.snow ? "\u2744" : "\u2726"}
        </i>
      ))}
    </div>
  );
}

applyTheme(readTheme());

export default function ThemeCord() {
  const [light, setLight] = useState(document.documentElement.dataset.theme === "light");
  const [bursts, setBursts] = useState<number[]>([]);
  const sequence = useRef(0);
  const audio = useRef<AudioContext | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => {
    timers.current.forEach(clearTimeout);
    void audio.current?.close().catch(() => {});
    audio.current = null;
  }, []);

  function clickSound(on: boolean) {
    try {
      const ctx = audio.current ??= new AudioContext();
      void ctx.resume().catch(() => {});
      const t = ctx.currentTime;
      // Spring release followed by the lower clack of the switch housing.
      for (const [delay, pitch, volume] of [[0, 3200, .42], [on ? .038 : .052, on ? 1150 : 790, .8]]) {
        const sample = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .1), ctx.sampleRate);
        const data = sample.getChannelData(0);
        for (let i = 0; i < data.length; i++) {
          const time = i / ctx.sampleRate;
          data[i] = volume * ((Math.random() * 2 - 1) * Math.exp(-time * 190)
            + .48 * Math.sin(2 * Math.PI * pitch * time) * Math.exp(-time * 95)
            + .36 * Math.sin(2 * Math.PI * 245 * time) * Math.exp(-time * 65));
        }
        const source = ctx.createBufferSource();
        source.buffer = sample;
        source.connect(ctx.destination);
        source.start(t + delay);
      }
    } catch {
      // Audio support is optional.
    }
  }
  const drag = useRef<{ id: number; y: number; distance: number } | null>(null);
  const label = light ? "Switch to dark mode" : "Switch to light mode";

  function toggle() {
    applyTheme(!light);
    setLight(!light);
    clickSound(!light);
    const id = ++sequence.current;
    setBursts(items => [...items, id]);
    const timer = setTimeout(() => {
      setBursts(items => items.filter(item => item !== id));
      timers.current = timers.current.filter(t => t !== timer);
    }, 15000);
    timers.current.push(timer);
    try {
      localStorage.setItem("portfolio-theme", light ? "dark" : "light");
    } catch {
      // Storage can be unavailable in private browsing.
    }
  }

  function release(button: HTMLButtonElement) {
    drag.current = null;
    button.removeAttribute("data-pulling");
    button.style.removeProperty("--pull");
  }

  return (
    <div className="theme-cord" data-cursor="disable">
      <button type="button" aria-label={label} title={label}
        onPointerDown={e => {
          if (e.button !== 0 || !e.isPrimary) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { id: e.pointerId, y: e.clientY, distance: 0 };
          e.currentTarget.dataset.pulling = "true";
        }}
        onPointerMove={e => {
          if (drag.current?.id !== e.pointerId) return;
          const distance = e.clientY - drag.current.y;
          drag.current.distance = distance;
          e.currentTarget.style.setProperty("--pull", Math.min(86, Math.max(0, distance)) + "px");
        }}
        onPointerUp={e => {
          if (drag.current?.id !== e.pointerId) return;
          const distance = drag.current.distance;
          release(e.currentTarget);
          if (Math.abs(distance) < 7 || distance >= 28) toggle();
        }}
        onLostPointerCapture={e => {
          if (drag.current?.id === e.pointerId) release(e.currentTarget);
        }}
        onClick={e => { if (e.detail === 0) toggle(); }}
      >
        <span className="cord-orb" key={sequence.current} aria-hidden="true" data-clicked={sequence.current > 0}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            {light ? <path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z" /> :
              <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></>}
          </svg>
        </span>
        <span className="cord-hint" aria-hidden="true">pull for {light ? "night" : "morning"}
          <svg viewBox="0 0 48 24" fill="none"><path d="M2 7 Q24 -2 44 20 M36 19 L44 20 L42 12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
      </button>
      {bursts.map(id => <ParticleFall key={id} />)}
    </div>
  );
}
