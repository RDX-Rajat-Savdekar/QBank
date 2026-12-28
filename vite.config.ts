import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { defineConfig } from "vite";
import type { Plugin } from "vite";

const root = path.dirname(fileURLToPath(import.meta.url));

// Real index.html copies for /pydrills routes, so shared links (YouTube, LinkedIn) get HTTP 200 and a proper
// title in link previews instead of the 404.html SPA fallback.
function writeDrillPages(dist: string, html: string) {
  const data = path.join(root, "public", "pydrills.json");
  if (!fs.existsSync(data)) return;
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  const page = (rel: string, title: string, desc: string) => {
    const dir = path.join(dist, rel);
    fs.mkdirSync(dir, { recursive: true });
    const meta =
      `<meta property="og:title" content="${esc(title)}" />` +
      `<meta property="og:description" content="${esc(desc)}" />` +
      `<meta name="description" content="${esc(desc)}" />`;
    const out = html
      .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
      .replace("</head>", `${meta}</head>`);
    fs.writeFileSync(path.join(dir, "index.html"), out);
  };
  const { sections } = JSON.parse(fs.readFileSync(data, "utf8")) as {
    sections: { id: string; title: string; blurb: string; drills: { id: string; title: string; gotcha: string }[] }[];
  };
  const total = sections.reduce((n, s) => n + s.drills.length, 0);
  page("pydrills", "Python Drills · QBank",
    `${total} tiny Python drills for coding interviews (DSA + LLD): predict the output, run it, step through the dry run.`);
  for (const s of sections) {
    page(`pydrills/${s.id}`, `${s.title} · Python Drills`, s.blurb || `${s.drills.length} drills`);
    for (const d of s.drills) page(`pydrills/${s.id}/${d.id}`, `${d.title} · Python Drills`, d.gotcha);
  }
}

function spaFallback(): Plugin {
  return {
    name: "spa-404",
    closeBundle() {
      const dist = path.join(root, "dist");
      const index = path.join(dist, "index.html");
      if (fs.existsSync(index)) {
        fs.copyFileSync(index, path.join(dist, "404.html"));
        writeDrillPages(dist, fs.readFileSync(index, "utf8"));
      }
    },
  };
}

const base = process.env.VITE_BASE || "/";

export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    spaFallback(),
    VitePWA({
      registerType: "autoUpdate",
      minify: false,
      includeAssets: ["favicon.svg"],
      manifest: {
        name: "QBank",
        short_name: "QBank",
        description: "Filterable interview question bank",
        theme_color: "#161616",
        background_color: "#161616",
        display: "standalone",
        start_url: base,
        scope: base,
        icons: [{ src: "favicon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,ico,woff2}"],
        globIgnores: ["**/assets/*excalidraw*", "**/assets/*monaco*", "pydrills/**"],
        navigateFallback: "index.html",
        navigateFallbackDenylist: [/\.pdf($|\?)/i, /\/articles\/.*\.pdf/i],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
      },
    }),
  ],
  resolve: {
    alias: {
      "@": path.join(root, "src"),
      "#site/content": path.join(root, ".velite"),
    },
  },
  server: {
    fs: { allow: [root] },
  },
});
