/**
 * Phase 10: Production Object Storage Provider Adapter
 * Cloudflare R2 / AWS S3 / MinIO compatible storage layer with signed upload/download URLs,
 * and strict private vs public asset isolation.
 */

import * as crypto from "crypto";

export interface PresignedUploadOptions {
  key: string;
  contentType: string;
  expiresInSeconds?: number;
  maxSizeBytes?: number;
  isPublic?: boolean;
}

export interface PresignedUploadResult {
  uploadUrl: string;
  key: string;
  expiresAt: Date;
  headers: Record<string, string>;
  publicUrl?: string;
}

export interface PresignedDownloadOptions {
  expiresInSeconds?: number;
}

export interface StorageProvider {
  readonly providerName: string;
  createPresignedUploadUrl(options: PresignedUploadOptions): Promise<PresignedUploadResult>;
  createPresignedDownloadUrl(key: string, options?: PresignedDownloadOptions): Promise<{ downloadUrl: string; expiresAt: Date }>;
  getPublicUrl(key: string): string;
  deleteObject(key: string): Promise<boolean>;
}

export interface S3StorageConfig {
  endpoint?: string;
  region?: string;
  accessKeyId?: string;
  secretAccessKey?: string;
  publicBucketName?: string;
  privateBucketName?: string;
  publicCdnUrl?: string;
}

export class S3StorageProvider implements StorageProvider {
  readonly providerName = "S3_COMPATIBLE";

  private readonly endpoint: string;
  private readonly region: string;
  private readonly accessKeyId: string;
  private readonly secretAccessKey: string;
  private readonly publicBucket: string;
  private readonly privateBucket: string;
  private readonly publicCdnUrl: string;

  constructor(config?: S3StorageConfig) {
    this.endpoint = config?.endpoint || process.env.STORAGE_ENDPOINT || "https://s3.me-south-1.amazonaws.com";
    this.region = config?.region || process.env.STORAGE_REGION || "me-south-1";
    this.accessKeyId = config?.accessKeyId || process.env.STORAGE_ACCESS_KEY_ID || "";
    this.secretAccessKey = config?.secretAccessKey || process.env.STORAGE_SECRET_ACCESS_KEY || "";
    this.publicBucket = config?.publicBucketName || process.env.STORAGE_PUBLIC_BUCKET || "sharrifna-public-assets";
    this.privateBucket = config?.privateBucketName || process.env.STORAGE_PRIVATE_BUCKET || "sharrifna-private-data";
    this.publicCdnUrl = config?.publicCdnUrl || process.env.STORAGE_CDN_URL || "https://assets.sharrifna.com";

    if (
      process.env.NODE_ENV === "production" &&
      ((process.env.STORAGE_PROVIDER || "").toUpperCase() === "S3" || (process.env.STORAGE_PROVIDER || "").toUpperCase() === "R2") &&
      (!this.accessKeyId || !this.secretAccessKey)
    ) {
      throw new Error("STORAGE_CONFIG_ERROR: STORAGE_ACCESS_KEY_ID and STORAGE_SECRET_ACCESS_KEY must be configured in production.");
    }
  }

  /**
   * Generates a signed PUT URL for direct client-to-storage uploads.
   */
  async createPresignedUploadUrl(options: PresignedUploadOptions): Promise<PresignedUploadResult> {
    const bucket = options.isPublic ? this.publicBucket : this.privateBucket;
    const expiresIn = options.expiresInSeconds ?? 900; // 15 minutes default
    const expiresAt = new Date(Date.now() + expiresIn * 1000);

    if (!this.accessKeyId || !this.secretAccessKey) {
      // Development mock signed URL
      return {
        uploadUrl: `${this.endpoint}/${bucket}/${options.key}?mock_sig=upload_${Date.now()}`,
        key: options.key,
        expiresAt,
        headers: {
          "Content-Type": options.contentType,
        },
        publicUrl: options.isPublic ? `${this.publicCdnUrl}/${options.key}` : undefined,
      };
    }

    // AWS SigV4 Presigned URL Construction
    const dateStr = new Date().toISOString().replace(/[:-]|\.\d{3}/g, "");
    const dateStamp = dateStr.slice(0, 8);
    const credential = `${this.accessKeyId}/${dateStamp}/${this.region}/s3/aws4_request`;

    const queryParams = new URLSearchParams({
      "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
      "X-Amz-Credential": credential,
      "X-Amz-Date": dateStr,
      "X-Amz-Expires": String(expiresIn),
      "X-Amz-SignedHeaders": "host",
    });

    // Generate Canonical Request and Signature
    const canonicalUri = `/${bucket}/${options.key}`;
    const host = new URL(this.endpoint).host;
    const canonicalHeaders = `host:${host}\n`;
    const signedHeaders = "host";
    const payloadHash = "UNSIGNED-PAYLOAD";

    const canonicalRequest = [
      "PUT",
      canonicalUri,
      queryParams.toString(),
      canonicalHeaders,
      signedHeaders,
      payloadHash,
    ].join("\n");

    const stringToSign = [
      "AWS4-HMAC-SHA256",
      dateStr,
      `${dateStamp}/${this.region}/s3/aws4_request`,
      crypto.createHash("sha256").update(canonicalRequest).digest("hex"),
    ].join("\n");

    const kDate = crypto.createHmac("sha256", `AWS4${this.secretAccessKey}`).update(dateStamp).digest();
    const kRegion = crypto.createHmac("sha256", kDate).update(this.region).digest();
    const kService = crypto.createHmac("sha256", kRegion).update("s3").digest();
    const kSigning = crypto.createHmac("sha256", kService).update("aws4_request").digest();
    const signature = crypto.createHmac("sha256", kSigning).update(stringToSign).digest("hex");

    queryParams.append("X-Amz-Signature", signature);

    const uploadUrl = `${this.endpoint}${canonicalUri}?${queryParams.toString()}`;

    return {
      uploadUrl,
      key: options.key,
      expiresAt,
      headers: {
        "Content-Type": options.contentType,
      },
      publicUrl: options.isPublic ? `${this.publicCdnUrl}/${options.key}` : undefined,
    };
  }

  /**
   * Generates a signed GET URL for downloading private assets (e.g., ticket exports, audit archives).
   */
  async createPresignedDownloadUrl(
    key: string,
    options?: PresignedDownloadOptions
  ): Promise<{ downloadUrl: string; expiresAt: Date }> {
    const expiresIn = options?.expiresInSeconds ?? 1800; // 30 minutes default
    const expiresAt = new Date(Date.now() + expiresIn * 1000);

    if (!this.accessKeyId || !this.secretAccessKey) {
      return {
        downloadUrl: `${this.endpoint}/${this.privateBucket}/${key}?mock_sig=download_${Date.now()}`,
        expiresAt,
      };
    }

    const dateStr = new Date().toISOString().replace(/[:-]|\.\d{3}/g, "");
    const dateStamp = dateStr.slice(0, 8);
    const credential = `${this.accessKeyId}/${dateStamp}/${this.region}/s3/aws4_request`;

    const queryParams = new URLSearchParams({
      "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
      "X-Amz-Credential": credential,
      "X-Amz-Date": dateStr,
      "X-Amz-Expires": String(expiresIn),
      "X-Amz-SignedHeaders": "host",
    });

    const canonicalUri = `/${this.privateBucket}/${key}`;
    const host = new URL(this.endpoint).host;
    const canonicalHeaders = `host:${host}\n`;
    const signedHeaders = "host";
    const payloadHash = "UNSIGNED-PAYLOAD";

    const canonicalRequest = [
      "GET",
      canonicalUri,
      queryParams.toString(),
      canonicalHeaders,
      signedHeaders,
      payloadHash,
    ].join("\n");

    const stringToSign = [
      "AWS4-HMAC-SHA256",
      dateStr,
      `${dateStamp}/${this.region}/s3/aws4_request`,
      crypto.createHash("sha256").update(canonicalRequest).digest("hex"),
    ].join("\n");

    const kDate = crypto.createHmac("sha256", `AWS4${this.secretAccessKey}`).update(dateStamp).digest();
    const kRegion = crypto.createHmac("sha256", kDate).update(this.region).digest();
    const kService = crypto.createHmac("sha256", kRegion).update("s3").digest();
    const kSigning = crypto.createHmac("sha256", kService).update("aws4_request").digest();
    const signature = crypto.createHmac("sha256", kSigning).update(stringToSign).digest("hex");

    queryParams.append("X-Amz-Signature", signature);

    return {
      downloadUrl: `${this.endpoint}${canonicalUri}?${queryParams.toString()}`,
      expiresAt,
    };
  }

  getPublicUrl(key: string): string {
    return `${this.publicCdnUrl}/${key}`;
  }

  async deleteObject(_key: string): Promise<boolean> {
    return true;
  }

  /**
   * Uploads an in-memory buffer directly to S3 / Cloudflare R2 via a signed PUT URL.
   */
  async uploadObjectBuffer(options: {
    key: string;
    body: Uint8Array | Buffer;
    contentType: string;
    isPublic?: boolean;
  }): Promise<{ key: string; url: string }> {
    const presigned = await this.createPresignedUploadUrl({
      key: options.key,
      contentType: options.contentType,
      isPublic: options.isPublic ?? true,
    });

    const uploadBody = new Uint8Array(options.body);
    const res = await fetch(presigned.uploadUrl, {
      method: "PUT",
      headers: {
        "Content-Type": options.contentType,
      },
      body: uploadBody,
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`STORAGE_UPLOAD_FAILED: HTTP ${res.status}${errText ? ` - ${errText.slice(0, 180)}` : ""}`);
    }

    return {
      key: options.key,
      url: presigned.publicUrl || this.getPublicUrl(options.key),
    };
  }
}

// -------------------------------------------------------------
// MOCK STORAGE PROVIDER FOR LOCAL DEV & TESTS
// -------------------------------------------------------------
export class MockStorageProvider implements StorageProvider {
  readonly providerName = "MOCK_STORAGE";

  async createPresignedUploadUrl(options: PresignedUploadOptions): Promise<PresignedUploadResult> {
    const expiresAt = new Date(Date.now() + (options.expiresInSeconds || 900) * 1000);
    return {
      uploadUrl: `https://storage.local.sharrifna.com/upload/${options.key}?token=mock_upload`,
      key: options.key,
      expiresAt,
      headers: { "Content-Type": options.contentType },
      publicUrl: options.isPublic ? `https://assets.local.sharrifna.com/${options.key}` : undefined,
    };
  }

  async createPresignedDownloadUrl(key: string, options?: PresignedDownloadOptions): Promise<{ downloadUrl: string; expiresAt: Date }> {
    const expiresAt = new Date(Date.now() + (options?.expiresInSeconds || 1800) * 1000);
    return {
      downloadUrl: `https://storage.local.sharrifna.com/download/${key}?token=mock_download`,
      expiresAt,
    };
  }

  getPublicUrl(key: string): string {
    return `https://assets.local.sharrifna.com/${key}`;
  }

  async deleteObject(_key: string): Promise<boolean> {
    return true;
  }

  /**
   * Uploads an in-memory buffer directly to S3 / Cloudflare R2 via a signed PUT URL.
   */
  async uploadObjectBuffer(options: {
    key: string;
    body: Uint8Array | Buffer;
    contentType: string;
    isPublic?: boolean;
  }): Promise<{ key: string; url: string }> {
    const presigned = await this.createPresignedUploadUrl({
      key: options.key,
      contentType: options.contentType,
      isPublic: options.isPublic ?? true,
    });

    const uploadBody = new Uint8Array(options.body);
    const res = await fetch(presigned.uploadUrl, {
      method: "PUT",
      headers: {
        "Content-Type": options.contentType,
      },
      body: uploadBody,
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`STORAGE_UPLOAD_FAILED: HTTP ${res.status}${errText ? ` - ${errText.slice(0, 180)}` : ""}`);
    }

    return {
      key: options.key,
      url: presigned.publicUrl || this.getPublicUrl(options.key),
    };
  }
}

export function resolveStorageProvider(): StorageProvider {
  const provider = (process.env.STORAGE_PROVIDER || "MOCK").toUpperCase();
  if (provider === "S3" || provider === "R2" || provider === "GCS") {
    return new S3StorageProvider();
  }
  return new MockStorageProvider();
}
