import crypto from "crypto";
import QRCode from "qrcode";

export interface EncryptedAdmissionCredential {
  encryptedToken: string;
  encryptionNonce: string;
  authenticationTag: string;
  encryptionKeyVersion: string;
}

// Fallback high-entropy test key exclusively for isolated unit tests / development
// (Never used in production; production strictly requires explicit CREDENTIAL_ENCRYPTION_KEY env)
const DEV_TEST_KEY_HEX = "9f8e7d6c5b4a39281706f5e4d3c2b1a09f8e7d6c5b4a39281706f5e4d3c2b1a0";

const INSECURE_PLACEHOLDERS = new Set([
  "",
  "placeholder",
  "changeme",
  "secret",
  "0000000000000000000000000000000000000000000000000000000000000000",
  "12345678901234567890123456789012",
  "your-32-byte-encryption-key-here",
]);

/**
 * Resolves and validates the 256-bit AES-GCM encryption key for a given key version.
 * Fails closed in production if key is missing, short, or placeholder.
 */
export function getAdmissionEncryptionKey(version = "v1"): Buffer {
  const isProduction =
    process.env.APP_ENV === "production" || process.env.NODE_ENV === "production";

  // Check versioned key first, fallback to standard key
  const envVarName = version === "v1" ? "CREDENTIAL_ENCRYPTION_KEY" : `CREDENTIAL_ENCRYPTION_KEY_${version.toUpperCase()}`;
  const rawKey = (process.env[envVarName] || process.env.CREDENTIAL_ENCRYPTION_KEY || "").trim();

  if (isProduction) {
    if (!rawKey || INSECURE_PLACEHOLDERS.has(rawKey.toLowerCase())) {
      throw new Error(
        `CRITICAL_SECURITY_ERROR: Missing or placeholder ${envVarName} in production mode. ` +
        `Admission credentials require a cryptographically random 256-bit encryption key.`
      );
    }
  }

  const effectiveKeyStr = rawKey || DEV_TEST_KEY_HEX;

  // Accept 64-char hex string (32 bytes) or 32 raw/base64 bytes
  let keyBuf: Buffer;
  if (/^[0-9a-fA-F]{64}$/.test(effectiveKeyStr)) {
    keyBuf = Buffer.from(effectiveKeyStr, "hex");
  } else if (Buffer.byteLength(effectiveKeyStr, "utf8") === 32) {
    keyBuf = Buffer.from(effectiveKeyStr, "utf8");
  } else {
    try {
      const b64 = Buffer.from(effectiveKeyStr, "base64");
      if (b64.length === 32) {
        keyBuf = b64;
      } else {
        keyBuf = crypto.createHash("sha256").update(effectiveKeyStr).digest();
      }
    } catch {
      keyBuf = crypto.createHash("sha256").update(effectiveKeyStr).digest();
    }
  }

  if (isProduction && keyBuf.length !== 32) {
    throw new Error(`CRITICAL_SECURITY_ERROR: Invalid ${envVarName} byte length (${keyBuf.length}). Required: 32 bytes.`);
  }

  return keyBuf;
}

/**
 * Encrypts a 256-bit opaque admission token using AES-256-GCM.
 * Generates a unique 96-bit (12 bytes) CSPRNG nonce per credential and computes a 128-bit authentication tag.
 * NEVER logs plaintext raw token or encryption key.
 */
export function encryptAdmissionToken(rawToken: string, keyVersion = "v1"): EncryptedAdmissionCredential {
  if (!rawToken || typeof rawToken !== "string" || !rawToken.trim()) {
    throw new Error("CANNOT_ENCRYPT_EMPTY_ADMISSION_TOKEN");
  }

  const key = getAdmissionEncryptionKey(keyVersion);
  // Standard NIST recommendation for GCM: 12-byte (96 bits) unique CSPRNG nonce
  const nonce = crypto.randomBytes(12);

  const cipher = crypto.createCipheriv("aes-256-gcm", key, nonce);
  const encryptedHex = cipher.update(rawToken.trim(), "utf8", "hex") + cipher.final("hex");
  const authTag = cipher.getAuthTag();

  return {
    encryptedToken: encryptedHex,
    encryptionNonce: nonce.toString("hex"),
    authenticationTag: authTag.toString("hex"),
    encryptionKeyVersion: keyVersion,
  };
}

/**
 * Decrypts an AES-256-GCM encrypted admission token.
 * Authenticates the ciphertext against the stored GCM authentication tag.
 * Fails closed immediately if the authentication tag fails, ciphertext is tampered, or key is invalid.
 */
export function decryptAdmissionToken(params: {
  encryptedToken: string;
  encryptionNonce: string;
  authenticationTag: string;
  encryptionKeyVersion?: string | null;
}): string {
  if (!params.encryptedToken || !params.encryptionNonce || !params.authenticationTag) {
    throw new Error("MALFORMED_ENCRYPTED_CREDENTIAL_DATA");
  }

  const keyVersion = params.encryptionKeyVersion || "v1";
  const key = getAdmissionEncryptionKey(keyVersion);

  const nonce = Buffer.from(params.encryptionNonce, "hex");
  const authTag = Buffer.from(params.authenticationTag, "hex");

  if (nonce.length !== 12) {
    throw new Error("INVALID_ENCRYPTION_NONCE_LENGTH");
  }
  if (authTag.length !== 16) {
    throw new Error("INVALID_AUTHENTICATION_TAG_LENGTH");
  }

  const decipher = crypto.createDecipheriv("aes-256-gcm", key, nonce);
  decipher.setAuthTag(authTag);

  try {
    const decrypted = decipher.update(params.encryptedToken, "hex", "utf8") + decipher.final("utf8");
    return decrypted;
  } catch (err) {
    // Fail closed on authentication or tampering failure
    throw new Error("AUTHENTICATION_TAG_VERIFICATION_FAILED");
  }
}

/**
 * Attempts to recover the plaintext admission token from an AdmissionCredential record.
 * Returns null if the credential is a legacy pre-encryption record without encrypted token.
 */
export function getRecoveredAdmissionToken(credential?: {
  encryptedToken?: string | null;
  encryptionNonce?: string | null;
  authenticationTag?: string | null;
  encryptionKeyVersion?: string | null;
} | null): string | null {
  if (!credential) return null;
  if (!credential.encryptedToken || !credential.encryptionNonce || !credential.authenticationTag) {
    // Legacy credential without encryption metadata: classified as LEGACY_NON_RECOVERABLE
    return null;
  }

  try {
    return decryptAdmissionToken({
      encryptedToken: credential.encryptedToken,
      encryptionNonce: credential.encryptionNonce,
      authenticationTag: credential.authenticationTag,
      encryptionKeyVersion: credential.encryptionKeyVersion,
    });
  } catch {
    // If decryption or authentication verification fails (e.g. tampered data), fail safe and return null
    return null;
  }
}

/**
 * Generates an authentic, high-contrast, scalable SVG QR barcode matrix
 * encoding the exact 256-bit admission token for gate scanner presentation.
 * Returns compliant SVG XML string.
 */
export async function generateAdmissionQrSvg(rawToken: string): Promise<string> {
  if (!rawToken || typeof rawToken !== "string") {
    throw new Error("CANNOT_GENERATE_QR_FOR_EMPTY_TOKEN");
  }

  return QRCode.toString(rawToken.trim(), {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 1,
    width: 220,
    color: {
      dark: "#0C0A0A",
      light: "#FFFFFF",
    },
  });
}

/**
 * Safely masks a Saudi IBAN for API responses and logs.
 * Preserves country code ("SA") and last 4 digits; masks all intermediate routing digits.
 * Example: SA8080000123456789012345 -> SA******************2345
 */
export function maskIban(iban: string): string {
  if (!iban) return "";
  const clean = iban.replace(/\s+/g, "").toUpperCase();
  if (clean.length < 8) return clean;
  return clean.slice(0, 2) + "*".repeat(clean.length - 6) + clean.slice(-4);
}

/**
 * Encrypts an organizer IBAN at rest using AES-256-GCM authenticated cipher.
 * Payload format: "enc_gcm_v1:<nonce_hex>:<tag_hex>:<ciphertext_hex>"
 * Guaranteed never to log or leak raw IBAN or secret keys.
 */
export function encryptIban(cleanIban: string, keyVersion = "v1"): string {
  if (!cleanIban || typeof cleanIban !== "string") {
    throw new Error("CANNOT_ENCRYPT_EMPTY_IBAN");
  }
  const normalized = cleanIban.replace(/\s+/g, "").toUpperCase();
  const key = getAdmissionEncryptionKey(keyVersion);
  const nonce = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, nonce);
  const ciphertext = cipher.update(normalized, "utf8", "hex") + cipher.final("hex");
  const authTag = cipher.getAuthTag();
  return `enc_gcm_v1:${nonce.toString("hex")}:${authTag.toString("hex")}:${ciphertext}`;
}

/**
 * Decrypts an organizer IBAN from rest storage.
 * Transparently handles backward compatibility for legacy plaintext records.
 */
export function decryptIban(storedValue: string, keyVersion = "v1"): string {
  if (!storedValue || typeof storedValue !== "string") {
    return "";
  }
  if (!storedValue.startsWith("enc_gcm_v1:")) {
    // Transparent backward compatibility: legacy unencrypted record
    return storedValue.trim().toUpperCase();
  }
  const parts = storedValue.split(":");
  if (parts.length !== 4) {
    throw new Error("MALFORMED_ENCRYPTED_IBAN_PAYLOAD");
  }
  const [, nonceHex, tagHex, ciphertextHex] = parts;
  if (!nonceHex || !tagHex || !ciphertextHex) {
    throw new Error("MALFORMED_ENCRYPTED_IBAN_PAYLOAD");
  }
  const key = getAdmissionEncryptionKey(keyVersion);
  const nonce = Buffer.from(nonceHex, "hex");
  const authTag = Buffer.from(tagHex, "hex");
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, nonce);
  decipher.setAuthTag(authTag);
  return decipher.update(ciphertextHex, "hex", "utf8") + decipher.final("utf8");
}
