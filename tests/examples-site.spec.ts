import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";
import { describe, expect, it } from "vitest";

const root = join(__dirname, "..");
const examplesDir = join(root, "examples");

interface Example {
  id: string;
  title: string;
  summary: string;
  category: string;
  uses?: string[];
  thumbFrom?: string;
  surface?: string;
}
interface Site {
  categories: { id: string; name: string; blurb: string }[];
  examples: Example[];
}

const sandbox: { window: { PIVOT_SITE?: Site } } = { window: {} };
vm.runInNewContext(readFileSync(join(examplesDir, "assets/examples.js"), "utf8"), sandbox);
const site = sandbox.window.PIVOT_SITE as Site;
const page = (id: string) => readFileSync(join(examplesDir, `${id}.html`), "utf8");

describe("examples site", () => {
  it("lists every example page, and only pages that exist", () => {
    const files = readdirSync(examplesDir)
      .filter((f) => f.endsWith(".html") && f !== "index.html")
      .map((f) => f.replace(/\.html$/, ""))
      .sort();
    expect(site.examples.map((e) => e.id).sort()).toEqual(files);
  });

  it("has unique ids, known categories and complete text", () => {
    const ids = site.examples.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    const categories = site.categories.map((c) => c.id);
    for (const e of site.examples) {
      expect(categories, e.id).toContain(e.category);
      expect(e.title.length, e.id).toBeGreaterThan(3);
      expect(e.summary.length, e.id).toBeGreaterThan(20);
      expect(`${e.title} ${e.summary}`, e.id).not.toContain("\u2014");
    }
  });

  it("has a thumbnail for every example, and thumbFrom points at one that has its own", () => {
    for (const e of site.examples) {
      if (e.thumbFrom) {
        const source = site.examples.find((x) => x.id === e.thumbFrom);
        expect(source, `${e.id} thumbFrom`).toBeDefined();
        expect(source?.thumbFrom, `${e.id} thumbFrom chain`).toBeUndefined();
      }
      const shown = e.thumbFrom ?? e.id;
      expect(existsSync(join(examplesDir, "assets/thumbs", `${shown}.png`)), `${shown}.png`).toBe(
        true,
      );
    }
  });

  it("gives every example page the shared design, in the right order", () => {
    for (const e of site.examples.filter((x) => x.id !== "viewer")) {
      const html = page(e.id);
      expect(html, e.id).toContain(`<title>${e.title} | PivotTableXP examples</title>`);
      expect(html.indexOf("assets/examples.js"), e.id).toBeGreaterThan(-1);
      // the page script goes before jQuery, so it builds the page before the demo starts
      expect(html.indexOf("assets/site.js"), e.id).toBeLessThan(html.indexOf("jquery.min.js"));
      expect(html, e.id).toContain('src="../dist/pivottablexp.js"');
    }
  });

  it("gives every example the modern look as an external stylesheet, after pivottablexp.css", () => {
    const pages = [
      ...site.examples.map((e) => page(e.id)),
      readFileSync(join(root, "index.html"), "utf8"),
    ];
    for (const html of pages) {
      const core = html.search(/href="(\.\.\/)?dist\/pivottablexp\.css"/);
      const modern = html.search(/href="(\.\.\/)?dist\/pivottablexp\.modern\.css"/);
      expect(core).toBeGreaterThan(-1);
      expect(modern).toBeGreaterThan(core);
      expect(html).not.toMatch(/<style[^>]*>[^<]*pvt(Axis|Attr|Filter|Table|Ui)/); // no widget styles embedded in a page
    }
  });

  it("keeps the widget's look out of the site stylesheet, where it belongs in pivottablexp.modern.css", () => {
    const css = readFileSync(join(examplesDir, "assets/site.css"), "utf8");
    expect(css).not.toMatch(/pvt(Axis|Attr|Filter|Table|Ui|Vals|Total|Triangle)/);
    expect(css).not.toMatch(/\.c3[-\s]/);
  });

  it("keeps the viewer example standalone, because it saves copies of itself", () => {
    expect(page("viewer")).not.toContain("assets/site.js");
  });

  it("loads no tracking and no scripts from the old upstream hosting", () => {
    const pages = [
      ...site.examples.map((e) => page(e.id)),
      readFileSync(join(root, "index.html"), "utf8"),
    ];
    for (const html of pages) {
      expect(html).not.toMatch(/google-analytics|UA-\d+/);
      expect(html).not.toContain("pivottable.js.org");
      expect(html).not.toContain("show_code.js");
    }
  });

  it("only needs what the Pages workflow publishes: index.html, examples and dist", () => {
    // every file a page loads by a relative address must exist, and live in a published place
    const pages = [
      "index.html",
      "examples/index.html",
      ...site.examples.map((e) => `examples/${e.id}.html`),
    ];
    const stray: string[] = [];
    for (const file of pages) {
      const html = readFileSync(join(root, file), "utf8");
      for (const [, , address] of html.matchAll(/\b(src|href)="([^"#?]+)[^"]*"/g)) {
        if (/^([a-z]+:|\/\/|mailto:)/i.test(address)) continue;
        const target = join(root, file, "..", address);
        const relative = target.slice(root.length + 1);
        const published = relative === "index.html" || /^(examples|dist)(\/|$)/.test(relative);
        if (!published || !existsSync(target)) stray.push(`${file} -> ${address}`);
      }
    }
    expect(stray).toEqual([]);

    const workflow = readFileSync(join(root, ".github/workflows/ci.yml"), "utf8");
    expect(workflow).toContain("cp index.html .nojekyll _site/");
    expect(workflow).toContain("cp -R examples dist _site/");
    expect(workflow).toContain("needs: check");
  });

  describe("favicon", () => {
    // every page of the site: the landing page, the gallery and each example
    const pages = [
      "index.html",
      ...readdirSync(examplesDir)
        .filter((f) => f.endsWith(".html"))
        .map((f) => `examples/${f}`),
    ];
    const source = readFileSync(join(examplesDir, "assets/favicon.svg"), "utf8").trim();
    const expected = `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,${encodeURIComponent(source)}">`;
    const iconsOf = (html: string) =>
      html.match(/<link[^>]*\brel="(?:shortcut )?icon"[^>]*>/g) ?? [];

    it("covers every page there is", () => {
      expect(pages).toHaveLength(site.examples.length + 2); // the examples, the gallery and the landing page
    });

    it("is embedded in the head of every page, once, and is the one in assets/favicon.svg", () => {
      for (const file of pages) {
        const html = readFileSync(join(root, file), "utf8");
        expect(iconsOf(html), `${file}: run node scripts/examples-site.mjs favicon`).toEqual([
          expected,
        ]);
        const head = html.slice(html.indexOf("<head>"), html.indexOf("</head>"));
        expect(head, file).toContain(expected);
      }
    });

    it("is a data address, so it needs no file, no request and survives a saved copy of the page", () => {
      expect(expected).not.toMatch(/href="(?!data:)/);
      expect(expected).not.toContain('"/');
    });

    it("is a small, plain SVG with a square viewBox and nothing that could run", () => {
      expect(source.startsWith("<svg")).toBe(true);
      expect(source).toContain('xmlns="http://www.w3.org/2000/svg"');
      expect(source).toMatch(/viewBox="0 0 (\d+) \1"/);
      expect(source.length).toBeLessThan(2000);
      expect(source).not.toMatch(/<script|<style|on\w+=|href=|<image|<foreignObject/i);
    });

    it("uses the logo colours of the site header", () => {
      const siteJs = readFileSync(join(examplesDir, "assets/site.js"), "utf8");
      for (const colour of ["#5b52f0", "#c026d3"]) {
        expect(siteJs).toContain(colour);
        expect(source).toContain(colour);
      }
    });
  });

  it("has the landing page and the gallery", () => {
    expect(readFileSync(join(root, "index.html"), "utf8")).toContain('data-page="landing"');
    expect(readFileSync(join(examplesDir, "index.html"), "utf8")).toContain('data-page="gallery"');
    expect(existsSync(join(root, ".nojekyll"))).toBe(true);
  });
});
