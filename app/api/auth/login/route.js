import connectDB from "@/lib/db";
import User from "@/models/User";
import { loginSchema } from "@/validators";
import { createToken, getSessionFromRequest } from "@/lib/session";
import {
  withErrorHandler,
  apiSuccess,
  api401,
  api403,
  setSessionCookie,
  clearSessionCookie,
} from "@/lib/apiHelpers";

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/auth/login
// ─────────────────────────────────────────────────────────────────────────────
export const POST = withErrorHandler(async (req) => {
  const body = await req.json();

  // ── 1. Validate ──────────────────────────────────────────────────────
  const { email, password } = loginSchema.parse(body);

  await connectDB();

  // ── 2. Find user — explicitly select hidden fields for auth ──────────
  const user = await User.findOne({ email })
    .select("+passwordHash +passwordSalt")
    .lean(false); // need the document instance for the method

  if (!user) {
    // Same message for missing email AND wrong password (prevents enumeration)
    return api401("Invalid email or password");
  }

  // ── 3. Check account status ──────────────────────────────────────────
  if (!user.isActive) {
    return api403("This account has been deactivated. Please contact support.");
  }
  if (user.isBanned) {
    return api403("This account has been suspended.");
  }

  // ── 4. Validate password ─────────────────────────────────────────────
  const isValid = user.validatePassword(password);
  if (!isValid) {
    return api401("Invalid email or password");
  }

  // ── 5. Update last login metadata ────────────────────────────────────
  user.lastLoginAt = new Date();
  // Attempt to capture IP (available in production via x-forwarded-for)
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
  user.lastLoginIp = ip;
  await user.save();

  // ── 6. Issue session token ───────────────────────────────────────────
  const token = createToken({
    userId: user._id.toString(),
    email:  user.email,
    role:   user.role,
  });

  // ── 7. Build safe response payload ───────────────────────────────────
  const payload = {
    _id:             user._id,
    firstName:       user.firstName,
    lastName:        user.lastName,
    email:           user.email,
    phone:           user.phone ?? null,
    avatar:          user.avatar ?? "",
    role:            user.role,
    isEmailVerified: user.isEmailVerified,
    totalOrders:     user.totalOrders,
    lastLoginAt:     user.lastLoginAt,
  };

  const res = apiSuccess(payload, "Login successful");
  return setSessionCookie(res, token);
});
