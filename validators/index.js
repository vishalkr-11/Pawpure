import { z } from "zod";

// ─────────────────────────────────────────────────────────────────────────────
// Shared primitives
// ─────────────────────────────────────────────────────────────────────────────

export const mongoId = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid MongoDB ObjectId");

export const paginationSchema = z.object({
  page:  z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
});

export const indianPhone = z
  .string()
  .regex(/^(\+91[\s-]?)?[6-9]\d{9}$/, "Invalid Indian phone number")
  .transform((v) => v.replace(/\s|-/g, ""));

export const pincode = z
  .string()
  .regex(/^\d{6}$/, "Pincode must be 6 digits");

// ─────────────────────────────────────────────────────────────────────────────
// Auth
// ─────────────────────────────────────────────────────────────────────────────

export const registerSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required").max(50),
  lastName:  z.string().trim().min(1, "Last name is required").max(50),
  email: z
    .string()
    .email("Invalid email address")
    .toLowerCase()
    .trim(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128)
    .regex(/[A-Z]/,    "Must contain at least one uppercase letter")
    .regex(/[a-z]/,    "Must contain at least one lowercase letter")
    .regex(/[0-9]/,    "Must contain at least one number"),
  phone: indianPhone.optional(),
  newsletterSubscribed: z.boolean().default(false),
});

export const loginSchema = z.object({
  email:    z.string().email("Invalid email").toLowerCase().trim(),
  password: z.string().min(1, "Password is required"),
});

// ─────────────────────────────────────────────────────────────────────────────
// Product
// ─────────────────────────────────────────────────────────────────────────────

const VALID_CATEGORIES = [
  "collars","harnesses","leashes","beds","bowls",
  "toys","grooming","apparel","accessories","other",
];

export const createProductSchema = z.object({
  name:             z.string().trim().min(2).max(200),
  description:      z.string().trim().min(10),
  shortDescription: z.string().trim().max(300).optional().default(""),
  price:            z.coerce.number().positive("Price must be positive"),
  comparePrice:     z.coerce.number().positive().nullable().optional(),
  costPrice:        z.coerce.number().min(0).optional(),
  category: z
    .string()
    .refine((v) => VALID_CATEGORIES.includes(v), "Invalid category"),
  subcategory:  z.string().trim().optional().default(""),
  tags:         z.array(z.string().trim()).max(20).optional().default([]),
  images:       z.array(z.string().url("Invalid image URL")).max(10).optional().default([]),
  stock:        z.coerce.number().int().min(0),
  isFeatured:   z.boolean().optional().default(false),
  isActive:     z.boolean().optional().default(true),
  freeShipping: z.boolean().optional().default(false),
  attributes: z.record(z.string()).optional().default({}),
  seo: z.object({
    metaTitle:       z.string().trim().max(70).optional().default(""),
    metaDescription: z.string().trim().max(160).optional().default(""),
  }).optional().default({}),
});

export const updateProductSchema = createProductSchema.partial();

export const productQuerySchema = paginationSchema.extend({
  search:   z.string().trim().optional(),
  category: z.string().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  rating:   z.coerce.number().min(1).max(5).optional(),
  inStock:  z.coerce.boolean().optional(),
  featured: z.coerce.boolean().optional(),
  sortBy:   z.enum(["price","rating","createdAt","name","purchases"]).default("createdAt"),
  order:    z.enum(["asc","desc"]).default("desc"),
  status:   z.enum(["active","draft","archived","out_of_stock"]).optional(),
});

// ─────────────────────────────────────────────────────────────────────────────
// Cart
// ─────────────────────────────────────────────────────────────────────────────

export const addCartItemSchema = z.object({
  productId:          mongoId,
  variantId:          mongoId.nullable().optional(),
  quantity:           z.coerce.number().int().min(1).max(99),
  selectedAttributes: z.record(z.string()).optional().default({}),
});

export const updateCartItemSchema = z.object({
  productId: mongoId,
  variantId: mongoId.nullable().optional(),
  quantity:  z.coerce.number().int().min(0).max(99), // 0 = remove
});

export const applyCouponSchema = z.object({
  code: z.string().trim().min(1).max(30).toUpperCase(),
});

// ─────────────────────────────────────────────────────────────────────────────
// Order
// ─────────────────────────────────────────────────────────────────────────────

export const addressSchema = z.object({
  fullName: z.string().trim().min(2,  "Full name is required").max(100),
  phone:    indianPhone,
  email:    z.string().email("Invalid email").optional().default(""),
  line1:    z.string().trim().min(5,  "Address line 1 is required").max(200),
  line2:    z.string().trim().max(200).optional().default(""),
  city:     z.string().trim().min(2,  "City is required").max(100),
  state:    z.string().trim().min(2,  "State is required").max(100),
  pincode:  pincode,
  country:  z.string().trim().default("India"),
});

export const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: mongoId,
        variantId: mongoId.nullable().optional(),
        quantity:  z.coerce.number().int().min(1),
      })
    )
    .min(1, "Order must contain at least one item"),
  shippingAddress:       addressSchema,
  billingAddress:        addressSchema.optional(),
  billingSameAsShipping: z.boolean().default(true),
  customerInfo: z.object({
    name:  z.string().trim().min(2),
    email: z.string().email(),
    phone: indianPhone,
  }),
  couponCode:          z.string().trim().toUpperCase().optional(),
  customerNote:        z.string().trim().max(500).optional().default(""),
  stripePaymentIntentId: z.string().min(1, "Payment intent ID is required"),
  source:              z.enum(["web","mobile","api"]).default("web"),
});

export const orderQuerySchema = paginationSchema.extend({
  status: z.string().optional(),
  userId: mongoId.optional(),
  email:  z.string().email().optional(),
  from:   z.coerce.date().optional(),
  to:     z.coerce.date().optional(),
  sortBy: z.enum(["createdAt","total","status"]).default("createdAt"),
  order:  z.enum(["asc","desc"]).default("desc"),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum([
    "pending","confirmed","processing","shipped",
    "out_for_delivery","delivered","cancelled",
    "return_requested","returned","refunded",
    "partially_refunded","failed",
  ]),
  message: z.string().trim().max(500).optional(),
  actor:   z.enum(["admin","system","webhook"]).default("admin"),
  // Shipping fields — only required when status = "shipped"
  carrier:            z.string().trim().optional(),
  trackingNumber:     z.string().trim().optional(),
  trackingUrl:        z.string().url().optional(),
  estimatedDelivery:  z.coerce.date().optional(),
});

// ─────────────────────────────────────────────────────────────────────────────
// Review
// ─────────────────────────────────────────────────────────────────────────────

export const createReviewSchema = z.object({
  productId:    mongoId,
  authorName:   z.string().trim().min(2,  "Name is required").max(100),
  authorEmail:  z.string().email("Invalid email").toLowerCase(),
  authorLocation: z.string().trim().max(50).optional().default(""),
  petName:      z.string().trim().max(50).optional().default(""),
  petBreed:     z.string().trim().max(50).optional().default(""),
  rating:       z.coerce.number().int().min(1).max(5),
  title:        z.string().trim().max(150).optional().default(""),
  body: z
    .string()
    .trim()
    .min(10, "Review must be at least 10 characters")
    .max(3000),
  subRatings: z.object({
    quality:    z.coerce.number().int().min(1).max(5).nullable().optional(),
    value:      z.coerce.number().int().min(1).max(5).nullable().optional(),
    design:     z.coerce.number().int().min(1).max(5).nullable().optional(),
    durability: z.coerce.number().int().min(1).max(5).nullable().optional(),
  }).optional().default({}),
  images: z.array(z.string().url()).max(5).optional().default([]),
});

export const reviewQuerySchema = paginationSchema.extend({
  productId: mongoId.optional(),
  sort: z.enum(["-createdAt","createdAt","-rating","rating","-helpfulVotes"]).default("-createdAt"),
  verified: z.coerce.boolean().optional(),
  minRating: z.coerce.number().int().min(1).max(5).optional(),
  approved:  z.coerce.boolean().optional(),
});
