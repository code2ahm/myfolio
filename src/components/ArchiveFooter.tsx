import { useEffect, useRef, useState } from "react";
import { MdArrowOutward, MdPause, MdPlayArrow } from "react-icons/md";
import "./styles/ArchiveFooter.css";
import "./styles/WaterFill.css";

const channels = [
  { name: "Afterglow", ink: "#5eead4", sky: "#184455", sun: "#ff9977" },
  { name: "Ultraviolet", ink: "#c1a5ff", sky: "#452667", sun: "#ff78bb" },
  { name: "Solar flare", ink: "#ffb379", sky: "#633029", sun: "#ffe68e" },
];

function landscape(
  ctx: CanvasRenderingContext2D,
  channel: number,
  t: number,
  pointer: number,
) {
  const { ink, sky, sun } = channels[channel];
  const horizon = 164;
  const center = 240 + pointer * 42;
  const haze = ctx.createRadialGradient(
    center,
    horizon,
    15,
    center,
    horizon,
    230,
  );
  haze.addColorStop(0, sky);
  haze.addColorStop(1, "#080e1c");
  ctx.fillStyle = haze;
  ctx.fillRect(0, 0, 480, 280);
  ctx.fillStyle = "#e6faff";
  for (let n = 1; n < 90; n++) {
    ctx.globalAlpha = 0.5 + 0.38 * Math.sin(n + t * 2);
    ctx.fillRect((n * 197) % 480, (n * n * 13) % 151, n % 3 ? 1 : 2, 1.6);
  }
  ctx.globalAlpha = 1;
  const sunset = ctx.createLinearGradient(0, 43, 0, horizon);
  sunset.addColorStop(0, "#fff1b7");
  sunset.addColorStop(0.58, sun);
  sunset.addColorStop(1, sky);
  ctx.save();
  ctx.beginPath();
  ctx.arc(center, 109, 64, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = sunset;
  ctx.fillRect(0, 40, 480, 54);
  for (let y = 94; y < 176; y += 8) ctx.fillRect(0, y, 480, 7 - (y - 94) / 14);
  ctx.restore();

  // Draw the distant ridges first, hiding each one behind the next.
  ctx.strokeStyle = ink;
  for (let row = 0; row < 16; row++) {
    ctx.beginPath();
    ctx.moveTo(-4, horizon);
    for (let x = -4; x <= 488; x += 6) {
      const phase = x * (0.033 + channel * 0.008) + row * 0.19 + t * 0.39;
      const ridge =
        82 +
        26 * Math.sin(phase) +
        14 * Math.cos(phase * 2.34) +
        6 * Math.sin(phase * 5);
      const slope = Math.min(1, Math.abs(x - center) / 190);
      ctx.lineTo(x, horizon - ridge * slope * (1 - row / 16));
    }
    ctx.lineTo(488, horizon);
    ctx.fillStyle = "#091323";
    ctx.fill();
    ctx.globalAlpha = 0.3 + row * 0.032;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = "#081221";
  ctx.fillRect(0, horizon, 480, 116);
  ctx.beginPath();
  for (let i = -18; i <= 18; i++) {
    ctx.moveTo(center + i * 10, horizon);
    ctx.lineTo(center + i * 64, 280);
  }
  for (let i = 0; i < 11; i++) {
    const d = (i + ((t * 1.25) % 1)) / 11;
    const y = horizon + 116 * d * d;
    ctx.moveTo(0, y);
    ctx.lineTo(480, y);
  }
  ctx.globalAlpha = 0.48;
  ctx.stroke();
  ctx.globalAlpha = 1;
}

export default function ArchiveFooter({ suspended }: { suspended: boolean }) {
  const screen = useRef<HTMLCanvasElement>(null);
  const clock = useRef(0);
  const [channel, setChannel] = useState(0);
  const [paused, setPaused] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    observer.observe(screen.current!);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const canvas = screen.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx || !visible || suspended) return;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    landscape(ctx, channel, clock.current, 0);
    if (paused) return;
    let frame = 0,
      last = performance.now(),
      target = 0,
      position = 0;
    const move = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      target = (2 * (event.clientX - box.left)) / box.width - 1;
    };
    const reset = () => {
      target = 0;
    };
    function draw(now: number) {
      frame = requestAnimationFrame(draw);
      if (now - last < 40) return;
      clock.current += Math.min(now - last, 100) / 1000;
      last = now;
      position += (target - position) * 0.18;
      landscape(ctx!, channel, clock.current, position);
    }
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", reset);
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", reset);
    };
  }, [channel, paused, visible, suspended]);

  return (
    <footer
      className="projects-footer"
      style={{ "--disk-color": channels[channel].ink } as React.CSSProperties}
    >
      <div>
        <div className="archive-mono footer-signal">End of archive</div>
        <h2>
          More builds
          <br />
          are{" "}
          <em>
            loading<span>...</span>
          </em>
        </h2>
        <div className="study-actions" data-cursor="disable">
          <a href="/#contact">
            Start something <MdArrowOutward />
          </a>
          <a href="/#work">Back to work</a>
        </div>
      </div>
      <div className="archive-tv" data-cursor="disable">
        <div className="archive-tube">
          <canvas
            width="960"
            height="560"
            ref={screen}
            aria-label="Wireframe mountains at sunset"
          />
          <span className="archive-mono" aria-live="polite">
            CH 0{channel + 1} / {channels[channel].name}
          </span>
        </div>
        <div className="tv-controls">
          <div className="tv-speaker" aria-hidden="true" />
          {channels.map(({ name, ink }, i) => (
            <button
              key={name}
              aria-label={"Tune to " + name}
              aria-pressed={i === channel}
              onClick={() => setChannel(i)}
              style={{ color: ink }}
            >
              <i />
            </button>
          ))}
          <button
            aria-label={paused ? "Play landscape" : "Pause landscape"}
            onClick={() => setPaused(!paused)}
          >
            {paused ? <MdPlayArrow /> : <MdPause />}
          </button>
        </div>
      </div>
    </footer>
  );
}
