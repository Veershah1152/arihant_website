import express from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import Inquiry from '../models/Inquiry.js';
import { PageView, UserSession } from '../models/Analytics.js';
import { protect, requireAdmin, optionalAuth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/apiError.js';

const router = express.Router();

// Track page view (public)
router.post(
  '/track',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const { page, referrer, sessionId, duration } = req.body;
    
    const userAgent = req.headers['user-agent'] || '';
    const deviceType = /mobile/i.test(userAgent) ? 'mobile' : /tablet/i.test(userAgent) ? 'tablet' : 'desktop';
    
    // Create page view
    await PageView.create({
      page,
      referrer,
      userAgent,
      deviceType,
      sessionId,
      userId: req.user?._id || null,
      duration: duration || 0,
      ip: req.ip || req.connection.remoteAddress,
    });

    // Update or create session
    const session = await UserSession.findOne({ sessionId });
    if (session) {
      session.pagesViewed += 1;
      session.totalDuration += duration || 0;
      session.lastActivity = new Date();
      await session.save();
    } else {
      await UserSession.create({
        sessionId,
        userId: req.user?._id || null,
        deviceType,
        pagesViewed: 1,
        totalDuration: duration || 0,
        ip: req.ip || req.connection.remoteAddress,
      });
    }

    res.json({ success: true });
  })
);

// Get website analytics (admin)
router.get(
  '/website',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const days = Math.min(365, Math.max(7, Number(req.query.days) || 30));
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const [
      totalPageViews,
      uniqueVisitors,
      totalSessions,
      avgSessionDuration,
      deviceBreakdown,
      topPages,
      dailyVisits,
      realtimeUsers,
      returningVisitors,
    ] = await Promise.all([
      // Total page views
      PageView.countDocuments({ createdAt: { $gte: since } }),
      
      // Unique visitors (by session)
      UserSession.countDocuments({ createdAt: { $gte: since } }),
      
      // Total sessions
      UserSession.countDocuments({ createdAt: { $gte: since } }),
      
      // Average session duration
      UserSession.aggregate([
        { $match: { createdAt: { $gte: since } } },
        { $group: { _id: null, avgDuration: { $avg: '$totalDuration' } } },
      ]),
      
      // Device breakdown
      UserSession.aggregate([
        { $match: { createdAt: { $gte: since } } },
        { $group: { _id: '$deviceType', count: { $sum: 1 } } },
      ]),
      
      // Top pages
      PageView.aggregate([
        { $match: { createdAt: { $gte: since } } },
        { $group: { _id: '$page', views: { $sum: 1 } } },
        { $sort: { views: -1 } },
        { $limit: 10 },
      ]),
      
      // Daily visits trend
      UserSession.aggregate([
        { $match: { createdAt: { $gte: since } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            visits: { $sum: 1 },
            pageViews: { $sum: '$pagesViewed' },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      
      // Realtime users (last 5 minutes)
      UserSession.countDocuments({
        lastActivity: { $gte: new Date(Date.now() - 5 * 60 * 1000) },
      }),
      
      // Returning visitors
      UserSession.countDocuments({
        createdAt: { $gte: since },
        isReturning: true,
      }),
    ]);

    const avgDuration = avgSessionDuration[0]?.avgDuration || 0;
    const bounceRate = totalPageViews > 0 ? Math.round((totalSessions / totalPageViews) * 100) : 0;

    res.json({
      success: true,
      summary: {
        totalPageViews,
        uniqueVisitors,
        totalSessions,
        avgSessionDuration: Math.round(avgDuration),
        bounceRate,
        realtimeUsers,
        newVisitors: totalSessions - returningVisitors,
        returningVisitors,
      },
      deviceBreakdown: deviceBreakdown.map(d => ({
        device: d._id,
        count: d.count,
        percentage: Math.round((d.count / totalSessions) * 100),
      })),
      topPages: topPages.map(p => ({
        page: p._id,
        views: p.views,
      })),
      dailyVisits: dailyVisits.map(d => ({
        date: d._id,
        visits: d.visits,
        pageViews: d.pageViews,
      })),
    });
  })
);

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
        { 
          $match: { 
            orderStatus: { $ne: 'cancelled' },
            paymentStatus: { $nin: ['failed', 'refunded'] },
            isDeleted: { $ne: true }
          } 
        },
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
        { 
          $match: { 
            createdAt: { $gte: since }, 
            orderStatus: { $ne: 'cancelled' },
            paymentStatus: { $nin: ['failed', 'refunded'] },
            isDeleted: { $ne: true }
          } 
        },
        { $group: { _id: null, revenue: { $sum: '$totalAmount' }, orders: { $sum: 1 } } },
      ]),
      Order.aggregate([
        { $match: { isDeleted: { $ne: true } } },
        { $group: { _id: '$orderStatus', count: { $sum: 1 } } }
      ]),
      Order.aggregate([
        { 
          $match: { 
            createdAt: { $gte: since }, 
            orderStatus: { $ne: 'cancelled' },
            paymentStatus: { $nin: ['failed', 'refunded'] },
            isDeleted: { $ne: true }
          } 
        },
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
        { 
          $match: { 
            orderStatus: { $ne: 'cancelled' },
            paymentStatus: { $nin: ['failed', 'refunded'] },
            isDeleted: { $ne: true }
          } 
        },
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
      Order.countDocuments({ paymentStatus: 'verification_pending', isDeleted: { $ne: true } }),
      Inquiry.countDocuments({ status: 'new' }),
      Product.countDocuments({ isActive: true }),
      Order.find({ isDeleted: { $ne: true } })
        .sort({ createdAt: -1 })
        .limit(6)
        .select('orderNumber shippingAddress.fullName totalAmount paymentStatus paymentMethod orderStatus createdAt')
        .lean(),
    ]);

    const paymentBreakdown = await Order.aggregate([
      { 
        $match: { 
          orderStatus: { $ne: 'cancelled' },
          paymentStatus: { $nin: ['failed', 'refunded'] },
          isDeleted: { $ne: true }
        } 
      },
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
