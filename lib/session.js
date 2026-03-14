import crypto from "crypto";
import { cookies } from "next/headers";
import { COOKIE_NAME } from "@/lib/apiHelpers";

// ─────────────────────────────────────────────────────────────────────────────
// Minimal JWT-like signed token
// We implement a simple HMAC-SHA256 token instead of pulling in a JWT library.
// Format:  base64(header).base64(payload).base64(signature)
// ─────────────────────────────────────────────────────────────────────────────

const SECRET = process.env.SESSION_SECRET ?? process.env.MONGODB_URI ?? "dev_secret_change_me";

function b64url(str) {
  return Buffer.from(str).toString("base64url");
}

function fromB64url(str) {
  return Buffer.from(str, "base64url").toString("utf8");
}

function sign(header, payload) {
  return crypto
    .createHmac("sha256", SECRET)
    .update(`${header}.${payload}`)
    .digest("base64url");
}

/**
 * Create a signed session token.
 * @param {{ userId: string, email: string, role: string }} payload
 * @param {{ expiresInDays?: number }} opts
 * @returns {string}
 */
export function createToken(payload, { expiresInDays = 30 } = {}) {
  const header = b64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const data   = b64url(
    JSON.stringify({
      ...payload,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + expiresInDays * 86400,
    })
  );
  const sig = sign(header, data);
  return `${header}.${data}.${sig}`;
}

/**
 * Verify and decode a session token.
 * Returns the payload on success, null on invalid/expired.
 * @param {string} token
 * @returns {{ userId: string, email: string, role: string, exp: number } | null}
 */
export function verifyToken(token) {
  if (!token || typeof token !== "string") return null;

  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [header, data, sig] = parts;

  // Constant-time comparison to prevent timing attacks
  const expectedSig = sign(header, data);
  const sigBuffer   = Buffer.from(sig,         "base64url");
  const expBuffer   = Buffer.from(expectedSig, "base64url");

  if (
    sigBuffer.length !== expBuffer.length ||
    !crypto.timingSafeEqual(sigBuffer, expBuffer)
  ) {
    return null;
  }

  let payload;
  try {
    payload = JSON.parse(fromB64url(data));
  } catch {
    return null;
  }

  // Check expiry
  if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
    return null;
  }

  return payload;
}

/**
 * Read and verify the session token from the request cookies.
 * @param {Request} req
 * @returns {{ userId: string, email: string, role: string } | null}
 */
export function getSessionFromRequest(req) {
  const cookieHeader = req.headers.get("cookie") ?? "";
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${COOKIE_NAME}=([^;]+)`));
  if (!match) return null;
  return verifyToken(decodeURIComponent(match[1]));
}

/**
 * Read and verify the session from Next.js server-side cookies()
 * (for use in Server Components and Route Handlers that don't have a Request).
 * @returns {{ userId: string, email: string, role: string } | null}
 */
export function getSession() {
  const token = cookies().get(COOKIE_NAME)?.value;
  return verifyToken(token);
}

/**
 * Require an authenticated session. Throws an error with statusCode 401 if absent.
 * @param {Request} req
 */
export function requireAuth(req) {
  const session = getSessionFromRequest(req);
  if (!session) {
    const err = new Error("Authentication required");
    err.statusCode = 401;
    throw err;
  }
  return session;
}

/**
 * Require an admin session. Throws 403 if the user is not admin/superadmin.
 * @param {Request} req
 */
export function requireAdmin(req) {
  const session = requireAuth(req);
  if (!["admin", "superadmin"].includes(session.role)) {
    const err = new Error("Admin access required");
    err.statusCode = 403;
    throw err;
  }
  return session;
}
