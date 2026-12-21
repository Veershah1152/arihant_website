import express from 'express';
import Banner from '../models/Banner.js';
import { protect, requireAdmin } from '../middleware/auth.js';
import { ApiError, asyncHandler } from '../utils/apiError.js';

const router = express.Router();

// GET /api/banners (public)
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { placement, includeInactive } = req.query;
    const filter = {};
    if (placement) filter.placement = placement;
    if (includeInactive !== 'true') {
      filter.isActive = true;
      const now = new Date();
      filter.$and = [
        { $or: [{ startDate: null }, { startDate: { $lte: now } }] },
        { $or: [{ endDate: null }, { endDate: { $gte: now } }] },
      ];
    }
    const banners = await Banner.find(filter).sort({ displayOrder: 1, createdAt: -1 }).lean();
    res.json({ success: true, banners });
  })
);

// POST /api/banners (admin)
router.post(
  '/',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const banner = await Banner.create(req.body);
    res.status(201).json({ success: true, banner });
  })
);

// PUT /api/banners/:id (admin)
router.put(
  '/:id',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const banner = await Banner.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!banner) throw new ApiError(404, 'Banner not found.');
    res.json({ success: true, banner });
  })
);

// DELETE /api/banners/:id (admin)
router.delete(
  '/:id',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const banner = await Banner.findByIdAndDelete(req.params.id);
    if (!banner) throw new ApiError(404, 'Banner not found.');
    res.json({ success: true, message: 'Banner deleted.' });
  })
);

export default router;
