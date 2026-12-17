import ContactMessage from "../models/ContactMessage.js";
import Product from "../models/Product.js";
import Story from "../models/Story.js";
import User from "../models/User.js";

/**
 * GET /api/admin/stats
 * Returns aggregated editorial, shop, inquiry, and reader counts (editor only).
 */
export const getAdminStats = async (_req, res, next) => {
  try {
    const [
      storyAgg,
      totalProducts,
      inStockProducts,
      totalContacts,
      unreadContacts,
      totalReaders,
    ] = await Promise.all([
      Story.aggregate([
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            published: {
              $sum: { $cond: [{ $eq: ["$status", "published"] }, 1, 0] },
            },
            drafts: {
              $sum: { $cond: [{ $eq: ["$status", "draft"] }, 1, 0] },
            },
            totalViews: { $sum: "$views" },
            totalShares: { $sum: "$shares" },
          },
        },
      ]),
      Product.countDocuments({}),
      Product.countDocuments({ inStock: true }),
      ContactMessage.countDocuments({}),
      ContactMessage.countDocuments({ status: "new" }),
      User.countDocuments({ role: "reader" }),
    ]);

    const storySummary = storyAgg[0] || {
      total: 0,
      published: 0,
      drafts: 0,
      totalViews: 0,
      totalShares: 0,
    };

    return res.status(200).json({
      stories: {
        total: storySummary.total,
        published: storySummary.published,
        drafts: storySummary.drafts,
        totalViews: storySummary.totalViews,
        totalShares: storySummary.totalShares,
      },
      products: {
        total: totalProducts,
        inStock: inStockProducts,
      },
      contacts: {
        total: totalContacts,
        unread: unreadContacts,
      },
      readers: totalReaders,
    });
  } catch (error) {
    return next(error);
  }
};
