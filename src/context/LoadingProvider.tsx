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
const archiveWeights = { disks: 80, page: 20 };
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
      {isLoading && (archive ? <ArchiveLoader percent={loading} /> : <Loading percent={loading} />)}
      <main className={archive ? "archive-main" : "main-body"}>{children}</main>
    </LoadingContext.Provider>
  );
};

function ArchiveLoader({ percent }: { percent: number }) {
  const { setIsLoading } = useLoading();
  useEffect(() => {
    if (percent !== 100) return;
    // Let the completed bar paint before starting the short hold.
    let timer: number | undefined;
    const frame = requestAnimationFrame(() => {
      timer = window.setTimeout(() => setIsLoading(false), 400);
    });
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [percent, setIsLoading]);

  return (
    <div className="archive-boot" role="status">
      <svg viewBox="0 0 92 82" width="92" height="82" aria-hidden="true">
        <g className="boot-disk" fill="currentColor">
          <path fillRule="evenodd" d="M23 5h37l9 9v38H23z M33 5v17h24V5z M30 31v18h32V31z" />
          <path d="M49 6h5v13h-5zM35 36h22v2H35zM35 41h13v2H35z" />
        </g>
        <rect x="3" y="47" width="86" height="27" rx="5" fill="var(--backgroundColor)" stroke="currentColor" strokeWidth="2" />
        <path d="M16 56h60" stroke="currentColor" strokeWidth="3" />
        <circle cx="76" cy="66" r="2" fill="currentColor" />
      </svg>
      <div>Opening archive <span>{percent}%</span></div>
      <progress aria-label="Archive loading" max="100" value={percent} />
    </div>
  );
}

export const useLoading = () => {
  const context = useContext(LoadingContext);
  if (!context) {
    throw new Error("useLoading must be used within a LoadingProvider");
  }
  return context;
};
