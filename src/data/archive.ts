export const projects = [
  {
    name: "Atlas Coup",
    slug: "atlas-coup", category: "Productivity", year: "2026", color: "#70e5c6",
    image: "/images/atlscoup.png",
    live: "https://atlscoup.web.app",
    source: "https://github.com/code2ahm/atlascoup",
    description:
      "A self-hosted productivity system - habits, tasks, goals, journal, and a Pomodoro timer all sharing one Firebase-backed dashboard. No subscriptions, no bloat, just your data.",

    points: [
      "Five tools in one: habit tracker, task board, goal planner, daily journal, Pomodoro",
      "Unified analytics view - streaks, completions, and progress at a glance",
      "Firebase Auth + Firestore for real-time sync across sessions",
      "Dark-first UI with Framer Motion transitions and Quicksand typeface",
    ],
    tags: [
      "Firebase",
      "React",
      "JavaScript",
      "Tailwind CSS",
      "Framer Motion",
      "Vite",
    ],
    role: "Frontend, Firebase integration, product flow",
    stack: ["React", "Firebase", "JavaScript", "Firestore", "CSS"],
    details:
      "Atlas Coup started as a personal frustration. Productivity apps either do too much with a paywall or too little with no data ownership. This is the version I actually wanted: a single sign-in, five tools that talk to each other, your data in Firestore, nothing else. The habit tracker feeds into the analytics view, the task board and goals share a priority model, the journal is a plain daily log, and the Pomodoro keeps it all moving. No subscriptions, no third-party telemetry.",
    highlights: [
      "Zustand stores - one per feature, shared across six modules",
      "Custom Health Score algorithm - streaks, consistency, perfect days, trend",
      "Firestore real-time subscriptions with monthly habit rollover",
      "PWA - iOS Add to Home Screen + Chrome beforeinstallprompt",
      "Firebase Auth - Google OAuth, email/password, account linking",
    ],

    architecture: [
      "React + Vite + React Router v6, lazy-loaded protected routes",
      "Zustand per feature - habits, tasks, goals, journal, analytics, auth",
      "Firestore scoped by uid + month ID, analytics computed client-side",
      "Framer Motion transitions, Tailwind + tailwind-merge + clsx",
    ],
  },
  {
    name: "My Portfolio",
    slug: "my-portfolio", category: "Portfolio", year: "2026", color: "#c1a5ff",
    image: "/images/foliopre.gif",
    live: "https://devahm.xyz",
    source: "https://github.com/code2ahm/myfolio",
    description:
      "Personal developer portfolio with GSAP scroll choreography, TypeScript, and hand-crafted CSS.",
    points: [
      "GSAP ScrollTrigger animations throughout",
      "Full TypeScript with Vite",
      "Custom visual system built from scratch",
    ],
    tags: ["TypeScript", "Vite", "GSAP", "CSS3", "React"],
    role: "Design, frontend engineering, animation, deployment",
    stack: ["React", "TypeScript", "Vite", "GSAP", "Three.js", "CSS"],
    details:
      "A personal portfolio built as a motion-heavy identity system rather than a static resume. The site combines a 3D character, scroll choreography, custom loading states, responsive project showcases, and a 3D floppy disk archive.",
    highlights: [
      "Custom 3D character integration with mobile fallbacks",
      "GSAP-driven page transitions and section reveals",
      "Responsive carousel and project archive",
      "Performance tuning around heavy WebGL assets",
    ],
    architecture: [
      "Vite/React app split into focused visual sections",
      "Three.js character layer mounted separately from content",
      "CSS-led component styling with shared accent tokens",
    ],
  },
  {
    name: "CrawlScope",
    slug: "crawlscope", category: "Web auditing", year: "2026", color: "#ffaf76",
    image: "/images/crawlscope.png",
    live: "https://crawlscope.vercel.app",
    source: "https://github.com/code2ahm/crawlscope",
    description:
      "Free, instant website auditing tool for SEO, performance, accessibility and Core Web Vitals in under 30 seconds. No signup required.",
    points: [
      "50+ checks across SEO, performance, accessibility and technical health",
      "Real Lighthouse scores with Core Web Vitals (LCP, CLS, INP, TTFB)",
      "Export reports to Markdown, HTML, PDF and JSON",
    ],
    tags: ["Next.js", "TypeScript", "Lighthouse", "Puppeteer", "Tailwind"],
    role: "Full-stack engineering, scan engine, UI design, deployment",
    stack: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Lighthouse",
      "Puppeteer",
      "Cheerio",
      "Framer Motion",
    ],
    details:
      "CrawlScope runs a real Lighthouse audit inside headless Chromium via Puppeteer, combines it with deep HTML analysis via Cheerio, and surfaces findings across 5 categories with severity-ranked priority fixes. Zero auth, zero database, zero tracking. Just scan and fix.",
    highlights: [
      "Real headless Chromium scan with desktop and mobile screenshots",
      "50+ prioritised checks with why-it-matters and how-to-fix guidance",
      "Core Web Vitals: LCP, CLS, INP, TTFB, FCP with threshold indicators",
      "One-click export to Markdown, HTML, PDF and raw JSON",
      "Full API endpoint POST /api/scan returns structured AuditReport",
    ],
    architecture: [
      "Next.js App Router with a single POST /api/scan route handler",
      "Puppeteer launches headless Chromium per request, no persistence",
      "Lighthouse runs on the open Chrome port for accurate scoring",
      "Cheerio parses raw HTML in parallel for SEO and content checks",
      "Results assembled into a typed AuditReport and streamed to client",
    ],
  },
  {
    name: "ASE - Kashmir",
    slug: "ase-kashmir", category: "Education", year: "2026", color: "#ff8899",
    image: "/images/aseapp.png",
    live: "https://ase-kashmir.web.app",
    source: "https://github.com/code2ahm/aseapp",
    description:
      "Digital platform for an educational initiative based in Kashmir, built for reach and low-bandwidth access.",
    points: [
      "Info hub for students and educators",
      "Accessible design for local reach",
      "Lightweight and fast on slow networks",
    ],
    tags: ["Firebase", "React", "HTML5", "JavaScript"],
    role: "Frontend, content structure, deployment",
    stack: ["React", "Firebase", "JavaScript", "HTML5", "CSS3"],
    details:
      "A web platform for an education initiative in Kashmir. It is structured as a practical information hub, built to load quickly and remain usable for students and educators on inconsistent connections.",
    highlights: [
      "Accessible education-focused content layout",
      "Low-bandwidth conscious page structure",
      "Firebase hosting for simple deployment",
    ],
    architecture: [
      "React single-page frontend",
      "Static content and hosted assets",
      "Firebase-hosted production build",
    ],
  },
  {
    name: "Assister Bot",
    slug: "assister-bot", category: "Automation", year: "2025", color: "#88bfff",
    image: "/images/assisterbot.png",
    live: "https://assisterbot.xyz",
    source: "https://github.com/code2ahm/assister",
    description:
      "Discord bot built for automation, moderation, and server assistance without unnecessary bloat.",
    points: [
      "Server automation and moderation",
      "200+ commands and anti-nuke protection",
      "Fast responses with minimal resource usage",
    ],
    tags: ["Python", "Discord.py"],
    role: "Bot development, automation logic, command design",
    stack: ["Python", "Discord.py", "Discord API", "Automation"],
    details:
      "A Discord automation bot built for server assistance, moderation, and utility commands. The system is designed to stay modular so commands and protection features can grow without becoming hard to maintain.",
    highlights: [
      "200+ command surface for server management",
      "Moderation and anti-nuke workflows",
      "Fast command handling with practical resource usage",
    ],
    architecture: [
      "Python bot runtime using Discord.py",
      "Command-oriented module structure",
      "Event listeners for moderation and protection",
    ],
  },
  {
    name: "DcodeFuture",
    slug: "dcodefuture", category: "Education", year: "2023", color: "#ebea8d",
    image: "/images/dcodie.png",
    live: "https://dcodefuture.com",
    source: "https://github.com/code2ahm/dcodeweb",
    description:
      "Web platform for a local coding education initiative in Kashmir, built to be clean and beginner-friendly.",
    points: [
      "Platform for a local Kashmir coding school",
      "Works well on slow or limited connections",
      "Clean beginner-friendly UI",
    ],
    tags: ["React", "Vite", "HTML5", "CSS3"],
    role: "Frontend, visual system, responsive implementation",
    stack: ["React", "Vite", "HTML5", "CSS3", "JavaScript"],
    details:
      "A public-facing website for a local coding education initiative. It presents courses and learning intent in a simple interface, with a focus on beginner clarity and fast loading.",
    highlights: [
      "Beginner-friendly page hierarchy",
      "Responsive layout for mobile-first access",
      "Clean marketing-style sections without excess weight",
    ],
    architecture: [
      "Vite-powered React frontend",
      "Static page sections and optimized assets",
      "CSS-driven responsive layout",
    ],
  },
];

export const serial = (index: number) => String(index + 1).padStart(2, "0");
