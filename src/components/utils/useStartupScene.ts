import { useEffect, useRef, type RefObject } from "react";
import { useLoading } from "../../context/LoadingProvider";

type SceneTask = "monitor" | "keyboard" | "phone";
type SceneFactory<T> = (element: HTMLDivElement) => T;

// Start downloads together on mount, including sections well below the fold.
// Each factory renders its first frame before returning its controls.
export function useStartupScene<T extends { dispose: () => void }>(
  task: SceneTask,
  stage: RefObject<HTMLDivElement>,
  load: () => Promise<SceneFactory<T>>,
) {
  const controls = useRef<T | null>(null);
  const { report } = useLoading();

  useEffect(() => {
    const element = stage.current!;
    let disposed = false;
    async function prepare() {
      const factory = load().then(create => {
        if (!disposed) report(task, 35);
        return create;
      });
      const images = task === "monitor" ? Array.from(element.querySelectorAll("img")) : [];
      if (task === "monitor" && !images.length) report("previews", 100);
      let decoded = 0;
      const previews = images.map(async image => {
        try {
          await image.decode();
        } catch (error) {
          console.warn("Could not decode project preview", image.src, error);
        }
        if (!disposed) report("previews", ++decoded * 100 / images.length);
      });
      try {
        const [create] = await Promise.all([factory, Promise.all(previews)]);
        if (disposed) return;
        controls.current = create(element);
      } catch (error) {
        // The native links, keyboard and project images also work without WebGL.
        if (!disposed) console.warn("Using static " + task + " layout", error);
      }
      if (!disposed) report(task, 100);
    }
    void prepare();
    return () => {
      disposed = true;
      controls.current?.dispose();
      controls.current = null;
    };
  }, [load, report, stage, task]);

  return controls;
}
