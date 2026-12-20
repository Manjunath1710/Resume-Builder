import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // In development, /api requests go to FastAPI, so no CORS setup is needed locally.
    proxy: { "/api": { target: "http://localhost:8000", changeOrigin: true } },
  },
});
