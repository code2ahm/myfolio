import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import ThemeCord from "./components/ThemeCord";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
    <ThemeCord />
  </StrictMode>
);
