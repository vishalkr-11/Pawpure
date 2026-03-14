import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// ─────────────────────────────────────────────────────────────────────────────
// shadcn/ui class name utility
// Merges Tailwind classes intelligently — resolves conflicts, dedupes.
// Usage: cn("px-4 py-2", isActive && "bg-blue-500", className)
// ─────────────────────────────────────────────────────────────────────────────
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// ─────────────────────────────────────────────────────────────────────────────
// Currency formatting
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Format a number as INR currency string.
 * @param {number} amount
 * @param {{ currency?: string, locale?: string }} options
 * @returns {string}  e.g. "₹1,299.00"
 */
export function formatPrice(amount, { currency = "INR", locale = "en-IN" } = {}) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Calculate discount percentage between original and sale price.
 * @param {number} original
 * @param {number} sale
 * @returns {number} integer percentage
 */
export function discountPercent(original, sale) {
  if (!original || original <= sale) return 0;
  return Math.round(((original - sale) / original) * 100);
}

// ─────────────────────────────────────────────────────────────────────────────
// String utilities
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Convert a string to a URL-friendly slug.
 * @param {string} text
 * @returns {string} e.g. "Premium Dog Collar" → "premium-dog-collar"
 */
export function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")         // spaces → hyphens
    .replace(/[^\w-]+/g, "")      // remove non-word chars
    .replace(/--+/g, "-")         // collapse multiple hyphens
    .replace(/^-+/, "")           // trim leading hyphens
    .replace(/-+$/, "");          // trim trailing hyphens
}

/**
 * Truncate a string to a max length, appending an ellipsis.
 * @param {string} text
 * @param {number} maxLength
 * @returns {string}
 */
export function truncate(text, maxLength = 100) {
  if (!text) return "";
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + "…";
}

/**
 * Capitalise the first letter of a string.
 * @param {string} text
 * @returns {string}
 */
export function capitalize(text) {
  if (!text) return "";
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}

// ─────────────────────────────────────────────────────────────────────────────
// Number / math utilities
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Clamp a value between min and max.
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/**
 * Round a number to a given number of decimal places.
 * @param {number} value
 * @param {number} decimals
 * @returns {number}
 */
export function round(value, decimals = 2) {
  return Math.round(value * 10 ** decimals) / 10 ** decimals;
}

// ─────────────────────────────────────────────────────────────────────────────
// Date utilities
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Format a date as a human-readable string.
 * @param {Date | string} date
 * @param {{ locale?: string, options?: Intl.DateTimeFormatOptions }} config
 * @returns {string}  e.g. "14 March 2026"
 */
export function formatDate(date, { locale = "en-IN", options = {} } = {}) {
  const defaults = {
    day:   "numeric",
    month: "long",
    year:  "numeric",
  };
  return new Intl.DateTimeFormat(locale, { ...defaults, ...options }).format(
    new Date(date)
  );
}

/**
 * Return a relative time string.
 * @param {Date | string} date
 * @returns {string}  e.g. "2 days ago"
 */
export function timeAgo(date) {
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const diff = (new Date(date) - Date.now()) / 1000; // seconds

  const units = [
    ["year",   60 * 60 * 24 * 365],
    ["month",  60 * 60 * 24 * 30],
    ["week",   60 * 60 * 24 * 7],
    ["day",    60 * 60 * 24],
    ["hour",   60 * 60],
    ["minute", 60],
    ["second", 1],
  ];

  for (const [unit, seconds] of units) {
    if (Math.abs(diff) >= seconds || unit === "second") {
      return rtf.format(Math.round(diff / seconds), unit);
    }
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Order utilities
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Generate a human-readable order number.
 * @returns {string}  e.g. "PP-1741XXXX"
 */
export function generateOrderNumber() {
  const timestamp = Date.now().toString().slice(-8);
  return `PP-${timestamp}`;
}

/**
 * Calculate cart totals from an array of cart items.
 * @param {Array<{ price: number, quantity: number }>} items
 * @param {{ shippingThreshold?: number, shippingCost?: number, taxRate?: number }} opts
 * @returns {{ subtotal: number, shipping: number, tax: number, total: number }}
 */
export function calculateCartTotals(items, {
  shippingThreshold = 999,
  shippingCost = 99,
  taxRate = 0,             // Set to e.g. 0.18 for 18% GST if required
} = {}) {
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shipping = subtotal >= shippingThreshold ? 0 : shippingCost;
  const tax = round(subtotal * taxRate);
  const total = round(subtotal + shipping + tax);

  return { subtotal: round(subtotal), shipping, tax, total };
}

// ─────────────────────────────────────────────────────────────────────────────
// Validation helpers
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Check if an email string is valid.
 * @param {string} email
 * @returns {boolean}
 */
export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Check if an Indian phone number is valid (10 digits, optionally +91 prefix).
 * @param {string} phone
 * @returns {boolean}
 */
export function isValidPhone(phone) {
  return /^(\+91[\s-]?)?[6-9]\d{9}$/.test(phone.replace(/\s/g, ""));
}

// ─────────────────────────────────────────────────────────────────────────────
// Array / object utilities
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Group an array of objects by a key.
 * @template T
 * @param {T[]} array
 * @param {keyof T} key
 * @returns {Record<string, T[]>}
 */
export function groupBy(array, key) {
  return array.reduce((result, item) => {
    const group = String(item[key]);
    return { ...result, [group]: [...(result[group] ?? []), item] };
  }, {});
}

/**
 * Remove duplicate values from an array (shallow comparison).
 * @template T
 * @param {T[]} array
 * @returns {T[]}
 */
export function unique(array) {
  return [...new Set(array)];
}

/**
 * Safely parse JSON, returning a fallback on failure.
 * @param {string} str
 * @param {*} fallback
 * @returns {*}
 */
export function safeJsonParse(str, fallback = null) {
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}
