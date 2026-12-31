/* RozKhata desktop — © 2026 Muhammad Talha. All rights reserved. Signature: RK-MT-2026-001. */
// Renderer bundle: esbuild for JS/TSX, Tailwind v4 CLI for CSS.
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(root, "dist-renderer");
fs.mkdirSync(out, { recursive: true });

await build({
  entryPoints: [path.join(root, "src/main.tsx")],
  bundle: true,
  minify: true,
  format: "iife",
  jsx: "automatic",
  platform: "browser",
  target: ["chrome130"],
  outfile: path.join(out, "renderer.js"),
  define: { "process.env.NODE_ENV": '"production"' },
  logLevel: "info",
});

execFileSync(
  process.execPath,
  [
    path.join(root, "node_modules/@tailwindcss/cli/dist/index.mjs"),
    "-i", path.join(root, "src/theme.css"),
    "-o", path.join(out, "renderer.css"),
    "--minify",
  ],
  { stdio: "inherit", cwd: root },
);

fs.copyFileSync(path.join(root, "index.html"), path.join(out, "index.html"));
console.log("renderer built:", fs.readdirSync(out).join(", "));
