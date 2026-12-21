import { useEffect, useRef, useState } from "react";
import { MdArrowForward, MdFastRewind, MdPause, MdPlayArrow } from "react-icons/md";
import "./styles/StoryFooter.css";

export default function StoryFooter() {
  const deck = useRef<HTMLDivElement>(null);
  const [spinning, setSpinning] = useState(() => !matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      deck.current?.classList.toggle("in-view", entry.isIntersecting);
    });
    observer.observe(deck.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <footer className="story-outro">
      <div>
        <span className="story-kicker">Side B / Ahmar Yaseen</span>
        <h2>Behind the <em>builds.</em></h2>
        <p>Take a closer look at the projects in this story, from Assister’s first commands to the way Atlas Coup counts a streak.</p>
        <div className="outro-links" data-cursor="disable">
          <a className="story-link" href="/projects">Explore my projects <MdArrowForward /></a>
          <a href="#story-top"><MdFastRewind /> Rewind</a>
        </div>
      </div>
      <div className="record-stage" data-cursor="disable" ref={deck} data-spinning={spinning}>
        <div className="record-deck">
          <div className="record-front" />
          <div className="record-side" />
          <div className="record-platter" aria-hidden="true">
            <div className="record-vinyl">
              <div className="record-label"><strong>AHM</strong><small>Side B</small></div>
            </div>
          </div>
          <div className="record-arm" aria-hidden="true"><i /></div>
          <div className="record-grooves" />
          <button onClick={() => setSpinning(value => !value)}
            aria-label={spinning ? "Pause record animation" : "Spin record"}>
            {spinning ? <MdPause /> : <MdPlayArrow />}
          </button>
        </div>
      </div>
    </footer>
  );
}
