import { Suspense } from "react";
import connectDB    from "@/lib/db";
import Product      from "@/models/Product";
import ShopClient   from "@/components/shop/ShopClient";
import TrustBadges  from "@/components/home/TrustBadges";
import { PageHeader } from "@/components/common/PageHeader";

export const metadata = {
  title:       "Shop All Products",
  description: "Browse PAWPURE's full collection of premium dog collars, harnesses, beds, bowls and more.",
};

export const revalidate = 30;

const VALID_CATEGORIES = ["collars","harnesses","leashes","beds","bowls","toys","grooming","apparel","accessories","other"];
const VALID_SORT       = ["createdAt","price","rating","name","purchases"];

async function getProducts(searchParams) {
  try {
    await connectDB();

    const page     = Math.max(1, parseInt(searchParams?.page   ?? "1"));
    const limit    = 12;
    const skip     = (page - 1) * limit;
    const sortBy   = VALID_SORT.includes(searchParams?.sortBy) ? searchParams.sortBy : "createdAt";
    const order    = searchParams?.order === "asc" ? 1 : -1;
    const category = VALID_CATEGORIES.includes(searchParams?.category) ? searchParams.category : null;
    const search   = searchParams?.search?.trim() || null;
    const minPrice = parseFloat(searchParams?.minPrice) || null;
    const maxPrice = parseFloat(searchParams?.maxPrice) || null;
    const inStock  = searchParams?.inStock === "true";
    const featured = searchParams?.featured === "true";

    const filter = { isActive: true, status: { $ne: "archived" } };
    if (category)                  filter.category = category;
    if (featured)                  filter.isFeatured = true;
    if (inStock)                   filter.stock = { $gt: 0 };
    if (minPrice || maxPrice)      filter.price = {};
    if (minPrice)                  filter.price.$gte = minPrice;
    if (maxPrice)                  filter.price.$lte = maxPrice;
    if (search)                    filter.$text = { $search: search };

    const sort = search
      ? { score: { $meta: "textScore" }, [sortBy]: order }
      : { [sortBy]: order };

    const [products, total] = await Promise.all([
      Product.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .select("name slug price comparePrice images rating reviewCount stock isFeatured category isNew isBestSeller")
        .lean(),
      Product.countDocuments(filter),
    ]);

    return {
      products: JSON.parse(JSON.stringify(products)),
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  } catch (err) {
    console.error("[Shop] Failed to fetch products:", err.message);
    return { products: [], total: 0, page: 1, totalPages: 0 };
  }
}

async function getCategoryCounts() {
  try {
    await connectDB();
    const agg = await Product.aggregate([
      { $match: { isActive: true, status: { $ne: "archived" } } },
      { $group: { _id: "$category", count: { $sum: 1 } } },
    ]);
    return Object.fromEntries(agg.map((a) => [a._id, a.count]));
  } catch {
    return {};
  }
}

export default async function ShopPage({ searchParams }) {
  const [{ products, total, page, totalPages }, categoryCounts] = await Promise.all([
    getProducts(searchParams),
    getCategoryCounts(),
  ]);

  return (
    <>
      <PageHeader
        title="Shop All Products"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Shop" }]}
      />
      <TrustBadges variant="compact" />

      <div className="container mx-auto py-8">
        <Suspense fallback={null}>
          <ShopClient
            initialProducts={products}
            total={total}
            page={page}
            totalPages={totalPages}
            categoryCounts={categoryCounts}
            searchParams={searchParams ?? {}}
          />
        </Suspense>
      </div>
    </>
  );
}
