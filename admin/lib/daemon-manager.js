import { readFileSync, existsSync } from "fs";
import dotenv from "dotenv";

/**
 * Parse a daemon's .env file without loading into process.env.
 * Redacts sensitive values for display.
 * @param {string} envPath
 * @returns {{ error: string|null, config: object, raw: object }}
 */
export function loadDaemonEnv(envPath) {
  if (!existsSync(envPath)) {
    return { error: "ENV file not found", config: {}, raw: {} };
  }
  const content = readFileSync(envPath, "utf-8");
  const parsed = dotenv.parse(content);

  // Redact sensitive values for display
  const redacted = { ...parsed };
  if (redacted.BOT_NSEC) {
    redacted.BOT_NSEC = redacted.BOT_NSEC.slice(0, 12) + "...REDACTED";
  }
  if (redacted.NWC_URL) {
    redacted.NWC_URL = redacted.NWC_URL.slice(0, 30) + "...REDACTED";
  }

  return { error: null, config: redacted, raw: parsed };
}

/**
 * Compute code statistics.
 * @param {{ codes: Array }} codesData
 * @returns {{ total: number, used: number, unused: number, zapFailed: number }}
 */
export function getCodeStats(codesData) {
  const total = codesData.codes.length;
  const used = codesData.codes.filter((c) => c.used).length;
  const zapFailed = codesData.codes.filter((c) => c.zapFailed).length;
  return { total, used, unused: total - used, zapFailed };
}
