import {
  createContext,
  useCallback,
  PropsWithChildren,
  useContext,
  useEffect,
  useState,
} from "react";
import Loading from "../components/Loading";

// Weights represent startup work. A fast scene cannot finish another scene's share.
const homeWeights = { character: 50, previews: 20, monitor: 9, keyboard: 9, phone: 8, page: 4 };
const archiveWeights = { previews: 60, disks: 35, page: 5 };
type Task = keyof typeof homeWeights | keyof typeof archiveWeights;

interface LoadingType {
  isLoading: boolean;
  setIsLoading: (state: boolean) => void;
  report: (task: Task, percent: number) => void;
}

export const LoadingContext = createContext<LoadingType | null>(null);

export const LoadingProvider = ({ children, archive = false }: PropsWithChildren<{ archive?: boolean }>) => {
  const weights = archive ? archiveWeights : homeWeights;
  const [isLoading, setIsLoading] = useState(true);
  const [progress, setProgress] = useState<Partial<Record<Task, number>>>({});
  const report = useCallback((task: Task, percent: number) => {
    setProgress(current => (current[task] ?? 0) >= percent
      ? current : { ...current, [task]: Math.min(percent, 100) });
  }, []);
  const loading = Math.floor(Object.entries(weights).reduce(
    (total, [task, weight]) => total + weight * (progress[task as Task] ?? 0), 0,
  ) / 100);

  const value = {
    isLoading,
    setIsLoading,
    report,
  };

  useEffect(() => {
    if (isLoading) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isLoading]);

  useEffect(() => {
    if (!isLoading && !archive) {
      import("../components/utils/initialFX").then((module) => {
        module.initialFX?.();

        const targetHash =
          sessionStorage.getItem("scrollToWorkAfterLoad") === "true"
            ? "#work"
            : window.location.hash;

        if (!targetHash) return;

        sessionStorage.removeItem("scrollToWorkAfterLoad");

        window.setTimeout(() => {
          const target = document.querySelector(targetHash);
          if (!target) return;

          import("../components/Navbar").then(({ smoother }) => {
            if (smoother) {
              smoother.scrollTo(targetHash, true, "top top");
              return;
            }

            target.scrollIntoView({ behavior: "smooth", block: "start" });
          });
        }, 350);
      });
    }
  }, [isLoading, archive]);

  return (
    <LoadingContext.Provider value={value as LoadingType}>
      {isLoading && <Loading percent={loading} />}
      <main className={archive ? "archive-main" : "main-body"}>{children}</main>
    </LoadingContext.Provider>
  );
};

export const useLoading = () => {
  const context = useContext(LoadingContext);
  if (!context) {
    throw new Error("useLoading must be used within a LoadingProvider");
  }
  return context;
};
