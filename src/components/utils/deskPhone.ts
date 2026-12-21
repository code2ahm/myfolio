import * as THREE from "three";
import { RoundedBoxGeometry } from "three-stdlib";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export type DeskPhone = { press: (index: number) => void; dispose: () => void };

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
  const edge = new THREE.DirectionalLight(0x55ffdf, 3.8);
  edge.position.set(4, 2, -2);
  scene.add(key, edge, new THREE.HemisphereLight(0xe7efff, 0x707da2, 1.5));

  const matte = (color: number) =>
    new THREE.MeshStandardMaterial({ color, metalness: .025, roughness: .9 });
  const slate = matte(0x303b4e);
  const trim = matte(0x62728a);
  const dark = matte(0x101621);
  const grip = matte(0x243044);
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
    const cap = box(1.06, 0.97, 0.41, 0.16, matte(0x414d61), x, y, 0.76);
    return { cap, button, press: 0 };
  });
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const pose = { time: 0 };
  let audio: AudioContext | undefined;
  let lastRing = -Infinity;
  let lastSound = -Infinity;
  function ring() {
    const now = performance.now();
    if (!motion.matches && now - lastRing > 1300) {
      lastRing = now;
      gsap.fromTo(pose, { time: 0 }, { time: .82, duration: .82, ease: "none", onUpdate: requestDraw });
    }
    if (now - lastSound < 1800 || typeof AudioContext === "undefined" ||
        (navigator.userActivation && !navigator.userActivation.hasBeenActive)) return;
    lastSound = now;
    try {
      audio ??= new AudioContext();
      const ctx = audio;
      void ctx.resume().catch(() => {});
      // Two short bell strikes with slightly inharmonic overtones.
      for (const offset of [0, .41]) {
        const start = ctx.currentTime + offset;
        for (const [frequency, volume] of [[440,.034], [480,.029], [1327,.009]]) {
          const tone = ctx.createOscillator();
          const gain = ctx.createGain();
          tone.frequency.value = frequency;
          gain.gain.setValueAtTime(0, start);
          gain.gain.linearRampToValueAtTime(volume, start + .012);
          gain.gain.exponentialRampToValueAtTime(.0001, start + .4);
          tone.connect(gain).connect(ctx.destination);
          tone.start(start);
          tone.stop(start + .41);
        }
      }
    } catch {
      // The mechanical response still works when audio is unavailable.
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
    const beat = pose.time % .41;
    const shake = motion.matches ? 0 : Math.sin(beat * 114) * Math.max(0, 1 - beat / .36);
    phone.rotation.set(-0.4 - loose * 0.34, -0.19 - loose * 0.46, -0.105 + loose * 0.24);
    phone.position.set(0.4 + shake * .022, -0.1 - 0.72 * loose, 0);
    phone.scale.setScalar(1 - loose * 0.16);
    receiver.position.set(-1.91 + shake * .085, shake * .022, loose * 1.25);
    receiver.rotation.set(0, shake * .026, shake * .035);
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
      cap.material.color.setHex(active ? 0x13786f : 0x414d61);
      project(button, cap.position.x, cap.position.y, cap.position.z + 0.21);
    });
    renderer.render(scene, camera);
  }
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
    if (stage.dataset.active === "true") ring();
    requestDraw();
  }
  stage.addEventListener("pointerenter", ring);
  stage.addEventListener("click", ring);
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
    press(index) {
      if (motion.matches) return;
      gsap.fromTo(caps[index], { press: 1 }, { press: 0, duration: 0.27, overwrite: true, onUpdate: requestDraw });
    },
    dispose() {
      sizes.disconnect();
      stage.removeEventListener("pointerenter", ring);
      stage.removeEventListener("click", ring);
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
