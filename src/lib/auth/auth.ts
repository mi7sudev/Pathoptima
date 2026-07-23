/**
 * Auth utilities - JWT + bcrypt-like password hashing (using Node crypto)
 * Lightweight, no external deps beyond jsonwebtoken.
 */

import crypto from "crypto";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "pathoptima-dev-secret-change-in-production-2024";
const JWT_EXPIRES_IN = "7d";

/** Hash a password using PBKDF2 (Node built-in, no external deps) */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const iterations = 10000;
  const keylen = 64;
  const digest = "sha512";
  const hash = crypto
    .pbkdf2Sync(password, salt, iterations, keylen, digest)
    .toString("hex");
  return `${iterations}:${digest}:${salt}:${hash}`;
}

/** Verify a password against a stored hash */
export function verifyPassword(password: string, stored: string): boolean {
  try {
    const [iterationsStr, digest, salt, hash] = stored.split(":");
    const iterations = parseInt(iterationsStr, 10);
    const keylen = 64;
    const testHash = crypto
      .pbkdf2Sync(password, salt, iterations, keylen, digest)
      .toString("hex");
    // constant-time comparison
    return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(testHash, "hex"));
  } catch {
    return false;
  }
}

export type JWTPayload = {
  userId: string;
  email: string;
  role: string;
  fullname: string;
};

/** Sign a JWT */
export function signToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

/** Verify a JWT and return payload */
export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch {
    return null;
  }
}

/** Extract token from Authorization header */
export function extractToken(authHeader?: string | null): string | null {
  if (!authHeader) return null;
  if (!authHeader.startsWith("Bearer ")) return null;
  return authHeader.slice(7);
}

/** Generate a random ID (for tokens, etc.) */
export function randomId(bytes = 16): string {
  return crypto.randomBytes(bytes).toString("hex");
}
