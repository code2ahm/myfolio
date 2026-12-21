import * as THREE from "three";
import { DRACOLoader, GLTFLoader } from "three-stdlib";
import { setCharTimeline, setAllTimeline } from "../../utils/GsapScroll";
import { decryptFile } from "./decrypt";

const setCharacter = (
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera
) => {
  const loader = new GLTFLoader();
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath("/draco/");
  loader.setDRACOLoader(dracoLoader);

  const loadCharacter = async (
    onProgress: (percent: number) => void,
    signal: AbortSignal
  ) => {
    try {
      const file = new THREE.FileLoader().setResponseType("arraybuffer");
      const data = await file.loadAsync("/models/character.enc?v=2", (event) => {
        if (event.total > 0) {
          onProgress(10 + Math.round(55 * Math.min(1, event.loaded / event.total)));
        }
      });
      signal.throwIfAborted();
      if (typeof data === "string") throw new Error("Expected binary model data");
      onProgress(65);
      const model = await decryptFile(data, "MyCharacter12");
      signal.throwIfAborted();
      onProgress(70);
      const gltf = await loader.parseAsync(model, "");
      signal.throwIfAborted();
      onProgress(85);
      const character = gltf.scene;
      const outfits: (() => void)[] = [];
      character.traverse((child) => {
        if (!(child instanceof THREE.Mesh)) return;

        if (["Material.008", "Material.010"].includes(child.material.name)) {
          const original = child.material as THREE.MeshStandardMaterial;
          const material = original.clone();
          material.map = null;
          material.color.set("#f8fafc");
          outfits.push(() => {
            child.material = document.documentElement.dataset.theme === "light" ? material : original;
          });
        }
        child.castShadow = true;
        child.receiveShadow = true;
        child.frustumCulled = true;
      });
      const dress = () => outfits.forEach(update => update());
      dress();
      const observer = new MutationObserver(dress);
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      signal.addEventListener("abort", () => observer.disconnect(), { once: true });
      await renderer.compileAsync(character, camera, scene);
      signal.throwIfAborted();
      onProgress(95);
      setCharTimeline(character, camera);
      setAllTimeline();
      character.getObjectByName("footR")!.position.y = 3.36;
      character.getObjectByName("footL")!.position.y = 3.36;
      return gltf;
    } finally {
      dracoLoader.dispose();
    }
  };

  return { loadCharacter };
};

export default setCharacter;
