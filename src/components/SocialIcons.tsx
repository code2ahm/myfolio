import {
  FaGithub,
  FaInstagram,
  FaLinkedinIn,
  FaXTwitter,
} from "react-icons/fa6";
import "./styles/SocialIcons.css";
import { TbNotes } from "react-icons/tb";
import { useEffect } from "react";
import HoverLinks from "./HoverLinks";

const SocialIcons = () => {
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    document.querySelectorAll<HTMLElement>("#social span").forEach((item) => {
      const link = item.querySelector("a")!;
      const reset = () => {
        link.style.removeProperty("--siLeft");
        link.style.removeProperty("--siTop");
      };
      item.addEventListener("pointermove", (event) => {
        if (event.pointerType !== "mouse") return;
        const rect = item.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        if (x <= 10 || x >= 40 || y <= 5 || y >= 40) return reset();
        link.style.setProperty("--siLeft", x + "px");
        link.style.setProperty("--siTop", y + "px");
      }, { signal });
      item.addEventListener("pointerleave", reset, { signal });
    });
    return () => controller.abort();
  }, []);

  return (
    <div className="icons-section">
      <div className="social-icons" data-cursor="icons" id="social">
        <span>
          <a href="https://github.com/code2ahm" target="_blank">
            <FaGithub />
          </a>
        </span>
        <span>
          <a href="https://www.linkedin.com/in/ahm4sure" target="_blank">
            <FaLinkedinIn />
          </a>
        </span>
        <span>
          <a href="https://x.com/ahm4sure" target="_blank">
            <FaXTwitter />
          </a>
        </span>
        <span>
          <a href="https://www.instagram.com/failed.ahm" target="_blank">
            <FaInstagram />
          </a>
        </span>
      </div>
      <a className="resume-button" href="/resume">
        <HoverLinks text="RESUME" />
        <span>
          <TbNotes />
        </span>
      </a>
    </div>
  );
};

export default SocialIcons;
