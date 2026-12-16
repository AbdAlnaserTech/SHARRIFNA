import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, vi } from "vitest";

const cookieMap = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => {
      const val = cookieMap.get(name);
      return val !== undefined ? { name, value: val } : undefined;
    },
  }),
}));

vi.mock("@sharrifna/database", async () => {
  const actual = await vi.importActual<typeof import("@sharrifna/database")>(
    "@sharrifna/database"
  );
  return {
    ...actual,
    getSession: (token: string) =>
      token === "valid_test_token"
        ? { userId: "usr_test_1", organizationId: "org_test_1", role: "OWNER" }
        : null,
  };
});

import { getAllowedOrigins, isTrustedHost } from "../../apps/web/src/middleware";
import { POST as uploadPost } from "../../apps/web/src/app/api/v1/uploads/route";

const ROOT_DIR = path.resolve(__dirname, "../..");

describe("Phase 46: Git Hygiene, Edge Middleware Purity & Vercel Serverless Readiness", () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
    cookieMap.clear();
  });

  it("1. Edge package entrypoint & middleware avoid Node-only crypto imports", () => {
    const edgeSrc = fs.readFileSync(
      path.join(ROOT_DIR, "packages/shared/src/edge.ts"),
      "utf8"
    );
    expect(edgeSrc).toContain("./rate-limit");
    expect(edgeSrc).toContain("./logger");
    expect(edgeSrc).not.toMatch(/from\s+["'](?:node:)?crypto["']/);
    expect(edgeSrc).not.toContain("./storage-provider");

    const middlewareSrc = fs.readFileSync(
      path.join(ROOT_DIR, "apps/web/src/middleware.ts"),
      "utf8"
    );
    expect(middlewareSrc).toContain('from "@sharrifna/shared/edge"');
    expect(middlewareSrc).not.toContain('from "@sharrifna/shared"');
  });

  it("2. Recognizes invailix.vercel.app and preview subdomains while blocking spoofed domains", () => {
    process.env.APP_ENV = "production";
    process.env.NODE_ENV = "production";

    const origins = getAllowedOrigins();
    expect(origins.has("https://invailix.vercel.app")).toBe(true);
    expect(origins.has("https://sharrifna.vercel.app")).toBe(true);

    expect(isTrustedHost("invailix.vercel.app")).toBe(true);
    expect(isTrustedHost("invailix-git-feature-demo.vercel.app")).toBe(true);
    expect(isTrustedHost("invailix.vercel.app.attacker.com")).toBe(false);
    expect(isTrustedHost("attacker-invailix.com")).toBe(false);
  });

  it("3. Upload API enforces auth & returns persistent inline PNG data URI on Vercel without EROFS crash", async () => {
    const unauthReq = new Request("http://localhost:3000/api/v1/uploads", { method: "POST" });
    const unauthRes = await uploadPost(unauthReq);
    expect(unauthRes.status).toBe(401);

    // Valid PNG magic header + minimal bytes on simulated Vercel serverless runtime
    process.env.VERCEL = "1";
    delete process.env.STORAGE_LOCAL_DIR;
    cookieMap.set("sharrifna_session", "valid_test_token");

    const pngBytes = new Uint8Array([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
      0x49, 0x48, 0x44, 0x52,
    ]);
    const form = new FormData();
    form.append("file", new File([pngBytes], "logo.png", { type: "image/png" }));

    const uploadReq = new Request("http://localhost:3000/api/v1/uploads", {
      method: "POST",
      body: form,
    });
    const uploadRes = await uploadPost(uploadReq);
    expect(uploadRes.status).toBe(201);
    const json = await uploadRes.json();
    expect(json.success).toBe(true);
    expect(json.data.storageMode).toBe("INLINE_SERVERLESS");
    expect(json.data.mimeType).toBe("image/png");
    expect(json.data.url).toMatch(/^data:image\/png;base64,/);
  });

  it("4. Repository contains complete documentation, postinstall hook, clean .gitignore, and zero real secrets in .env.example", () => {
    expect(fs.existsSync(path.join(ROOT_DIR, "README.md"))).toBe(true);
    const readme = fs.readFileSync(path.join(ROOT_DIR, "README.md"), "utf8");
    expect(readme).toContain("Root Directory");
    expect(readme).toContain("apps/web");
    expect(readme).toContain("DATABASE_URL");
    expect(readme).toContain("AUTH_SECRET");

    const rootPkg = JSON.parse(
      fs.readFileSync(path.join(ROOT_DIR, "package.json"), "utf8")
    );
    expect(rootPkg.scripts.postinstall).toBe("npm run db:generate");

    const gitignore = fs.readFileSync(path.join(ROOT_DIR, ".gitignore"), "utf8");
    expect(gitignore).toContain(".env");
    expect(gitignore).toContain(".demo-credentials.local.json");
    expect(gitignore).toContain("*.tsbuildinfo");

    const envExample = fs.readFileSync(path.join(ROOT_DIR, ".env.example"), "utf8");
    expect(envExample).not.toMatch(/AIza[0-9A-Za-z_-]{20,}/);
    expect(envExample).not.toMatch(/sk_live_[0-9A-Za-z]{20,}/);
    expect(envExample).toContain("DIRECT_URL=");
    expect(envExample).toContain("VAT_REGISTERED=");
  });
});
