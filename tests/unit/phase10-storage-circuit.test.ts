import { describe, it, expect, vi } from "vitest";
import {
  S3StorageProvider,
  MockStorageProvider,
  CircuitBreaker,
  executeWithRetry,
} from "@sharrifna/shared";

describe("Phase 10: Storage Layer & Circuit Breaker Resilience", () => {
  describe("Object Storage Provider", () => {
    it("generates presigned upload URL with SigV4 headers in mock/dev mode", async () => {
      const storage = new S3StorageProvider({
        publicBucketName: "sharrifna-public",
        privateBucketName: "sharrifna-private",
      });

      const uploadResult = await storage.createPresignedUploadUrl({
        key: "templates/luxury_gold.jpg",
        contentType: "image/jpeg",
        isPublic: true,
      });

      expect(uploadResult.uploadUrl).toBeDefined();
      expect(uploadResult.key).toBe("templates/luxury_gold.jpg");
      expect(uploadResult.publicUrl).toBe("https://assets.sharrifna.com/templates/luxury_gold.jpg");
      expect(uploadResult.headers["Content-Type"]).toBe("image/jpeg");
    });

    it("isolates private assets into private bucket without public url", async () => {
      const storage = new S3StorageProvider({
        publicBucketName: "sharrifna-public",
        privateBucketName: "sharrifna-private",
      });

      const privateUpload = await storage.createPresignedUploadUrl({
        key: "exports/attendee_manifest_evt123.csv",
        contentType: "text/csv",
        isPublic: false,
      });

      expect(privateUpload.uploadUrl).toContain("sharrifna-private");
      expect(privateUpload.publicUrl).toBeUndefined();
    });

    it("generates presigned download URL for private exports", async () => {
      const storage = new S3StorageProvider();
      const download = await storage.createPresignedDownloadUrl("reports/vat_q1_2026.pdf", {
        expiresInSeconds: 600,
      });

      expect(download.downloadUrl).toBeDefined();
      expect(download.expiresAt.getTime()).toBeGreaterThan(Date.now());
    });

    it("works reliably with MockStorageProvider in CI test runs", async () => {
      const mockStorage = new MockStorageProvider();
      const upload = await mockStorage.createPresignedUploadUrl({
        key: "test.png",
        contentType: "image/png",
        isPublic: true,
      });

      expect(upload.uploadUrl).toContain("local.sharrifna.com");
      expect(upload.publicUrl).toBe("https://assets.local.sharrifna.com/test.png");
    });
  });

  describe("Circuit Breaker Engine", () => {
    it("starts in CLOSED state and executes operations normally", async () => {
      const breaker = new CircuitBreaker({ name: "TestGateway", failureThreshold: 3 });
      expect(breaker.getState()).toBe("CLOSED");

      const result = await breaker.execute(async () => "success_payload");
      expect(result).toBe("success_payload");
      expect(breaker.getState()).toBe("CLOSED");
    });

    it("trips to OPEN state when consecutive failures exceed threshold", async () => {
      const breaker = new CircuitBreaker({
        name: "TestTripper",
        failureThreshold: 3,
        cooldownPeriodMs: 50,
      });

      const failingOp = async () => {
        throw new Error("Connection timed out 504");
      };

      // 1st failure
      await expect(breaker.execute(failingOp)).rejects.toThrow("Connection timed out 504");
      expect(breaker.getState()).toBe("CLOSED");

      // 2nd failure
      await expect(breaker.execute(failingOp)).rejects.toThrow("Connection timed out 504");
      expect(breaker.getState()).toBe("CLOSED");

      // 3rd failure -> trips OPEN
      await expect(breaker.execute(failingOp)).rejects.toThrow("Connection timed out 504");
      expect(breaker.getState()).toBe("OPEN");

      // 4th call while OPEN fails fast without executing the operation
      const mockAction = vi.fn();
      await expect(breaker.execute(mockAction)).rejects.toThrow("CIRCUIT_BREAKER_OPEN");
      expect(mockAction).not.toHaveBeenCalled();
    });

    it("uses fallback when circuit is OPEN", async () => {
      const breaker = new CircuitBreaker({
        name: "TestWithFallback",
        failureThreshold: 1,
        cooldownPeriodMs: 1000,
      });

      // Trip the breaker
      await expect(breaker.execute(async () => { throw new Error("Down"); })).rejects.toThrow("Down");
      expect(breaker.getState()).toBe("OPEN");

      // Now call with fallback
      const result = await breaker.execute(
        async () => "primary_value",
        async () => "fallback_value"
      );

      expect(result).toBe("fallback_value");
    });

    it("transitions to HALF_OPEN after cooldown and recovers to CLOSED upon successful probes", async () => {
      const breaker = new CircuitBreaker({
        name: "TestRecovery",
        failureThreshold: 2,
        cooldownPeriodMs: 20, // 20ms cooldown for fast test
        successThreshold: 2,
      });

      // Trip breaker
      await expect(breaker.execute(async () => { throw new Error("Err"); })).rejects.toThrow();
      await expect(breaker.execute(async () => { throw new Error("Err"); })).rejects.toThrow();
      expect(breaker.getState()).toBe("OPEN");

      // Wait for cooldown period
      await new Promise((r) => setTimeout(r, 30));

      // Should now be HALF_OPEN
      expect(breaker.getState()).toBe("HALF_OPEN");

      // 1st probe success
      await breaker.execute(async () => "probe_1");
      expect(breaker.getState()).toBe("HALF_OPEN");

      // 2nd probe success -> closes circuit
      await breaker.execute(async () => "probe_2");
      expect(breaker.getState()).toBe("CLOSED");
    });
  });

  describe("Exponential Backoff Retry Engine", () => {
    it("successfully returns on initial try without retry delay", async () => {
      const fn = vi.fn().mockResolvedValue("immediate_success");
      const result = await executeWithRetry(fn, { maxRetries: 3, initialDelayMs: 10 });

      expect(result).toBe("immediate_success");
      expect(fn).toHaveBeenCalledTimes(1);
    });

    it("retries on temporary failure and succeeds on subsequent try", async () => {
      let callCount = 0;
      const fn = vi.fn().mockImplementation(async () => {
        callCount++;
        if (callCount < 3) {
          throw new Error("HTTP 429 Too Many Requests");
        }
        return "eventual_success";
      });

      const result = await executeWithRetry(fn, {
        maxRetries: 3,
        initialDelayMs: 10,
        backoffFactor: 1.5,
      });

      expect(result).toBe("eventual_success");
      expect(fn).toHaveBeenCalledTimes(3);
    });

    it("exhausts max retries and throws the last error", async () => {
      const fn = vi.fn().mockRejectedValue(new Error("Persistent Network Drop"));

      await expect(
        executeWithRetry(fn, { maxRetries: 2, initialDelayMs: 10 })
      ).rejects.toThrow("Persistent Network Drop");

      expect(fn).toHaveBeenCalledTimes(3); // 1 initial + 2 retries
    });
  });
});
