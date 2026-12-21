import express from 'express';
import User from '../models/User.js';
import Order from '../models/Order.js';
import { protect, requireAdmin } from '../middleware/auth.js';
import { ApiError, asyncHandler } from '../utils/apiError.js';
import { escapeRegex } from '../utils/helpers.js';

const router = express.Router();

// GET /api/customers (admin)
router.get(
  '/',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { search } = req.query;
    const filter = { role: 'customer' };
    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
    }

    const users = await User.find(filter)
      .select('-passwordHash')
      .sort({ createdAt: -1 })
      .lean();

    const spendStats = await Order.aggregate([
      { $match: { user: { $ne: null }, orderStatus: { $ne: 'cancelled' } } },
      {
        $group: {
          _id: '$user',
          orderCount: { $sum: 1 },
          totalSpent: { $sum: '$totalAmount' },
          lastOrderAt: { $max: '$createdAt' },
        },
      },
    ]);
    const statsMap = new Map(spendStats.map((s) => [s._id.toString(), s]));

    const customers = users.map((u) => {
      const stat = statsMap.get(u._id.toString());
      return {
        ...u,
        orderCount: stat?.orderCount || 0,
        totalSpent: Math.round(stat?.totalSpent || 0),
        lastOrderAt: stat?.lastOrderAt || null,
      };
    });

    res.json({ success: true, customers });
  })
);

// GET /api/customers/:id (admin)
router.get(
  '/:id',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const customer = await User.findById(req.params.id).select('-passwordHash').lean();
    if (!customer) throw new ApiError(404, 'Customer not found.');
    const orders = await Order.find({
      $or: [{ user: customer._id }, { guestEmail: customer.email }],
    })
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, customer, orders });
  })
);

// PUT /api/customers/:id/status (admin)
router.put(
  '/:id/status',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const customer = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: Boolean(req.body.isActive) },
      { new: true }
    ).select('-passwordHash');
    if (!customer) throw new ApiError(404, 'Customer not found.');
    res.json({ success: true, customer });
  })
);

export default router;
