import { MdArrowForward } from "react-icons/md";
import "./styles/About.css";
import "./styles/WaterFill.css";

export default function About() {
  return (
    <section className="about-section" id="about" aria-labelledby="about-heading">
      <div className="about-me">
        <header className="about-sky">
          <Kashmir />
          <h2 id="about-heading">About me<span>.</span></h2>
        </header>
        <p className="para about-intro">
          I&rsquo;m Ahmar Yaseen, a full-stack developer from <span>Kashmir.</span>
        </p>
        <p className="para about-summary">
          My first web page was plain HTML. A few years later, my Python bots
          reached <strong>200,000+ Discord users</strong>. Today I use React and
          TypeScript to build <strong>Playparcel</strong>, where people turn personal messages into playable gifts.
        </p>
        <p className="para about-summary">
          I&rsquo;m also preparing for <strong>NEET</strong>. Most days I&rsquo;m at
          the library, working through mock tests and practice questions.
          Human physiology is my favorite subject.
        </p>
        <a className="story-link" data-cursor="disable" href="/story">
          Read my story <MdArrowForward aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

function Kashmir() {
  return (
    <svg viewBox="0 0 600 220" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="valley-sky" cx="70%" cy="60%" r="62%">
          <stop stopColor="#64e6d2" stopOpacity=".65" />
          <stop offset=".55" stopColor="#1a6470" stopOpacity=".42" />
          <stop offset="1" stopColor="#0d2332" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="valley-rock" x2="0" y2="1">
          <stop stopColor="#39858d" />
          <stop offset="1" stopColor="#102337" />
        </linearGradient>
        <path id="valley-pine" d="M0 0l-4 13 2-1-5 10 3-1-6 12 9-2v6h2v-6l9 2-6-12 3 1-5-10 2 1Z" />
      </defs>
      <rect width="600" height="220" fill="url(#valley-sky)" />
      <g fill="#affff2">
        <circle cx="421" cy="97" r="46" />
        <circle className="about-orbit" cx="421" cy="97" r="61" fill="none" stroke="currentColor" strokeOpacity=".45" strokeDasharray="1 6" />
        <path d="M294 48h6l1-7 1 7h6l-6 1-1 7-1-7ZM528 30h4l1-5 1 5h4l-4 1-1 5-1-5Z" />
      </g>
      <path fill="#418d92" d="M0 166l107-51 81 26 62-43 48 28 67-38 53 41 69-36 113 39v88H0Z" />
      <path fill="url(#valley-rock)" d="M0 155l75-23 39 6 50-26 51 30 46-14 49-46 14 7 16-16 29 40 13-4 34 38 39-35 12-4 44-50 25 29 9-2 55 47v88H0Z" />
      <path fill="#b5f9ee" d="M261 128l49-46 14 7 16-16 29 40-26-24 4 15-16-10-18 27 8-26-12-4-9 15-2-6ZM455 112l12-4 44-50 25 29 9-2 24 21-29-14-4 10-21-31-6 27-5-16-13 21 2-12-19 20ZM136 127l28-15 25 15-24-8-11 7 2-5Z" />
      <path fill="#16384a" d="M0 114l99 49 85-20 54 19 97-36 57 37 54-25 52 8 102-47v121H0Z" />
      <path fill="#0a1927" d="M0 134Q106 157 219 182T600 122v98H0Z" />
      <g fill="#091420">
        {Array.from({ length: 64 }, (_, i) => {
          const x = i * 10 - 10;
          const y = 201 - .00068 * (x - 280) ** 2;
          const scale = .4 + ((i * 17) % 13) / 14;
          return <use key={i} href="#valley-pine" transform={`translate(${x} ${y - 30 * scale}) scale(${scale})`} />;
        })}
      </g>
    </svg>
  );
}
