import type { IconType } from "react-icons";
import { MdApi, MdCloud, MdGraphicEq, MdStorage, MdSync, MdTimeline } from "react-icons/md";
import {
  SiCheerio, SiCss, SiDiscord, SiDocker, SiDrizzle, SiExpress, SiFirebase,
  SiGit, SiGreensock, SiHtml5, SiJavascript, SiLighthouse, SiMongodb, SiMysql,
  SiNextdotjs, SiNodedotjs, SiPostgresql, SiPuppeteer, SiPwa, SiPython, SiReact,
  SiSupabase, SiTailwindcss, SiThreedotjs, SiTurso, SiTypescript, SiVite,
} from "react-icons/si";

export const icons = {
  React: SiReact, "Next.js": SiNextdotjs, TypeScript: SiTypescript,
  JavaScript: SiJavascript, Tailwind: SiTailwindcss, Vite: SiVite,
  "Node.js": SiNodedotjs, Express: SiExpress, MongoDB: SiMongodb,
  MySQL: SiMysql, PostgreSQL: SiPostgresql, Firebase: SiFirebase,
  HTML5: SiHtml5, CSS3: SiCss, Python: SiPython, "REST APIs": MdApi,
  Git: SiGit, Docker: SiDocker,
};

export const projectIcons: Record<string, IconType> = {
  ...icons,
  Supabase: SiSupabase,
  HTML: SiHtml5, CSS: SiCss, "Tailwind CSS": SiTailwindcss,
  "Firebase Auth": SiFirebase, "Firebase Authentication": SiFirebase,
  "Firebase Hosting": MdCloud, Firestore: MdStorage, Zustand: MdSync,
  "Three.js": SiThreedotjs, GSAP: SiGreensock, ScrollTrigger: MdTimeline,
  "Web Audio": MdGraphicEq, Puppeteer: SiPuppeteer, Lighthouse: SiLighthouse,
  Cheerio: SiCheerio, "Drizzle ORM": SiDrizzle, Turso: SiTurso, PWA: SiPwa,
  "discord.py": SiDiscord, "Discord API": MdApi, AsyncIO: MdSync,
};
