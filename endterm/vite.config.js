import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// After "npm run build": put the list of built files and a build version into dist/sw.js,
// so the Service Worker precaches the exact app shell of this build.
function serviceWorkerPlugin() {
  return {
    name: "service-worker-precache",
    apply: "build",
    closeBundle() {
      const distDir = path.resolve("dist");
      const files = fs
        .readdirSync(distDir, { recursive: true })
        .map((file) => file.split(path.sep).join("/"))
        .filter((file) => fs.statSync(path.join(distDir, file)).isFile())
        .filter((file) => file !== "sw.js" && !file.endsWith(".map"));

      const precache = ["/", ...files.map((file) => "/" + file)];
      const swPath = path.join(distDir, "sw.js");
      const code = fs
        .readFileSync(swPath, "utf8")
        .replace("__BUILD_VERSION__", String(Date.now()))
        .replace('"__PRECACHE_FILES__"', JSON.stringify(precache, null, 2));
      fs.writeFileSync(swPath, code);
    },
  };
}

export default defineConfig({
  plugins: [react(), serviceWorkerPlugin()],
  base: "/",
  server: { port: 5173 },
});
