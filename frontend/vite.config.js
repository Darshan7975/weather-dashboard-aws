import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Calls to /api go to the Java backend
    proxy: { "/api": "http://localhost:3000" },
  },
});
