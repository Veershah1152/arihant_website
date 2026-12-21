import express from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import Inquiry from '../models/Inquiry.js';
import { protect, requireAdmin } from '../middleware/auth.js';
import { asyncHandler } from '../utils/apiError.js';

const router = express.Router();

// GET /api/analytics/overview (admin)
router.get(
  '/overview',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const days = Math.min(365, Math.max(7, Number(req.query.days) || 30));
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const [
      revenueAgg,
      periodAgg,
      statusCounts,
      dailyTrend,
      topProducts,
      lowStockProducts,
      customerCount,
      pendingVerifications,
      newInquiries,
      totalProducts,
      recentOrders,
    ] = await Promise.all([
      Order.aggregate([
        { $match: { orderStatus: { $ne: 'cancelled' } } },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$totalAmount' },
            paidRevenue: {
              $sum: { $cond: [{ $eq: ['$paymentStatus', 'paid'] }, '$totalAmount', 0] },
            },
            orderCount: { $sum: 1 },
            avgOrderValue: { $avg: '$totalAmount' },
          },
        },
      ]),
      Order.aggregate([
        { $match: { createdAt: { $gte: since }, orderStatus: { $ne: 'cancelled' } } },
        { $group: { _id: null, revenue: { $sum: '$totalAmount' }, orders: { $sum: 1 } } },
      ]),
      Order.aggregate([{ $group: { _id: '$orderStatus', count: { $sum: 1 } } }]),
      Order.aggregate([
        { $match: { createdAt: { $gte: since }, orderStatus: { $ne: 'cancelled' } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            revenue: { $sum: '$totalAmount' },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Order.aggregate([
        { $match: { orderStatus: { $ne: 'cancelled' } } },
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.product',
            name: { $first: '$items.name' },
            image: { $first: '$items.image' },
            unitsSold: { $sum: '$items.quantity' },
            revenue: { $sum: '$items.lineTotal' },
          },
        },
        { $sort: { revenue: -1 } },
        { $limit: 5 },
      ]),
      Product.find({
        isActive: true,
        $expr: { $lte: ['$stock', '$lowStockThreshold'] },
      })
        .select('name sku stock lowStockThreshold images price')
        .sort({ stock: 1 })
        .limit(8)
        .lean(),
      User.countDocuments({ role: 'customer' }),
      Order.countDocuments({ paymentStatus: 'verification_pending' }),
      Inquiry.countDocuments({ status: 'new' }),
      Product.countDocuments({ isActive: true }),
      Order.find()
        .sort({ createdAt: -1 })
        .limit(6)
        .select('orderNumber shippingAddress.fullName totalAmount paymentStatus paymentMethod orderStatus createdAt')
        .lean(),
    ]);

    const paymentBreakdown = await Order.aggregate([
      { $match: { orderStatus: { $ne: 'cancelled' } } },
      {
        $group: {
          _id: '$paymentMethod',
          count: { $sum: 1 },
          amount: { $sum: '$totalAmount' },
        },
      },
    ]);

    const rev = revenueAgg[0] || {
      totalRevenue: 0,
      paidRevenue: 0,
      orderCount: 0,
      avgOrderValue: 0,
    };

    res.json({
      success: true,
      summary: {
        totalRevenue: Math.round(rev.totalRevenue),
        paidRevenue: Math.round(rev.paidRevenue),
        totalOrders: rev.orderCount,
        avgOrderValue: Math.round(rev.avgOrderValue || 0),
        periodRevenue: Math.round(periodAgg[0]?.revenue || 0),
        periodOrders: periodAgg[0]?.orders || 0,
        customerCount,
        totalProducts,
        pendingVerifications,
        newInquiries,
      },
      statusCounts: statusCounts.map((s) => ({ status: s._id, count: s.count })),
      dailyTrend: dailyTrend.map((d) => ({ date: d._id, revenue: Math.round(d.revenue), orders: d.orders })),
      paymentBreakdown: paymentBreakdown.map((p) => ({
        method: p._id,
        count: p.count,
        amount: Math.round(p.amount),
      })),
      topProducts,
      lowStockProducts,
      recentOrders,
    });
  })
);

export default router;
