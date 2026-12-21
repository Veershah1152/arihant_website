import express from 'express';
import Coupon from '../models/Coupon.js';
import { protect, requireAdmin } from '../middleware/auth.js';
import { ApiError, asyncHandler } from '../utils/apiError.js';

const router = express.Router();

// POST /api/coupons/validate (public)
router.post(
  '/validate',
  asyncHandler(async (req, res) => {
    const { code, subtotal = 0 } = req.body;
    if (!code) throw new ApiError(400, 'Please enter a coupon code.');

    const coupon = await Coupon.findOne({ code: String(code).trim().toUpperCase(), isActive: true });
    if (!coupon) throw new ApiError(404, 'Invalid or inactive coupon code.');
    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
      throw new ApiError(400, 'This coupon code has expired.');
    }
    if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) {
      throw new ApiError(400, 'This coupon code has reached its usage limit.');
    }
    if (Number(subtotal) < coupon.minOrderAmount) {
      throw new ApiError(
        400,
        `Minimum order value of ₹${coupon.minOrderAmount.toLocaleString('en-IN')} required for ${coupon.code}.`
      );
    }

    let discountAmount = 0;
    if (coupon.discountType === 'percentage') {
      discountAmount = Math.round((Number(subtotal) * coupon.discountValue) / 100);
      if (coupon.maxDiscountAmount > 0) {
        discountAmount = Math.min(discountAmount, coupon.maxDiscountAmount);
      }
    } else {
      discountAmount = Math.min(Number(subtotal), coupon.discountValue);
    }

    res.json({
      success: true,
      coupon: {
        code: coupon.code,
        description: coupon.description,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        discountAmount,
      },
    });
  })
);

// GET /api/coupons (admin)
router.get(
  '/',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const coupons = await Coupon.find().sort({ createdAt: -1 }).lean();
    res.json({ success: true, coupons });
  })
);

// POST /api/coupons (admin)
router.post(
  '/',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const coupon = await Coupon.create({
      ...req.body,
      code: String(req.body.code || '').trim().toUpperCase(),
    });
    res.status(201).json({ success: true, coupon });
  })
);

// PUT /api/coupons/:id (admin)
router.put(
  '/:id',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const data = { ...req.body };
    if (data.code) data.code = String(data.code).trim().toUpperCase();
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });
    if (!coupon) throw new ApiError(404, 'Coupon not found.');
    res.json({ success: true, coupon });
  })
);

// DELETE /api/coupons/:id (admin)
router.delete(
  '/:id',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    await Coupon.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Coupon deleted.' });
  })
);

export default router;
