import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  appType: "mpa",
  build: {
    rollupOptions: {
      input: ["index.html", "projects.html", "resume.html", "story.html"],
    },
  },
  server: {
    host: "0.0.0.0",
    port: 5173,
  },
});
