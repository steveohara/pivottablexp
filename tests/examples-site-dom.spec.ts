import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { JSDOM, VirtualConsole, requestInterceptor } from "jsdom";
import { describe, expect, it } from "vitest";

/*
 * Loads the real pages and the real site scripts in jsdom. Files of this repository are read
 * from disk; anything from the internet (jQuery, the chart libraries) is replaced by an empty
 * script, so the demos themselves do not run, only the page that is built around them.
 */

const root = join(__dirname, "..");
const ORIGIN = "http://localhost";

const TYPES: Record<string, string> = {
  ".js": "text/javascript",
  ".css": "text/css",
  ".html": "text/html",
  ".json": "application/json",
};

/** Files of this repository come from disk, everything else from the internet is an empty file */
const resources = {
  interceptors: [
    requestInterceptor((request) => {
      const url = new URL(request.url);
      const file = join(root, decodeURIComponent(url.pathname));
      const local = url.origin === ORIGIN && existsSync(file);
      const extension = file.slice(file.lastIndexOf("."));
      return new Response(local ? readFileSync(file) : "", {
        headers: { "Content-Type": TYPES[extension] ?? "text/plain" },
      });
    }),
  ],
};

async function open(path: string): Promise<JSDOM> {
  const file = join(root, path);
  const dom = new JSDOM(readFileSync(file, "utf8"), {
    url: `${ORIGIN}/${path}`,
    runScripts: "dangerously",
    resources,
    pretendToBeVisual: true,
    virtualConsole: new VirtualConsole(), // the demos' own scripts fail without jQuery, which is fine here
  });
  await new Promise<void>((done) => {
    if (dom.window.document.readyState === "complete") done();
    else dom.window.addEventListener("load", () => done());
  });
  await new Promise((done) => setTimeout(done, 20));
  return dom;
}

const text = (el: Element | null | undefined) => el?.textContent?.replace(/\s+/g, " ").trim() ?? "";

describe("example page", () => {
  it("builds the header, intro, demo, code and footer around the demo", async () => {
    const { document } = (await open("examples/simple.html")).window;
    expect(document.documentElement.classList.contains("site-ready")).toBe(true);
    expect(document.querySelector(".site-header .brand")).not.toBeNull();
    expect(text(document.querySelector("h1"))).toBe("pivot(): the smallest example");
    expect(document.title).toBe("pivot(): the smallest example | PivotTableXP examples");
    expect(document.querySelector(".demo .demo-body #output")).not.toBeNull();
    expect(text(document.querySelector(".code-card code"))).toContain('$("#output").pivot(');
    expect(document.querySelector(".site-footer")).not.toBeNull();
  });

  it("links to the next example but not to a previous one at the start of the list", async () => {
    const { document } = (await open("examples/simple.html")).window;
    expect(document.querySelector(".pager .prev")).toBeNull();
    expect(document.querySelector(".pager .next")?.getAttribute("href")).toBe("simple_agg.html");
  });

  it("links to both neighbours in the middle of the list", async () => {
    const { document } = (await open("examples/simple_agg.html")).window;
    expect(document.querySelector(".pager .prev")?.getAttribute("href")).toBe("simple.html");
    expect(document.querySelector(".pager .next")?.getAttribute("href")).toBe(
      "simple_function.html",
    );
  });

  it("does not run the demo's scripts as text of the demo, or move the skip link into it", async () => {
    const { document } = (await open("examples/simple.html")).window;
    expect(document.querySelector(".demo-body script")).toBeNull();
    expect(document.querySelector(".demo-body .skip-link")).toBeNull();
  });

  it("marks the demo of a chart that draws on white so it stays light in the dark theme", async () => {
    const { document } = (await open("examples/plotly.html")).window;
    expect(document.querySelector(".demo")?.getAttribute("data-pvt-theme")).toBe("light");
  });
});

describe("theme", () => {
  it("switches, and remembers the choice", async () => {
    const { window } = await open("examples/simple.html");
    const toggle = window.document.querySelector<HTMLButtonElement>(".theme-toggle");
    expect(toggle).not.toBeNull();
    toggle?.click();
    const first = window.document.documentElement.getAttribute("data-pvt-theme");
    expect(["light", "dark"]).toContain(first);
    expect(window.localStorage.getItem("pvt-theme")).toBe(first);
    toggle?.click();
    expect(window.document.documentElement.getAttribute("data-pvt-theme")).not.toBe(first);
  });

  it("follows ?theme= without remembering it", async () => {
    const dom = new JSDOM(readFileSync(join(root, "examples/simple.html"), "utf8"), {
      url: `${ORIGIN}/examples/simple.html?theme=dark`,
      runScripts: "dangerously",
      resources,
      virtualConsole: new VirtualConsole(),
    });
    await new Promise<void>((done) => dom.window.addEventListener("load", () => done()));
    expect(dom.window.document.documentElement.getAttribute("data-pvt-theme")).toBe("dark");
    expect(dom.window.localStorage.getItem("pvt-theme")).toBeNull();
  });
});

describe("gallery", () => {
  const cards = (document: Document) => [...document.querySelectorAll(".ex-card")];

  it("shows every example once, grouped by topic", async () => {
    const { document } = (await open("examples/index.html")).window;
    expect(cards(document)).toHaveLength(27);
    expect(document.querySelectorAll(".group-title").length).toBeGreaterThanOrEqual(7);
  });

  it("filters by search text", async () => {
    const { document, Event } = (await open("examples/index.html")).window;
    const search = document.querySelector<HTMLInputElement>(".search") as HTMLInputElement;
    search.value = "treemap";
    search.dispatchEvent(new Event("input"));
    expect(cards(document).map((c) => text(c.querySelector("h3")))).toEqual(["D3 treemap"]);
    search.value = "zzzz";
    search.dispatchEvent(new Event("input"));
    expect(cards(document)).toHaveLength(0);
    expect(text(document.querySelector(".empty"))).toContain("No examples match");
  });

  it("filters by topic", async () => {
    const { document } = (await open("examples/index.html")).window;
    const chip = [...document.querySelectorAll<HTMLButtonElement>("button.chip")].find(
      (b) => text(b) === "Localisation",
    );
    chip?.click();
    expect(chip?.getAttribute("aria-pressed")).toBe("true");
    expect(cards(document).map((c) => text(c.querySelector("h3")))).toEqual(["French interface"]);
  });

  it("links each card to its page", async () => {
    const { document } = (await open("examples/index.html")).window;
    const hrefs = cards(document).map((c) => c.getAttribute("href"));
    expect(hrefs).toContain("http://localhost/examples/simple_ui.html");
  });
});

describe("landing page", () => {
  it("shows the featured examples", async () => {
    const { document } = (await open("index.html")).window;
    const titles = [...document.querySelectorAll("#featured .ex-card h3")].map(text);
    expect(titles).toContain("Pivot viewer");
    expect(titles.length).toBeGreaterThanOrEqual(4);
  });

  it("has copy buttons on its code snippets", async () => {
    const { document } = (await open("index.html")).window;
    expect(document.querySelectorAll(".copy-wrap .btn").length).toBeGreaterThanOrEqual(5);
  });
});
