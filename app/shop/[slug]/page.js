import { notFound }    from "next/navigation";
import Image            from "next/image";
import connectDB        from "@/lib/db";
import Product          from "@/models/Product";
import Review           from "@/models/Review";
import ImageGallery     from "@/components/product/ImageGallery";
import ProductInfo      from "@/components/product/ProductInfo";
import ReviewSection    from "@/components/product/ReviewSection";
import RelatedProducts  from "@/components/product/RelatedProducts";
import TrustBadges      from "@/components/home/TrustBadges";
import { Breadcrumb } from "@/components/common/PageHeader";

export async function generateMetadata({ params }) {
  await connectDB();
  const product = await Product.findOne({ slug: params.slug }).select("name shortDescription images").lean();
  if (!product) return { title: "Product Not Found" };
  return {
    title:       product.name,
    description: product.shortDescription || `Buy ${product.name} at PAWPURE`,
    openGraph: { images: product.images?.[0] ? [{ url: product.images[0] }] : [] },
  };
}

async function getProduct(slug) {
  try {
    await connectDB();
    const product = await Product.findOne({ slug, isActive: true }).lean();
    return product ? JSON.parse(JSON.stringify(product)) : null;
  } catch { return null; }
}

async function getReviews(productId) {
  try {
    await connectDB();
    const { reviews, total } = await Review.getApprovedForProduct(productId, { limit: 6 });
    return { reviews: JSON.parse(JSON.stringify(reviews)), total };
  } catch { return { reviews: [], total: 0 }; }
}

async function getRelated(category, excludeId) {
  try {
    await connectDB();
    const products = await Product.find({ category, isActive: true, _id: { $ne: excludeId } })
      .sort({ rating: -1 }).limit(4)
      .select("name slug price comparePrice images rating reviewCount stock")
      .lean();
    return JSON.parse(JSON.stringify(products));
  } catch { return []; }
}

export default async function ProductPage({ params }) {
  const product = await getProduct(params.slug);
  if (!product) notFound();

  const [{ reviews, total: reviewTotal }, related] = await Promise.all([
    getReviews(product._id),
    getRelated(product.category, product._id),
  ]);

  return (
    <div className="bg-white">
      <div className="container mx-auto py-6">
        <Breadcrumb
          items={[
            { label: "Home",  href: "/" },
            { label: "Shop",  href: "/shop" },
            { label: product.category, href: `/shop?category=${product.category}` },
            { label: product.name },
          ]}
        />
      </div>

      <div className="container mx-auto pb-16">
        {/* Main product section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 xl:gap-16 mb-16">
          <ImageGallery images={product.images} productName={product.name} />
          <ProductInfo product={product} />
        </div>

        {/* Trust strip */}
        <div className="mb-16">
          <TrustBadges variant="compact" />
        </div>

        {/* Reviews */}
        <ReviewSection
          productId={product._id}
          reviews={reviews}
          total={reviewTotal}
          rating={product.rating}
          reviewCount={product.reviewCount}
          ratingBreakdown={product.ratingBreakdown}
        />

        {/* Related */}
        {related.length > 0 && (
          <RelatedProducts products={related} category={product.category} />
        )}
      </div>
    </div>
  );
}
