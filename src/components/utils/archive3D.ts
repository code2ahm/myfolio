import * as THREE from "three";
import { RoundedBoxGeometry } from "three-stdlib";
import gsap from "gsap";
import { projects, serial } from "../../data/archive";

// High-resolution print artwork for the label recess. Each title has its own motif.
function label(index: number) {
  const project = projects[index];
  const paper = document.createElement("canvas");
  paper.width = 960;
  paper.height = 660;
  const c = paper.getContext("2d")!;
  const ink = "#111922";
  c.fillStyle = project.color;
  c.fillRect(0, 0, 960, 660);
  c.fillStyle = c.strokeStyle = ink;
  c.fillRect(0, 0, 960, 267);
  c.save();
  c.beginPath();
  c.rect(0, 0, 960, 267);
  c.clip();
  c.strokeStyle = c.fillStyle = project.color;
  c.lineWidth = 6;
  for (let i = 0; i < 22; i++) {
    c.beginPath();
    switch (project.slug) {
      case "atlas-coup":
        c.moveTo(-30, 280 + i * 15);
        c.lineTo(337, 25 + i * 15);
        c.lineTo(465, 128 + i * 15);
        c.lineTo(695, -32 + i * 15);
        c.lineTo(990, 206 + i * 15);
        break;
      case "my-portfolio":
        c.ellipse(480, 133, 466, 94, i * 0.085 - 0.9, 0, Math.PI * 2);
        break;
      case "crawlscope":
        c.arc(615 - i * 7, 128, 23 + i * 23, 0, Math.PI * 2);
        break;
      case "strokeit": {
        const height = 34 + 184 * Math.abs(Math.sin(i * 0.71) * Math.cos(i * 0.18));
        c.roundRect(9 + i * 44, 133 - height / 2, 17, height, 8);
        c.fill();
        break;
      }
      case "ase-kashmir":
        c.moveTo(-8, 30 + i * 13);
        c.quadraticCurveTo(220, -78 + i * 14, 480, 146 + i * 10);
        c.quadraticCurveTo(740, -78 + i * 14, 970, 30 + i * 13);
        break;
      case "assister-bot":
        for (let j = 0; j < 6; j++) {
          const h = 6 + 8 * (1 + Math.sin(i * 0.75 + j * 1.2));
          c.fillRect(11 + i * 44, j * 46 + (42 - h) / 2, 35, h);
        }
        break;
      default:
        c.moveTo(50 * i - 110, -10);
        c.lineTo(50 * i + 40, 133);
        c.lineTo(50 * i - 110, 276);
    }
    c.stroke();
  }
  c.restore();
  c.font = "bold 52px monospace";
  c.fillText("AY / " + serial(index), 36, 337);
  for (let i = 0; i < 44; i++) {
    c.fillRect(640 + i * 6.25, 293, 1.6 + ((i * 13 + index) % 4), 48);
  }
  c.fillRect(36, 365, 886, 4);
  c.font = "bold 111px Geist, Arial, sans-serif";
  c.fillText(project.name, 30, 492, 900);
  c.font = "bold 48px monospace";
  if (project.slug === "dcodefuture") c.fillText("BAD SECTOR", 36, 605);
  else {
    c.fillText(project.category.toUpperCase(), 36, 605);
    c.fillText(project.year, 805, 605);
  }
  const texture = new THREE.CanvasTexture(paper);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function createArchive(canvas: HTMLCanvasElement, slots: HTMLElement[]) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.localClippingEnabled = true;
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 5000);
  camera.position.z = 2200;
  const sun = new THREE.DirectionalLight(0xf6f8ff, 2.25);
  sun.position.set(-4, 6, 5);
  const rim = new THREE.DirectionalLight(0x81b6dc, 2.1);
  rim.position.set(3, 3, -2);
  scene.add(sun, rim, new THREE.HemisphereLight(0xeaf3ff, 0x838ba9, 1.64));
  const surface = (color: number, metalness = 0.18, roughness = 0.58) =>
    new THREE.MeshStandardMaterial({ color, metalness, roughness });
  const shell = surface(0x293341);
  const inset = surface(0x10161f);
  const edge = surface(0x495665);
  const silver = surface(0xb6c2cc, 0.36, 0.38);
  const dark = surface(0x05080d);
  const textures: THREE.Texture[] = [];
  const shapes = new Map<string, THREE.BufferGeometry>();
  function box(parent: THREE.Group, material: THREE.Material, x: number, y: number, z: number,
    w: number, h: number, depth: number, radius = 0.012) {
    const id = [w, h, depth, radius].join(",");
    if (!shapes.has(id)) shapes.set(id, new RoundedBoxGeometry(w, h, depth, 2, radius));
    const mesh = new THREE.Mesh(shapes.get(id), material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }

  // A bevelled shell with a clipped corner and two punched write-protect holes.
  const outline = new THREE.Shape();
  outline.moveTo(-1.72, -1.77);
  outline.lineTo(1.72, -1.77);
  outline.lineTo(1.72, 1.46);
  outline.lineTo(1.41, 1.77);
  outline.lineTo(-1.72, 1.77);
  outline.closePath();
  for (const x of [-1.54, 1.54]) {
    const hole = new THREE.Path();
    hole.moveTo(x - 0.11, -1.63);
    hole.lineTo(x - 0.11, -1.42);
    hole.lineTo(x + 0.11, -1.42);
    hole.lineTo(x + 0.11, -1.63);
    hole.closePath();
    outline.holes.push(hole);
  }
  const body = new THREE.ExtrudeGeometry(outline, { depth: 0.1, bevelSegments: 3, bevelSize: 0.035, bevelThickness: 0.04 });
  const cut = new THREE.Plane(new THREE.Vector3(0, -1, 0), 10000);
  const metal = document.createElement("canvas");
  metal.width = metal.height = 512;
  const brush = metal.getContext("2d")!;
  const shine = brush.createLinearGradient(0, 0, 512, 120);
  ["#ababab", "#ffffff", "#cdcdcd", "#a3a3a3", "#ededed"].forEach((color, i) =>
    shine.addColorStop(i / 4, color));
  brush.fillStyle = shine;
  brush.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y++) {
    brush.fillStyle = `rgba(0,0,0,${Math.random() * 0.1})`;
    brush.fillRect(0, y, 512, 1);
  }
  const brushed = silver.clone();
  brushed.map = new THREE.CanvasTexture(metal);
  brushed.map.colorSpace = THREE.SRGBColorSpace;
  textures.push(brushed.map);
  const disks = projects.map((project, i) => {
    const disk = new THREE.Group();
    scene.add(disk);
    disk.add(new THREE.Mesh(body, shell));
    box(disk, inset, 0, -0.66, 0.145, 2.88, 2.09, 0.025);
    const map = label(i);
    textures.push(map);
    const printed = new THREE.MeshBasicMaterial({ map });
    box(disk, printed, 0, -0.66, 0.161, 2.8, 1.98, 0.012, 0.004);
    box(disk, inset, -0.1, 1.15, 0.148, 2.48, 1.29, 0.035);
    box(disk, dark, 0.54, 1.18, 0.17, 0.39, 0.97, 0.02);
    const shutter = new THREE.Group();
    disk.add(shutter);
    box(shutter, brushed, -0.29, 1.17, 0.195, 1.31, 1.26, 0.055);
    box(shutter, silver, 0.86, 1.17, 0.195, 0.3, 1.26, 0.055);
    for (const y of [0.625, 1.715]) box(shutter, silver, 0.535, y, 0.195, 0.37, 0.17, 0.055);
    for (let n = 0; n < 4; n++) box(shutter, edge, -0.78 + n * 0.064, 0.81, 0.224, 0.023, 0.29, 0.009);
    for (const x of [-1.56, 1.56]) {
      for (let n = 0; n < 7; n++) box(disk, inset, x, 0.04 - n * 0.085, 0.145, 0.22, 0.031, 0.014);
    }
    const accent = new THREE.MeshBasicMaterial({ color: project.color });
    box(disk, accent, 1.36, 0.75, 0.15, 0.32, 0.054, 0.02);
    box(disk, inset, -1.54, -1.51, 0, 0.2, 0.19, 0.035);
    disk.traverse(child => {
      if (child instanceof THREE.Mesh) child.material.clippingPlanes = [cut];
    });
    return { disk, shutter, printed, shade: 1, lift: 0, intro: 0, dx: 0, dy: 0 };
  });

  const drive = new THREE.Group();
  scene.add(drive);
  const housing = surface(0x465162);
  const slot = surface(0x020409);

  box(drive, housing, 0, 0, 0, 5.3, 1.16, 0.7, 0.11);
  box(drive, slot, 0, 0, 0.35, 4.55, 0.3, 0.09);
  const indicators = Array.from({ length: 8 }, (_, n) => {
    const light = new THREE.MeshBasicMaterial({ color: 0x192630 });
    const x = -2.1 + n * 0.38;
    box(drive, slot, x, -0.36, 0.36, 0.34, 0.2, 0.035);
    box(drive, light, x, -0.36, 0.39, 0.27, 0.115, 0.025);
    return light;
  });
  box(drive, slot, 1.9, -0.36, 0.38, 0.64, 0.17, 0.11);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const state = { phase: 0, read: 0, fault: false, eject: false, focus: -1, flying: -1, stack: false, current: 0, index: false };
  let sequence: gsap.core.Timeline | undefined;
  let frame = 0, w = 0, h = 0;
  const mix = THREE.MathUtils.lerp;
  const smooth = THREE.MathUtils.smoothstep;
  function render() {
    frame = 0;
    if (state.index || !w || !h) return;
    const origin = canvas.getBoundingClientRect();
    const p = state.phase;
    const align = smooth(p, 0, 0.49);
    const insert = smooth(p, 0.56, 1);
    const size = Math.min(w * 0.54, h * 0.41, 330);
    const slotY = h * 0.075;
    drive.visible = p > 0;
    drive.scale.setScalar(size / 3.5 * smooth(p, 0, 0.42));
    const latch = Math.sin(Math.PI * smooth(p, .86, 1));
    drive.position.set(0, slotY + (1 - align) * 100 + latch * size * .024, -size * 0.7);
    if (drive.visible) {
      const failed = state.fault && !state.eject && state.read >= 0.55;
      indicators.forEach((light, n) => {
        const lit = state.read * indicators.length > n;
        light.color.setHex(failed || (state.eject && state.fault && lit) ? 0xff384d : lit ? 0x4fff93 : 0x182331);
      });
      if (failed) drive.position.x = Math.sin(state.read * 78) * size * .025 * (1 - state.read);
    }
    cut.constant = p > 0.52 ? slotY : 10000;
    disks.forEach(({ disk, shutter, printed, shade, lift, intro, dx, dy }, i) => {
      const flying = i === state.flying;
      const rank = state.stack ? (i - state.current + disks.length) % disks.length : 0;
      disk.visible = state.flying >= 0 ? flying : !state.index && rank < 3;
      if (!disk.visible) return;
      printed.color.setScalar(state.stack || flying ? 1 : shade);
      const rect = slots[state.stack ? state.current : i].getBoundingClientRect();
      const dim = state.stack ? 0.74 : 0.83;
      const width = Math.min(rect.width, rect.height) * dim;
      const rise = state.index ? 0 : lift;
      const x = rect.left - origin.left + rect.width / 2 - w / 2 + rank * width * 0.065;
      const y = h / 2 + origin.top - rect.top - rect.height / 2 + rise * 11 + rank * width * 0.05;
      const pitch = -0.23 + rise * (0.20 + dy) + intro * 0.5;
      const angle = rank * -0.12 + (i % 2 ? 0.15 : -0.15) * (1 - rise);
      const radius = mix(width * (1 + rise * 0.085), size, align);
      disk.scale.setScalar(radius / 3.5);
      const arc = Math.sin(align * Math.PI);
      disk.position.set(mix(x, 0, align), mix(y, slotY - size * 0.31 + size * 0.76 * insert, align) - intro * 80 + arc * size * .17,
        -rank * width * 0.38 + rise * 30);
      disk.rotation.set(mix(pitch, 1.02, align), mix((dx + 0.09) * rise - 0.08, 0, align) + arc * .24,
        mix(angle + intro * 0.33, 0, align));
      shutter.position.x = -rise * 0.1 - insert * 0.18;
    });
    renderer.render(scene, camera);
  }
  function redraw() { if (!frame) frame = requestAnimationFrame(render); }
  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(Math.max(devicePixelRatio, 1.5), 2, 2400 / Math.max(w, h));
    renderer.setDrawingBufferSize(w, h, ratio);
    camera.left = -w / 2;
    camera.right = w / 2;
    camera.top = h / 2;
    camera.bottom = -h / 2;
    camera.updateProjectionMatrix();
    // Resizing clears WebGL. Repaint before the browser can present a blank frame.
    cancelAnimationFrame(frame);
    render();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  // Compile the reader and upload the printed labels before the loader exits.
  drive.visible = true;
  drive.scale.setScalar(1);
  renderer.render(scene, camera);
  render();
  return {
    layout(stack: boolean, current: number, index: boolean) {
      const changed = state.current !== current;
      Object.assign(state, { stack, current, index });
      if (stack && changed && !motion.matches) {
        gsap.fromTo(disks[current], { intro: 0.65 }, { intro: 0, duration: 0.38, overwrite: true, onUpdate: redraw });
      }
      redraw();
    },
    enter() {
      if (motion.matches) return;
      gsap.fromTo(disks, { intro: 1 }, { intro: 0, duration: 0.42, stagger: 0.035, ease: "power3.out", onUpdate: redraw });
    },
    focus(index: number, dx = 0, dy = 0) {
      if (state.focus !== index) {
        state.focus = index;
        disks.forEach((item, i) => gsap.to(item, { lift: index === i && !motion.matches ? 1 : 0,
          shade: index >= 0 && i !== index ? 0.53 : 1,
          duration: 0.3, overwrite: "auto", onUpdate: redraw }));
      }
      if (index >= 0 && !motion.matches) gsap.to(disks[index], { dx, dy, duration: 0.22, overwrite: "auto", onUpdate: redraw });
    },
    travel(index: number, eject: boolean, duration: number, fault: boolean,
      status: (text: string) => void, chime: (step: number) => void, done: () => void) {
      const page = canvas.closest<HTMLElement>(".projects-page")!;
      const scan = { progress: eject ? 1 : 0 };
      const syncScreen = () => page.style.setProperty("--scan", String(scan.progress));
      syncScreen();
      Object.assign(state, { flying: index, fault, eject, phase: eject ? 1 : 0, read: eject ? 1 : 0 });
      sequence = gsap.timeline({
        onComplete() {
          state.phase = 0;
          state.flying = -1;
          redraw();
          done();
        },
      });
      if (eject) {
        redraw();
        sequence.to(scan, { progress: 0, duration: .88, ease: "power2.inOut", onUpdate: syncScreen })
          .call(() => status("Ejecting disk"))
          .to(state, { phase: 0, ease: "none", duration, onUpdate: redraw })
          .to(state, { read: 0, duration: .32, ease: "none" }, "<");
      } else {
        sequence.to(state, { phase: 1, ease: "none", duration, onUpdate: redraw })
          .call(() => status("Reading disk"));
        for (let n = 0; n < (fault ? 4 : indicators.length); n++) {
          sequence.call(() => {
            state.read = (n + 1) / indicators.length;
            redraw();
            chime(n);
          }, [], duration + .13 * (n + 1));
        }
        if (fault) {
          sequence.call(() => { status("Read error on disk"); chime(-1); }, [], "+=.16")
            .to(state, { read: 1, duration: .48, ease: "none", onUpdate: redraw });
        } else {
          // Move the already rendered canvas and the project mask in lockstep.
          sequence.call(() => status("Disk loaded"))
            .to(scan, { progress: 1, duration: 1.22, delay: .84, ease: "power2.inOut",
              onUpdate: syncScreen,
            });
        }
      }
    },
    dispose() {
      sequence?.kill();
      observer.disconnect();
      gsap.killTweensOf([state, ...disks]);
      cancelAnimationFrame(frame);
      const materials = new Set<THREE.Material>();
      const geometries = new Set<THREE.BufferGeometry>();
      scene.traverse(o => {
        if (o instanceof THREE.Mesh) { geometries.add(o.geometry); materials.add(o.material); }
      });
      materials.forEach(m => m.dispose());
      geometries.forEach(g => g.dispose());
      textures.forEach(t => t.dispose());
      renderer.dispose();
    },
  };
}
