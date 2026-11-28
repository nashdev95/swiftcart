import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import { fileURLToPath } from "url";

// Manually define __dirname for ESM
const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      // These aliases force Vite to look for React inside the local admin/node_modules
      // instead of searching up into the MonoRepo root.
      react: path.resolve(__dirname, "./node_modules/react"),
      "react-dom": path.resolve(__dirname, "./node_modules/react-dom"),
      "react/jsx-runtime": path.resolve(
        __dirname,
        "./node_modules/react/jsx-runtime",
      ),
    },
  },
  optimizeDeps: {
    // This tells Vite to pre-bundle these specific libraries to ensure
    // their React imports are correctly linked at start-up.
    include: [
      "react",
      "react-dom",
      "react-router-dom",
      "@tanstack/react-query",
      "react-hot-toast",
      "lucide-react",
    ],
  },
  build: {
    // Ensures Rollup doesn't try to look for React outside of your admin folder during build
    commonjsOptions: {
      include: [/node_modules/],
    },
  },
});
