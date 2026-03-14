import mongoose, { Schema, models, model } from "mongoose";
import crypto from "crypto";

// ─────────────────────────────────────────────────────────────────────────────
// Sub-schemas
// ─────────────────────────────────────────────────────────────────────────────

const AddressSchema = new Schema(
  {
    label:      { type: String, trim: true, default: "Home" }, // "Home", "Work", "Other"
    fullName:   { type: String, required: true, trim: true },
    phone:      { type: String, required: true, trim: true },
    line1:      { type: String, required: true, trim: true },  // street / flat
    line2:      { type: String, trim: true, default: "" },     // area / landmark
    city:       { type: String, required: true, trim: true },
    state:      { type: String, required: true, trim: true },
    pincode:    { type: String, required: true, trim: true },
    country:    { type: String, default: "India" },
    isDefault:  { type: Boolean, default: false },
  },
  { _id: true }
);

// ─────────────────────────────────────────────────────────────────────────────
// User schema
// ─────────────────────────────────────────────────────────────────────────────

const UserSchema = new Schema(
  {
    // ── Identity ──────────────────────────────────────────────────────
    firstName:  { type: String, required: true, trim: true },
    lastName:   { type: String, required: true, trim: true },
    email: {
      type:     String,
      required: true,
      unique:   true,
      lowercase: true,
      trim:     true,
      match:    [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Invalid email address"],
    },
    phone: {
      type:  String,
      trim:  true,
      match: [/^(\+91[\s-]?)?[6-9]\d{9}$/, "Invalid Indian phone number"],
    },

    // ── Auth ──────────────────────────────────────────────────────────
    // Password is stored hashed — never in plain text.
    // Hashing is done in a pre-save hook using Node's built-in crypto (PBKDF2).
    passwordHash: { type: String, select: false },   // excluded from queries by default
    passwordSalt: { type: String, select: false },
    authProvider: {
      type:    String,
      enum:    ["local", "google", "facebook"],
      default: "local",
    },
    googleId:  { type: String, sparse: true },       // for Google OAuth
    facebookId:{ type: String, sparse: true },

    // ── Profile ───────────────────────────────────────────────────────
    avatar:   { type: String, default: "" },         // URL
    dateOfBirth: { type: Date },
    gender:   { type: String, enum: ["male", "female", "other", ""], default: "" },

    // ── Role & permissions ────────────────────────────────────────────
    role: {
      type:    String,
      enum:    ["customer", "admin", "superadmin"],
      default: "customer",
    },
    isEmailVerified:  { type: Boolean, default: false },
    isPhoneVerified:  { type: Boolean, default: false },
    isActive:         { type: Boolean, default: true },
    isBanned:         { type: Boolean, default: false },
    banReason:        { type: String, default: "" },

    // ── Email verification / password reset tokens ────────────────────
    emailVerifyToken:       { type: String, select: false },
    emailVerifyExpires:     { type: Date,   select: false },
    passwordResetToken:     { type: String, select: false },
    passwordResetExpires:   { type: Date,   select: false },

    // ── Address book ──────────────────────────────────────────────────
    addresses: { type: [AddressSchema], default: [] },

    // ── Wishlist (product references) ─────────────────────────────────
    wishlist: [{ type: Schema.Types.ObjectId, ref: "Product" }],

    // ── Orders (denormalised count for quick access) ───────────────────
    totalOrders: { type: Number, default: 0 },
    totalSpent:  { type: Number, default: 0 },  // lifetime spend in INR

    // ── Marketing preferences ─────────────────────────────────────────
    newsletterSubscribed: { type: Boolean, default: false },
    marketingConsent:     { type: Boolean, default: false },

    // ── Meta ──────────────────────────────────────────────────────────
    lastLoginAt: { type: Date },
    lastLoginIp: { type: String, select: false },
    notes:       { type: String, default: "" }, // admin notes
  },
  {
    timestamps: true,           // createdAt, updatedAt
    versionKey: false,
    toJSON:  { virtuals: true },
    toObject:{ virtuals: true },
  }
);

// ─────────────────────────────────────────────────────────────────────────────
// Virtuals
// ─────────────────────────────────────────────────────────────────────────────

UserSchema.virtual("fullName").get(function () {
  return `${this.firstName} ${this.lastName}`.trim();
});

UserSchema.virtual("defaultAddress").get(function () {
  return (
    this.addresses.find((a) => a.isDefault) ?? this.addresses[0] ?? null
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// Instance methods
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Hash a plain-text password using PBKDF2 and store the hash + salt.
 * Call this before saving a new password.
 * @param {string} plainPassword
 */
UserSchema.methods.setPassword = function (plainPassword) {
  this.passwordSalt = crypto.randomBytes(16).toString("hex");
  this.passwordHash = crypto
    .pbkdf2Sync(plainPassword, this.passwordSalt, 100_000, 64, "sha512")
    .toString("hex");
};

/**
 * Validate a plain-text password against the stored hash.
 * @param {string} plainPassword
 * @returns {boolean}
 */
UserSchema.methods.validatePassword = function (plainPassword) {
  const hash = crypto
    .pbkdf2Sync(plainPassword, this.passwordSalt, 100_000, 64, "sha512")
    .toString("hex");
  return hash === this.passwordHash;
};

/**
 * Generate a time-limited email verification token.
 * @returns {string} raw token (store hashed version in DB)
 */
UserSchema.methods.generateEmailVerifyToken = function () {
  const rawToken = crypto.randomBytes(32).toString("hex");
  this.emailVerifyToken  = crypto.createHash("sha256").update(rawToken).digest("hex");
  this.emailVerifyExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 h
  return rawToken;
};

/**
 * Generate a time-limited password reset token.
 * @returns {string} raw token
 */
UserSchema.methods.generatePasswordResetToken = function () {
  const rawToken = crypto.randomBytes(32).toString("hex");
  this.passwordResetToken   = crypto.createHash("sha256").update(rawToken).digest("hex");
  this.passwordResetExpires = new Date(Date.now() + 30 * 60 * 1000); // 30 min
  return rawToken;
};

// ─────────────────────────────────────────────────────────────────────────────
// Indexes
// ─────────────────────────────────────────────────────────────────────────────

UserSchema.index({ email: 1 }, { unique: true });
UserSchema.index({ role: 1 });
UserSchema.index({ createdAt: -1 });
UserSchema.index({ isActive: 1, isBanned: 1 });
UserSchema.index({ googleId: 1 }, { sparse: true });
UserSchema.index({ passwordResetToken: 1 }, { sparse: true });

// ─────────────────────────────────────────────────────────────────────────────
// Export
// ─────────────────────────────────────────────────────────────────────────────

const User = models.User ?? model("User", UserSchema);
export default User;
