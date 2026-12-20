import * as THREE from "three";
import { GLTF } from "three-stdlib";
import { eyebrowBoneNames, typingBoneNames } from "../../../data/boneData";

const setAnimations = (gltf: GLTF) => {
  const mixer = new THREE.AnimationMixer(gltf.scene);
  const intro = gltf.animations.find(clip => clip.name === "introAnimation");
  const introAction = intro && mixer.clipAction(intro);
  if (introAction) {
    introAction.setLoop(THREE.LoopOnce, 1);
    introAction.clampWhenFinished = true;
    introAction.play();
  }

  const typing = createBoneAction(gltf, mixer, "typing", typingBoneNames);
  const hands = typing ? [typing] : [];
  for (const name of ["key1", "key2", "key5", "key6"]) {
    const clip = THREE.AnimationClip.findByName(gltf.animations, name);
    if (clip) hands.push(mixer.clipAction(clip));
  }
  hands.forEach(action => action.play());

  const blink = gltf.animations.find(clip => clip.name === "Blink");
  const eyelids = blink && mixer.clipAction(blink).setLoop(THREE.LoopOnce, 1);
  let nextBlink = Infinity;

  function startIntro() {
    introAction?.reset().play();
    nextBlink = mixer.time + 2.5;
  }

  function update(delta: number) {
    const t = mixer.time;
    // Change the rhythm without letting fingers drift away from key presses.
    const burst = THREE.MathUtils.smoothstep(Math.sin(t * 1.6) + 0.4 * Math.sin(t * 2.9), -1.3, -0.48);
    const speed = 0.22 + burst * (0.96 + 0.12 * Math.sin(t * 3.4));
    for (const action of hands) action.timeScale = speed;
    if (eyelids && t >= nextBlink) {
      eyelids.reset().play();
      nextBlink = t + eyelids.getClip().duration + 1.8 + Math.random() * 3.2;
    }
    mixer.update(delta);
    return speed;
  }

  function hover(gltf: GLTF, hoverDiv: HTMLDivElement) {
    const eyeBrowUpAction = createBoneAction(
      gltf,
      mixer,
      "browup",
      eyebrowBoneNames
    );
    let isHovering = false;
    if (eyeBrowUpAction) {
      eyeBrowUpAction.setLoop(THREE.LoopOnce, 1);
      eyeBrowUpAction.clampWhenFinished = true;
      eyeBrowUpAction.enabled = true;
    }
    const onHoverFace = () => {
      if (eyeBrowUpAction && !isHovering) {
        isHovering = true;
        eyeBrowUpAction.reset();
        eyeBrowUpAction.enabled = true;
        eyeBrowUpAction.setEffectiveWeight(4);
        eyeBrowUpAction.fadeIn(0.5).play();
      }
    };
    const onLeaveFace = () => {
      if (eyeBrowUpAction && isHovering) {
        isHovering = false;
        eyeBrowUpAction.fadeOut(0.6);
      }
    };
    if (!hoverDiv) return;
    hoverDiv.addEventListener("mouseenter", onHoverFace);
    hoverDiv.addEventListener("mouseleave", onLeaveFace);
    return () => {
      hoverDiv.removeEventListener("mouseenter", onHoverFace);
      hoverDiv.removeEventListener("mouseleave", onLeaveFace);
    };
  }
  return { startIntro, update, hover, dispose: () => mixer.stopAllAction() };
};

const createBoneAction = (
  gltf: GLTF,
  mixer: THREE.AnimationMixer,
  clip: string,
  boneNames: string[]
): THREE.AnimationAction | null => {
  const AnimationClip = THREE.AnimationClip.findByName(gltf.animations, clip);
  if (!AnimationClip) {
    console.error(`Animation "${clip}" not found in GLTF file.`);
    return null;
  }

  const filteredClip = filterAnimationTracks(AnimationClip, boneNames);

  return mixer.clipAction(filteredClip);
};

const filterAnimationTracks = (
  clip: THREE.AnimationClip,
  boneNames: string[]
): THREE.AnimationClip => {
  const filteredTracks = clip.tracks.filter((track) =>
    boneNames.some((boneName) => track.name.includes(boneName))
  );

  return new THREE.AnimationClip(
    clip.name + "_filtered",
    clip.duration,
    filteredTracks
  );
};

export default setAnimations;
