import connectDB from "@/lib/db";
import User from "@/models/User";
import { getSessionFromRequest } from "@/lib/session";
import {
  withErrorHandler,
  apiSuccess,
  api401,
  clearSessionCookie,
} from "@/lib/apiHelpers";

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/auth/me — return the currently authenticated user
// ─────────────────────────────────────────────────────────────────────────────
export const GET = withErrorHandler(async (req) => {
  const session = getSessionFromRequest(req);
  if (!session) return api401("Not authenticated");

  await connectDB();

  const user = await User.findById(session.userId)
    .select("-passwordHash -passwordSalt -emailVerifyToken -emailVerifyExpires -passwordResetToken -passwordResetExpires -lastLoginIp")
    .lean();

  if (!user) return api401("User not found");
  if (!user.isActive || user.isBanned) return api401("Account is inactive");

  return apiSuccess(user, "Authenticated");
});

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/auth/logout — clear the session cookie
// ─────────────────────────────────────────────────────────────────────────────
export const DELETE = withErrorHandler(async () => {
  const res = apiSuccess(null, "Logged out successfully");
  return clearSessionCookie(res);
});
