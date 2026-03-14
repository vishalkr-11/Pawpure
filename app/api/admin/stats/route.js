import connectDB from "@/lib/db";
import Order from "@/models/Order";
import Product from "@/models/Product";
import User from "@/models/User";
import Review from "@/models/Review";
import { requireAdmin } from "@/lib/session";
import { withErrorHandler, apiSuccess } from "@/lib/apiHelpers";

// GET /api/admin/stats
export const GET = withErrorHandler(async (req) => {
  requireAdmin(req);
  await connectDB();

  const now        = new Date();
  const startOfDay = new Date(now.setHours(0, 0, 0, 0));
  const last30     = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const last7      = new Date(Date.now() - 7  * 24 * 60 * 60 * 1000);

  const [
    totalStats,
    last30Stats,
    last7Stats,
    todayStats,
    totalProducts,
    lowStockProducts,
    totalUsers,
    pendingReviews,
    recentOrders,
    ordersByStatus,
    revenueByDay,
  ] = await Promise.all([
    // All-time stats
    Order.getDashboardStats(),
    // Last 30 days
    Order.getDashboardStats({ startDate: last30 }),
    // Last 7 days
    Order.getDashboardStats({ startDate: last7 }),
    // Today
    Order.getDashboardStats({ startDate: startOfDay }),

    // Product counts
    Product.countDocuments({ isActive: true, status: { $ne: "archived" } }),
    Product.countDocuments({ stock: { $lte: 5, $gt: 0 } }),

    // User count
    User.countDocuments({ isActive: true }),

    // Pending review moderation
    Review.countDocuments({ isApproved: false, isSpam: false }),

    // Recent 5 orders for quick view
    Order.find().sort({ createdAt: -1 }).limit(5)
      .select("orderNumber customerInfo.name total status createdAt")
      .lean(),

    // Orders by status
    Order.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),

    // Revenue per day for the last 14 days
    Order.aggregate([
      { $match: { isPaid: true, createdAt: { $gte: new Date(Date.now() - 14 * 86400000) } } },
      {
        $group: {
          _id:     { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          revenue: { $sum: "$total" },
          orders:  { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  return apiSuccess(
    {
      overview: {
        allTime:  totalStats,
        last30d:  last30Stats,
        last7d:   last7Stats,
        today:    todayStats,
      },
      products: {
        total:    totalProducts,
        lowStock: lowStockProducts,
      },
      users: {
        total: totalUsers,
      },
      reviews: {
        pendingModeration: pendingReviews,
      },
      recentOrders,
      ordersByStatus: Object.fromEntries(ordersByStatus.map((s) => [s._id, s.count])),
      revenueByDay,
    },
    "Dashboard stats retrieved"
  );
});
