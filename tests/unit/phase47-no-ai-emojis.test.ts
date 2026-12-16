import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";

const ROOT_DIR = process.cwd();
const EMOJI_RE = /[\p{Extended_Pictographic}\u2600-\u27BF\uFE0F]/gu;
const SAFE_TYPOGRAPHY = new Set([
  "✓",
  "✕",
  "✗",
  "✔",
  "✖",
  "✦",
  "✧",
  "❖",
  "▶",
  "◄",
  "►",
  "★",
  "☆",
  "○",
  "▭",
  "⊔",
  "═",
  "⌸",
  "©",
  "®",
  "™",
  "↔",
  "→",
  "←",
  "↑",
  "↓",
  "•",
  "·",
  "—",
]);

function walkSourceFiles(dir: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      if (["node_modules", ".next", "dist", "coverage"].includes(ent.name)) continue;
      walkSourceFiles(full, out);
    } else if (/\.(ts|tsx|css)$/.test(ent.name)) {
      out.push(full);
    }
  }
  return out;
}

describe("Phase 47: Zero AI-style Unicode emojis across all application & shared package sources", () => {
  it("contains zero pictorial Unicode emojis in apps/ and packages/", () => {
    const violations: Array<{ file: string; emojis: string[] }> = [];

    for (const root of [path.join(ROOT_DIR, "apps"), path.join(ROOT_DIR, "packages")]) {
      for (const filePath of walkSourceFiles(root)) {
        const content = fs.readFileSync(filePath, "utf8");
        const matches = (content.match(EMOJI_RE) || []).filter((ch) => !SAFE_TYPOGRAPHY.has(ch));
        if (matches.length > 0) {
          violations.push({
            file: path.relative(ROOT_DIR, filePath).replace(/\\/g, "/"),
            emojis: [...new Set(matches)],
          });
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it("uses clean vector SVG icons on Admin Console & public navigation surfaces instead of emojis", () => {
    const adminSrc = fs.readFileSync(path.join(ROOT_DIR, "apps/web/src/app/admin/page.tsx"), "utf8");
    expect(adminSrc).toContain("BarChart3");
    expect(adminSrc).toContain("CalendarDays");
    expect(adminSrc).toContain("Building2");
    expect(adminSrc).toContain("ArrowUpRight");
    expect(adminSrc).not.toMatch(/📊|✨|🗓️|🏢|👥|💎|⚡|📈|⚙️|📥|🎁/);

    const navSrc = fs.readFileSync(path.join(ROOT_DIR, "apps/web/src/components/Navigation.tsx"), "utf8");
    expect(navSrc).not.toContain("<Sparkles");
  });
});
