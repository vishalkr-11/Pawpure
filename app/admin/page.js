import connectDB   from "@/lib/db";
import Order        from "@/models/Order";
import Product      from "@/models/Product";
import User         from "@/models/User";
import Review       from "@/models/Review";
import DashboardUI  from "@/components/admin/DashboardUI";

export const metadata = { title: "Admin — Dashboard" };
export const revalidate = 0; // always fresh

async function getData() {
  try {
    await connectDB();

    const now     = new Date();
    const bom     = new Date(now.getFullYear(), now.getMonth(), 1);       // beginning of month
    const last30  = new Date(Date.now() - 30 * 86_400_000);
    const prev30s = new Date(Date.now() - 60 * 86_400_000);
    const prev30e = last30;

    const [
      allTimeStats,
      thisMonthStats,
      prevMonthStats,
      totalProducts,
      activeProducts,
      lowStockItems,
      outOfStockCount,
      totalUsers,
      newUsersThisMonth,
      pendingReviews,
      recentOrders,
      ordersByStatus,
      revenueByDay,
      topProducts,
    ] = await Promise.all([
      // Revenue / order totals
      Order.getDashboardStats(),
      Order.getDashboardStats({ startDate: bom }),
      Order.getDashboardStats({ startDate: prev30s, endDate: prev30e }),

      // Products
      Product.countDocuments({ isActive: true }),
      Product.countDocuments({ isActive: true, status: "active" }),
      Product.find({ stock: { $gt: 0, $lte: 5 }, isActive: true })
        .select("name stock slug category")
        .sort({ stock: 1 })
        .limit(10)
        .lean(),
      Product.countDocuments({ stock: 0, isActive: true }),

      // Users
      User.countDocuments({ isActive: true }),
      User.countDocuments({ isActive: true, createdAt: { $gte: bom } }),

      // Reviews
      Review.countDocuments({ isApproved: false, isSpam: false }),

      // Recent orders for table
      Order.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .select("orderNumber customerInfo total status createdAt payment.last4 payment.brand items")
        .lean(),

      // Orders by status (pie/counts)
      Order.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),

      // Revenue per day for last 30 days (bar chart)
      Order.aggregate([
        { $match: { isPaid: true, createdAt: { $gte: last30 } } },
        {
          $group: {
            _id:     { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            revenue: { $sum: "$total" },
            orders:  { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),

      // Top 5 products by purchase count
      Product.find({ isActive: true })
        .sort({ purchases: -1 })
        .limit(5)
        .select("name purchases rating price images slug")
        .lean(),
    ]);

    return JSON.parse(JSON.stringify({
      allTimeStats,
      thisMonthStats,
      prevMonthStats,
      products: { total: totalProducts, active: activeProducts, lowStock: lowStockItems, outOfStock: outOfStockCount },
      users:    { total: totalUsers, newThisMonth: newUsersThisMonth },
      reviews:  { pending: pendingReviews },
      recentOrders,
      ordersByStatus: Object.fromEntries(ordersByStatus.map((s) => [s._id, s.count])),
      revenueByDay,
      topProducts,
    }));
  } catch (err) {
    console.error("[Admin Dashboard]", err.message);
    return null;
  }
}

export default async function AdminDashboardPage() {
  const data = await getData();
  return <DashboardUI data={data} />;
}
