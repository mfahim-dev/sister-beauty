import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

const PUBLIC_ROUTES = [
  ["/", "weekly", "1.0"],
  ["/services", "weekly", "0.9"],
  ["/booking", "daily", "0.9"],
  ["/about", "monthly", "0.7"],
  ["/contact", "monthly", "0.7"],
  ["/privacy", "yearly", "0.3"],
];

// robots.txt and sitemap.xml are generated from VITE_SITE_URL so a domain
// change (or a second studio on its own domain) never leaves stale URLs behind.
function seoFiles(siteUrl) {
  const base = siteUrl.replace(/\/$/, "");
  const robots = `User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /login\nDisallow: /booking/manage\n\nSitemap: ${base}/sitemap.xml\n`;
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PUBLIC_ROUTES.map(
    ([path, freq, priority]) =>
      `  <url><loc>${base}${path}</loc><changefreq>${freq}</changefreq><priority>${priority}</priority></url>`
  ).join("\n")}\n</urlset>\n`;
  const files = { "/robots.txt": [robots, "text/plain"], "/sitemap.xml": [sitemap, "application/xml"] };

  return {
    name: "seo-files",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const file = files[req.url];
        if (!file) return next();
        res.setHeader("Content-Type", file[1]);
        res.end(file[0]);
      });
    },
    generateBundle() {
      for (const [path, [source]] of Object.entries(files)) {
        this.emitFile({ type: "asset", fileName: path.slice(1), source });
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const siteUrl = env.VITE_SITE_URL || "https://sister-beauty-azure.vercel.app";
  return { plugins: [react(), seoFiles(siteUrl)] };
});
