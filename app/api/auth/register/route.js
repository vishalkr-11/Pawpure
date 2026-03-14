import connectDB from "@/lib/db";
import User from "@/models/User";
import { registerSchema } from "@/validators";
import { createToken } from "@/lib/session";
import {
  withErrorHandler,
  apiCreated,
  api409,
  setSessionCookie,
} from "@/lib/apiHelpers";

// POST /api/auth/register
export const POST = withErrorHandler(async (req) => {
  const body = await req.json();

  // ── 1. Validate input ────────────────────────────────────────────────
  const data = registerSchema.parse(body);

  await connectDB();

  // ── 2. Check for existing email ──────────────────────────────────────
  const existing = await User.findOne({ email: data.email }).lean();
  if (existing) {
    return api409("An account with this email already exists");
  }

  // ── 3. Create user and hash password ─────────────────────────────────
  const user = new User({
    firstName:            data.firstName,
    lastName:             data.lastName,
    email:                data.email,
    phone:                data.phone,
    authProvider:         "local",
    newsletterSubscribed: data.newsletterSubscribed,
    isEmailVerified:      false,
  });

  user.setPassword(data.password);
  await user.save();

  // ── 4. Generate session token ────────────────────────────────────────
  const token = createToken({
    userId: user._id.toString(),
    email:  user.email,
    role:   user.role,
  });

  // ── 5. Return user (no sensitive fields) ─────────────────────────────
  const payload = {
    _id:       user._id,
    firstName: user.firstName,
    lastName:  user.lastName,
    email:     user.email,
    phone:     user.phone ?? null,
    role:      user.role,
    createdAt: user.createdAt,
  };

  const res = apiCreated(payload, "Account created successfully");
  return setSessionCookie(res, token);
});
