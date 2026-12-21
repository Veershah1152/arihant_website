import express from 'express';
import BlogPost from '../models/BlogPost.js';
import { protect, requireAdmin } from '../middleware/auth.js';
import { ApiError, asyncHandler } from '../utils/apiError.js';
import { slugify } from '../utils/helpers.js';

const router = express.Router();

// GET /api/blogs
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { category, includeDrafts, limit = 20 } = req.query;
    const filter = {};
    if (includeDrafts !== 'true') filter.isPublished = true;
    if (category && category !== 'all') filter.category = category;
    const posts = await BlogPost.find(filter)
      .sort({ publishedAt: -1, createdAt: -1 })
      .limit(Math.min(100, Number(limit) || 20))
      .lean();
    res.json({ success: true, posts });
  })
);

// GET /api/blogs/:slug
router.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const post = await BlogPost.findOneAndUpdate(
      { slug: req.params.slug.toLowerCase() },
      { $inc: { views: 1 } },
      { new: true }
    ).lean();
    if (!post) throw new ApiError(404, 'Article not found.');
    res.json({ success: true, post });
  })
);

// POST /api/blogs (admin)
router.post(
  '/',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const data = { ...req.body };
    data.slug = slugify(data.slug || data.title);
    if (data.content) {
      const words = String(data.content).split(/\s+/).length;
      data.readTimeMinutes = Math.max(2, Math.ceil(words / 180));
    }
    const post = await BlogPost.create(data);
    res.status(201).json({ success: true, post });
  })
);

// PUT /api/blogs/:id (admin)
router.put(
  '/:id',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const data = { ...req.body };
    if (data.slug) data.slug = slugify(data.slug);
    if (data.content) {
      const words = String(data.content).split(/\s+/).length;
      data.readTimeMinutes = Math.max(2, Math.ceil(words / 180));
    }
    const post = await BlogPost.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });
    if (!post) throw new ApiError(404, 'Article not found.');
    res.json({ success: true, post });
  })
);

// DELETE /api/blogs/:id (admin)
router.delete(
  '/:id',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const post = await BlogPost.findByIdAndDelete(req.params.id);
    if (!post) throw new ApiError(404, 'Article not found.');
    res.json({ success: true, message: 'Article deleted.' });
  })
);

export default router;
