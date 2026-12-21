import express from 'express';
import User from '../models/User.js';
import Product from '../models/Product.js';
import { protect } from '../middleware/auth.js';
import { ApiError, asyncHandler } from '../utils/apiError.js';

const router = express.Router();

// GET /api/wishlist
router.get(
  '/',
  protect,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).populate({
      path: 'wishlist',
      populate: { path: 'category', select: 'name slug' },
    });
    const items = (user.wishlist || []).filter((p) => p && p.isActive);
    res.json({ success: true, wishlist: items });
  })
);

// POST /api/wishlist/toggle
router.post(
  '/toggle',
  protect,
  asyncHandler(async (req, res) => {
    const { productId } = req.body;
    const product = await Product.findById(productId);
    if (!product) throw new ApiError(404, 'Product not found.');

    const user = await User.findById(req.user._id);
    const exists = user.wishlist.some((id) => id.toString() === productId);
    if (exists) {
      user.wishlist = user.wishlist.filter((id) => id.toString() !== productId);
    } else {
      user.wishlist.push(productId);
    }
    await user.save();

    res.json({
      success: true,
      wishlisted: !exists,
      wishlistIds: user.wishlist.map((id) => id.toString()),
    });
  })
);

// POST /api/wishlist/sync (sync guest local wishlist after login)
router.post(
  '/sync',
  protect,
  asyncHandler(async (req, res) => {
    const { productIds = [] } = req.body;
    if (!Array.isArray(productIds) || productIds.length === 0) {
      const user = await User.findById(req.user._id);
      return res.json({ success: true, wishlistIds: user.wishlist.map((id) => id.toString()) });
    }
    const validProducts = await Product.find({ _id: { $in: productIds } }).select('_id');
    const user = await User.findById(req.user._id);
    const set = new Set(user.wishlist.map((id) => id.toString()));
    validProducts.forEach((p) => set.add(p._id.toString()));
    user.wishlist = Array.from(set);
    await user.save();
    res.json({ success: true, wishlistIds: user.wishlist.map((id) => id.toString()) });
  })
);

export default router;
