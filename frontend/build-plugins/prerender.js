import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "vite";

/**
 * After the normal build this writes two pages:
 *   app.html    the empty app shell, served for every route except "/"
 *   index.html  the landing page with its real HTML and CSS already inside, so
 *               it shows before any JavaScript has run
 *
 * If the landing page cannot be rendered, index.html simply stays the empty
 * shell: the site still works, only the first paint is slower.
 */
export function prerenderLanding({ siteUrl, sharedConfig }) {
  let outDir;
  let root;

  return {
    name: "novexa-prerender-landing",
    apply: (_, { command, isSsrBuild }) => command === "build" && !isSsrBuild,

    configResolved(config) {
      root = config.root;
      outDir = path.resolve(root, config.build.outDir);
    },

    closeBundle: {
      order: "post",
      sequential: true,
      async handler() {
        const indexPath = path.join(outDir, "index.html");
        const shell = await fs.readFile(indexPath, "utf8");
        await fs.writeFile(path.join(outDir, "app.html"), shell);

        const tempDir = path.join(root, "node_modules", ".novexa-prerender");
        try {
          await build({
            ...sharedConfig,
            root,
            configFile: false,
            logLevel: "error",
            build: {
              ssr: "src/entry-prerender.jsx",
              outDir: tempDir,
              emptyOutDir: true,
              copyPublicDir: false,
            },
          });
          const entry = pathToFileURL(path.join(tempDir, "entry-prerender.js"));
          const { render } = await import(`${entry.href}?t=${Date.now()}`);
          const body = await render(`${siteUrl}/`);
          if (!body.includes("<h1")) throw new Error("landing page came out empty");

          await fs.writeFile(indexPath, await buildLandingHtml(shell, body, outDir, siteUrl));
          console.log("Landing page HTML prerendered into index.html");
        } catch (error) {
          console.warn(
            "\nWARNING: the landing page could not be prerendered, so it will load slower.\n",
            error,
          );
        } finally {
          await fs.rm(tempDir, { recursive: true, force: true });
        }
      },
    },
  };
}

async function buildLandingHtml(shell, body, outDir, siteUrl) {
  let html = shell;

  // Inline the stylesheet: one request less before the first paint.
  const link = html.match(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/);
  if (link) {
    const css = await fs.readFile(path.join(outDir, link[1]), "utf8");
    html = html.replace(link[0], () => `<style>${css}</style>`);
  }

  // Load the app through landing-start.js, which waits for the main picture.
  const entry = html.match(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/);
  const preloads = [...html.matchAll(/\s*<link rel="modulepreload"[^>]*href="([^"]+)"[^>]*>/g)];
  if (!entry) throw new Error("app script not found in index.html");
  for (const [tag] of preloads) html = html.replace(tag, "");
  html = html.replace(
    entry[0],
    `<script defer src="/landing-start.js" data-app="${entry[1]}" data-preload="${preloads
      .map((match) => match[1])
      .join(" ")}"></script>`,
  );

  return html
    // Only product pages use Cloudinary images.
    .replace(/\s*<link rel="preconnect"[^>]*>/, "")
    // "expect": the first frame waits until the section after the hero starts,
    // so a slow connection never paints half a heading that then jumps.
    .replace(
      "</head>",
      `  <link rel="expect" href="#popular-categories" blocking="render" />
    <link rel="canonical" href="${siteUrl}/" />\n  </head>`,
    )
    .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
}
