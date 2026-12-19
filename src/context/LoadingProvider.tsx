import {
  createContext,
  useCallback,
  PropsWithChildren,
  useContext,
  useEffect,
  useState,
} from "react";
import Loading from "../components/Loading";

interface LoadingType {
  isLoading: boolean;
  setIsLoading: (state: boolean) => void;
  setLoading: (percent: number) => void;
}

export const LoadingContext = createContext<LoadingType | null>(null);

export const LoadingProvider = ({ children }: PropsWithChildren) => {
  const [isLoading, setIsLoading] = useState(true);
  const [loading, setProgress] = useState(0);
  const setLoading = useCallback((percent: number) => {
    setProgress((current) => Math.max(current, percent));
  }, []);

  const value = {
    isLoading,
    setIsLoading,
    setLoading,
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
    if (loading >= 100) return;

    // Allow the static fallback if the scene stops reporting progress.
    const timeout = window.setTimeout(() => setLoading(100), 20000);
    return () => window.clearTimeout(timeout);
  }, [loading, setLoading]);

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
