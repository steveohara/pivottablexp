import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(__dirname, "..");
const read = (file: string) => readFileSync(join(root, file), "utf8");
const steeringFiles = readdirSync(join(root, ".kiro/steering"))
  .filter((f) => f.endsWith(".md"))
  .sort();

describe("agent instructions", () => {
  const agents = read("AGENTS.md");

  it("has steering files", () => {
    expect(steeringFiles.length).toBeGreaterThan(0);
  });

  it("lists every steering file in the table of AGENTS.md", () => {
    const listed = [...agents.matchAll(/^\| `\.kiro\/steering\/([^`]+)`/gm)]
      .map((m) => m[1])
      .sort();
    expect(listed).toEqual(steeringFiles);
  });

  it("imports every steering file in AGENTS.md", () => {
    const imported = [...agents.matchAll(/^@\.\/\.kiro\/steering\/(\S+)$/gm)]
      .map((m) => m[1])
      .sort();
    expect(imported).toEqual(steeringFiles);
  });

  it("points the other agent files at the steering folder and holds no rules of its own", () => {
    expect(read("CLAUDE.md")).toContain("@AGENTS.md");
    expect(read("GEMINI.md")).toContain("@./AGENTS.md");
    expect(read(".github/copilot-instructions.md")).toContain(".kiro/steering/");
    expect(JSON.parse(read("opencode.json")).instructions).toContain(".kiro/steering/*.md");
  });

  it("has no em dash in the files that were written for agents", () => {
    const files = [
      "AGENTS.md",
      "CLAUDE.md",
      "GEMINI.md",
      ".github/copilot-instructions.md",
      ...steeringFiles.map((f) => `.kiro/steering/${f}`),
    ];
    for (const file of files) {
      expect(read(file), file).not.toContain("\u2014");
    }
  });
});
