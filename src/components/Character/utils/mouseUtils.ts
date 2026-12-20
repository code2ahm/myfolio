import { MathUtils, type Object3D } from "three";

// Keep the authored intro and the scroll pose separate from portrait interactions.
export function createHeadMotion(face: HTMLElement, signal: AbortSignal) {
  const options = { passive: true, signal };
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let x = 0, y = 0, lastInput = -10, nodAt = -10;
  let elapsed = 0, nextGlance = 3, glanceAt = -10, glanceX = 0;
  let touching = false;

  function track(event: PointerEvent) {
    if (window.scrollY >= 200 || motion.matches) return;
    touching = event.pointerType === "touch";
    x = event.clientX / window.innerWidth * 2 - 1;
    y = event.clientY / window.innerHeight * 2 - 1;
    lastInput = elapsed;
  }

  document.addEventListener("pointermove", track, options);
  face.addEventListener("pointerdown", track, options);
  face.addEventListener("click", () => {
    if (window.scrollY < 100 && !motion.matches && elapsed - nodAt > 1) nodAt = elapsed;
  }, options);
  document.documentElement.addEventListener("pointerleave", () => { lastInput = -10; }, options);
  window.addEventListener("blur", () => { lastInput = -10; }, options);

  return (head: Object3D, dt: number) => {
    elapsed += dt;
    const desktop = window.innerWidth > 1024;
    const scroll = desktop ? MathUtils.smoothstep(window.scrollY, 70, 255) : 0;
    const idle = elapsed - lastInput > (touching ? 1.25 : 3.5);
    if (idle && elapsed >= nextGlance && !scroll) {
      glanceAt = elapsed;
      glanceX = (Math.random() > 0.5 ? 1 : -1) * (desktop ? 0.16 : 0.12);
      nextGlance = elapsed + 5 + Math.random() * 4;
    }

    const since = elapsed - glanceAt;
    const glance = MathUtils.smoothstep(since, 0, 0.42) * (1 - MathUtils.smoothstep(since, 1, 1.85));
    const breath = Math.sin(elapsed * 1.56) * 0.012;
    const nod = MathUtils.clamp((elapsed - nodAt) / 0.72, 0, 1);
    const nodAngle = Math.sin(nod * Math.PI * 2) * (1 - nod) * 0.19;
    const yaw = idle ? glanceX * glance : x * 0.48;
    const pitch = idle ? 0.035 * glance : Math.tanh(y * 1.65) * 0.34;
    const speed = idle ? 6 : 10;
    const still = motion.matches;
    head.rotation.y = MathUtils.damp(head.rotation.y,
      MathUtils.lerp(still ? 0 : yaw, -0.3, scroll), speed, dt);
    head.rotation.x = MathUtils.damp(head.rotation.x,
      MathUtils.lerp(-Math.PI / 12 + (still ? 0 : pitch + breath + nodAngle), -0.4, scroll),
      nod < 1 ? 16 : speed, dt);
  };
}
