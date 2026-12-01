// Tools for the examples site (the pages under examples/ and the landing page).
//
//   node scripts/examples-site.mjs thumbnails [id ...]   retake the gallery thumbnails
//   node scripts/examples-site.mjs check [id ...]        load every page and report errors
//   node scripts/examples-site.mjs shot <path> <file.png> [width] [height] [light|dark]
//                                                        screenshot one page (path such as /examples/c3.html)
//   node scripts/examples-site.mjs favicon               embed examples/assets/favicon.svg in the <head> of every page
//                                                        (the landing page and each page under examples/), needs no Chrome
//
// It serves the repository from a temporary local web server and drives the system Chrome in
// headless mode, so it needs Chrome (set CHROME to its path if it is not found) and an internet
// connection, because the examples load their libraries from a CDN. Nothing is installed.
//
// To test a published site instead of the local files, set SITE_URL to its address (with the
// repository's sub-path, and no trailing slash), for example
//   SITE_URL=https://steveohara.github.io/pivottablexp node scripts/examples-site.mjs check

import { execFile } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = resolve(fileURLToPath(import.meta.url), "../..");
const thumbsDir = join(root, "examples/assets/thumbs");
const CONCURRENCY = 3;
// Shot at 1200 x 750 (charts size themselves to the window) and scaled down to 800 x 500
const THUMB_WINDOW = "1200,750";
const THUMB_SCALE = "0.6667";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".csv": "text/csv; charset=utf-8",
  ".png": "image/png",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".map": "application/json",
};

function findChrome() {
  const candidates = [
    process.env.CHROME,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  ];
  const found = candidates.find((c) => c && existsSync(c));
  if (!found)
    throw new Error("Chrome was not found. Set the CHROME environment variable to its path.");
  return found;
}

function readManifest() {
  const sandbox = { window: {} };
  vm.runInNewContext(readFileSync(join(root, "examples/assets/examples.js"), "utf8"), sandbox);
  return sandbox.window.PIVOT_SITE;
}

/** A tiny static file server for the repository, on a free port, for the length of the run */
function serve() {
  const server = createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://localhost");
    let file = normalize(join(root, decodeURIComponent(url.pathname)));
    if (file !== root && !file.startsWith(root + sep)) {
      res.writeHead(403).end();
      return;
    }
    if (existsSync(file) && !extname(file)) file = join(file, "index.html");
    if (!existsSync(file)) {
      res.writeHead(404).end("not found");
      return;
    }
    res.writeHead(200, { "content-type": MIME[extname(file)] ?? "application/octet-stream" });
    res.end(readFileSync(file));
  });
  return new Promise((ok) =>
    server.listen(0, "127.0.0.1", () =>
      ok({ server, origin: `http://127.0.0.1:${server.address().port}` }),
    ),
  );
}

function chrome(args) {
  const profile = mkdtempSync(join(tmpdir(), "pvt-chrome-"));
  return new Promise((ok) => {
    execFile(
      findChrome(),
      [
        "--headless=new",
        "--disable-gpu",
        "--hide-scrollbars",
        "--no-first-run",
        "--no-default-browser-check",
        `--user-data-dir=${profile}`,
        ...args,
      ],
      { timeout: 90000, maxBuffer: 64 * 1024 * 1024 },
      (error, stdout, stderr) => {
        rmSync(profile, { recursive: true, force: true });
        ok({ error, stdout, stderr });
      },
    );
  });
}

async function pool(items, worker) {
  const queue = [...items];
  const results = [];
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (queue.length) results.push(await worker(queue.shift()));
    }),
  );
  return results;
}

async function thumbnails(origin, ids) {
  mkdirSync(thumbsDir, { recursive: true });
  const failed = [];
  const own = new Set(manifest.examples.filter((e) => !e.thumbFrom).map((e) => e.id));
  await pool(
    ids.filter((id) => own.has(id)),
    async (id) => {
      const file = join(thumbsDir, `${id}.png`);
      const { error } = await chrome([
        `--window-size=${THUMB_WINDOW}`,
        `--force-device-scale-factor=${THUMB_SCALE}`,
        "--virtual-time-budget=20000",
        `--screenshot=${file}`,
        `${origin}/examples/${id}.html?thumb`,
      ]);
      const ok = !error && existsSync(file);
      console.log(`${ok ? "ok    " : "FAILED"} ${id}`);
      if (!ok) failed.push(id);
    },
  );
  return failed;
}

// What a page that works has in its finished DOM
const WORKING = [/pvtUi/, /pvtTable/, /class="c3"/, /plotly/, /PD: /];
// Console noise that is not a problem with the page
const IGNORED = [
  /favicon/i,
  /Download the React DevTools/i,
  /GPU stall/i,
  /ERR_INTERNET_DISCONNECTED/,
];

const pagePath = (id) =>
  id === "landing"
    ? "/index.html"
    : id === "gallery"
      ? "/examples/index.html"
      : `/examples/${id}.html`;

async function check(origin, ids) {
  const problems = [];
  await pool(ids, async (id) => {
    const { stdout, stderr } = await chrome([
      "--enable-logging=stderr",
      "--v=0",
      "--window-size=1200,900",
      "--virtual-time-budget=20000",
      "--dump-dom",
      `${origin}${pagePath(id)}`,
    ]);
    const errors = stderr
      .split("\n")
      .filter((l) => /ERROR:CONSOLE|Uncaught|Failed to load resource/.test(l))
      .filter((l) => !IGNORED.some((re) => re.test(l)))
      .map((l) => l.replace(/^.*?CONSOLE\(\d+\)\]?\s*/, "").slice(0, 200));
    const rendered =
      WORKING.some((re) => re.test(stdout)) || id === "local" || id === "rcsvs" || id === "gallery";
    const hasHeader = /class="site-header"/.test(stdout);
    // the viewer is deliberately standalone; the landing page and the gallery have no demo card
    const chromeOk =
      id === "viewer" ||
      (hasHeader && (["landing", "gallery"].includes(id) || /class="[^"]*demo-body/.test(stdout)));
    const ok = rendered && chromeOk && errors.length === 0;
    console.log(
      `${ok ? "ok    " : "PROBLEM"} ${id}${rendered ? "" : "  (nothing rendered)"}${chromeOk ? "" : "  (no site chrome)"}`,
    );
    errors.forEach((e) => console.log(`          ${e}`));
    if (!ok) problems.push(id);
  });
  return problems;
}

/**
 * The icon of the site as the one line every page carries. It is embedded (a data: URI) so that a page
 * has its icon when opened from a file, offline, or saved, and the browser makes no extra request.
 */
export function faviconLink() {
  const svg = readFileSync(join(root, "examples/assets/favicon.svg"), "utf8").trim();
  return `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,${encodeURIComponent(svg)}">`;
}

/** Puts faviconLink() under the <title> of each page, or replaces the one that is there. Returns the pages changed. */
function embedFavicon() {
  const pages = [
    "index.html",
    ...readdirSync(join(root, "examples"))
      .filter((f) => f.endsWith(".html"))
      .map((f) => `examples/${f}`),
  ];
  const link = faviconLink();
  const changed = [];
  for (const page of pages) {
    const file = join(root, page);
    const html = readFileSync(file, "utf8");
    const withoutOld = html.replace(/^[ \t]*<link rel="icon"[^>]*>\r?\n/m, "");
    const title = /^([ \t]*)<title>[^\n]*<\/title>(\r?\n)/m.exec(withoutOld);
    if (!title) throw new Error(`${page} has no <title> line to put the icon under`);
    const at = title.index + title[0].length;
    const next = `${withoutOld.slice(0, at)}${title[1]}${link}${title[2]}${withoutOld.slice(at)}`;
    if (next !== html) {
      writeFileSync(file, next);
      changed.push(page);
    }
  }
  console.log(
    changed.length
      ? `embedded the icon in ${changed.length} of ${pages.length} pages`
      : `all ${pages.length} pages already have it`,
  );
}

const [command, ...only] = process.argv.slice(2);
if (command === "favicon") {
  embedFavicon();
  process.exit(0);
}
if (!["thumbnails", "check", "shot"].includes(command)) {
  console.error(
    "Usage: node scripts/examples-site.mjs thumbnails|check [id ...]  or  shot <path> <file.png> [width] [height] [light|dark]  or  favicon",
  );
  process.exit(2);
}

async function shot(origin, [path, file, width = "1280", height = "900", scheme]) {
  const { error } = await chrome([
    `--window-size=${width},${height}`,
    "--virtual-time-budget=20000",
    `--screenshot=${resolve(file)}`,
    `${origin}${path}${scheme ? `${path.includes("?") ? "&" : "?"}theme=${scheme}` : ""}`,
  ]);
  console.log(error ? `FAILED ${path}` : `saved ${file}`);
  return error ? [path] : [];
}

const manifest = readManifest();
const ids = only.length
  ? command === "shot"
    ? [only[0]]
    : only
  : [...manifest.examples.map((e) => e.id), ...(command === "check" ? ["landing", "gallery"] : [])];
const published = process.env.SITE_URL?.replace(/\/+$/, "");
if (published && command === "thumbnails") {
  console.error("Thumbnails are taken from the local files, so SITE_URL cannot be used with them.");
  process.exit(2);
}
const { server, origin } = published ? { server: null, origin: published } : await serve();
try {
  const bad =
    command === "shot"
      ? await shot(origin, only)
      : command === "thumbnails"
        ? await thumbnails(origin, ids)
        : await check(origin, ids);
  console.log(
    bad.length
      ? `\n${bad.length} of ${ids.length} need attention: ${bad.join(", ")}`
      : `\nAll ${ids.length} fine.`,
  );
  process.exitCode = bad.length ? 1 : 0;
} finally {
  server?.close();
}
