import { cookies } from "next/headers";
import connectDB from "@/lib/db";
import Cart from "@/models/Cart";
import Product from "@/models/Product";
import {
  addCartItemSchema,
  updateCartItemSchema,
  applyCouponSchema,
} from "@/validators";
import { getSessionFromRequest } from "@/lib/session";
import {
  withErrorHandler,
  apiSuccess,
  api400,
  api404,
  api409,
} from "@/lib/apiHelpers";
import crypto from "crypto";

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

const SESSION_COOKIE = "pawpure_cart_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

/**
 * Resolve the cart owner — either the logged-in userId or an anonymous sessionId.
 * Creates a new session cookie for guests if one doesn't exist.
 */
function resolveCartOwner(req) {
  const session = getSessionFromRequest(req);
  if (session?.userId) {
    return { type: "user", userId: session.userId, sessionId: null };
  }

  // Guest — read or create a session ID cookie
  const cookieStore = cookies();
  let sessionId = cookieStore.get(SESSION_COOKIE)?.value;

  if (!sessionId) {
    sessionId = crypto.randomBytes(24).toString("hex");
    // We'll set this on the response after cart operations
  }

  return { type: "guest", userId: null, sessionId };
}

/**
 * Find the active cart for the owner, or null if none exists.
 */
async function findCart(owner) {
  const query =
    owner.type === "user"
      ? { userId: owner.userId, status: "active" }
      : { sessionId: owner.sessionId, status: "active" };

  return Cart.findOne(query).populate({
    path:   "items.productId",
    select: "name slug stock price images status",
  });
}

/**
 * Find or create the active cart.
 */
async function findOrCreateCart(owner) {
  let cart = await findCart(owner);

  if (!cart) {
    cart = new Cart({
      userId:    owner.userId,
      sessionId: owner.sessionId,
      status:    "active",
    });
    await cart.save();
  }

  return cart;
}

/**
 * Attach the guest session cookie to a response if needed.
 */
function attachGuestCookie(res, owner) {
  if (owner.type === "guest") {
    res.cookies.set(SESSION_COOKIE, owner.sessionId, {
      httpOnly: true,
      secure:   process.env.NODE_ENV === "production",
      sameSite: "lax",
      path:     "/",
      maxAge:   SESSION_MAX_AGE,
    });
  }
  return res;
}

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/cart
// Return the current user's or guest's cart.
// ─────────────────────────────────────────────────────────────────────────────
export const GET = withErrorHandler(async (req) => {
  await connectDB();

  const owner = resolveCartOwner(req);
  const cart  = await findCart(owner);

  if (!cart) {
    return apiSuccess({ items: [], subtotal: 0, total: 0, itemCount: 0 }, "Cart is empty");
  }

  const res = apiSuccess(cart, "Cart retrieved");
  return attachGuestCookie(res, owner);
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/cart
// Add an item to the cart, or update quantity, or apply/remove coupon.
// Discriminated by `action` field in the request body.
//
// Supported actions:
//   add           → add item or increment quantity
//   update        → set absolute quantity (0 = remove)
//   remove        → remove item entirely
//   apply_coupon  → apply a coupon code
//   remove_coupon → clear the applied coupon
//   clear         → empty the entire cart
// ─────────────────────────────────────────────────────────────────────────────
export const POST = withErrorHandler(async (req) => {
  const body   = await req.json();
  const action = body.action;

  if (!action) return api400("action is required");

  await connectDB();

  const owner = resolveCartOwner(req);
  const cart  = await findOrCreateCart(owner);

  // ── ADD ────────────────────────────────────────────────────────────
  if (action === "add") {
    const data = addCartItemSchema.parse(body);

    // Fetch product to snapshot its current data
    const product = await Product.findById(data.productId)
      .select("name slug sku price comparePrice images stock status isActive")
      .lean();

    if (!product)                            return api404("Product not found");
    if (!product.isActive)                   return api400("This product is no longer available");
    if (product.status === "archived")       return api400("This product is no longer available");
    if (product.stock < data.quantity && !product.allowBackorder) {
      return api400(`Only ${product.stock} unit(s) in stock`);
    }

    cart.addItem({
      productId:          product._id,
      variantId:          data.variantId ?? null,
      name:               product.name,
      slug:               product.slug,
      image:              product.images?.[0] ?? "",
      sku:                product.sku ?? "",
      price:              product.price,
      comparePrice:       product.comparePrice ?? null,
      quantity:           data.quantity,
      selectedAttributes: data.selectedAttributes,
      stock:              product.stock,
    });

    cart.recalculateTotals({ shippingCost: 99 });
    await cart.save();

    const res = apiSuccess(cart, "Item added to cart");
    return attachGuestCookie(res, owner);
  }

  // ── UPDATE ─────────────────────────────────────────────────────────
  if (action === "update") {
    const data = updateCartItemSchema.parse(body);

    if (data.quantity > 0) {
      // Stock check
      const product = await Product.findById(data.productId)
        .select("stock allowBackorder").lean();
      if (product && product.stock < data.quantity && !product.allowBackorder) {
        return api400(`Only ${product.stock} unit(s) in stock`);
      }
    }

    cart.updateQuantity(data.productId, data.quantity, data.variantId ?? null);
    cart.recalculateTotals({ shippingCost: 99 });
    await cart.save();

    return apiSuccess(cart, "Cart updated");
  }

  // ── REMOVE ──────────────────────────────────────────────────────────
  if (action === "remove") {
    const { productId, variantId = null } = body;
    if (!productId) return api400("productId is required");

    cart.removeItem(productId, variantId);
    cart.recalculateTotals({ shippingCost: 99 });
    await cart.save();

    return apiSuccess(cart, "Item removed");
  }

  // ── APPLY COUPON ────────────────────────────────────────────────────
  if (action === "apply_coupon") {
    const { code } = applyCouponSchema.parse(body);

    // Simple static coupon lookup — replace with a Coupon model later
    const COUPONS = {
      PAWPURE10: { discountType: "percentage", discountValue: 10, minOrderValue: 499, maxDiscount: 200 },
      WELCOME50: { discountType: "flat",       discountValue: 50, minOrderValue: 0 },
      FREESHIP:  { discountType: "flat",       discountValue: 99, minOrderValue: 999 },
    };

    const coupon = COUPONS[code];
    if (!coupon) return api404("Invalid or expired coupon code");

    if (cart.subtotal < coupon.minOrderValue) {
      return api400(
        `This coupon requires a minimum order of ₹${coupon.minOrderValue}`
      );
    }

    cart.applyCoupon({ code, ...coupon });
    cart.recalculateTotals({ shippingCost: 99 });
    await cart.save();

    return apiSuccess(cart, `Coupon "${code}" applied successfully`);
  }

  // ── REMOVE COUPON ───────────────────────────────────────────────────
  if (action === "remove_coupon") {
    cart.removeCoupon();
    cart.recalculateTotals({ shippingCost: 99 });
    await cart.save();

    return apiSuccess(cart, "Coupon removed");
  }

  // ── CLEAR ────────────────────────────────────────────────────────────
  if (action === "clear") {
    cart.clear();
    await cart.save();

    return apiSuccess(cart, "Cart cleared");
  }

  return api400(`Unknown action: ${action}`);
});

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/cart
// Permanently delete the cart document.
// ─────────────────────────────────────────────────────────────────────────────
export const DELETE = withErrorHandler(async (req) => {
  await connectDB();

  const owner = resolveCartOwner(req);
  const query =
    owner.type === "user"
      ? { userId: owner.userId, status: "active" }
      : { sessionId: owner.sessionId, status: "active" };

  await Cart.deleteOne(query);

  return apiSuccess(null, "Cart deleted");
});
