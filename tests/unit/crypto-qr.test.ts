import { describe, it, expect } from "vitest";
import {
  generateSecureToken,
  hashToken,
  signHmacSha256,
  verifyHmacSha256,
  verifyTokenFormat,
  hashPassword,
  verifyPassword,
} from "@sharrifna/auth";

describe("Cryptographic QR & Security Primitives", () => {
  it("generates opaque random tokens with high entropy (non-sequential)", () => {
    const token1 = generateSecureToken();
    const token2 = generateSecureToken();

    expect(token1).not.toBe(token2);
    expect(token1.length).toBeGreaterThanOrEqual(64); // 32 bytes hex = 64 chars
    expect(verifyTokenFormat(token1)).toBe(true);
  });

  it("validates token format and rejects malformed/short tokens", () => {
    expect(verifyTokenFormat("short")).toBe(false);
    expect(verifyTokenFormat("")).toBe(false);
    expect(verifyTokenFormat("invalid token with spaces!#$")).toBe(false);
  });

  it("computes deterministic SHA-256 hashes", () => {
    const token = "secure-random-token-sample-1234567890";
    const hash1 = hashToken(token);
    const hash2 = hashToken(token);

    expect(hash1).toBe(hash2);
    expect(hash1.length).toBe(64);
  });

  it("signs and verifies HMAC-SHA256 signatures for QR passes", () => {
    const secret = "event-private-rotating-secret-key-32chars";
    const payload = JSON.stringify({
      tid: "tkt_sample_123",
      eid: "evt_sample_456",
      nonce: "random_nonce_abc",
      iat: 1775898000,
    });

    const signature = signHmacSha256(payload, secret);
    expect(verifyHmacSha256(payload, signature, secret)).toBe(true);

    // Tampered payload must fail verification
    const tamperedPayload = JSON.stringify({
      tid: "tkt_sample_123",
      eid: "evt_sample_456_TAMPERED",
      nonce: "random_nonce_abc",
      iat: 1775898000,
    });
    expect(verifyHmacSha256(tamperedPayload, signature, secret)).toBe(false);

    // Wrong secret must fail verification
    expect(verifyHmacSha256(payload, signature, "wrong-secret-key")).toBe(false);
  });

  it("safely hashes and verifies passwords using bcrypt", async () => {
    const password = "SuperSecretPassword123!";
    const hash = await hashPassword(password);

    expect(hash).not.toBe(password);
    expect(await verifyPassword(password, hash)).toBe(true);
    expect(await verifyPassword("WrongPassword", hash)).toBe(false);
  });
});
