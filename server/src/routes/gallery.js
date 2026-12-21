import express from 'express';
import GalleryItem from '../models/GalleryItem.js';
import { protect, requireAdmin } from '../middleware/auth.js';
import { ApiError, asyncHandler } from '../utils/apiError.js';

const router = express.Router();

// GET /api/gallery
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { category, includeInactive } = req.query;
    const filter = {};
    if (includeInactive !== 'true') filter.isActive = true;
    if (category && category !== 'All') filter.category = category;
    const items = await GalleryItem.find(filter).sort({ displayOrder: 1, createdAt: -1 }).lean();
    res.json({ success: true, items });
  })
);

// POST /api/gallery (admin)
router.post(
  '/',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const item = await GalleryItem.create(req.body);
    res.status(201).json({ success: true, item });
  })
);

// PUT /api/gallery/:id (admin)
router.put(
  '/:id',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const item = await GalleryItem.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!item) throw new ApiError(404, 'Gallery item not found.');
    res.json({ success: true, item });
  })
);

// DELETE /api/gallery/:id (admin)
router.delete(
  '/:id',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const item = await GalleryItem.findByIdAndDelete(req.params.id);
    if (!item) throw new ApiError(404, 'Gallery item not found.');
    res.json({ success: true, message: 'Gallery item deleted.' });
  })
);

export default router;
