import * as THREE from "three";
import { RoundedBoxGeometry } from "three-stdlib";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export type DeskPhone = { ring: () => void; press: (index: number) => void; dispose: () => void };

export function createPhone(stage: HTMLDivElement): DeskPhone {
  const display = stage.querySelector<HTMLElement>(".phone-display")!;
  const buttons = Array.from(stage.querySelectorAll<HTMLElement>(".phone-key"));
  const canvas = stage.querySelector("canvas")!;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 60);
  camera.position.z = 15;
  const phone = new THREE.Group();
  const receiver = new THREE.Group();
  phone.add(receiver);
  scene.add(phone);
  const key = new THREE.DirectionalLight(0xe1efff, 2.7);
  key.position.set(-4, 6, 4);
  const edge = new THREE.DirectionalLight(0x7cafff, 2.65);
  edge.position.set(4, 1, -2);
  scene.add(key, edge, new THREE.HemisphereLight(0xe7efff, 0x707da2, 1.5));

  const plastic = (color: number, roughness = .55) =>
    new THREE.MeshStandardMaterial({ color, metalness: .035, roughness });
  const slate = plastic(0x38465f);
  const trim = plastic(0x62728a, .46);
  const dark = plastic(0x101621, .62);
  const grip = plastic(0x2e3b53);
  const cyan = new THREE.MeshBasicMaterial({ color: 0x59f4d9 });
  const lcd = new THREE.MeshBasicMaterial({ color: 0x062323 });
  function box<T extends THREE.Material>(w: number, h: number, d: number, r: number, material: T,
    x: number, y: number, z: number, group = phone) {
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), material);
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  }

  // Layer the base, a thin metal seam, the faceplate and recessed cradle.
  box(6.28, 5.36, 0.62, 0.3, dark, 0, 0, -0.38);
  box(6.36, 5.44, 0.32, 0.16, trim, 0, 0, -0.12);
  box(6.4, 5.48, 0.63, 0.31, slate, 0, 0, 0.22);
  box(2.05, 4.98, 0.22, 0.11, dark, -1.91, 0, 0.46);
  box(3.64, 1.94, 0.25, 0.12, dark, 1.07, 1.44, 0.56);
  box(3.42, 1.69, 0.08, 0.04, lcd, 1.07, 1.44, 0.67);
  for (let i = 0; i < 14; i++) {
    box(0.077, 0.21, 0.05, 0.025, dark, -0.59 + i * 0.16, -2.25, 0.54);
  }
  box(0.54, 0.078, 0.04, 0.02, cyan, 2.45, -2.25, 0.54);

  // A continuous curved handle joins the two padded ends.
  const handle = box(1.16, 4.41, 0.72, 0.35, grip, 0, 0, 1.45, receiver);
  const verts = handle.geometry.attributes.position;
  for (let i = 0; i < verts.count; i++) {
    const t = verts.getY(i) / 2.21;
    verts.setX(i, verts.getX(i) * (0.85 + t * t * 0.39));
    verts.setZ(i, verts.getZ(i) + 0.31 - t * t * 0.47);
  }
  handle.geometry.computeVertexNormals();
  for (const side of [-1, 1]) {
    box(1.69, 1.46, 0.46, 0.23, dark, 0, 1.83 * side, 0.88, receiver);
    box(1.7, 1.48, 0.88, 0.43, grip, 0, 1.83 * side, 1.28, receiver);
  }
  receiver.position.x = -1.91;

  // Wind the cable around a bent centerline, with straight plugs at either end.
  const path = new THREE.CatmullRomCurve3([
    [-1.91, -2.28, 1.16], [-2.05, -3.1, 1], [-3.35, -3.14, 0.49],
    [-3.87, -2.15, 0.04], [-3.93, 0.4, -0.2], [-3.74, 1.49, -0.16], [-3.03, 1.62, -0.1],
  ].map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  const coils = path.getSpacedPoints(360).map((p, i) => {
    const t = i / 360;
    const tangent = path.getTangentAt(t);
    const angle = t * 60 * Math.PI;
    const radius = 0.16 * THREE.MathUtils.smoothstep(Math.min(t, 1 - t), 0.04, 0.1);
    return p.add(new THREE.Vector3(-tangent.y * Math.cos(angle), tangent.x * Math.cos(angle), Math.sin(angle)).multiplyScalar(radius));
  });
  const cord = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coils), 600, 0.063, 8), grip);
  // Bend only the free end so the other plug stays fixed in the chassis.
  const wire = cord.geometry.attributes.position;
  const rest = wire.clone();
  const plug = new THREE.Vector3(0, -2.28, 1.16);
  const delta = new THREE.Vector3();
  const weights = Array.from({ length: 601 }, (_, i) => 1 - THREE.MathUtils.smoothstep(i, 0, 145));
  phone.add(cord);

  const caps = buttons.map((button, i) => {
    const x = 1.07 + (i % 3 - 1) * 1.22;
    const y = -0.19 - Math.floor(i / 3) * 1.17;
    box(1.17, 1.09, 0.22, 0.11, dark, x, y, 0.56);
    const cap = box(1.06, 0.97, 0.41, 0.16, plastic(0x414d61, .6), x, y, 0.76);
    return { cap, button, press: 0 };
  });
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const pose = { time: 0 };
  let audio: AudioContext | undefined;
  let sample: AudioBuffer | undefined;
  let previous: GainNode | undefined;
  // Two alternating metal bells, driven by a spring-loaded clapper.
  function bell(ctx: AudioContext) {
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .48), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let n = 0; n < 6; n++) {
      const start = Math.floor((n * .042) * ctx.sampleRate);
      const fundamental = n % 2 ? 1055 : 844;
      for (let i = start; i < data.length; i++) {
        const t = (i - start) / ctx.sampleRate;
        const phase = 2 * Math.PI * fundamental * t;
        const strike = Math.min(1, t * 1500) * (1 - n * .045);
        data[i] += strike * (
          .115 * Math.sin(phase) * Math.exp(-15 * t) +
          .061 * Math.sin(phase * 1.51) * Math.exp(-22 * t) +
          .035 * Math.sin(phase * 2.68) * Math.exp(-36 * t) +
          .09 * (Math.random() * 2 - 1) * Math.exp(-420 * t)
        );
      }
    }
    return buffer;
  }
  function ring() {
    if (!motion.matches) {
      gsap.fromTo(pose, { time: 0 }, { time: .39, duration: .39, overwrite:true, ease:"none", onUpdate:requestDraw });
    }
    if (typeof AudioContext === "undefined") return;
    try {
      const ctx = audio ??= new AudioContext();
      if (ctx.state !== "running") {
        if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
        void ctx.resume().catch(() => {});
      }
      sample ??= bell(ctx);
      previous?.gain.setTargetAtTime(0, ctx.currentTime, .009);
      const source = ctx.createBufferSource();
      source.buffer = sample;
      previous = ctx.createGain();
      source.connect(previous).connect(ctx.destination);
      source.start();
    } catch {
      // The handset still moves if audio is blocked.
    }
  }
  let frame = 0, width = 0, height = 0, unit = 0, progress = 0;
  const point = new THREE.Vector3();
  // Project native links and the LCD onto their corresponding 3D faces.
  function project(node: HTMLElement, x: number, y: number, z: number) {
    point.set(x, y, z).applyMatrix4(phone.matrixWorld);
    const m = phone.matrixWorld.elements;
    node.style.transform = `translate(${width / 2 + unit * point.x}px,${height / 2 - unit * point.y}px) matrix(${m[0]},${-m[1]},${-m[4]},${m[5]},0,0) translate(-50%,-50%)`;
  }
  function draw() {
    frame = 0;
    const loose = motion.matches ? 0 : 1 - THREE.MathUtils.smoothstep(progress, 0, 1);
    const beat = pose.time;
    const envelope = motion.matches || pose.time >= .39 ? 0 : Math.min(1, beat * 65) * Math.max(0, 1 - beat / .36);
    const shake = envelope * Math.sin(beat * 75);
    const bounce = envelope * Math.abs(Math.sin(beat * 37.5));
    phone.rotation.set(-0.4 - loose * 0.34, -0.19 - loose * 0.46, -0.105 + loose * 0.24);
    phone.position.set(0.4 + shake * .038, -0.1 - 0.72 * loose, 0);
    phone.scale.setScalar(1 - loose * 0.16);
    receiver.position.set(-1.91 + shake * .12, bounce * .055, loose * 1.25 + bounce * .18);
    receiver.rotation.set(0, shake * .075, shake * .063);
    receiver.updateMatrix();
    delta.copy(plug).applyMatrix4(receiver.matrix).sub(path.points[0]);
    for (let i = 0; i < wire.count && i < 145 * 9; i++) {
      const weight = weights[Math.floor(i / 9)];
      wire.setXYZ(i, rest.getX(i) + weight * delta.x, rest.getY(i) + weight * delta.y, rest.getZ(i) + weight * delta.z);
    }
    wire.needsUpdate = true;
    phone.updateMatrixWorld();
    project(display, 1.07, 1.44, 0.72);
    display.style.opacity = String(1 - loose);
    caps.forEach(({ cap, button, press }, i) => {
      const active = button.dataset.active === "true";
      cap.position.z = 0.76 + loose * (0.6 + i * 0.13) - press * 0.1;
      cap.material.color.setHex(active ? 0x13786f : light ? 0xdce5e8 : 0x414d61);
      project(button, cap.position.x, cap.position.y, cap.position.z + 0.21);
    });
    renderer.render(scene, camera);
  }
  let light = false;
  function updatePalette() {
    light = document.documentElement.dataset.theme === "light";
    slate.color.setHex(light ? 0xc8d2da : 0x38465f);
    grip.color.setHex(light ? 0xe6e7e2 : 0x2e3b53);
    trim.color.setHex(light ? 0x81979c : 0x62728a);
    requestDraw();
  }
  const palette = new MutationObserver(updatePalette);
  palette.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  updatePalette();

  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function resize() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    if (!width || !height) return;
    unit = Math.min(width / 8.35, height / 7.25);
    stage.style.setProperty("--dial-unit", unit + "px");
    const cap = matchMedia("(pointer: coarse)").matches ? 1.5 : 2;
    renderer.setDrawingBufferSize(width, height, Math.min(devicePixelRatio, cap));
    camera.right = width / unit / 2;
    camera.left = -camera.right;
    camera.top = height / unit / 2;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    requestDraw();
  }
  const trigger = ScrollTrigger.create({
    id: "contact", trigger: stage, start: "top 96%", end: "top 52%",
    onUpdate(self) { progress = self.progress; requestDraw(); },
  });
  progress = trigger.progress;
  function highlight() {
    requestDraw();
  }
  const states = new MutationObserver(highlight);
  states.observe(stage, { attributes: true, subtree: true, attributeFilter: ["data-active"] });
  const sizes = new ResizeObserver(resize);
  sizes.observe(stage);
  motion.addEventListener("change", highlight);
  resize();
  highlight();
  cancelAnimationFrame(frame);
  draw();
  stage.classList.add("phone-ready");

  return {
    ring,
    press(index) {
      if (motion.matches) return;
      gsap.fromTo(caps[index], { press: 1 }, { press: 0, duration: 0.27, overwrite: true, onUpdate: requestDraw });
    },
    dispose() {
      palette.disconnect();
      sizes.disconnect();
      void audio?.close();
      states.disconnect();
      motion.removeEventListener("change", highlight);
      trigger.kill();
      gsap.killTweensOf([pose, ...caps]);
      cancelAnimationFrame(frame);
      stage.classList.remove("phone-ready");
      stage.style.removeProperty("--dial-unit");
      [display, ...buttons].forEach(node => node.removeAttribute("style"));
      const materials = new Set<THREE.Material>();
      scene.traverse(mesh => {
        if (mesh instanceof THREE.Mesh) {
          mesh.geometry.dispose();
          materials.add(mesh.material);
        }
      });
      materials.forEach(material => material.dispose());
      renderer.dispose();
    },
  };
}
