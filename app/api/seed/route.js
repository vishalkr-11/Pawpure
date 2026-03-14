import connectDB from "@/lib/db";
import Product from "@/models/Product";
import { withErrorHandler, apiCreated, apiError } from "@/lib/apiHelpers";

const SEED_PRODUCTS = [
  {
    name:             "Heritage Leather Collar",
    shortDescription: "Handcrafted full-grain leather collar with solid brass hardware.",
    description:
      "The Heritage Leather Collar is made from premium vegetable-tanned full-grain leather that develops a beautiful patina over time. Solid brass D-ring and buckle ensure maximum strength without compromising on elegance. Padded inner lining protects your dog's neck, while the classic stitching adds a touch of old-world craftsmanship. Available in adjustable sizes suitable for all breeds.",
    price:        1299,
    comparePrice: 1699,
    category:     "collars",
    subcategory:  "leather",
    tags:         ["leather", "handcrafted", "premium", "brass", "collar"],
    images:       [
      "https://images.unsplash.com/photo-1601758003122-53c40e686a19?w=600",
      "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=600",
    ],
    stock:        42,
    isFeatured:   true,
    isNewArrival :        false,
    isBestSeller: true,
    attributes: {
      material:    "Full-grain leather",
      hardware:    "Solid brass",
      width:       "2.5 cm",
      sizes:       "XS, S, M, L, XL",
    },
    seo: {
      metaTitle:       "Heritage Leather Dog Collar | PAWPURE",
      metaDescription: "Handcrafted full-grain leather dog collar with brass hardware. Premium quality for discerning dog parents.",
    },
    rating:      4.9,
    reviewCount: 127,
    ratingBreakdown: { 1: 1, 2: 0, 3: 2, 4: 8, 5: 116 },
  },
  {
    name:             "TrailBlaze Adventure Harness",
    shortDescription: "No-pull padded harness designed for active outdoor dogs.",
    description:
      "The TrailBlaze Adventure Harness is built for dogs who love the outdoors as much as you do. Dual clip design — front clip discourages pulling, back clip for casual walks. The breathable mesh padding prevents chafing on long hikes while the reflective trim keeps your dog visible in low light. Adjustable at 5 points for the perfect fit. Includes a built-in handle for lifting over obstacles.",
    price:        1799,
    comparePrice: 2199,
    category:     "harnesses",
    subcategory:  "no-pull",
    tags:         ["harness", "no-pull", "outdoor", "padded", "reflective"],
    images:       [
      "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=600",
      "https://images.unsplash.com/photo-1601758003122-53c40e686a19?w=600",
    ],
    stock:        38,
    isFeatured:   true,
    isNewArrival :        true,
    attributes: {
      material:   "Breathable mesh + nylon",
      clips:      "Front + back",
      reflective: "Yes",
      sizes:      "XS, S, M, L, XL, XXL",
    },
    seo: {
      metaTitle:       "TrailBlaze No-Pull Dog Harness | PAWPURE",
      metaDescription: "Padded, adjustable, no-pull dog harness with reflective trim. Perfect for hikes and outdoor adventures.",
    },
    rating:      4.8,
    reviewCount: 89,
    ratingBreakdown: { 1: 0, 2: 1, 3: 3, 4: 10, 5: 75 },
  },
  {
    name:             "CloudRest Orthopedic Dog Bed",
    shortDescription: "Memory foam dog bed with removable, machine-washable cover.",
    description:
      "Give your dog the sleep they deserve with the CloudRest Orthopedic Bed. The 4-inch high-density memory foam base contours to your dog's body, relieving pressure on joints and providing the support senior dogs especially need. The plush velvet cover is fully removable and machine washable. Non-slip base keeps the bed in place on any floor surface. Available in three sizes to fit any breed.",
    price:        2499,
    comparePrice: 3199,
    category:     "beds",
    subcategory:  "orthopedic",
    tags:         ["bed", "orthopedic", "memory-foam", "washable", "senior"],
    images:       [
      "https://images.unsplash.com/photo-1560743173-567a3b5658b1?w=600",
      "https://images.unsplash.com/photo-1601758003122-53c40e686a19?w=600",
    ],
    stock:        24,
    isFeatured:   true,
    isNewArrival :        false,
    attributes: {
      foam:       "4-inch high-density memory foam",
      cover:      "Removable velvet, machine washable",
      base:       "Anti-slip",
      sizes:      "Small (60×45 cm), Medium (90×60 cm), Large (110×80 cm)",
    },
    seo: {
      metaTitle:       "CloudRest Orthopedic Dog Bed | PAWPURE",
      metaDescription: "Memory foam dog bed with removable washable cover. Supports joints for senior and all-age dogs.",
    },
    rating:      4.9,
    reviewCount: 203,
    ratingBreakdown: { 1: 1, 2: 1, 3: 5, 4: 22, 5: 174 },
  },
  {
    name:             "Artisan Ceramic Bowl Set",
    shortDescription: "Handmade ceramic bowl set with anti-slip bamboo stand.",
    description:
      "Elevate your dog's mealtime with this artisan ceramic bowl set. Each bowl is hand-thrown from food-safe stoneware clay and finished with a lead-free glaze. The elevated bamboo stand keeps bowls at a comfortable height to improve digestion and reduce neck strain. Anti-skid silicone feet prevent sliding. The set includes two bowls — one for food, one for water — and the stand is finished in natural bamboo. Dishwasher safe bowls.",
    price:        999,
    comparePrice: 1299,
    category:     "bowls",
    subcategory:  "ceramic",
    tags:         ["bowl", "ceramic", "bamboo", "elevated", "handmade"],
    images:       [
      "https://images.unsplash.com/photo-1589941013453-ec89f33b5e95?w=600",
      "https://images.unsplash.com/photo-1601758003122-53c40e686a19?w=600",
    ],
    stock:        61,
    isFeatured:   false,
    isNewArrival :        false,
    attributes: {
      material:    "Food-safe stoneware ceramic",
      stand:       "Natural bamboo",
      dishwasher:  "Safe (bowls only)",
      capacity:    "600ml each",
      sizes:       "Standard (600ml), Large (900ml)",
    },
    seo: {
      metaTitle:       "Artisan Ceramic Dog Bowl Set | PAWPURE",
      metaDescription: "Handmade ceramic dog bowls on an elevated bamboo stand. Food-safe, dishwasher safe, and beautifully crafted.",
    },
    rating:      4.7,
    reviewCount: 156,
    ratingBreakdown: { 1: 2, 2: 1, 3: 8, 4: 25, 5: 120 },
  },
  {
    name:             "Alpine Braided Rope Leash",
    shortDescription: "3-strand braided climbing rope leash with padded handle.",
    description:
      "The Alpine Braided Rope Leash is constructed from solid 3-strand braided climbing rope — the same material trusted by mountaineers. This gives it exceptional strength while remaining lightweight. The thick padded neoprene handle ensures grip comfort on long walks or if your dog suddenly pulls. A solid stainless steel carabiner-style clasp locks securely to any collar or harness D-ring. The natural rope absorbs moisture and dries quickly, making it ideal for water-loving dogs.",
    price:        849,
    comparePrice: 1099,
    category:     "leashes",
    subcategory:  "rope",
    tags:         ["leash", "rope", "braided", "padded", "stainless"],
    images:       [
      "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=600",
      "https://images.unsplash.com/photo-1560743173-567a3b5658b1?w=600",
    ],
    stock:        75,
    isFeatured:   false,
    isNewArrival:        true,
    attributes: {
      material:  "3-strand climbing rope",
      handle:    "Padded neoprene",
      clasp:     "Stainless steel carabiner",
      length:    "150 cm",
      thickness: "1.2 cm",
    },
    seo: {
      metaTitle:       "Alpine Braided Rope Dog Leash | PAWPURE",
      metaDescription: "Heavy-duty braided climbing rope dog leash with a padded handle and stainless steel carabiner clip.",
    },
    rating:      4.8,
    reviewCount: 94,
    ratingBreakdown: { 1: 0, 2: 1, 3: 2, 4: 12, 5: 79 },
  },
];

// POST /api/seed  (development only)
export const POST = withErrorHandler(async () => {
  if (process.env.NODE_ENV === "production") {
    return apiError("Seed endpoint is disabled in production", 403);
  }

  await connectDB();

  // Wipe existing products to start fresh
  await Product.deleteMany({});

  const products = await Product.insertMany(
    SEED_PRODUCTS.map((p) => ({
      ...p,
      isActive:  true,
      status:    "active",
      isNewArrival :     p.isNew ?? true,
    }))
  );

  return apiCreated(
    { count: products.length, products: products.map((p) => ({ _id: p._id, name: p.name, slug: p.slug })) },
    `Seeded ${products.length} products successfully`
  );
}

);
export const GET = POST;  // allow seeding via browser GET during dev
