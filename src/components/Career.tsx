import { catalog } from "../data/projects";
import "./styles/Career.css";

const experience = [
  {
    project: catalog.assister, role: "Bot Developer", title: "Assister (Discord Bot)",
    summary: "Built a Discord bot in Python with 200+ commands. I handled moderation, automatic roles and event listeners, including temporary voice rooms that clean themselves up when the last member leaves.",
  },
  {
    project: catalog.ase, role: "Backend Developer", title: "ASE - Aadil Sir’s Endeavours",
    summary: "Built the Firebase backend for student and admin dashboards. I connected marks, fee records and study materials to the accounts that need them, with separate workflows for students and staff.",
  },
  {
    project: catalog.crawl, role: "Full Stack Developer",
    summary: "Built a website auditor with Next.js, Puppeteer and Lighthouse. I wrote the scan pipeline, report exports and tests for tricky cases like a page that returns HTTP 200 but only shows a challenge screen.",
  },
  {
    project: catalog.atlas, role: "Full Stack Developer",
    summary: "Built a productivity app with React and Firebase. I connected habits, tasks, goals, journaling and a Pomodoro timer, then wrote the analytics behind streaks and the habit Health Score.",
  },
  {
    project: catalog.stroke, role: "Full Stack Developer",
    summary: "Built a typing test around recorded keyboard sounds. I wrote the scoring logic for speed and accuracy, plotted WPM over time and kept personal bests separate for each test format.",
  },
  {
    project: catalog.parcel, role: "Full Stack Developer", title: "Playparcel · Ongoing",
    summary: "Since December 2026, I’ve been building Playparcel’s gift editor and playable experiences. I use Next.js and Supabase to keep drafts private while letting recipients open a finished gift through a shared link.",
  },
];

const Career = () => {
  return (
    <div className="career-section section-container">
      <div className="career-container">
        <h2>
          My career <span>&</span>
          <br /> experience
        </h2>
        <div className="career-info">
          <div className="career-timeline">
            <div className="career-dot"></div>
          </div>
          {experience.map(({ project, role, title, summary }) => (
            <div className="career-info-box" key={project.slug}>
              <div className="career-info-in">
                <div className="career-role">
                  <h4>{role}</h4>
                  <h5>{title ?? project.name}</h5>
                </div>
                <h3>{project.year}</h3>
              </div>
              <p>{summary}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Career;
