import * as THREE from "three";
import { RGBELoader } from "three-stdlib";
import { gsap } from "gsap";

const setLighting = (scene: THREE.Scene) => {
  const directionalLight = new THREE.DirectionalLight(0x5eead4, 0);
  directionalLight.intensity = 0;
  directionalLight.position.set(-0.47, -0.32, -1);
  directionalLight.castShadow = true;
  directionalLight.shadow.mapSize.width = 1024;
  directionalLight.shadow.mapSize.height = 1024;
  directionalLight.shadow.camera.near = 0.5;
  directionalLight.shadow.camera.far = 50;
  scene.add(directionalLight);

  const pointLight = new THREE.PointLight(0x22d3ee, 0, 100, 3);
  pointLight.position.set(3, 12, 4);
  pointLight.castShadow = true;
  scene.add(pointLight);

  const ready = new RGBELoader()
    .setPath("/models/")
    .loadAsync("char_enviorment.hdr?v=2")
    .then((texture) => {
      texture.mapping = THREE.EquirectangularReflectionMapping;
      scene.environment = texture;
      scene.environmentIntensity = 0;
      scene.environmentRotation.set(5.76, 85.85, 1);
    })
    .catch((error) => console.error("Could not load environment lighting", error));

  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  function setPointLight(screen: THREE.MeshStandardMaterial | undefined, speed: number, time: number) {
    if (!screen || !screen.opacity) {
      pointLight.intensity = 0;
      return;
    }
    const glow = motion.matches ? 4 : 3.2 + speed + 0.28 * Math.sin(time * 2.6);
    screen.emissiveIntensity = glow;
    pointLight.intensity = glow * 20 * THREE.MathUtils.smoothstep(screen.opacity, 0.3, 1);
  }
  const duration = 2;
  const ease = "power2.inOut";
  function turnOnLights() {
    gsap.to(scene, {
      environmentIntensity: 0.64,
      duration: duration,
      ease: ease,
    });
    gsap.to(directionalLight, {
      intensity: 1,
      duration: duration,
      ease: ease,
    });
    gsap.to(".character-rim", {
      y: "55%",
      opacity: 1,
      delay: 0.2,
      duration: 2,
    });
  }

  return { ready, setPointLight, turnOnLights };
};

export default setLighting;
