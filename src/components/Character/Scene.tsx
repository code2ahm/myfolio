import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import setCharacter from "./utils/character";
import setLighting from "./utils/lighting";
import { useLoading } from "../../context/LoadingProvider";
import handleResize from "./utils/resizeUtils";
import {
  handleMouseMove,
  handleTouchEnd,
  handleHeadRotation,
  handleTouchMove,
} from "./utils/mouseUtils";
import setAnimations from "./utils/animationUtils";

const Scene = () => {
  const canvasDiv = useRef<HTMLDivElement | null>(null);
  const hoverDivRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef(new THREE.Scene());
  const startIntro = useRef<(() => void) | null>(null);
  const { isLoading, setLoading } = useLoading();
  const [isCharacterReady, setIsCharacterReady] = useState(false);

  useEffect(() => {
    if (!isLoading && isCharacterReady) startIntro.current?.();
  }, [isLoading, isCharacterReady]);

  useEffect(() => {
    const canvas = canvasDiv.current;
    if (canvas) {
      const controller = new AbortController();
      const { signal } = controller;
      const reportProgress = (percent: number) => {
        if (!signal.aborted) setLoading(percent);
      };
      reportProgress(5);
      let loadedCharacter: THREE.Object3D | null = null;
      let cleanupHover: (() => void) | undefined;
      const rect = canvas.getBoundingClientRect();
      const container = { width: rect.width, height: rect.height };
      const aspect = container.width / container.height;
      const scene = sceneRef.current;

      const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: window.devicePixelRatio < 1.75,
        powerPreference: "high-performance",
      });
      renderer.setSize(container.width, container.height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1;
      canvas.appendChild(renderer.domElement);

      const camera = new THREE.PerspectiveCamera(14.5, aspect, 0.1, 1000);
      camera.position.z = 10;
      camera.position.set(0, 13.1, 24.7);
      camera.zoom = 1.1;
      camera.updateProjectionMatrix();

      let headBone: THREE.Object3D | null = null;
      let screenLight: any | null = null;
      let mixer: THREE.AnimationMixer;

      const clock = new THREE.Clock();

      const light = setLighting(scene);
      const { loadCharacter } = setCharacter(renderer, scene, camera);

      const onResize = () => {
        if (loadedCharacter) {
          handleResize(renderer, camera, canvasDiv, loadedCharacter);
        }
      };

      reportProgress(10);
      Promise.all([loadCharacter(reportProgress, signal), light.ready])
        .then(([gltf]) => {
          if (signal.aborted) return;
          const animations = setAnimations(gltf);
          cleanupHover = hoverDivRef.current
            ? animations.hover(gltf, hoverDivRef.current)
            : undefined;
          mixer = animations.mixer;
          const character = gltf.scene;
          loadedCharacter = character;
          scene.add(character);
          setIsCharacterReady(true);
          headBone = character.getObjectByName("spine006") || null;
          screenLight = character.getObjectByName("screenlight") || null;
          if (window.innerWidth <= 1024) {
            animations.startBlink();
          }
          startIntro.current = () => {
            light.turnOnLights();
            animations.startIntro();
          };
          window.addEventListener("resize", onResize);
          reportProgress(100);
        })
        .catch((error) => {
          if (signal.aborted) return;
          console.error("Could not load the 3D character", error);
          reportProgress(100);
        });

      let mouse = { x: 0, y: 0 },
        interpolation = { x: 0.1, y: 0.2 };
      let lastTouchAt = 0;

      const onMouseMove = (event: MouseEvent) => {
        handleMouseMove(event, (x, y) => (mouse = { x, y }));
      };
      let debounce: number | undefined;
      const onTouchStart = (event: TouchEvent) => {
        lastTouchAt = performance.now();
        const element = event.target as HTMLElement;
        debounce = setTimeout(() => {
          element?.addEventListener("touchmove", (e: TouchEvent) => {
            lastTouchAt = performance.now();
            handleTouchMove(e, (x, y) => (mouse = { x, y }));
          });
        }, 200);
      };

      const onTouchEnd = () => {
        handleTouchEnd((x, y, interpolationX, interpolationY) => {
          mouse = { x, y };
          interpolation = { x: interpolationX, y: interpolationY };
        });
      };

      document.addEventListener("mousemove", onMouseMove);
      const landingDiv = document.getElementById("landingDiv");
      if (landingDiv) {
        landingDiv.addEventListener("touchstart", onTouchStart);
        landingDiv.addEventListener("touchend", onTouchEnd);
      }
      let frameId = 0;
      const animate = () => {
        frameId = requestAnimationFrame(animate);
        if (document.hidden) return;
        const elapsed = performance.now() / 1000;
        const shouldUseMobileIdle =
          window.innerWidth <= 1024 && performance.now() - lastTouchAt > 2500;

        if (shouldUseMobileIdle) {
          mouse = {
            x: Math.sin(elapsed * 0.75) * 0.42,
            y: Math.sin(elapsed * 0.45) * 0.08,
          };
          interpolation = { x: 0.055, y: 0.055 };
        }

        const delta = clock.getDelta();
        if (mixer) {
          mixer.update(delta);
        }
        if (headBone) {
          handleHeadRotation(
            headBone,
            mouse.x,
            mouse.y,
            interpolation.x,
            interpolation.y,
            THREE.MathUtils.lerp
          );
          light.setPointLight(screenLight);
        }
        renderer.render(scene, camera);
      };
      animate();

      return () => {
        controller.abort();
        startIntro.current = null;
        cleanupHover?.();
        cancelAnimationFrame(frameId);
        clearTimeout(debounce);
        scene.clear();
        renderer.dispose();
        window.removeEventListener("resize", onResize);
        document.removeEventListener("mousemove", onMouseMove);
        renderer.domElement.remove();
        if (landingDiv) {
          landingDiv.removeEventListener("touchstart", onTouchStart);
          landingDiv.removeEventListener("touchend", onTouchEnd);
        }
      };
    }
  }, [setLoading]);

  return (
    <>
      <div className="character-container">
        <div className="character-model" ref={canvasDiv}>
          <div
            className={`character-still ${
              isCharacterReady ? "character-still-hidden" : ""
            }`}
            aria-hidden="true"
          >
            <img src="/images/character-mobile-still.png" alt="" />
          </div>
          <div className="character-rim"></div>
          <div className="character-hover" ref={hoverDivRef}></div>
        </div>
      </div>
    </>
  );
};

export default Scene;
