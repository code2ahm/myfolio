import { useRef, useState, type PointerEvent } from "react";
import { MdPlayArrow, MdPause, MdRepeat, MdSkipPrevious, MdSkipNext, MdArrowDownward } from "react-icons/md";
import "./styles/StoryTape.css";

function Cassette({ track, progress }: {
  track: number; progress: number;
}) {
  return (
    <svg className="cassette" viewBox="0 0 600 392" aria-hidden="true">
      <defs>
        <linearGradient id="tape-shell" x2=".4" y2="1">
          <stop stopColor="#485561" /><stop offset=".42" stopColor="#222d3b" /><stop offset="1" stopColor="#111a24" />
        </linearGradient>
        <linearGradient id="tape-paper" x2=".9" y2="1">
          <stop stopColor="#fff7dd" /><stop offset="1" stopColor="#d6d6c4" />
        </linearGradient>
        <radialGradient id="tape-steel">
          <stop stopColor="#252c34" /><stop offset=".6" stopColor="#afb5af" /><stop offset="1" stopColor="#596369" />
        </radialGradient>
        <pattern id="tape-ribs" width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M1 0V5" stroke="#000" opacity=".33" />
        </pattern>
        <clipPath id="tape-window"><rect x="109" y="124" width="382" height="115" rx="56" /></clipPath>
        <g id="tape-screw">
          <circle r="10" fill="#0b1018" /><circle r="7" fill="url(#tape-steel)" />
          <path d="M-4 0H4M0-4V4" stroke="#111c24" strokeWidth="2.5" transform="rotate(26)" />
        </g>
      </defs>
      <rect x="3" y="12" width="594" height="378" rx="26" fill="#070b12" stroke="#455264" strokeWidth="3"/>
      <rect x="2" y="2" width="596" height="374" rx="24" fill="url(#tape-shell)" stroke="#6c7986" strokeWidth="3"/>
      <rect x="10" y="10" width="580" height="357" rx="19" fill="url(#tape-ribs)"/>
      <rect x="35" y="30" width="530" height="268" rx="20" fill="#111924" stroke="#516071" strokeWidth="2"/>
      <rect x="43" y="38" width="514" height="252" rx="14" fill="url(#tape-paper)"/>
      <g fill="#15232c">
        <rect x="61" y="55" width="49" height="49" rx="6"/>
        <text x="85" y="92" textAnchor="middle" fontSize="36" fontWeight="800" fill="#faf4e3">A</text>
        <text x="132" y="92" fontFamily="Georgia,serif" fontStyle="italic" fontSize="42" letterSpacing="-1.7">The days that count</text>
        <text x="532" y="91" fontSize="32" textAnchor="end" fontWeight="800">0{track + 1}</text>
        <path d="M124 104H539" stroke="#334649" strokeWidth="2"/>
        {["#195964","#299c95","#62d9bf","#ffa960","#ee6948"].map((color, i) =>
          <rect key={color} x="43" y={122 + i * 24} width="514" height="24" fill={color} />)}
        <text x="63" y="274" fontFamily="monospace" fontSize="16" fontWeight="bold" letterSpacing="2">JANI / UMAIR</text>
        <text x="535" y="274" textAnchor="end" fontFamily="monospace" fontSize="16" fontWeight="bold">CAN'T TAKE IT ANYMORE</text>
      </g>
      <rect x="102" y="117" width="396" height="129" rx="64" fill="#1d2930" stroke="#e1e4cf" strokeWidth="3" />
      <g clipPath="url(#tape-window)">
        <rect x="109" y="124" width="382" height="115" fill="#485761" />
        {[174,426].map((x, i) => (
          <g key={x} transform={`translate(${x} 181)`}>
            <circle className="tape-roll" r={i ? 70 + progress * 45 : 115 - progress * 45} fill="#160f13" stroke="#604742" strokeWidth="3"/>
            <circle r="53" fill="#070d13" stroke="#434b50" strokeWidth="2"/>
            <g className="tape-hub">
              <g key={track} className="tape-wind">
                <circle r="37" fill="#16212c" stroke="#dddcc9" strokeWidth="12"/>
                {Array.from({length: 6}, (_, n) =>
                  <rect key={n} x="-6" y="-36" width="12" height="14" rx="2" fill="#dddcc9" transform={`rotate(${n * 60})`}/>)}
              </g>
            </g>
          </g>
        ))}
        {Array.from({length: 13}, (_, i) => <path key={i} d={`M${246+i*9} 139v${i%3 ? 7 : 14}`} stroke="#fff9dc" strokeWidth="2" />)}
        <path d="M244 215H356" stroke="#faf6e8" strokeWidth="2" />
        <path d="M295 198h10l-5 9Z" fill="#ff9860" />
      </g>
      <path d="M81 375L105 314Q107 308 116 308H484Q493 308 495 314L519 375Z" fill="url(#tape-shell)" stroke="#53606e" strokeWidth="2"/>
      {[149,222,378,451].map((x,i) => <circle key={x} cx={x} cy={i===1||i===2?338:352} r={i===1||i===2?11:15} fill="#060d15" stroke="#515c65" strokeWidth="3"/>)}
      {[[24,24],[576,24],[24,351],[576,351],[300,329]].map(([x,y]) => <use key={x+"-"+y} href="#tape-screw" x={x} y={y}/>)}
    </svg>
  );
}

function timestamp(seconds: number) {
  return Math.floor(seconds / 60) + ":" + String(Math.floor(seconds % 60)).padStart(2, "0");
}

export default function StoryTape({ chapters }: { chapters: string[] }) {
  const [track, setTrack] = useState(0);
  const audio = useRef<HTMLAudioElement>(null);
  const [loop, setLoop] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState("");

  function togglePlayback() {
    const player = audio.current!;
    if (player.error) player.load();
    if (!player.paused) return player.pause();
    setError("");
    player.play().catch(() => setError("Unable to play this audio."));
  }

  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    const style = event.currentTarget.style;
    style.setProperty("--tilt-x", (8 - (event.clientY - box.top) / box.height * 16) + "deg");
    style.setProperty("--tilt-y", ((event.clientX - box.left) / box.width * 20 - 10) + "deg");
  }
  return (
    <div className="story-tape" data-cursor="disable">
      <audio ref={audio} loop={loop} src="/audio/can%27t%20take%20it%20anymore.mp3" preload="metadata"
        onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={e => setElapsed(e.currentTarget.currentTime)}
        onLoadedMetadata={e => setDuration(e.currentTarget.duration)}
        onError={() => setError("Unable to load this audio.")}
      />
      <div className="tape-stage" data-playing={playing}
        onPointerMove={tilt} onPointerLeave={e => e.currentTarget.removeAttribute("style")}>
        <Cassette track={track} progress={duration ? elapsed / duration : 0} />
      </div>
      <div className="tape-progress">
        <button type="button" aria-label={playing ? "Pause soundtrack" : "Play soundtrack"} onClick={togglePlayback}>
          {playing ? <MdPause /> : <MdPlayArrow />}
        </button>
        {timestamp(elapsed)}
        <input type="range" aria-label="Seek soundtrack" min="0" max={duration} step="0.1"
          disabled={!duration} value={elapsed} onChange={e => { audio.current!.currentTime = e.target.valueAsNumber; }} />
        {timestamp(duration)}
        <button type="button" aria-label="Loop soundtrack" aria-pressed={loop}
          title={loop ? "Disable loop" : "Enable loop"} onClick={() => setLoop(value => !value)}>
          <MdRepeat />
        </button>
      </div>
      {error && <div role="alert">{error}</div>}
      <nav aria-label="Story chapters">
        <button aria-label="Previous chapter" onClick={() => setTrack((track + chapters.length - 1) % chapters.length)}>
          <MdSkipPrevious />
        </button>
        <a href={"#chapter-" + (track + 1)} aria-live="polite">
          <small>Read chapter 0{track + 1}</small>
          {chapters[track]}
          <MdArrowDownward aria-hidden="true"/>
        </a>
        <button aria-label="Next chapter" onClick={() => setTrack((track + 1) % chapters.length)}>
          <MdSkipNext />
        </button>
      </nav>
    </div>
  );
}
