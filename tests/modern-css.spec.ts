import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { transform } from "lightningcss";
import { describe, expect, it } from "vitest";

/*
 * pivottablexp.modern.css is an optional stylesheet, and the promise to the apps that do not include it
 * (and the ones that do) is that it only ever touches PivotTable's own elements. These tests read
 * the stylesheet the way a browser does and fail if a rule could match anything else.
 */

const root = join(__dirname, "..");
const source = readFileSync(join(root, "src/css/pivottablexp.modern.css"), "utf8");

interface Rule {
  selectors: string[];
  declarations: string[];
}

/** Every style rule with its selectors, with the nesting flattened so each rule stands alone */
function rulesOf(css: string): Rule[] {
  // first pass: compile the nesting away (a target older than nesting does that)
  const flat = transform({
    filename: "pivottablexp.modern.css",
    code: Buffer.from(css),
    targets: { chrome: 100 << 16 },
  }).code;
  // second pass: read the flat rules
  const rules: Rule[] = [];
  transform({
    filename: "flat.css",
    code: flat,
    visitor: {
      Rule: {
        style(rule) {
          const value = rule.value as unknown as {
            selectors: unknown[];
            declarations?: { declarations?: { property: string; value?: { name?: string } }[] };
          };
          rules.push({
            selectors: value.selectors.map((s) => JSON.stringify(s)),
            declarations: (value.declarations?.declarations ?? []).map((d) =>
              d.property === "custom" ? (d.value?.name ?? "") : d.property,
            ),
          });
        },
      },
    },
  });
  return rules;
}

const ownsPivotTable = (selector: string) =>
  /"type":"class","name":"(pvt|ui-sortable)/.test(selector) ||
  /"name":"data-pvt-theme"/.test(selector);

/** The selectors that could match something that is not a PivotTable element */
function strangersIn(rules: Rule[]): string[] {
  const strangers: string[] = [];
  for (const rule of rules) {
    for (const selector of rule.selectors) {
      if (ownsPivotTable(selector)) continue;
      // the one exception: :root may hold design tokens, and nothing else
      const isRoot = /"kind":"root"/.test(selector);
      const onlyTokens =
        rule.declarations.length > 0 && rule.declarations.every((d) => d.startsWith("--pvt-"));
      if (isRoot && onlyTokens) continue;
      strangers.push(selector.slice(0, 120));
    }
  }
  return strangers;
}

const rules = rulesOf(source);

describe("pivottablexp.modern.css", () => {
  it("has rules", () => {
    expect(rules.length).toBeGreaterThan(50);
  });

  it("only styles PivotTable elements, never the rest of the page", () => {
    expect(strangersIn(rules)).toEqual([]);
  });

  it("would notice a rule that leaks", () => {
    const leaky = rulesOf(`
      :root { --pvt-ok: 1; }
      .pvtUi { color: red; }
      .pvtUi button { color: red; }
      button { color: red; }
      :root { color: red; }
      .card .pvtUi { color: red; }
      body.pvtViewerPage > p { color: red; }
      a { color: red; }
    `);
    // only the plain element rules and the :root rule with a real property leak
    expect(strangersIn(leaky)).toHaveLength(3);
  });

  it("defines every token that it uses", () => {
    const used = new Set([...source.matchAll(/var\(--pvt-([a-z0-9-]+)/g)].map((m) => m[1]));
    const defined = new Set([...source.matchAll(/--pvt-([a-z0-9-]+)\s*:/g)].map((m) => m[1]));
    expect([...used].filter((name) => !defined.has(name))).toEqual([]);
  });

  it("applies only where light-dark() works, so older browsers keep pivottablexp.css", () => {
    const body = source.replace(/\/\*[\s\S]*?\*\//g, "").trim();
    expect(body.startsWith("@supports (color: light-dark(")).toBe(true);
    expect(body.endsWith("}")).toBe(true);
  });

  it("can be forced to a theme, and does not set one on the page by itself", () => {
    expect(source).toContain('[data-pvt-theme="dark"]');
    expect(source).toContain('[data-pvt-theme="light"]');
    // color-scheme only ever goes on a PivotTable element or on an element that asks for a theme
    for (const rule of rules.filter((r) => r.declarations.includes("color-scheme"))) {
      expect(rule.selectors.every(ownsPivotTable), rule.selectors.join()).toBe(true);
    }
  });

  it("is copied to dist by the build, unchanged", () => {
    const built = join(root, "dist/pivottablexp.modern.css");
    expect(existsSync(built)).toBe(true);
    expect(readFileSync(built, "utf8")).toBe(source);
    expect(existsSync(join(root, "dist/pivottablexp.modern.min.css"))).toBe(true);
  });
});
