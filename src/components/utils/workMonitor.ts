import * as THREE from "three";
import { RoundedBoxGeometry } from "three-stdlib";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export type WorkMonitor = {
  select: (index: number) => void;
  dispose: () => void;
};

// Frame the app inside each mockup and keep the typing preview inside its content area.
// Coordinates are the top-left corner and width of a 16:9 crop in source pixels.
const appScreens: Record<string, [number, number, number]> = {
  "/images/strokeit.png": [100, 64, 1718],
  "/images/aseapp.png": [408, 159, 746],
  "/images/assisterbot.png": [492, 212, 720],
};

// Favor colorful details over the black or white backgrounds of the screenshots.
function screenTint(image: HTMLImageElement) {
  const sample = document.createElement("canvas");
  sample.width = 32;
  sample.height = 18;
  const ctx = sample.getContext("2d");
  if (!ctx) return new THREE.Color(0x5eead4);
  ctx.drawImage(image, 0, 0, 32, 18);
  const pixels = ctx.getImageData(0, 0, 32, 18).data;
  const hues = new Array<number>(24).fill(0);
  const color = new THREE.Color();
  const hsl = { h: 0, s: 0, l: 0 };
  for (let i = 0; i < pixels.length; i += 4) {
    color.setRGB(pixels[i] / 255, pixels[i + 1] / 255, pixels[i + 2] / 255);
    color.getHSL(hsl);
    const bucket = Math.round(hsl.h * hues.length) % hues.length;
    hues[bucket] += hsl.s ** 2 * (1 - Math.abs(2 * hsl.l - 1));
  }
  const peak = Math.max(...hues);
  if (peak < 0.5) return color.setHex(0x5eead4);
  return color.setHSL(hues.indexOf(peak) / hues.length, 0.9, 0.6, THREE.SRGBColorSpace);
}

export function createMonitor(element: HTMLDivElement): WorkMonitor {
  const images = Array.from(element.querySelectorAll("img"));
  const canvas = element.querySelector("canvas")!;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const camera = new THREE.PerspectiveCamera(25, 4 / 3, 0.1, 40);
  camera.position.set(0, 1.4, 12.2);
  camera.lookAt(0, 0, 0);
  const scene = new THREE.Scene();
  const monitor = new THREE.Group();
  scene.add(monitor);

  const studio = new THREE.DirectionalLight(0xe7f2ff, 2.3);
  studio.position.set(-4, 6, 3);
  const rim = new THREE.DirectionalLight(0x5eead4, 4);
  rim.position.set(2, 1, -3);
  scene.add(studio, rim, new THREE.HemisphereLight(0xe0f2ff, 0x727e98, 1.65));

  const metal = new THREE.MeshStandardMaterial({ color: 0x697688, metalness: 0.62, roughness: 0.35 });
  const slate = new THREE.MeshStandardMaterial({ color: 0x30394a, metalness: 0.4, roughness: 0.42 });
  const black = new THREE.MeshStandardMaterial({ color: 0x080a0e, roughness: 0.54 });
  const led = new THREE.MeshBasicMaterial({ color: 0x5eead4 });

  function part(w: number, h: number, d: number, radius: number,
    material: THREE.Material, x: number, y: number, z: number) {
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, radius), material);
    mesh.position.set(x, y, z);
    monitor.add(mesh);
    return mesh;
  }

  // Back shell, machined edge, glass surround and lower chin.
  part(6.56, 3.87, 0.32, 0.15, slate, 0, 0.51, -0.12);
  part(6.65, 3.95, 0.16, 0.08, metal, 0, 0.51, 0.035);
  part(6.6, 3.9, 0.09, 0.045, black, 0, 0.51, 0.11);
  part(6.57, 0.174, 0.052, 0.024, slate, 0, -1.335, 0.146);
  part(0.094, 0.023, 0.013, 0.006, led, 3.08, -1.33, 0.175);

  // A recessed stem, swivel joint, and a two-piece pedestal.
  part(0.72, 1.5, 0.34, 0.09, metal, 0, -1.5, -0.36).rotation.x = -0.15;
  part(0.58, 1.38, 0.08, 0.04, slate, 0, -1.49, -0.2).rotation.x = -0.15;
  part(1.05, 0.52, 0.56, 0.15, black, 0, -1.12, -0.35);
  part(2.56, 0.15, 1.35, 0.07, metal, 0, -2.25, -0.1);
  part(2.46, 0.08, 1.27, 0.04, black, 0, -2.34, -0.1);

  const panel = new THREE.PlaneGeometry(6.4, 3.6);
  const screen = new THREE.Mesh(panel, new THREE.MeshBasicMaterial({ color: 0x000000 }));
  const overlay = new THREE.Mesh(panel, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  screen.position.set(0, 0.56, 0.16);
  overlay.position.set(0, 0.56, 0.164);
  monitor.add(screen, overlay);

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pose = { x: 0, y: 0 };
  let progress = 0.5;
  let frame = 0;
  let disposed = false;
  let selected = images.findIndex((image) => image.getAttribute("aria-hidden") === "false");

  function render() {
    frame = 0;
    const entering = 1 - THREE.MathUtils.smoothstep(progress, 0, 0.32);
    const leaving = THREE.MathUtils.smoothstep(progress, 0.72, 1);
    const turn = motion.matches ? 0 : entering - leaving;
    const power = motion.matches ? 1 : THREE.MathUtils.smoothstep(1 - Math.abs(turn), 0.14, 0.8);
    monitor.rotation.set(0.04 + pose.x + turn * 0.18, -0.17 + pose.y - turn * 0.95, turn * -0.07);
    monitor.position.y = -0.08 - turn * 0.57;
    monitor.scale.setScalar(1 - Math.abs(turn) * 0.13);
    screen.material.color.setScalar(screen.material.map ? power : 0);
    overlay.material.color.setScalar(power);
    element.style.setProperty("--power", String(power));
    renderer.render(scene, camera);
  }

  let light = false;
  function updatePalette() {
    light = document.documentElement.dataset.theme === "light";
    slate.color.setHex(light ? 0xbacbd6 : 0x30394a);
    metal.color.setHex(light ? 0xe1eaf2 : 0x697688);
    requestDraw();
  }
  const palette = new MutationObserver(updatePalette);
  palette.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  updatePalette();

  function requestDraw() {
    if (!disposed && !frame) frame = requestAnimationFrame(render);
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = element;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    // Supersample the angled panel even on standard-density desktop displays.
    const cap = matchMedia("(pointer: coarse)").matches ? 2 : 3;
    renderer.setDrawingBufferSize(width, height, Math.min(Math.max(window.devicePixelRatio, 2), cap, 2048 / width));
    requestDraw();
  }

  function select(index: number) {
    selected = index;
    const image = images[index];
    if (!image.complete || !image.naturalWidth || disposed) return;
    const tint = screenTint(image);
    element.style.setProperty("--screen-tint", tint.getStyle());
    rim.color.copy(tint);
    led.color.copy(tint);
    const texture = new THREE.Texture(image);
    const crop = appScreens[new URL(image.src).pathname];
    if (crop) {
      const [x, y, width] = crop;
      const height = width * 9 / 16;
      texture.repeat.set(width / image.naturalWidth, height / image.naturalHeight);
      texture.offset.set(x / image.naturalWidth, 1 - (y + height) / image.naturalHeight);
    }
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    texture.minFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;
    texture.needsUpdate = true;

    // Only keep the outgoing and incoming screens resident on the GPU.
    const base = screen.material;
    const fade = overlay.material;
    gsap.killTweensOf(fade);
    if (fade.map) {
      if (fade.opacity > 0.5) {
        base.map?.dispose();
        base.map = fade.map;
      } else {
        fade.map.dispose();
      }
      fade.map = null;
      fade.opacity = 0;
    }

    if (!base.map || motion.matches) {
      base.map?.dispose();
      base.map = texture;
      base.needsUpdate = true;
      element.classList.add("monitor-ready");
    } else {
      fade.map = texture;
      fade.needsUpdate = true;
      gsap.to(fade, {
        opacity: 1, duration: 0.38, ease: "sine.inOut", onUpdate: requestDraw,
        onComplete() {
          base.map?.dispose();
          base.map = texture;
          fade.map = null;
          fade.opacity = 0;
          fade.needsUpdate = true;
          requestDraw();
        },
      });
    }
    requestDraw();
  }

  function imageLoaded(event: Event) {
    if (images[selected] === event.target) select(selected);
  }

  images.forEach((image) => image.addEventListener("load", imageLoaded));
  const trigger = ScrollTrigger.create({
    id: "work",
    trigger: element,
    start: "top bottom",
    end: "bottom top",
    onUpdate(self) {
      progress = self.progress;
      requestDraw();
    },
  });
  progress = trigger.progress;
  const observer = new ResizeObserver(resize);
  observer.observe(element);
  resize();
  select(selected);
  cancelAnimationFrame(frame);
  render();

  const tiltX = gsap.quickTo(pose, "x", { duration: 0.45, onUpdate: requestDraw });
  const tiltY = gsap.quickTo(pose, "y", { duration: 0.45, onUpdate: requestDraw });
  function tilt(event: PointerEvent) {
    if (event.pointerType !== "mouse" || motion.matches) return;
    const rect = element.getBoundingClientRect();
    tiltX(((event.clientY - rect.top) / rect.height - 0.5) * 0.13);
    tiltY(((event.clientX - rect.left) / rect.width - 0.5) * 0.24);
  }
  function reset() {
    tiltX(0);
    tiltY(0);
    requestDraw();
  }
  motion.addEventListener("change", reset);
  element.addEventListener("pointermove", tilt);
  element.addEventListener("pointerleave", reset);

  return {
    select,
    dispose() {
      palette.disconnect();
      disposed = true;
      cancelAnimationFrame(frame);
      gsap.killTweensOf([pose, overlay.material]);
      trigger.kill();
      observer.disconnect();
      motion.removeEventListener("change", reset);
      element.removeEventListener("pointermove", tilt);
      element.removeEventListener("pointerleave", reset);
      images.forEach((image) => image.removeEventListener("load", imageLoaded));
      element.classList.remove("monitor-ready");
      element.style.removeProperty("--power");
      element.style.removeProperty("--screen-tint");
      monitor.children.forEach((part) => {
        if (part instanceof THREE.Mesh && part.geometry !== panel) part.geometry.dispose();
      });
      screen.material.map?.dispose();
      overlay.material.map?.dispose();
      for (const resource of [panel, metal, slate, black, led, screen.material, overlay.material, renderer]) {
        resource.dispose();
      }
    },
  };
}
