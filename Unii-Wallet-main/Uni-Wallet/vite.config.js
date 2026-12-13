import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: { port: 3000 },
  // Keep Create React App's output folder so existing hosting settings still work.
  build: { outDir: "build" },
});
