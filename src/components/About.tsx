import { MdArrowForward } from "react-icons/md";
import "./styles/About.css";
import "./styles/WaterFill.css";

export default function About() {
  return (
    <section className="about-section" id="about" aria-labelledby="about-heading">
      <div className="about-me">
        <h2 id="about-heading" className="title">About me</h2>
        <p className="para about-intro">
          I’m Ahmar Yaseen, a full-stack developer based in <span>Kashmir.</span>
        </p>
        <p className="para about-summary">
          I started with HTML and went on to build Python bots that reached
          over 200,000 Discord users. Today I build web apps with React and
          TypeScript, including Atlas Coup, a habit tracker and focus timer.
        </p>
        <p className="para about-summary">
          I’m also preparing for NEET. Most days you’ll find me at the library
          working through mock tests and practice questions. I especially enjoy
          studying human physiology.
        </p>
        <a className="story-link" data-cursor="disable" href="/story">
          Read my story <MdArrowForward aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
