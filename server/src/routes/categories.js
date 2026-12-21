import express from 'express';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { protect, requireAdmin } from '../middleware/auth.js';
import { ApiError, asyncHandler } from '../utils/apiError.js';
import { slugify } from '../utils/helpers.js';

const router = express.Router();

// GET /api/categories (public)
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { includeInactive, featured } = req.query;
    const filter = {};
    if (includeInactive !== 'true') filter.isActive = true;
    if (featured === 'true') filter.isFeatured = true;

    const categories = await Category.find(filter).sort({ displayOrder: 1, name: 1 }).lean();

    const counts = await Product.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));

    const enriched = categories.map((cat) => ({
      ...cat,
      productCount: countMap.get(cat._id.toString()) || 0,
    }));

    res.json({ success: true, categories: enriched });
  })
);

// GET /api/categories/:slug
router.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const category = await Category.findOne({ slug: req.params.slug.toLowerCase() }).lean();
    if (!category) throw new ApiError(404, 'Category not found.');
    const productCount = await Product.countDocuments({ category: category._id, isActive: true });
    res.json({ success: true, category: { ...category, productCount } });
  })
);

// POST /api/categories (admin)
router.post(
  '/',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { name } = req.body;
    if (!name) throw new ApiError(400, 'Category name is required.');
    const slug = slugify(req.body.slug || name);
    const category = await Category.create({ ...req.body, slug });
    res.status(201).json({ success: true, category });
  })
);

// PUT /api/categories/:id (admin)
router.put(
  '/:id',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const payload = { ...req.body };
    if (payload.slug) payload.slug = slugify(payload.slug);
    else if (payload.name && !payload.preserveSlug) payload.slug = slugify(payload.name);

    const category = await Category.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });
    if (!category) throw new ApiError(404, 'Category not found.');
    res.json({ success: true, category });
  })
);

// DELETE /api/categories/:id (admin)
router.delete(
  '/:id',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const linkedCount = await Product.countDocuments({ category: req.params.id });
    if (linkedCount > 0) {
      throw new ApiError(
        400,
        `Cannot delete category with ${linkedCount} linked product(s). Reassign or remove those products first.`
      );
    }
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) throw new ApiError(404, 'Category not found.');
    res.json({ success: true, message: 'Category deleted successfully.' });
  })
);

export default router;
