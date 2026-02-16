import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  build: {
    outDir: "dist",
    rollupOptions: isSsrBuild
      ? {}
      : {
          output: {
            manualChunks(id) {
              if (
                id.includes("node_modules/react-dom") ||
                id.includes("node_modules/react/")
              ) {
                return "vendor-react";
              }
              if (id.includes("node_modules/@emotion/")) {
                return "vendor-emotion";
              }

              if (id.includes("node_modules/@mui/")) {
                return "vendor-mui";
              }
            },
          },
        },
  },
  server: {
    port: 5173,
    watch: {
      ignored: ["**/node_modules/**", "**/dist/**"],
    },
  },
  optimizeDeps: {
    include: ["@mui/material", "@emotion/react", "@emotion/styled"],
  },
}));
