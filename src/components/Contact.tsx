import { useEffect, useRef, useState } from "react";
import { FaGithub, FaInstagram, FaLinkedinIn } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { MdArrowOutward, MdArrowUpward, MdCheck, MdContentCopy, MdOutlineMail } from "react-icons/md";
import type { DeskPhone } from "./utils/deskPhone";
import { smoother } from "./Navbar";
import "./styles/Contact.css";

const email = "mru3337@gmail.com";
const contacts = [
  { label: "Email", address: email, href: "mailto:" + email, Icon: MdOutlineMail },
  { label: "GitHub", address: "@code2ahm", href: "https://github.com/code2ahm", Icon: FaGithub },
  { label: "LinkedIn", address: "Ahmar Yaseen", href: "https://www.linkedin.com/in/ahm4sure", Icon: FaLinkedinIn },
  { label: "Instagram", address: "@failed.ahm", href: "https://www.instagram.com/failed.ahm", Icon: FaInstagram },
  { label: "X", address: "@ahm4sure", href: "https://x.com/ahm4sure", Icon: FaXTwitter },
];

export default function Contact() {
  const stage = useRef<HTMLDivElement>(null);
  const phone = useRef<DeskPhone | null>(null);
  const [active, setActive] = useState(-1);
  const [feedback, setFeedback] = useState("");
  const timer = useRef<number>();
  const selected = contacts[active];
  const message = feedback || selected?.label || (active === 5 ? "Copy email" : "Let's talk");
  const address = feedback && feedback !== "Connecting" ? email : selected?.address || email;

  useEffect(() => {
    const element = stage.current!;
    let disposed = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      import("./utils/deskPhone").then(({ createPhone }) => {
        if (!disposed) phone.current = createPhone(element);
      }).catch(() => element.classList.add("phone-static"));
    }, { rootMargin: "450px" });
    observer.observe(element);
    return () => {
      disposed = true;
      observer.disconnect();
      window.clearTimeout(timer.current);
      phone.current?.dispose();
      phone.current = null;
    };
  }, []);

  function notify(text: string) {
    window.clearTimeout(timer.current);
    setFeedback(text);
    timer.current = window.setTimeout(() => setFeedback(""), 1600);
  }

  async function activate(index: number) {
    setActive(index);
    phone.current?.press(index);
    if (index < contacts.length) {
      notify("Connecting");
      return;
    }
    try {
      await navigator.clipboard.writeText(email);
      notify("Email copied");
    } catch {
      notify("Email selected");
      const text = document.querySelector(".contact-email");
      if (text) window.getSelection()?.selectAllChildren(text);
    }
  }

  function control(index: number, key: boolean) {
    const item = contacts[index];
    const Icon = item?.Icon || (feedback === "Email copied" ? MdCheck : MdContentCopy);
    const props = {
      className: key ? "phone-key" : "contact-link",
      "data-cursor": "disable",
      "data-active": active === index,
      onPointerEnter: () => setActive(index),
      onPointerLeave: () => setActive(-1),
      onFocus: () => setActive(index),
      onBlur: () => setActive(-1),
      onClick: () => activate(index),
    };
    if (!item) return (
      <button type="button" {...props} aria-label="Copy email address">
        <Icon aria-hidden="true" />{!key && (feedback === "Email copied" ? "Copied" : "Copy")}
      </button>
    );
    return (
      <a {...props} href={item.href} key={item.label} aria-label={key ? item.label : undefined}
        target={index ? "_blank" : undefined} rel="noopener noreferrer">
        {key ? <Icon aria-hidden="true" /> : <>
          <span className="contact-number">0{index + 1}</span>
          {index ? (
            <span className="contact-profile">
              {item.label}
              <small>@{item.href.split("/").filter(Boolean).pop()}</small>
            </span>
          ) : <strong className="contact-email">{email}</strong>}
          <MdArrowOutward aria-hidden="true" />
        </>}
      </a>
    );
  }

  return (
    <section className="contact-section section-container" id="contact" aria-labelledby="contact-heading">
      <div className="contact-grid">
        <h2 id="contact-heading">Get in <span>touch.</span></h2>
        <div className="phone-stage" ref={stage} data-cursor="disable" data-active={active >= 0 || !!feedback}>
          <canvas aria-hidden="true" />
          <div className="phone-display" aria-hidden="true">
            <div><span>● &nbsp; {feedback === "Connecting" ? "CONNECTING" : "SPEED DIAL"}</span>
              <b>{Array.from({length: 16}, (_, i) => <i key={i} style={{height: (20 + Math.abs(Math.sin(i * 2.8)) * 80) + "%", animationDelay: -i * 0.13 + "s"}} />)}</b>
            </div>
            <strong>{message}</strong>
            <small>{address}</small>
          </div>
          <div className="phone-keys" role="group" aria-label="Speed dial">
            {contacts.map((_, i) => control(i, true))}
            {control(5, true)}
          </div>
        </div>
        <div className="contact-directory">
          <div className="contact-email-row">{control(0, false)}{control(5, false)}</div>
          {contacts.slice(1).map((_, i) => control(i + 1, false))}
          <span role="status" className="contact-status">{feedback}</span>
        </div>
      </div>
      <footer>
        <span>© {new Date().getFullYear()} Ahmar Yaseen</span>
        <button type="button" data-cursor="disable" onClick={() => {
          history.replaceState(null, "", location.pathname + location.search);
          if (smoother) smoother.scrollTo(0, true);
          else window.scrollTo(0, 0);
        }}>Back to top <MdArrowUpward /></button>
      </footer>
    </section>
  );
}
