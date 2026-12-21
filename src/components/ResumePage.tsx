import { useEffect, useRef, useState } from "react";
import { FiArrowLeft, FiDownload } from "react-icons/fi";
import "./styles/ResumePage.css";

type Bug = { id: number; y: number; duration: number; squashed: boolean; x?: number; hitY?: number };

function GreenSplat() {
  return (
    <svg className="green-splat" viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <radialGradient id="slime-fill" cx="35%" cy="28%" r="78%">
          <stop stopColor="#d3ff70" />
          <stop offset=".45" stopColor="#76d62c" />
          <stop offset="1" stopColor="#27934b" />
        </radialGradient>
      </defs>
      <g fill="#78db35" stroke="#246a37" strokeWidth="1.6">
        <path d="M48 35 Q36 28 25 15 Q20 11 21 19 L35 42 Q14 31 11 38 Q7 45 31 51 Q17 55 15 63 Q15 70 35 65 Q26 78 22 88 Q22 95 30 90 L43 76 Q42 98 49 105 Q56 110 58 82 Q66 100 72 96 Q78 93 70 75 Q89 87 96 84 Q102 79 81 64 Q103 69 109 61 Q112 54 84 49 Q99 36 98 29 Q94 23 78 41 Q80 22 73 20 Q66 19 62 37 Q57 24 51 26Z" fill="url(#slime-fill)" strokeLinejoin="round" />
        <circle cx="13" cy="24" r="3" /><circle cx="35" cy="8" r="2.5" />
        <circle cx="104" cy="20" r="3.5" /><circle cx="112" cy="77" r="3" />
        <circle cx="87" cy="101" r="3" /><circle cx="13" cy="98" r="2.5" />
      </g>
      <path d="M39 48 Q44 36 57 39 M48 48 Q51 44 58 44" fill="none" stroke="#eaffae" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="67" cy="65" rx="9" ry="4" fill="#328d42" opacity=".6" />
      <circle cx="75" cy="49" r="3" fill="#c5ff72" />
    </svg>
  );
}

function Beetle({ id }: { id: number }) {
  return (
    <svg className="beetle" viewBox="0 0 68 56" aria-hidden="true" stroke="#202631" strokeWidth="2.6" strokeLinecap="round">
      <path fill="none" d="M19 27Q12 9 6 13M23 23Q21 7 16 6M28 36l-6 12h-6m21-9-1 12h-5m14-14 5 10h6"/>
      <g className="bug-wings" fill="#d4f9ff" fillOpacity=".91">
        <ellipse cx="40" cy="16" rx="9" ry="14" transform="rotate(-28 40 16)" />
        <ellipse cx="51" cy="17" rx="8" ry="16" transform="rotate(47 51 17)" />
      </g>
      <ellipse cx="38" cy="32" rx="21" ry="13" fill={["#a3e54e","#ff9366","#ffd44e"][id%3]} />
      <path d="M40 20q7 9 0 24m10-21q5 9 0 18" fill="none" strokeWidth="4"/>
      <circle cx="23" cy="31" r="13" fill="#435267"/>
      <circle cx="14" cy="27" r="8" fill="white"/><circle cx="26" cy="26" r="9" fill="white"/>
      <path d="M11 27v2m12-3v3" strokeWidth="5"/>
      <path d="M18 38q5 3 9-1" stroke="white" fill="none" strokeWidth="1.8"/>
    </svg>
  );
}

function playSquish(audio: React.MutableRefObject<AudioContext | null>) {
  try {
    const ctx = audio.current ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume().catch(() => {});
    const rate = ctx.sampleRate;
    const buffer = ctx.createBuffer(1, Math.ceil(rate * .38), rate);
    const data = buffer.getChannelData(0);
    // Short pitched impacts underneath a cluster of brittle shell cracks.
    function pop(start: number, hz: number, tail: number, volume: number, crunch: number) {
      const offset = Math.floor(start * rate);
      let phase = 0;
      let low = 0;
      for (let i = offset; i < Math.min(data.length, offset + rate * tail); i++) {
        const t = (i - offset) / rate / tail;
        const envelope = Math.min(t * 80, 1) * (1 - t) ** 3;
        phase += 2 * Math.PI * hz * (.19 + .81 * (1 - t) ** 6) / rate;
        low += (Math.random() * 2 - 1 - low) * (.65 - .55 * t);
        data[i] += envelope * (Math.sin(phase) * volume + low * crunch);
      }
    }
    pop(0, 215, .18, .49, .48);
    pop(.021, 585, .22, .24, .27);
    for (let i = 0; i < 17; i++) {
      pop(.006 + .12 * Math.random() ** 2, 1000 + Math.random() * 2500, .009 + Math.random() * .024, .05, .29);
    }
    for (let i = 0; i < 6; i++) {
      pop(.06 + i * .034 + Math.random() * .018, 480 + Math.random() * 680, .095, .2 - i * .021, .1);
    }
    for (let i = 0; i < data.length; i++) data[i] = Math.tanh(data[i]);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = .92 + Math.random() * .16;
    source.connect(ctx.destination);
    source.start();
  } catch {
    // Keep the game playable on browsers without Web Audio.
  }
}

function BugGame() {
  const audio = useRef<AudioContext | null>(null);
  useEffect(() => () => { void audio.current?.close().catch(() => {}); }, []);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [missed, setMissed] = useState(0);
  const [bugs, setBugs] = useState<Bug[]>([]);

  useEffect(() => {
    if (!playing) return;
    let id = 0;
    let timer: number;
    const allowSprints = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    let sprintAt = 4 + Math.floor(Math.random() * 3);
    const spawn = () => {
      const fast = allowSprints && id + 1 === sprintAt;
      if (fast) sprintAt += 4 + Math.floor(Math.random() * 3);
      const bug: Bug = {
        id: ++id,
        y: 38 + Math.random() * 43,
        duration: fast ? 1.45 + Math.random() * .65 : 6.5 - id * .065 + Math.random() * 1.8,
        squashed: false,
      };
      setBugs(current => [...current, bug]);
      if (id < 25) timer = window.setTimeout(spawn, Math.max(320, 790 - id * 19) + Math.random() * 250);
    };
    spawn();
    return () => {
      clearTimeout(timer);
    };
  }, [playing]);

  useEffect(() => {
    if (playing && score + missed === 25) setPlaying(false);
  }, [playing, score, missed]);

  function start() {
    setBugs([]);
    setScore(0);
    setStreak(0);
    setMissed(0);
    setStarted(true);
    setPlaying(true);
  }

  function squash(id: number, x: number, hitY: number) {
    const bug = bugs.find(item => item.id === id);
    if (!bug || bug.squashed || !playing) return;
    playSquish(audio);
    setBugs(current => current.map(item => item.id === id ? { ...item, squashed: true, x, hitY } : item));
    setStreak(n => n + 1);
    setScore(n => n + 1);
  }

  function exitBug(id: number) {
    const bug = bugs.find(item => item.id === id);
    if (!bug) return;
    if (!bug.squashed) {
      setMissed(n => n + 1);
      setStreak(0);
    }
    setBugs(current => current.filter(item => item.id !== id));
  }

  return (
    <>
      <div className="bug-game-start">
        <button type="button" onClick={start} disabled={playing}>
          🐛 {started ? "Play again" : "Bug hunt"}
        </button>
        <small>Catch 25 bugs flying across the screen</small>
        {started && !playing && <span className="bug-final-counter" role="status">
          🐛 {score} caught · {missed} lost
        </span>}
      </div>
      {playing && <div className="bug-arena">
        <div className="bug-scoreboard" role="status">
          <span>🐛 {score} caught</span><span>{missed} lost</span>
          {streak >= 3 && <strong className="catch-streak" key={score}>{streak}x streak</strong>}
          <button type="button" onClick={() => setPlaying(false)}>Stop</button>
        </div>
        {bugs.map(bug => (
          <button key={bug.id} type="button" className="game-bug" data-squashed={bug.squashed}
            style={{ top: bug.hitY ?? bug.y + "%", left: bug.x, "--flight": bug.duration + "s" } as React.CSSProperties}
            onAnimationEnd={e => { if (e.target === e.currentTarget) exitBug(bug.id); }}
            aria-label={bug.squashed ? "Bug squashed" : "Squash bug"}
            disabled={bug.squashed}
            onPointerDown={e => {
              if (e.button !== 0) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              squash(bug.id, e.clientX, e.clientY);
            }}
            onClick={e => {
              if (e.detail !== 0) return;
              const rect = e.currentTarget.getBoundingClientRect();
              squash(bug.id, rect.left + rect.width / 2, rect.top + rect.height / 2);
            }}>
            {bug.squashed ? <><GreenSplat /><span className="slime-burst" aria-hidden="true" /></> : <Beetle id={bug.id} />}
          </button>
        ))}
      </div>}
    </>
  );
}

const ResumePage = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="resume-page">
      <div className="resume-toolbar">
        <a href="/" className="resume-back" data-cursor="disable">
          <FiArrowLeft aria-hidden="true" /> Back to site
        </a>
        <button className="resume-print" type="button" onClick={() => window.print()}>
          <FiDownload aria-hidden="true" /> Print / Save PDF
        </button>
      </div>
      <BugGame />
      <div className="resume-viewer">
      <article className="resume-paper">
        <div className="resume-header">
          <div className="resume-stamp">100% self-proclaimed</div>
          <h1>Ahm</h1>
          <p className="resume-tagline">
            Full Stack Developer (self-proclaimed)
          </p>
          <div className="resume-contact">
            <span>19 years old</span>
            <span className="resume-dot" />
            <span>Pampore, Kashmir</span>
            <span className="resume-dot" />
            <span>Available for hire (please)</span>
          </div>
        </div>

        <div className="resume-section" id="resume-education">
          <h2>Education</h2>
          <div className="resume-item">
            <div className="resume-item-header">
              <h3>YouTube University</h3>
              <span className="resume-date">2022 – Present</span>
            </div>
            <p className="resume-item-desc">
              Pursued a Bachelor's in Stack Overflow Copy-Pasting with a minor
              in "it works on my machine." Graduated top of my class (I was the
              only student).
            </p>
          </div>
          <div className="resume-item">
            <div className="resume-item-header">
              <h3>Stack Overflow</h3>
              <span className="resume-date">2021 – Present</span>
            </div>
            <p className="resume-item-desc">
              Doctorate in Ctrl+C / Ctrl+V Engineering. Thesis: "Why Does This
              Work and How Do I Make It Stop Breaking."
            </p>
          </div>
        </div>

        <div className="resume-section" id="resume-experience">
          <h2>Experience</h2>
          <div className="resume-item">
            <div className="resume-item-header">
              <h3>Professional Bug Creator</h3>
              <span className="resume-date">2022 – Present</span>
            </div>
            <p className="resume-item-desc">
              Created thousands of bugs across multiple projects. Most of them
              were unintentional. My record is fixing 3 bugs and creating 7 in
              the same commit.
            </p>
          </div>
          <div className="resume-item">
            <div className="resume-item-header">
              <h3>CEO of Copy-Paste Inc.</h3>
              <span className="resume-date">2021 – 2022</span>
            </div>
            <p className="resume-item-desc">
              Successfully copied code from 47 different tutorials and pasted
              them into a single project. The project crashed. We pivoted.
            </p>
          </div>
          <div className="resume-item">
            <div className="resume-item-header">
              <h3>Freelance "I Know Someone Who Codes"</h3>
              <span className="resume-date">2020 – Present</span>
            </div>
            <p className="resume-item-desc">
              Everyone's go-to tech support. Fixed their WiFi, installed their
              printers, and explained why their fridge is not "hacked." Somehow
              this led to building actual websites.
            </p>
          </div>
        </div>

        <div className="resume-section" id="resume-skills">
          <h2>Skills</h2>
          <div className="resume-skills">
            <span className="resume-skill">React</span>
            <span className="resume-skill">Next.js</span>
            <span className="resume-skill">Node.js</span>
            <span className="resume-skill">TypeScript</span>
            <span className="resume-skill">Firebase</span>
            <span className="resume-skill">Tailwind</span>
            <span className="resume-skill">Git</span>
            <span className="resume-skill">Git Push --Force</span>
            <span className="resume-skill">Stack Overflow</span>
            <span className="resume-skill">Googling Errors</span>
            <span className="resume-skill">Blaming CSS</span>
            <span className="resume-skill">Ignoring TypeScript Errors</span>
            <span className="resume-skill">console.log()</span>
            <span className="resume-skill">Procrastination</span>
          </div>
        </div>

        <div className="resume-section" id="resume-certifications">
          <h2>Certifications</h2>
          <div className="resume-item">
            <div className="resume-item-header">
              <h3>Certified Google Search User</h3>
              <span className="resume-date">2020</span>
            </div>
            <p className="resume-item-desc">
              Passed the rigorous exam of searching "how to center a div" for
              the 10,000th time.
            </p>
          </div>
          <div className="resume-item">
            <div className="resume-item-header">
              <h3>Stack Overflow Contributer (Question Asker)</h3>
              <span className="resume-date">2021</span>
            </div>
            <p className="resume-item-desc">
              Asked 200+ questions. Got 3 upvotes. Still counting.
            </p>
          </div>
        </div>

        <div className="resume-footer">
          <p>
            References available upon request (mostly my mom who says I'm very
            smart).
          </p>
        </div>
      </article>
      </div>
    </div>
  );
};

export default ResumePage;
