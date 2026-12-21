import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import setCharacter from "./utils/character";
import setLighting from "./utils/lighting";
import { useLoading } from "../../context/LoadingProvider";
import handleResize from "./utils/resizeUtils";
import { createHeadMotion } from "./utils/mouseUtils";
import setAnimations from "./utils/animationUtils";

const Scene = () => {
  const canvasDiv = useRef<HTMLDivElement | null>(null);
  const hoverDivRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef(new THREE.Scene());
  const startIntro = useRef<(() => void) | null>(null);
  const { isLoading, report } = useLoading();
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
        if (!signal.aborted) report("character", percent);
      };
      reportProgress(5);
      let loadedCharacter: THREE.Object3D | null = null;
      let cleanupHover: (() => void) | undefined;
      const rect = canvas.getBoundingClientRect();
      const container = { width: rect.width, height: rect.height };
      const aspect = container.width / container.height;
      const scene = sceneRef.current;

      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: window.devicePixelRatio < 1.75,
          powerPreference: "high-performance",
        });
      } catch (error) {
        console.warn("Using the static character preview", error);
        reportProgress(100);
        return;
      }
      renderer.setSize(container.width, container.height);
      const mobile = matchMedia("(max-width:1024px)");
      const maxRatio = () => Math.min(window.devicePixelRatio, mobile.matches ? 1.75 : 1.5);
      renderer.setPixelRatio(maxRatio());
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1;
      canvas.appendChild(renderer.domElement);

      const camera = new THREE.PerspectiveCamera(14.5, aspect, 0.1, 1000);
      camera.position.z = 10;
      camera.position.set(0, 13.1, 24.7);
      camera.zoom = 1.1;
      camera.updateProjectionMatrix();

      let headBone: THREE.Object3D | null = null;
      let screenLight: THREE.MeshStandardMaterial | undefined;
      let animations: ReturnType<typeof setAnimations> | undefined;

      const clock = new THREE.Clock();

      const light = setLighting(scene);
      const { loadCharacter } = setCharacter(renderer, scene, camera);

      const onResize = () => {
        if (loadedCharacter) {
          // Mobile browser chrome can resize the viewport on every scroll.
          if (window.innerWidth <= 1024 && canvas.clientWidth === renderer.domElement.clientWidth &&
              canvas.clientHeight === renderer.domElement.clientHeight) return;
          handleResize(renderer, camera, canvasDiv, loadedCharacter);
        }
      };

      reportProgress(10);
      Promise.all([loadCharacter(reportProgress, signal), light.ready])
        .then(([gltf]) => {
          if (signal.aborted) return;
          animations = setAnimations(gltf);
          cleanupHover = hoverDivRef.current
            ? animations.hover(gltf, hoverDivRef.current)
            : undefined;
          const character = gltf.scene;
          loadedCharacter = character;
          scene.add(character);
          renderer.render(scene, camera);
          setIsCharacterReady(true);
          headBone = character.getObjectByName("spine006") || null;
          const screen = character.getObjectByName("screenlight");
          if (screen instanceof THREE.Mesh && screen.material instanceof THREE.MeshStandardMaterial) {
            screenLight = screen.material;
          }
          startIntro.current = () => {
            light.turnOnLights();
            animations?.startIntro();
            started = true;
            syncLoop();
          };
          window.addEventListener("resize", onResize);
          reportProgress(100);
        })
        .catch((error) => {
          if (signal.aborted) return;
          console.error("Could not load the 3D character", error);
          reportProgress(100);
        });

      const moveHead = hoverDivRef.current
        ? createHeadMotion(hoverDivRef.current, signal)
        : undefined;
      let frameId = 0, started = false, visible = false;
      let previous = 0, slowFrames = 0, samples = 0, fastWindows = 0;
      let lastRender = 0;
      // Keep the portrait sharp without rendering every refresh on 90/120 Hz phones.
      const onViewportChange = () => {
        renderer.setPixelRatio(maxRatio());
        previous = lastRender = samples = slowFrames = fastWindows = 0;
      };
      mobile.addEventListener("change", onViewportChange, { signal });
      const animate = (time: number) => {
        frameId = requestAnimationFrame(animate);
        if (mobile.matches) {
          if (previous && time - previous > 27) slowFrames++;
          if (++samples === 60) {
            const ratio = renderer.getPixelRatio();
            const floor = Math.min(maxRatio(), 1.25);
            fastWindows = slowFrames < 3 ? fastWindows + 1 : 0;
            if (slowFrames >= 18 && ratio > floor) {
              renderer.setPixelRatio(Math.max(floor, ratio - .25));
            } else if (fastWindows >= 4 && ratio < maxRatio()) {
              renderer.setPixelRatio(Math.min(maxRatio(), ratio + .25));
              fastWindows = 0;
            }
            samples = slowFrames = 0;
          }
          previous = time;
          const interval = 1000 / (renderer.getPixelRatio() <= 1.25 ? 30 : 60);
          if (time - lastRender < interval - 1) return;
          lastRender = !lastRender || time - lastRender > interval * 2 ? time : lastRender + interval;
        }
        const delta = Math.min(clock.getDelta(), 0.08);
        if (animations) {
          const typingSpeed = animations.update(delta);
          if (headBone) moveHead?.(headBone, delta);
          light.setPointLight(screenLight, typingSpeed, clock.elapsedTime);
        }
        renderer.render(scene, camera);
      };
      function syncLoop() {
        if (started && visible && !document.hidden) {
          if (!frameId) frameId = requestAnimationFrame(animate);
        } else {
          cancelAnimationFrame(frameId);
          frameId = previous = lastRender = samples = slowFrames = fastWindows = 0;
        }
      }
      const visibility = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        syncLoop();
      }, { rootMargin: "64px" });
      visibility.observe(canvas);
      document.addEventListener("visibilitychange", syncLoop, { signal });

      return () => {
        controller.abort();
        visibility.disconnect();
        startIntro.current = null;
        cleanupHover?.();
        cancelAnimationFrame(frameId);
        animations?.dispose();
        scene.clear();
        renderer.dispose();
        window.removeEventListener("resize", onResize);
        renderer.domElement.remove();
      };
    }
  }, [report]);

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
