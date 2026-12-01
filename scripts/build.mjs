// Builds dist/: every source file becomes a browser-ready UMD file (plus a minified one),
// the library itself also gets an ES module, and the stylesheets are minified.
//
//   node scripts/build.mjs
//
// Every built file is called pivottablexp.<something>. Declaration files are emitted by
// `tsc -p tsconfig.build.json` (see the "build" script).

import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { transform } from "lightningcss";
import { build } from "vite";

const root = resolve(fileURLToPath(import.meta.url), "../..");
const src = join(root, "src");
const dist = join(root, "dist");

const NAME = "pivottablexp";

// libraries that the page (or the module system) provides: they are not bundled
const globals = { jquery: "jQuery", c3: "c3", d3: "d3", "plotly.js": "Plotly" };

// [entry file, name of the output file]
const entries = [
  ["pivot.ts", NAME],
  ["viewer.ts", `${NAME}.viewer`],
  ["c3_renderers.ts", `${NAME}.c3_renderers`],
  ["d3_renderers.ts", `${NAME}.d3_renderers`],
  ["export_renderers.ts", `${NAME}.export_renderers`],
  ["gchart_renderers.ts", `${NAME}.gchart_renderers`],
  ["plotly_renderers.ts", `${NAME}.plotly_renderers`],
  // one translation per file in src/locales, for example fr.ts becomes pivottablexp.fr.js
  ...readdirSync(join(src, "locales"))
    .filter((f) => f.endsWith(".ts"))
    .map((f) => [join("locales", f), `${NAME}.${basename(f, ".ts")}`]),
];

async function bundle(entry, name, format, minify) {
  const extension = { umd: minify ? "min.js" : "js", es: "mjs" }[format];
  await build({
    root,
    configFile: false,
    logLevel: "warn",
    build: {
      outDir: dist,
      emptyOutDir: false,
      sourcemap: true,
      minify,
      target: "es2018",
      lib: {
        entry: join(src, entry),
        formats: [format],
        // the global of the UMD build: pivottablexp for the library (the plugins export nothing)
        name: name === NAME ? NAME : `${NAME}.${name.slice(NAME.length + 1).replace(/\W/g, "_")}`,
        fileName: () => `${name}.${extension}`,
      },
      rollupOptions: {
        external: Object.keys(globals),
        output: { globals, exports: "named" },
      },
    },
  });
}

// start clean, so a file that is no longer built cannot linger in dist
mkdirSync(dist, { recursive: true });
for (const file of readdirSync(dist)) {
  if (file.startsWith(NAME) || file === "types")
    rmSync(join(dist, file), { recursive: true, force: true });
}

for (const [entry, name] of entries) {
  await bundle(entry, name, "umd", false);
  await bundle(entry, name, "umd", true);
}
await bundle("pivot.ts", NAME, "es", false);

for (const file of readdirSync(join(src, "css"))) {
  const code = readFileSync(join(src, "css", file));
  writeFileSync(join(dist, file), code);
  const { code: minified } = transform({ filename: file, code, minify: true });
  writeFileSync(join(dist, file.replace(/\.css$/, ".min.css")), minified);
}

console.log(`built ${entries.length} entries into ${dist}`);
