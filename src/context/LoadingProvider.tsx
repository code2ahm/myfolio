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
const weights = { character: 50, previews: 20, monitor: 9, keyboard: 9, phone: 8, page: 4 };
type Task = keyof typeof weights;

interface LoadingType {
  isLoading: boolean;
  setIsLoading: (state: boolean) => void;
  report: (task: Task, percent: number) => void;
}

export const LoadingContext = createContext<LoadingType | null>(null);

export const LoadingProvider = ({ children }: PropsWithChildren) => {
  const [isLoading, setIsLoading] = useState(true);
  const [progress, setProgress] = useState<Partial<Record<Task, number>>>({});
  const report = useCallback((task: Task, percent: number) => {
    setProgress(current => (current[task] ?? 0) >= percent
      ? current : { ...current, [task]: Math.min(percent, 100) });
  }, []);
  const loading = Math.floor((Object.keys(weights) as Task[]).reduce(
    (total, task) => total + weights[task] * (progress[task] ?? 0), 0,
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
    if (!isLoading) {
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
  }, [isLoading]);

  return (
    <LoadingContext.Provider value={value as LoadingType}>
      {isLoading && <Loading percent={loading} />}
      <main className="main-body">{children}</main>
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
