import { useEffect } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MdOutlineMail, MdNorthEast, MdPersonOutline, MdWorkOutline, MdAutoStories, MdCall } from "react-icons/md";
import { email } from "./contactEmail";
import { gsap } from "gsap";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import "./styles/Navbar.css";

gsap.registerPlugin(ScrollSmoother, ScrollTrigger);
export let smoother: ScrollSmoother;

const Navbar = () => {
  useEffect(() => {
    const path = window.location.pathname;
    if (path === "/projects" || path === "/resume") return;

    smoother = ScrollSmoother.create({
      wrapper: "#smooth-wrapper",
      content: "#smooth-content",
      smooth: 1.7,
      speed: 1.7,
      effects: true,
      autoResize: true,
      ignoreMobileResize: true,
    });

    smoother.scrollTop(0);

    const links = document.querySelectorAll<HTMLAnchorElement>(".header [data-href], .landing-section [data-href]");
    const cleanupLinks: Array<() => void> = [];
    links.forEach((element) => {
      const onClick = (e: MouseEvent) => {
        // A narrow window can still have smooth scrolling active. Native hash
        // jumps then move the wrapper without updating scroll-driven scenes.
        if (!smoother.smooth() || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        const section = element.dataset.href;
        if (!section || !document.querySelector(section)) return;
        e.preventDefault();
        if (window.innerWidth <= 1024 && window.location.hash !== section) {
          window.history.pushState(null, "", section);
        }
        smoother.scrollTo(section, true, "top top");
      };
      element.addEventListener("click", onClick);
      cleanupLinks.push(() => element.removeEventListener("click", onClick));
    });
    let lastWidth = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth <= 1024 && window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      ScrollSmoother.refresh(true);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cleanupLinks.forEach((cleanup) => cleanup());
      window.removeEventListener("resize", onResize);
      if (smoother) {
        smoother.kill();
        smoother = null as unknown as ScrollSmoother;
      }
    };
  }, []);
  return (
    <>
      <header className="header">
        <a href="/#landingDiv" data-href="#landingDiv" className="navbar-title" data-cursor="disable">
          <img src="/images/ahm.png" alt="Ahmar Yaseen home" className="navbar-logo" />
        </a>
        <nav id="site-nav" aria-label="Main" data-cursor="disable">
          <a data-href="#about" href="/#about" aria-label="About"><MdPersonOutline aria-hidden="true" /><span>About</span></a>
          <a data-href="#work" href="/#work" aria-label="Work"><MdWorkOutline aria-hidden="true" /><span>Work</span></a>
          <a href="/story" aria-label="My story"><MdAutoStories aria-hidden="true" /><span>My story</span></a>
          <a data-href="#contact" href="/#contact" aria-label="Contact"><MdCall aria-hidden="true" /><span>Contact</span></a>
        </nav>
        <a href={"mailto:" + email} aria-label="Email me" className="navbar-connect" data-cursor="disable">
          <span className="email-label">Email me</span>
          <span aria-hidden="true"><MdOutlineMail /><MdNorthEast /></span>
        </a>
      </header>

      <div className="landing-circle1"></div>
      <div className="landing-circle2"></div>
      <div className="nav-fade"></div>
    </>
  );
};

export default Navbar;
