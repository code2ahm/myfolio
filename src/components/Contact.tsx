import { useEffect, useRef, useState } from "react";
import { FaGithub, FaInstagram, FaLinkedinIn } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { MdArrowOutward, MdCheck, MdContentCopy, MdOutlineMail } from "react-icons/md";
import { useStartupScene } from "./utils/useStartupScene";
import { email } from "./contactEmail";
import "./styles/Contact.css";

const contacts = [
  { label: "Email", address: "Send a message", href: "mailto:" + email, Icon: MdOutlineMail },
  { label: "GitHub", address: "@code2ahm", href: "https://github.com/code2ahm", Icon: FaGithub },
  { label: "LinkedIn", address: "Ahmar Yaseen", href: "https://www.linkedin.com/in/ahm4sure", Icon: FaLinkedinIn },
  { label: "Instagram", address: "@failed.ahm", href: "https://www.instagram.com/failed.ahm", Icon: FaInstagram },
  { label: "X", address: "@ahm4sure", href: "https://x.com/ahm4sure", Icon: FaXTwitter },
];

const loadScene = () => import("./utils/deskPhone").then(module => module.createPhone);

export default function Contact() {
  const stage = useRef<HTMLDivElement>(null);
  const phone = useStartupScene("phone", stage, loadScene);
  const [active, setActive] = useState(-1);
  const [feedback, setFeedback] = useState("");
  const timer = useRef<number>();
  const selected = contacts[active];
  const message = feedback || selected?.label || (active === 5 ? "Copy email" : "Let's talk");
  const address = selected?.address || "Ahmar Yaseen";

  useEffect(() => () => {
    window.clearTimeout(timer.current);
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
      window.prompt("Copy email address", email);
    }
  }

  function control(index: number, key: boolean) {
    const item = contacts[index];
    const Icon = item?.Icon || (feedback === "Email copied" ? MdCheck : MdContentCopy);
    const props = {
      className: key ? "phone-key" : "contact-link",
      "data-cursor": "disable",
      "data-active": active === index,
      onPointerEnter: () => {
        setActive(index);
        phone.current?.ring();
      },
      onPointerLeave: () => setActive(-1),
      onFocus: (event: React.FocusEvent) => {
        setActive(index);
        if (event.target.matches(":focus-visible")) phone.current?.ring();
      },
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
          <Icon aria-hidden="true" />
          {index ? (
            <span className="contact-profile">
              {item.label}
              <small>@{item.href.split("/").filter(Boolean).pop()}</small>
            </span>
          ) : <strong className="contact-email">Email me</strong>}
          <MdArrowOutward aria-hidden="true" />
        </>}
      </a>
    );
  }

  return (
    <section className="contact-section section-container" id="contact" aria-labelledby="contact-heading">
      <div className="contact-grid">
        <div className="contact-invite">
          <h2 id="contact-heading">Let&rsquo;s <span>talk.</span></h2>
          <p>Have a project in mind or a question about something I built?</p>
        </div>
        <div className="contact-platforms">{control(1,false)}{control(2,false)}</div>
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
        <div className="contact-platforms">{control(3,false)}{control(4,false)}</div>
        <div className="contact-directory">
          <div className="contact-email-row">{control(0, false)}{control(5, false)}</div>
          <span role="status" className="contact-status">{feedback}</span>
        </div>
      </div>
      <footer className="sky-signature">
        <svg viewBox="0 0 1200 304" preserveAspectRatio="none" aria-label="Ahmar Yaseen" role="img">
          <defs>
            <linearGradient id="horizon-ink" x2="0" y2="1">
              <stop stopColor="currentColor" />
              <stop offset="1" stopColor="var(--accentColor)" />
            </linearGradient>
            <linearGradient id="cloud-ink" x2="0" y2="1">
              <stop stopColor="var(--accentColor)" stopOpacity=".36" />
              <stop offset=".82" stopColor="var(--backgroundColor)" />
            </linearGradient>
            <path id="cloud-bank" d="M-180 172 Q-90 82 16 162 C68 98 170 124 186 196 Q247 158 307 219 Q392 183 445 234 Q535 207 605 251 Q680 194 762 226 Q815 174 899 205 C918 154 972 153 999 164 C1041 78 1143 91 1170 142 Q1260 100 1380 152 V390 H-180Z" />
          </defs>
          <g transform="translate(0 -64)" opacity=".55">
            <use className="sky-drift" href="#cloud-bank" fill="url(#cloud-ink)" />
          </g>
          <text x="600" y="232" textAnchor="middle" textLength="1220" lengthAdjust="spacingAndGlyphs" fill="url(#horizon-ink)">AHMAR YASEEN</text>
          <g transform="translate(0 6)">
            <g className="sky-drift">
              <use href="#cloud-bank" fill="var(--backgroundColor)" />
              <use href="#cloud-bank" fill="url(#cloud-ink)" />
            </g>
          </g>
          <g transform="translate(1200 42) scale(-1 1)">
            <use className="sky-drift" href="#cloud-bank" fill="var(--backgroundColor)" />
          </g>
        </svg>
      </footer>
    </section>
  );
}
