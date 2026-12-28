import { catalog } from "./projects";

export const projects = [
  {
    ...catalog.parcel,
    description: "A digital gift platform where a Christmas ornament can hold a shared memory and a walk through a 3D town can end with a New Year’s wish.",
    role: "Full Stack Developer · December 2026 to present",
    stack: ["Next.js", "React", "TypeScript", "Three.js", "Supabase"],
    details: "I started Playparcel in December 2026 to explore a question. What if opening a message felt like unwrapping a present? I’m building both sides of that experience, from the editor where someone puts together a gift to the browser game their friend opens. The tricky part is deciding when each photo, memory or line of a letter should appear.",
    notes: [
      ["Writing for an ornament", "In Christmas With My Love, the sender gets three prompts. Pick a favorite memory, name something you adore about the other person and make a wish for next Christmas. Those answers become discoveries on the tree. The recipient opens the ornaments before unwrapping the final letter."],
      ["One scene, seven audiences", "A note to a sibling sounds different from a note to a partner. For Together into 2027, I use one New Year’s town across seven recipient categories. The catalog can show the experience to each audience while I maintain a single set of scenes and interactions."],
      ["A walk through the town", "The New Year’s preview pairs the player with a built-in companion. They can stop for food, look back at memories and make a wish before heading to the rooftop. I use Three.js for the town and React for the surrounding interface. The solo demo uses sample names and photos so visitors can try the experience before writing anything."],
      ["What happens after you send it?", "Imagine sending a Christmas letter, then opening the editor to write a second one. The first link should still show the original letter. I store the editable draft privately in Supabase and give the shared gift its own snapshot. Next.js checks who owns the draft, and the sender can revoke a link or protect it with a PIN."],
      ["Getting two players to the same moment", "I’m prototyping a two-player version of the New Year’s walk. If one person reaches the lanterns while the other is still reading a memory, the scene needs to wait. The server tracks the current stop and checks that both players are ready. That also lets them revisit a food stall without accidentally advancing the story. The public preview is solo while I test the shared experience."],
    ],
  },
  {
    ...catalog.atlas,
    description: "A habit tracker, task board, goal planner, journal and Pomodoro timer that share one dashboard.",
    role: "Full stack development, data modeling and analytics",
    stack: ["React", "JavaScript", "Vite", "Firebase Auth", "Firestore", "Zustand", "Tailwind CSS"],
    details: "I wanted to answer a deceptively simple question at the end of a week. Did I actually get more consistent, or did I just check off a lot of small tasks on Friday? Atlas Coup keeps the daily actions close to the history behind them. I can record a habit, plan a task and start a focus session without losing the context of the day.",
    notes: [
      ["What counts as a missed day?", "Say I add a habit on Thursday and complete it every day through Sunday. A naive weekly calculation gives me four out of seven. In calculateHealthScore I walk the date range, skip dates before the habit’s creation and count applicable days separately. That Thursday habit gets four out of four for consistency. A missed Saturday still breaks its streak."],
      ["Reading the same data two ways", "A completion ratio hides the order of events. Four consecutive days and four scattered days look identical in a percentage. I track a running streak and a maximum streak in the same pass, count days when every applicable habit was done and compare the two halves of the range. The analytics panel can show a trend alongside the score."],
      ["Where the state lives", "I split the app by feature. The habits, goals and journal panels read from their own stores, while service modules handle Firestore operations. The timer has a separate store, so ticking down a focus session doesn’t require rewriting a habit record. Firebase Auth gates the tracker, and the service worker gives the app an installable shell."],
      ["Keeping time in a background tab", "Browsers can slow down timers when a tab is hidden. If I counted one second per callback, a focus session could lose minutes. I store the start timestamp and the elapsed time before the last pause in Zustand. When the screen updates, I calculate the difference from the clock. The callback just tells React when to repaint."],
    ],
  },
  {
    ...catalog.portfolio,
    description: "The site you’re using. A React portfolio with a rigged character, a working keyboard and a project archive built from floppy disks.",
    role: "Interaction design, frontend engineering and 3D integration",
    stack: ["React", "TypeScript", "Vite", "Three.js", "GSAP", "ScrollTrigger", "Web Audio"],
    details: "I gave each interaction a physical counterpart. Picking a project changes the image on a monitor. Pressing a key explains where I use a technology. Opening one of these write-ups sends a disk into a drive. The interesting part was getting the HTML controls, WebGL scenes and scroll position to agree about where everything is.",
    notes: [
      ["Keeping a key clickable", "The keyboard rotates in 3D, but every key still needs a real button. I project the keycap’s top surface through the board’s world matrix and use that transform on the HTML button. The SVG legend and its hit area follow the same movement. On phones I keep the board steady and move the text below it."],
      ["The disappearing disk bug", "Originally I redrew a viewport-sized canvas on every scroll event. That put the browser’s scrolling and my render loop on separate schedules. I attached the canvas to the shelf, measured each slot relative to that canvas and let the browser move the whole thing. It only needs to cover the viewport while a disk travels to or from the drive."],
      ["What the loader waits for", "The character has to decode and compile, and each of the monitor, keyboard and phone scenes needs its first render. They report progress independently. The archive has its own loading budget for the disk geometry, printed labels and image previews. Once the page is ready I stop rendering the portrait when it leaves the viewport."],
      ["Sharing a single disk", "When someone copies a project link, I put the disk ID in the URL fragment. Opening that link takes them straight into the write-up. Social crawlers get the title, description and preview from a dedicated projects HTML file, so the archive can have its own identity while all the disk links share one canonical URL."],
    ],
  },
  {
    ...catalog.crawl,
    description: "A website auditor that pairs Lighthouse measurements with concrete examples from the page it inspected.",
    role: "Full stack development, audit pipeline and report design",
    stack: ["Next.js", "TypeScript", "Puppeteer", "Lighthouse", "Cheerio", "Tailwind CSS"],
    details: "I built CrawlScope for the moment just before shipping a site. I want to paste a URL, see which checks failed and know where to start fixing them. The hard part was making the report honest when the scanner could only see part of a page.",
    notes: [
      ["From a URL to a report", "The Next.js scan route hands the request to a scanner. I keep the network work, page inspection and report formatting in separate modules. A browser pass can capture rendered HTML and screenshots. The analyzer can also inspect source HTML, so a partial scan can still point to specific markup that needs work."],
      ["HTTP 200 can be misleading", "Some sites return a successful status code and a challenge page. Grading that page would give the owner a report about the wrong document. I added tests for that response and for the opposite case, a real page that happens to include a CAPTCHA library. The second page should still get an audit."],
      ["Zero is a valid score", "I treat a missing Lighthouse measurement differently from a measured zero. I also keep Total Blocking Time separate from Interaction to Next Paint. The dashboard and exports share the report model, so missing data stays missing when a developer takes the findings into Markdown, HTML, JSON or a PDF."],
      ["Exporting a scan without running it twice", "A page can change between two visits. I pass the completed AuditReport into the export function so a developer reading JSON and a teammate opening the HTML report see the same run. Markdown is handy for pasting findings into an issue. For PDF, I use the browser’s print dialog so the reader can choose the page size and destination."],
    ],
  },
  {
    ...catalog.stroke,
    description: "A typing test you can hear. Recorded keystrokes, live accuracy and a speed chart make the rhythm of a run visible.",
    role: "Full stack development, input handling, scoring and audio",
    stack: ["Next.js", "TypeScript", "React", "Tailwind CSS", "Drizzle ORM", "Turso", "PWA"],
    details: "Stroke it started with the sound of typing. I wanted a keypress to feel immediate and a mistake to be audible without taking my eyes off the next word. The test keeps the prompt and live numbers in view, then gives the chart and the personal best comparison room once the run ends.",
    notes: [
      ["Two numbers from one run", "Speed and accuracy answer different questions. In lib/wpm-count.ts I count correct word characters and correct spaces for the speed calculation. Accuracy uses a separate count of correct characters against the total attempts. That distinction matters when a word contains a mistake but most of its letters are right."],
      ["Playing a sound per key", "I split regular keystrokes and mistakes into separate sound choices. The original pack uses an OGG audio sprite, with four alternative MP3 packs. Preloading keeps the first keypress from having to start a download. I can switch packs, adjust the levels or mute the keyboard in the middle of practice."],
      ["Making personal bests comparable", "A short sprint and a longer quote test put different demands on the typist. I build the localStorage key from the test mode and its settings, so a score only competes with a comparable run. The results view plots WPM over time, which makes it easy to spot a fast opening followed by a rough stretch."],
      ["Restoring a typing session", "I validate the saved settings before starting a run. Time mode accepts 15, 30, 60 or 120 seconds, while word mode accepts 10, 25, 50 or 100 words. That distinction matters when switching modes. A saved value of 60 makes sense on the clock, but it has no matching button in the word selector. Punctuation and numbers have their own switches."],
    ],
  },
  {
    ...catalog.ase,
    description: "A school management app for Aadil Sir’s Endeavours in Kashmir, with separate dashboards for staff and students.",
    role: "Backend development, Firebase integration and access control",
    stack: ["React", "JavaScript", "Firebase Authentication", "Firestore", "Firebase Hosting"],
    details: "The same mark means two very different things in this app. A teacher needs to enter it against the right student and check it beside the rest of the class. A student wants to open My Results on a phone and find their own score. I built the backend around those two ways of reading and updating a record.",
    notes: [
      ["Following a student record", "I used the student account as the common reference across marks and fees. A name is useful in the dashboard, but it’s a poor way to decide who owns a result. Two students can have the same name, and correcting a spelling shouldn’t change which results a student can see."],
      ["Separating staff and student access", "Firebase Authentication gives the app a signed-in identity. The next question is what that identity can do. I split staff operations like managing students and updating fees from the student views for results and study materials. That separation also keeps editing controls out of the screens students use every day."],
      ["Designing for a phone connection", "A student checking a result needs a short path to that result. I kept results, fees and study materials in separate views so the student can go straight to the relevant information. The React interface reflects updates from Firebase, which keeps staff and students working from the same records."],
      ["A two-account test for results", "Here’s the regression check I’d run before changing My Results. Sign in as two students in separate browser profiles, then publish a correction for one student from the staff account. Check both the displayed marks and the records returned to each browser. A screen that hides the other student’s marks can still leak them in a network response."],
    ],
  },
  {
    ...catalog.assister,
    description: "A Discord bot with 200+ commands for community moderation, automatic roles, voice channels and everyday utilities. The hosted bot has since been retired.",
    role: "Bot development, event handling and moderation workflows",
    stack: ["Python", "discord.py", "Discord API", "AsyncIO"],
    details: "Most of the interesting work in Assister happened between commands. A member joins, reacts to a role panel, starts a voice room and eventually leaves. Each event has to respect that server’s configuration. I used discord.py cogs to keep those behaviors small enough to work on independently.",
    notes: [
      ["A room with a lifecycle", "Join-to-create is a good example of the event model. An admin configures a lobby, and the voice state listener responds when someone enters it. The bot creates a temporary room and moves the member across. Once the room empties it can be deleted. The setup, status and reset commands live beside that listener."],
      ["Two ways to run a command", "A text prefix and a slash command enter discord.py through different paths. I wired both into a shared cooldown check keyed by user ID. That gives the same person a consistent wait time when they switch input methods. The command logging path also records whether a command succeeded."],
      ["Giving moderators control", "I separated automatic message filtering from actions a moderator explicitly requests. The automod cog handles things like repeated messages and invite links. Other cogs manage moderation commands, role panels and giveaways. The split made it possible to change a giveaway interaction without digging through the voice or moderation handlers."],
      ["Tracking giveaway entries", "I use the giveaway message ID to identify the draw. Discord’s raw reaction events let the bot track someone joining or withdrawing even after the original message drops out of the client cache. A moderator can list active draws, end one by ID or reroll a winner without disturbing another giveaway in the same server."],
    ],
  },
  {
    ...catalog.dcode,
    description: "A course and services site for a Kashmir education team that teaches computing and builds websites for clients.",
    role: "Frontend development, information architecture and responsive layouts",
    stack: ["React", "JavaScript", "HTML", "CSS"],
    details: "DcodeFuture has two audiences sharing a homepage. Someone choosing a first computer course needs to know what they’ll learn. A business owner looking for a website wants to see what the team can deliver and how to contact them. I treated those as separate journeys through the same page.",
    notes: [
      ["Two paths through the navigation", "I gave Courses and Services their own links alongside the introduction and About section. A returning visitor can jump straight to the relevant section. Someone arriving for the first time can follow the page in order, learn about the team and then choose a direction."],
      ["Writing for a first-time learner", "There’s a big gap between foundational computer skills and a programming course. I organized the learning content around what a student wants to do, from getting comfortable with a computer to building for the web or working with graphics. That gives learners a way into the catalog even when they don’t know the tool names yet."],
      ["Making the page work on a small screen", "I built the page from responsive sections and kept the reading order intact when the layout narrows. On a phone, someone can read a section heading, scan the description and reach the contact action without jumping back through the course list. The same contact destination serves both audiences."],
      ["What goes on a course card?", "I wanted a student to be able to compare two tracks without opening every course. For the basics, that means naming tools like MS Office and Tally. For web development, I show the progression from HTML and CSS to JavaScript, Bootstrap and React. I keep Shopify and WordPress builds in the services section where a client looking for a store can find them."],
    ],
  },
];

export const serial = (index: number) => String(index + 1).padStart(2, "0");
