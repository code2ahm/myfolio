import { useEffect, useRef } from "react";
import "./styles/Cursor.css";
import gsap from "gsap";

const Cursor = () => {
  const cursorRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!matchMedia("(any-hover: hover)").matches) return;
    let iconGroup: HTMLElement | null = null;
    const cursor = cursorRef.current!;
    const mousePos = { x: 0, y: 0 };
    const cursorPos = { x: 0, y: 0 };
    const onMouseMove = (e: MouseEvent) => {
      mousePos.x = e.clientX;
      mousePos.y = e.clientY;
    };

    // Project links can be replaced while the cursor is mounted.
    const onMouseOver = (e: MouseEvent) => {
      const target = e.target instanceof Element
        ? e.target.closest<HTMLElement>("[data-cursor]")
        : null;
      cursor.classList.toggle("cursor-disable", target?.dataset.cursor === "disable");
      const icons = target?.dataset.cursor === "icons" ? target : null;
      if (icons === iconGroup) return;

      iconGroup = icons;
      cursor.classList.toggle("cursor-icons", !!icons);
      if (icons) {
        const rect = icons.getBoundingClientRect();
        cursor.style.setProperty("--cursorH", `${rect.height}px`);
        gsap.to(cursor, { x: rect.left, y: rect.top, duration: 0.1 });
      }
    };

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseover", onMouseOver);
    let frame = requestAnimationFrame(function loop() {
      if (!iconGroup) {
        const delay = 6;
        cursorPos.x += (mousePos.x - cursorPos.x) / delay;
        cursorPos.y += (mousePos.y - cursorPos.y) / delay;
        gsap.to(cursor, { x: cursorPos.x, y: cursorPos.y, duration: 0.1 });
      }
      frame = requestAnimationFrame(loop);
    });

    return () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseover", onMouseOver);
      cancelAnimationFrame(frame);
      gsap.killTweensOf(cursor);
    };
  }, []);

  return <div className="cursor-main" ref={cursorRef}></div>;
};

export default Cursor;
