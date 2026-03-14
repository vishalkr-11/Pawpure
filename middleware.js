import { NextResponse } from "next/server";
import { COOKIE_NAME } from "@/lib/apiHelpers";

// ─────────────────────────────────────────────────────────────────────────────
// Edge middleware — runs before every matched request.
// We verify the session token on /admin/* routes without importing crypto
// (which is not available in the Edge runtime).
// A lightweight base64url decode + string check is enough at the edge;
// the API route handlers perform the full HMAC verification.
// ─────────────────────────────────────────────────────────────────────────────

export const config = {
  matcher: ["/admin/:path*"],
};

function decodePayload(token) {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const padded = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const json   = atob(padded.padEnd(padded.length + (4 - padded.length % 4) % 4, "="));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function middleware(req) {
  const token   = req.cookies.get(COOKIE_NAME)?.value;
  const loginUrl = new URL("/", req.url);

  if (!token) {
    return NextResponse.redirect(loginUrl);
  }

  const payload = decodePayload(token);

  if (!payload) {
    return NextResponse.redirect(loginUrl);
  }

  // Check expiry
  if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
    const res = NextResponse.redirect(loginUrl);
    res.cookies.delete(COOKIE_NAME);
    return res;
  }

  // Must be admin or superadmin
  if (!["admin", "superadmin"].includes(payload.role)) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  return NextResponse.next();
}
