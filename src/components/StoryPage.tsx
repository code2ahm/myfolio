import { useEffect, useRef, useState } from "react";
import { MdArrowBack } from "react-icons/md";
import Cursor from "./Cursor";
import StoryFooter from "./StoryFooter";
import StoryTape from "./StoryTape";
import "./styles/StoryPage.css";
import "./styles/WaterFill.css";

const chapters = [
  "My first web page",
  "When the last person leaves",
  "The numbers I round off",
  "Back to the browser",
  "Starting on a Thursday",
  "These days, at the library",
];

function StoryHeader() {
  const toggle = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const close = () => {
    setOpen(false);
    setSelected(-1);
  };
  const touch = useRef(false);
  const [selected, setSelected] = useState(-1);
  const [current, setCurrent] = useState(-1);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll(".story-chapter"));
    const markChapter = () => {
      const line = window.innerHeight * .35;
      setCurrent(sections.filter(section => section.getBoundingClientRect().top <= line).length - 1);
    };
    markChapter();
    window.addEventListener("scroll", markChapter, { passive: true });
    return () => {
      window.removeEventListener("scroll", markChapter);
    };
  }, []);

  return (
    <>
    <header data-cursor="disable">
      <a href="/" className="story-home">
        <img src="/images/ahm.png" alt="Ahmar Yaseen home" width="48" height="38" />
        <span>My story</span>
      </a>
      <a className="story-back" href="/#about" aria-label="Back to about"><MdArrowBack /> Back to about</a>
    </header>
    <nav className="chapter-shelf" data-cursor="disable" aria-label="Story chapters"
      data-open={open}
      onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close();
      }}
      onKeyDown={event => {
        if (event.key === "Escape") {
          close();
          toggle.current?.focus();
        }
      }}>
      <div className="shelf-shade" aria-hidden="true" onClick={close} />
      <button type="button" ref={toggle} aria-label="Story chapters" aria-expanded={open}
        aria-controls="chapter-books" onClick={() => open ? close() : setOpen(true)} />
      <div id="chapter-books" aria-hidden={!open} onPointerLeave={() => {
        if (!touch.current) setSelected(-1);
      }}>
      {chapters.map((name, i) => (
        <a key={name} href={`#chapter-${i + 1}`} aria-label={`Chapter ${i + 1}: ${name}`}
          aria-current={i === current ? "location" : undefined}
          tabIndex={open ? 0 : -1}
          data-selected={i === selected}
          onPointerMove={event => {
            if (open && event.pointerType === "mouse") {
              touch.current = false;
              setSelected(i);
            }
          }}
          onPointerDown={event => { touch.current = event.pointerType !== "mouse"; }}
          onClick={event => {
            if (event.detail && touch.current && selected !== i) {
              event.preventDefault();
              setSelected(i);
            } else {
              close();
            }
          }}>
          <span className="book-spine" aria-hidden="true">
            <strong>{name}</strong>
            <small>0{i + 1}</small>
          </span>
        </a>
      ))}
      </div>
    </nav>
    </>
  );
}

export default function StoryPage() {
  return (
    <div className="story-page" id="story-top">
      <Cursor />
      <StoryHeader />
      <main>
        <article>
          <div className="story-opening">
            <StoryTape chapters={chapters} />
            <div>
              <div className="story-kicker">My story / Ahmar Yaseen</div>
              <h1>The days that count<span>.</span></h1>
              <p className="story-lead">I can tell you my Class 10 result to two decimal places. I got 97.47%. For the next two years, I usually round off the numbers.</p>
              <p>These days, I’m preparing for NEET. Since December 2026, I’ve also been building <a href="/projects#playparcel" data-cursor="disable">Playparcel</a>, a way to send someone a gift they can play. Before that I built Atlas Coup, an app that helps people track their habits. Somewhere along the way, I got very interested in a question that comes up in both places. How do you measure progress when you’re starting over?</p>
            </div>
          </div>

          <section className="story-chapter" id="chapter-1">
            <h2><span>1)</span> {chapters[0]}</h2>
            <div className="story-copy">
              <p>I got into coding through web design. At first, all I knew was a little HTML. I’d change a heading, move things around, refresh the page and see what happened. There was something about being able to make a change and see it right away that kept me at it.</p>
              <p>In 2023, I got curious about Python. That led me to a library called discord.py, and suddenly I could write something that responded when someone sent a message or joined a voice channel.</p>
              <p>I made quite a few Discord bots. Volcano and TDS were two of them, but <a href="/projects#assister-bot" data-cursor="disable">Assister</a> was the one I kept coming back to.</p>
            </div>
          </section>

          <section className="story-chapter" id="chapter-2">
            <h2><span>2)</span> {chapters[1]}</h2>
            <div className="story-copy">
              <p>One of Assister’s jobs was to create temporary voice rooms. Someone would join a channel, the bot would give them a room, and their friends could join them there.</p>
              <p>What happens when the person who created the room leaves halfway through a conversation?</p>
              <p>You wait for the last person to leave. It sounds obvious when you put it that way. Getting the bot to keep track of everyone coming and going, across different servers with their own settings, was where I learned a lot of Python.</p>
              <p>Assister grew to more than 200 commands. Across my bots, I reached over 200,000 Discord users. I’m proud of those milestones, especially considering how little I knew when I started.</p>
              <p>Eventually, I had to let Assister go. By then, it had already taken me into parts of programming I hadn’t known existed when I was editing HTML.</p>
            </div>
          </section>

          <section className="story-chapter" id="chapter-3">
            <h2><span>3)</span> {chapters[2]}</h2>
            <div className="story-copy">
              <p>There’s a part of those years you won’t find in my GitHub history.</p>
              <p>I’d always been a good student. Towards the end of Class 10, I met someone who became a big part of my life. For a while, things were good. I was happy, and I finished the year with that 97.47%.</p>
              <p>The relationship ended badly. I took it hard, and for a long time I struggled to focus on school. I barely got through Class 11 with around 64%. In Class 12, I scored about 67%.</p>
              <p>What bothered me most was how far away that Class 10 version of me felt. I knew what it was like to sit down and give studying my full attention. I couldn’t understand why it had become so hard to do it again.</p>
              <p>Somehow, I could still focus on code. I’d sit down to fix something and get so caught up in it that I’d stop replaying how things ended. The relief would often catch me by surprise.</p>
              <blockquote>For a little while, all I had to figure out was why the bot wouldn’t reply.</blockquote>
              <p>And when it finally did, I’d get this small, very real sense of satisfaction. I’d made something work. On a difficult day, that meant more to me than I knew how to explain.</p>
              <p>That’s a big part of why I went deeper into programming. At first I’d open my editor because I wanted a break from my own thoughts. Somewhere along the way, I started opening it because I was excited about an idea. Having something to look forward to again helped me through the heartbreak.</p>
            </div>
          </section>

          <section className="story-chapter" id="chapter-4">
            <h2><span>4)</span> {chapters[3]}</h2>
            <div className="story-copy">
              <p>By the time I stepped away from Assister, I had a habit of turning small problems into things I could build. I made one tool after another and eventually found my way back to the browser. This time I was interested in what happened after someone clicked a button.</p>
              <p>In 2025, I worked on the Firebase backend for <a href="/projects#ase-kashmir" data-cursor="disable">ASE, Aadil Sir’s Endeavours</a>. Teachers could enter marks and manage fee records and study materials. Students could sign in on their phones and see their own results.</p>
              <p>I’d spent plenty of time on the student side of a results screen. Now I was the one making sure a mark ended up on the right account, even if two students had the same name.</p>
            </div>
          </section>

          <section className="story-chapter" id="chapter-5">
            <h2><span>5)</span> {chapters[4]}</h2>
            <div className="story-copy">
              <p>Then came <a href="/projects#atlas-coup" data-cursor="disable">Atlas Coup</a>. It became my main project, and I spent a long time working on it. I brought habits, tasks, goals, a journal and a focus timer together in one place. The part I kept thinking about was how to tell someone whether they were getting more consistent.</p>
              <p>Say you start a habit on Thursday and stick to it every day through Sunday. You open your weekly report. What should it say?</p>
              <blockquote>Four out of seven, or four out of four?</blockquote>
              <p>Atlas Coup gives you four out of four. The habit didn’t exist on Monday. It took a few lines of code to leave those first three days out of the calculation. It’s taken me a lot longer to give myself the same consideration.</p>
              <p>I’ve kept building since then. <a href="/projects#crawlscope" data-cursor="disable">CrawlScope</a> grew out of the checks I wanted to run before shipping a website. With <a href="/projects#strokeit" data-cursor="disable">Stroke it</a>, I got to spend time on something as specific as how a keystroke should sound during a typing test.</p>
            </div>
          </section>

          <section className="story-chapter" id="chapter-6">
            <h2><span>6)</span> {chapters[5]}</h2>
            <div className="story-copy">
              <p>Right now, NEET takes up most of my day. Life lately is the library, practice questions, mock tests and a lot of music. Human physiology is one of the subjects I’m especially drawn to.</p>
              <p>Sometimes I catch myself comparing a mock test score with that 97.47%. When that happens, I try to do something familiar from coding. I pick one question I got wrong and work backwards. Did I misunderstand the concept, miss a detail, or just rush through it?</p>
              <p>I don’t know what I’ll score on the entrance exam yet. I do know what I’m doing tomorrow. I’ll go back to the library, open the next set of questions and start there.</p>
            </div>
          </section>
          <StoryFooter />
        </article>
      </main>
    </div>
  );
}
