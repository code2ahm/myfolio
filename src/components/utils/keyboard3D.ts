import * as THREE from "three";
import { RoundedBoxGeometry } from "three-stdlib";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";

gsap.registerPlugin(ScrollTrigger);

export type Keyboard3D = {
  highlight: (index: number, hover: boolean) => void;
  press: (index: number) => void;
  dispose: () => void;
};

// Match the phone buttons' rounded shoulders without narrowing the key face.
function makeCap() {
  const geometry = new RoundedBoxGeometry(0.935, 0.935, 0.38, 4, 0.155);
  const position = geometry.attributes.position;
  // Tint the skirt while leaving the matte crown neutral.
  const colors = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) {
    const side = 1 - THREE.MathUtils.smoothstep(position.getZ(i), .025, .165);
    colors.set([1 - side * .38, 1 + side * .88, 1 + side * .52], i * 3);
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return geometry;
}

export function createKeyboard(element: HTMLDivElement): Keyboard3D {
  const canvas = element.querySelector("canvas")!;
  const buttons = Array.from(element.querySelectorAll("button"));
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 50);
  camera.position.z = 18;
  const board = new THREE.Group();
  scene.add(board);
  scene.add(new THREE.HemisphereLight(0xe0edff, 0x576481, 1.65));
  const keyLight = new THREE.DirectionalLight(0xe7f2ff, 2.35);
  keyLight.position.set(-3, 6, 3);
  const edge = new THREE.DirectionalLight(0x7cafff, 2.4);
  edge.position.set(4, 1, -2);
  scene.add(keyLight, edge);

  const shell = new THREE.MeshStandardMaterial({ color: 0x38455d, metalness: 0.04, roughness: 0.55 });
  const black = new THREE.MeshStandardMaterial({ color: 0x0a101b, roughness: 0.7 });
  const strip = new THREE.MeshBasicMaterial({ color: 0x46dec8 });
  const chassis = new THREE.Group();
  board.add(chassis);

  function part(w: number, h: number, d: number, radius: number, material: THREE.Material,
    x: number, y: number, z: number) {
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, radius), material);
    mesh.position.set(x, y, z);
    chassis.add(mesh);
  }

  const capShape = makeCap();
  const socketShape = new RoundedBoxGeometry(0.98, 0.98, 0.05, 2, 0.024);
  const dark = new THREE.Color(0x414e66);
  const active = new THREE.Color(0x147770);
  const glow = new THREE.Color(0x50ffe1);
  const keys = buttons.map((button) => {
    const cap = new THREE.Mesh(capShape, new THREE.MeshStandardMaterial({
      vertexColors: true, metalness: 0.02, roughness: 0.6, emissive: 0x0acab0,
    }));
    const socket = new THREE.Mesh(socketShape, new THREE.MeshBasicMaterial());
    board.add(cap, socket);
    return { button, cap, socket, x: 0, y: 0, span: 1, stagger: 0, depth: 0, light: 0 };
  });

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const tilt = { x: 0, y: 0 };
  let width = 0, height = 0, unit = 0;
  let compact = false;
  let scroll = 0.5;
  let highlightIndex = buttons.findIndex((button) => button.dataset.active === "true");
  let hovering = false;
  let pulseStart = -Infinity;
  let origin = keys[0];
  let frame = 0;
  let previous = 0;
  const point = new THREE.Vector3();

  let light = false;
  function updatePalette() {
    light = document.documentElement.dataset.theme === "light";
    shell.color.setHex(light ? 0xb0bdca : 0x38455d);
    dark.setHex(light ? 0xd9e3e6 : 0x414e66);
    black.color.setHex(light ? 0x748893 : 0x0a101b);
    requestDraw();
  }
  const palette = new MutationObserver(updatePalette);
  palette.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  updatePalette();

  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function draw(now: number) {
    frame = 0;
    const reduced = motion.matches;
    const dt = Math.min(50, now - previous);
    previous = now;
    const blend = reduced ? 1 : 1 - Math.exp(-dt / 65);
    const progress = reduced ? 1 : THREE.MathUtils.clamp(
      Math.min(scroll / (compact ? .28 : .33), (1 - scroll) / (compact ? .21 : .25)), 0, 1);
    const lean = compact && !reduced ? (scroll - .5) * .16 : 0;
    const lift = 1 - progress;
    board.rotation.set(
      (compact ? -0.43 : -0.51) - lift * (compact ? .36 : .54) + tilt.y + lean,
      (compact ? -.065 : -.15) + tilt.x + lift * (compact ? .18 : .3) - lean,
      (compact ? .032 : .075) + lift * (compact ? .075 : .13), "YXZ",
    );
    board.scale.setScalar((compact ? .96 : 1) - lift * .16);
    board.position.y = lift * (scroll < 0.5 ? -0.5 : 0.5);
    board.updateMatrixWorld();
    const m = board.matrixWorld.elements;
    const age = now - pulseStart;
    let animating = age < 760 && !reduced;
    for (const [i, key] of keys.entries()) {
      const { cap, socket, button, x, y, stagger } = key;
      const isActive = highlightIndex === i;
      const wave = age - Math.hypot(x - origin.x, y - origin.y) * 72;
      const pulse = !reduced && wave >= 0 && wave < 310 ? Math.sin(wave * Math.PI / 310) : 0;
      const depth = key === origin && age < 130 && !reduced ? 0.14 : isActive && hovering ? 0.065 : 0;
      const brightness = isActive ? 1 : 0;
      key.depth += (depth - key.depth) * blend;
      key.light += (brightness - key.light) * blend;
      if (Math.abs(key.depth - depth) > 0.001 || Math.abs(key.light - brightness) > 0.005) animating = true;

      const loose = 1 - THREE.MathUtils.smoothstep(progress, stagger, 0.6 + stagger);
      cap.position.set(x, y + 0.25 * loose, 0.24 - key.depth + loose * 1.4);
      cap.material.color.copy(dark).lerp(active, key.light * 0.89);
      cap.material.emissiveIntensity = pulse * 0.22 + 0.07 * key.light;
      const backlight = button.dataset.related === "true" ? 0.19 : 0.016;
      socket.material.color.copy(glow).multiplyScalar(backlight + 0.9 * key.light + pulse * 0.88);

      // Use the same orthographic projection for the SVG legends and their hit areas.
      point.copy(cap.position);
      point.z += 0.19;
      point.applyMatrix4(board.matrixWorld);
      const px = width / 2 + unit * point.x;
      const py = height / 2 - unit * point.y;
      button.style.transform = `translate(${px}px,${py}px) matrix(${m[0]},${-m[1]},${-m[4]},${m[5]},0,0) translate(-50%,-50%)`;
      button.style.opacity = String(1 - THREE.MathUtils.smoothstep(loose, 0.02, 0.36));
      cap.visible = loose < 0.99;
      cap.scale.set(key.span * (1 - loose * 0.55), 1 - loose * 0.55, 1);
    }
    renderer.render(scene, camera);
    if (animating) requestDraw();
  }

  function clearCase() {
    for (const child of chassis.children) {
      if (child instanceof THREE.Mesh) child.geometry.dispose();
    }
    chassis.clear();
  }

  function resize() {
    width = element.clientWidth;
    height = element.clientHeight;
    if (!width || !height) return;
    compact = window.matchMedia("(max-width: 599px)").matches;
    const columns = compact ? 5 : 6;
    const rows = Math.ceil(keys.length / columns);
    unit = Math.min(width / (columns + (compact ? 0.42 : 0.98)), height / (rows + (compact ? 0.52 : 1.16)));
    renderer.setDrawingBufferSize(width, height, Math.min(window.devicePixelRatio, compact ? 1.5 : 2));
    camera.right = width / unit / 2;
    camera.left = -camera.right;
    camera.top = height / unit / 2;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    clearCase();
    const w = columns + 0.36, h = rows + 0.62;
    part(w, h, 0.28, 0.13, shell, 0, 0, -0.16);
    part(w - 0.06, h - 0.06, 0.037, 0.018, strip, 0, 0, -0.29);
    part(w - 0.1, h - 0.1, 0.16, 0.08, black, 0, 0, -0.37);
    part(columns + 0.06, rows + 0.06, 0.06, 0.03, black, 0, -0.08, 0);
    for (let i = 0; i < 3; i++) {
      part(0.22, 0.045, 0.027, 0.012, black, -columns / 2 + 0.16 + i * 0.28, rows / 2 + 0.075, -0.013);
      part(0.065, 0.055, 0.027, 0.012, i === 0 ? strip : black, columns / 2 - 0.09 - i * 0.14, rows / 2 + 0.075, -0.013);
    }
    keys.forEach((key, i) => {
      const row = Math.floor(i / columns);
      // Two wide thumb keys frame the last single switch.
      const thumb = compact && row === 3;
      key.span = thumb && i !== 16 ? 2 : 1;
      key.x = thumb ? (i - 16) * 1.5 : (i % columns) + (1 - columns) / 2;
      key.socket.scale.x = key.span;
      key.y = (rows - 1) / 2 - row - 0.12;
      // Seat the front row first so raised caps clear the row behind them.
      key.stagger = 0.2 * (1 - row / (rows - 1)) + 0.2 * ((i % columns) / (columns - 1));
      key.socket.position.set(key.x, key.y, 0.038);
      key.button.style.width = `${unit * key.span * 0.97}px`;
      key.button.style.height = `${unit * 0.97}px`;
    });
    element.style.setProperty("--unit", `${unit}px`);
    requestDraw();
  }

  const trigger = ScrollTrigger.create({
    id: "techstack",
    trigger: element,
    start: "top bottom",
    end: "bottom top",
    onUpdate: (self) => {
      scroll = self.progress;
      if (!motion.matches) requestDraw();
    },
  });
  const observer = new ResizeObserver(resize);
  observer.observe(element);
  // Focus navigation can scroll the wrapper before ScrollTrigger catches up.
  function syncPosition() {
    const rect = element.getBoundingClientRect();
    scroll = THREE.MathUtils.clamp((innerHeight - rect.top) / (innerHeight + rect.height), 0, 1);
    requestDraw();
  }
  const visibility = new IntersectionObserver(syncPosition, { threshold: [0, .5, 1] });
  visibility.observe(element);
  element.addEventListener("focusin", syncPosition);
  resize();
  // Upload every keycap once behind the loader, even when offscreen.
  cancelAnimationFrame(frame);
  scroll = 0.5;
  draw(performance.now());
  scroll = trigger.progress;
  requestDraw();
  element.classList.add("is-3d");
  const tiltX = gsap.quickTo(tilt, "x", { duration: 0.36, ease: "power2.out", onUpdate: requestDraw });
  const tiltY = gsap.quickTo(tilt, "y", { duration: 0.36, ease: "power2.out", onUpdate: requestDraw });

  function move(event: PointerEvent) {
    if (motion.matches || event.pointerType !== "mouse") return;
    const rect = element.getBoundingClientRect();
    tiltX(((event.clientX - rect.left) / rect.width - 0.5) * 0.17);
    tiltY(((event.clientY - rect.top) / rect.height - 0.5) * 0.15);
  }
  function resetTilt() {
    tiltX(0);
    tiltY(0);
    requestDraw();
  }
  element.addEventListener("pointermove", move);
  element.addEventListener("pointerleave", resetTilt);
  motion.addEventListener("change", resetTilt);

  return {
    highlight(index, hover) {
      highlightIndex = index;
      hovering = hover;
      requestDraw();
    },
    press(index) {
      origin = keys[index];
      pulseStart = performance.now();
      requestDraw();
    },
    dispose() {
      palette.disconnect();
      cancelAnimationFrame(frame);
      trigger.kill();
      observer.disconnect();
      visibility.disconnect();
      element.removeEventListener("focusin", syncPosition);
      gsap.killTweensOf(tilt);
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerleave", resetTilt);
      motion.removeEventListener("change", resetTilt);
      element.classList.remove("is-3d");
      element.style.removeProperty("--unit");
      clearCase();
      for (const key of keys) {
        key.button.removeAttribute("style");
        key.cap.material.dispose();
        key.socket.material.dispose();
      }
      for (const resource of [capShape, socketShape, shell, strip, black, renderer]) resource.dispose();
    },
  };
}
