import { NextResponse } from "next/server";
import { ZodError } from "zod";

// ─────────────────────────────────────────────────────────────────────────────
// Standard success response
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @param {any}    data
 * @param {string} [message]
 * @param {number} [status]   HTTP status code (default 200)
 * @param {object} [meta]     Pagination or extra metadata
 */
export function apiSuccess(data, message = "OK", status = 200, meta = {}) {
  return NextResponse.json(
    { success: true, message, data, ...meta },
    { status }
  );
}

/**
 * Convenience: 201 Created
 */
export function apiCreated(data, message = "Created") {
  return apiSuccess(data, message, 201);
}

// ─────────────────────────────────────────────────────────────────────────────
// Standard error response
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @param {string}        message
 * @param {number}        [status]  HTTP status code (default 500)
 * @param {object|null}   [errors]  Field-level validation errors
 */
export function apiError(message, status = 500, errors = null) {
  const body = { success: false, error: message };
  if (errors) body.errors = errors;
  return NextResponse.json(body, { status });
}

export const api400 = (msg, errors) => apiError(msg ?? "Bad request",           400, errors);
export const api401 = (msg)         => apiError(msg ?? "Unauthorised",           401);
export const api403 = (msg)         => apiError(msg ?? "Forbidden",              403);
export const api404 = (msg)         => apiError(msg ?? "Not found",              404);
export const api409 = (msg)         => apiError(msg ?? "Conflict",               409);
export const api422 = (msg, errors) => apiError(msg ?? "Unprocessable entity",   422, errors);
export const api429 = (msg)         => apiError(msg ?? "Too many requests",      429);
export const api500 = (msg)         => apiError(msg ?? "Internal server error",  500);

// ─────────────────────────────────────────────────────────────────────────────
// Central error handler — wrap every route handler in this
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Wraps a route handler function with unified error catching.
 *
 * Usage:
 *   export const GET = withErrorHandler(async (req) => { ... });
 *
 * @param {(req: Request, ctx: any) => Promise<NextResponse>} handler
 * @returns {(req: Request, ctx: any) => Promise<NextResponse>}
 */
export function withErrorHandler(handler) {
  return async function (req, ctx) {
    try {
      return await handler(req, ctx);
    } catch (err) {
      // ── Zod validation error ─────────────────────────────────────────
      if (err instanceof ZodError) {
        const errors = err.errors.reduce((acc, e) => {
          const key = e.path.join(".");
          acc[key] = e.message;
          return acc;
        }, {});
        return api422("Validation failed", errors);
      }

      // ── Mongoose duplicate key (code 11000) ───────────────────────────
      if (err.code === 11000) {
        const field = Object.keys(err.keyValue ?? {})[0] ?? "field";
        return api409(`A record with this ${field} already exists`);
      }

      // ── Mongoose validation error ─────────────────────────────────────
      if (err.name === "ValidationError") {
        const errors = Object.fromEntries(
          Object.entries(err.errors).map(([k, v]) => [k, v.message])
        );
        return api422("Validation failed", errors);
      }

      // ── Mongoose bad ObjectId ─────────────────────────────────────────
      if (err.name === "CastError" && err.kind === "ObjectId") {
        return api400("Invalid ID format");
      }

      // ── Known application errors ──────────────────────────────────────
      if (err.statusCode) {
        return apiError(err.message, err.statusCode);
      }

      // ── Unknown — log and return 500 ──────────────────────────────────
      console.error("[API Error]", err);
      return api500(
        process.env.NODE_ENV === "development" ? err.message : undefined
      );
    }
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Pagination helper
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Build pagination metadata to include in the response.
 * @param {{ total: number, page: number, limit: number }} opts
 */
export function paginationMeta({ total, page, limit }) {
  return {
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNext: page * limit < total,
      hasPrev: page > 1,
    },
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Parse searchParams from a request URL into a plain object
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Convert URL searchParams to a plain { key: value } object.
 * @param {Request} req
 * @returns {Record<string, string>}
 */
export function parseQuery(req) {
  const { searchParams } = new URL(req.url);
  return Object.fromEntries(searchParams.entries());
}

// ─────────────────────────────────────────────────────────────────────────────
// Simple cookie helpers for auth tokens
// ─────────────────────────────────────────────────────────────────────────────

export const COOKIE_NAME  = "pawpure_session";
export const COOKIE_OPTS  = {
  httpOnly: true,
  secure:   process.env.NODE_ENV === "production",
  sameSite: "lax",
  path:     "/",
  maxAge:   60 * 60 * 24 * 30, // 30 days
};

/**
 * Set the session cookie on a NextResponse.
 * @param {NextResponse} res
 * @param {string}       token
 */
export function setSessionCookie(res, token) {
  res.cookies.set(COOKIE_NAME, token, COOKIE_OPTS);
  return res;
}

/**
 * Clear the session cookie.
 * @param {NextResponse} res
 */
export function clearSessionCookie(res) {
  res.cookies.set(COOKIE_NAME, "", { ...COOKIE_OPTS, maxAge: 0 });
  return res;
}
