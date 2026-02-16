import { randomBytes } from "crypto";

// Exclude ambiguous characters: 0/O, 1/l/I
const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";

/**
 * Generate a random alphanumeric code.
 * @param {number} length - Code length (default 12)
 * @returns {string}
 */
export function generateCode(length = 12) {
  const bytes = randomBytes(length);
  let code = "";
  for (let i = 0; i < length; i++) {
    code += CHARS[bytes[i] % CHARS.length];
  }
  return code;
}

/**
 * Generate multiple unique codes.
 * @param {number} count - Max 500
 * @param {number} length - Code length (6-32)
 * @returns {string[]}
 */
export function generateBatch(count, length = 12) {
  const safeCount = Math.min(Math.max(count, 1), 500);
  const safeLength = Math.min(Math.max(length, 6), 32);
  const codes = new Set();
  let attempts = 0;
  while (codes.size < safeCount && attempts < safeCount * 10) {
    codes.add(generateCode(safeLength));
    attempts++;
  }
  return [...codes];
}
