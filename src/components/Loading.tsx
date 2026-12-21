import { useEffect, useRef, useState } from "react";
import "./styles/Loading.css";
import { useLoading } from "../context/LoadingProvider";

import Marquee from "react-fast-marquee";

type Phase = "loading" | "clearing" | "typing" | "welcomeErasing" | "expanding";

const Loading = ({ percent }: { percent: number }) => {
  const { setIsLoading } = useLoading();
  const [phase, setPhase] = useState<Phase>("loading");
  const [displayedText, setDisplayedText] = useState("");
  const [displayPercent, setDisplayPercent] = useState(0);
  const progressRef = useRef(0);
  const clicked = phase === "expanding";
  const intervalRef = useRef<number | null>(null);

  const clearAll = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  useEffect(() => {
    // Animate up to the latest measured milestone, including on cache hits.
    let previous = performance.now();
    let frame: number;
    const update = (now: number) => {
      const elapsed = Math.max(0, Math.min(now - previous, 64));
      previous = now;
      progressRef.current = Math.min(percent, progressRef.current + elapsed / 14);
      setDisplayPercent(Math.floor(progressRef.current));
      if (progressRef.current < percent) frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [percent]);

  useEffect(() => {
    if (displayPercent !== 100 || phase !== "loading") return;
    const timeout = window.setTimeout(() => setPhase("clearing"), 300);
    return () => window.clearTimeout(timeout);
  }, [displayPercent, phase]);

  // Phase 1: Erase "Loading X%"
  useEffect(() => {
    if (phase !== "clearing") return;

    let text = "Loading 100%";
    setDisplayedText(text);

    intervalRef.current = window.setInterval(() => {
      if (text.length > 0) {
        text = text.slice(0, -1);
        setDisplayedText(text);
      } else {
        clearAll();
        setPhase("typing");
      }
    }, 35);

    return clearAll;
  }, [phase]);

  // Phase 2: Type "Welcome"
  useEffect(() => {
    if (phase !== "typing") return;

    let pause: number;
    const target = "Welcome";
    let index = 0;
    setDisplayedText("");

    intervalRef.current = window.setInterval(() => {
      if (index < target.length) {
        index++;
        setDisplayedText(target.slice(0, index));
      } else {
        clearAll();
        pause = window.setTimeout(() => {
          setPhase("welcomeErasing");
        }, 800);
      }
    }, 65);

    return () => {
      clearAll();
      window.clearTimeout(pause);
    };
  }, [phase]);

  // Phase 3: Erase "Welcome"
  useEffect(() => {
    if (phase !== "welcomeErasing") return;

    let text = "Welcome";
    setDisplayedText(text);

    intervalRef.current = window.setInterval(() => {
      if (text.length > 0) {
        text = text.slice(0, -1);
        setDisplayedText(text);
      } else {
        clearAll();
        setPhase("expanding");
      }
    }, 45);

    return clearAll;
  }, [phase]);

  // Phase 4: Expand and exit
  useEffect(() => {
    if (phase !== "expanding") return;

    const timeout = window.setTimeout(() => setIsLoading(false), 1000);
    return () => window.clearTimeout(timeout);
  }, [phase, setIsLoading]);

  function handleMouseMove(e: React.MouseEvent<HTMLElement>) {
    const { currentTarget: target } = e;
    const rect = target.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    target.style.setProperty("--mouse-x", `${x}px`);
    target.style.setProperty("--mouse-y", `${y}px`);
  }

  const showCursor = phase === "clearing" || phase === "typing" || phase === "welcomeErasing";

  const loadingText =
    phase === "loading"
      ? `Loading ${displayPercent}%`
      : phase === "expanding"
        ? ""
        : displayedText;

  return (
    <>
      <div className="loading-header">
        <a href="/#" className="loader-title" data-cursor="disable">
          <img src="/images/ahm.png" alt="Ahmar Yaseen home" className="loader-logo" />
        </a>
        <div className={`loaderGame ${clicked && "loader-out"}`}>
          <div className="loaderGame-container">
            <div className="loaderGame-in">
              {[...Array(27)].map((_, index) => (
                <div className="loaderGame-line" key={index}></div>
              ))}
            </div>
            <div className="loaderGame-ball"></div>
          </div>
        </div>
      </div>
      <div className="loading-screen">
        <div className="loading-marquee">
          <Marquee>
            <span> Full Stack Developer</span> <span>Software Engineer</span>
            <span> Full Stack Developer</span> <span>Software Engineer</span>
          </Marquee>
        </div>
        <div
          className={`loading-wrap ${clicked && "loading-clicked"}`}
          onMouseMove={(e) => handleMouseMove(e)}
        >
          <div className="loading-hover"></div>
          <div
            className={`loading-button ${phase === "expanding" ? "loading-complete" : ""}`}
          >
            <div className="loading-container">
              <div className="loading-content">
                <div className="loading-content-in">
                  {loadingText}
                  {showCursor && <span key={loadingText} className="loading-cursor-block" aria-hidden="true" />}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Loading;
