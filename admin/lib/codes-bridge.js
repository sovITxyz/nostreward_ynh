/**
 * Bridge to the daemon's codes.js module.
 *
 * At install time, the daemon source is placed at ../daemon/ relative to the
 * admin directory. This module re-exports the functions we need so routes
 * don't have to deal with the path.
 *
 * For local development without the YunoHost structure, set INSTALL_DIR
 * to point at the daemon repo.
 */
import { createHash } from "crypto";
import { readFileSync, writeFileSync, existsSync } from "fs";

/**
 * SHA-256 hash a plaintext code.
 * @param {string} plaintext
 * @returns {string} Hex-encoded hash
 */
export function hashCode(plaintext) {
  return createHash("sha256").update(plaintext.trim()).digest("hex");
}

/**
 * Load codes from JSON file. Returns empty structure if file doesn't exist.
 * @param {string} filePath
 * @returns {{ codes: Array }}
 */
export function loadCodes(filePath) {
  if (!existsSync(filePath)) {
    return { codes: [] };
  }
  return JSON.parse(readFileSync(filePath, "utf-8"));
}

/**
 * Save codes to JSON file.
 * @param {string} filePath
 * @param {{ codes: Array }} data
 */
export function saveCodes(filePath, data) {
  writeFileSync(filePath, JSON.stringify(data, null, 2) + "\n", "utf-8");
}

/**
 * Add a new code (hashed). Rejects duplicates.
 * @param {string} filePath
 * @param {string} plaintext
 * @returns {string} The stored hash
 */
export function addCode(filePath, plaintext) {
  const data = loadCodes(filePath);
  const hash = hashCode(plaintext);

  if (data.codes.some((c) => c.hash === hash)) {
    throw new Error("Code already exists (duplicate hash)");
  }

  data.codes.push({
    hash,
    createdAt: new Date().toISOString(),
    used: false,
    usedBy: null,
    usedAt: null,
    usedOnEvent: null,
    zapFailed: false,
    zapRetryAt: null,
  });

  saveCodes(filePath, data);
  return hash;
}
