import gsap from "gsap";
import { smoother } from "../Navbar";

export function initialFX() {
  if (document.body.dataset.initialFx === "true") {
    smoother?.paused(false);
    document.body.style.overflowY = "auto";
    return;
  }

  document.body.dataset.initialFx = "true";
  document.body.style.overflowY = "auto";
  smoother?.paused(false);
  document.getElementsByTagName("main")[0].classList.add("main-active");
  gsap.to("body", {
    backgroundColor: "#0a0e17",
    duration: 0.5,
    delay: 1,
  });

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  gsap.fromTo(
    [".header", ".icons-section", ".nav-fade"],
    { opacity: 0 },
    { opacity: 1, duration: reduced ? 0 : 1, ease: "power1.inOut" },
  );
  if (reduced) return;
  gsap.from(
    [".landing-location", ".landing-intro h1 span", ".landing-intro h1 em",
      ".landing-info h2", ".landing-info p", ".landing-projects", ".landing-scroll"],
    { opacity: 0, y: window.innerWidth <= 1024 ? 8 : 28, duration: .9, stagger: .09, ease: "power3.out", clearProps: "transform,opacity" },
  );
}
