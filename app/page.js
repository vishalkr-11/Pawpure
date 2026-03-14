import HeroSection     from "@/components/home/HeroSection";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import CategoryGrid     from "@/components/home/CategoryGrid";
import TrustBadges      from "@/components/home/TrustBadges";
import Testimonials     from "@/components/home/Testimonials";
import BrandStory       from "@/components/home/BrandStory";
import NewsletterCTA    from "@/components/home/NewsletterCTA";
import connectDB        from "@/lib/db";
import Product          from "@/models/Product";

export const metadata = {
  title:       "PAWPURE — Premium Dog Accessories",
  description: "Thoughtfully designed collars, harnesses, beds & more for dogs who deserve the best.",
};

// Re-validate the home page every 60 seconds (ISR)
export const revalidate = 60;

async function getFeaturedProducts() {
  try {
    await connectDB();
    const products = await Product.find({ isFeatured: true, isActive: true, status: "active" })
      .sort({ purchases: -1 })
      .limit(8)
      .select("name slug price comparePrice images rating reviewCount stock isFeatured category")
      .lean();
    return JSON.parse(JSON.stringify(products));
  } catch {
    return [];
  }
}

async function getNewArrivals() {
  try {
    await connectDB();
    const products = await Product.find({ isNew: true, isActive: true, status: "active" })
      .sort({ createdAt: -1 })
      .limit(4)
      .select("name slug price comparePrice images rating reviewCount stock category")
      .lean();
    return JSON.parse(JSON.stringify(products));
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const [featured, newArrivals] = await Promise.all([
    getFeaturedProducts(),
    getNewArrivals(),
  ]);

  return (
    <>
      <HeroSection />
      <TrustBadges variant="strip" />
      <FeaturedProducts products={featured} />
      <CategoryGrid />
      <BrandStory />
      <FeaturedProducts
        products={newArrivals}
        heading="New Arrivals"
        subheading="Fresh drops for discerning dog parents."
        viewAllHref="/shop?sort=createdAt&order=desc"
      />
      <Testimonials />
      <NewsletterCTA />
    </>
  );
}
