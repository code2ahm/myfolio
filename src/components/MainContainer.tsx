import { PropsWithChildren, useEffect, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import About from "./About";
import Career from "./Career";
import TechStack from "./TechStack";
import Contact from "./Contact";
import Cursor from "./Cursor";
import Landing from "./Landing";
import Navbar from "./Navbar";
import SocialIcons from "./SocialIcons";
import WhatIDo from "./WhatIDo";
import Work from "./Work";
import setSplitText from "./utils/splitText";
import { useLoading } from "../context/LoadingProvider";

const MainContainer = ({ children }: PropsWithChildren) => {
  const { report } = useLoading();
  useEffect(() => {
    let disposed = false;
    const logo = document.querySelector<HTMLImageElement>(".navbar-logo");
    Promise.allSettled([
      document.fonts.ready,
      logo?.decode(),
      import("./utils/initialFX"),
    ]).then(() => {
      if (disposed) return;
      // Measure text with the final fonts and subscribe only once per mount.
      ScrollTrigger.addEventListener("refresh", setSplitText);
      try {
        ScrollTrigger.refresh();
      } finally {
        report("page", 100);
      }
    });
    return () => {
      disposed = true;
      ScrollTrigger.removeEventListener("refresh", setSplitText);
    };
  }, [report]);

  const [isDesktopView, setIsDesktopView] = useState<boolean>(
    window.innerWidth > 1024,
  );

  useEffect(() => {
    const resizeHandler = () => {
      setIsDesktopView(window.innerWidth > 1024);
    };
    resizeHandler();
    window.addEventListener("resize", resizeHandler);
    return () => {
      window.removeEventListener("resize", resizeHandler);
    };
  }, []);

  return (
    <div className="container-main">
      <Cursor />
      <Navbar />
      <SocialIcons />
      {isDesktopView && children}
      <div id="smooth-wrapper">
        <div id="smooth-content">
          <div className="container-main">
            <Landing>{!isDesktopView && children}</Landing>
            <About />
            <WhatIDo />
            <Career />
            <Work />
            <TechStack />
            <Contact />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MainContainer;
