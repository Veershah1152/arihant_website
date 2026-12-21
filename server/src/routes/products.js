import express from 'express';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Review from '../models/Review.js';
import Order from '../models/Order.js';
import { protect, requireAdmin, optionalAuth } from '../middleware/auth.js';
import { ApiError, asyncHandler } from '../utils/apiError.js';
import { slugify, escapeRegex } from '../utils/helpers.js';

const router = express.Router();

// GET /api/products (public catalog with filters, search, sorting, pagination)
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const {
      category,
      collection,
      occasion,
      search,
      minPrice,
      maxPrice,
      customizable,
      inStock,
      featured,
      bestseller,
      newArrival,
      includeInactive,
      sort = 'featured',
      page = 1,
      limit = 12,
    } = req.query;

    const filter = {};
    if (includeInactive !== 'true') filter.isActive = true;

    if (category && category !== 'all') {
      if (mongoose.Types.ObjectId.isValid(category)) {
        filter.category = category;
      } else {
        const catDoc = await Category.findOne({ slug: category.toLowerCase() }).select('_id');
        if (!catDoc) {
          return res.json({
            success: true,
            products: [],
            pagination: { total: 0, page: 1, limit: Number(limit), totalPages: 0 },
          });
        }
        filter.category = catDoc._id;
      }
    }

    if (collection) {
      filter.collections = collection.toLowerCase();
    }
    if (occasion) {
      filter.occasions = occasion.toLowerCase();
    }
    if (customizable === 'true') filter.isCustomizable = true;
    if (inStock === 'true') filter.stock = { $gt: 0 };
    if (featured === 'true') filter.isFeatured = true;
    if (bestseller === 'true') filter.isBestseller = true;
    if (newArrival === 'true') filter.isNewArrival = true;

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== '' && minPrice !== undefined) filter.price.$gte = Number(minPrice);
      if (maxPrice !== '' && maxPrice !== undefined) filter.price.$lte = Number(maxPrice);
    }

    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { name: regex },
        { shortDescription: regex },
        { description: regex },
        { sku: regex },
        { tags: regex },
        { occasions: regex },
      ];
    }

    const sortMap = {
      featured: { isFeatured: -1, isBestseller: -1, createdAt: -1 },
      newest: { createdAt: -1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      bestseller: { soldCount: -1, isBestseller: -1 },
      rating: { averageRating: -1, reviewCount: -1 },
      name_asc: { name: 1 },
    };

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 12));
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name slug')
        .sort(sortMap[sort] || sortMap.featured)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Product.countDocuments(filter),
    ]);

    res.json({
      success: true,
      products,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  })
);

// GET /api/products/:identifier (slug or id)
router.get(
  '/:identifier',
  asyncHandler(async (req, res) => {
    const { identifier } = req.params;
    const query = mongoose.Types.ObjectId.isValid(identifier)
      ? { _id: identifier }
      : { slug: identifier.toLowerCase() };

    const product = await Product.findOne(query).populate('category', 'name slug description').lean();
    if (!product) throw new ApiError(404, 'Product not found.');

    const [related, reviews] = await Promise.all([
      Product.find({
        _id: { $ne: product._id },
        isActive: true,
        $or: [{ category: product.category?._id }, { collections: { $in: product.collections || [] } }],
      })
        .populate('category', 'name slug')
        .limit(4)
        .lean(),
      Review.find({ product: product._id, isApproved: true }).sort({ createdAt: -1 }).limit(20).lean(),
    ]);

    res.json({ success: true, product, related, reviews });
  })
);

// POST /api/products/:id/reviews
router.post(
  '/:id/reviews',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const { rating, title, comment, authorName, occasion } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) throw new ApiError(404, 'Product not found.');

    if (!rating || rating < 1 || rating > 5) {
      throw new ApiError(400, 'Please provide a rating between 1 and 5.');
    }
    if (!comment || !comment.trim()) {
      throw new ApiError(400, 'Please write a short review.');
    }

    let isVerifiedPurchase = false;
    if (req.user) {
      const delivered = await Order.exists({
        user: req.user._id,
        'items.product': product._id,
        orderStatus: { $in: ['delivered', 'shipped', 'confirmed'] },
      });
      isVerifiedPurchase = Boolean(delivered);
    }

    const review = await Review.create({
      product: product._id,
      user: req.user?._id || null,
      authorName: req.user?.name || authorName || 'Arihant Customer',
      rating: Number(rating),
      title: title ? title.trim() : '',
      comment: comment.trim(),
      occasion: occasion ? occasion.trim() : '',
      isVerifiedPurchase,
    });

    const stats = await Review.aggregate([
      { $match: { product: product._id, isApproved: true } },
      { $group: { _id: '$product', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);
    if (stats[0]) {
      product.averageRating = Math.round(stats[0].avg * 10) / 10;
      product.reviewCount = stats[0].count;
      await product.save();
    }

    res.status(201).json({ success: true, review });
  })
);

// POST /api/products (admin)
router.post(
  '/',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const data = { ...req.body };
    if (!data.name) throw new ApiError(400, 'Product name is required.');
    data.slug = slugify(data.slug || data.name);
    if (!data.sku) {
      data.sku = `ARI-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    } else {
      data.sku = String(data.sku).toUpperCase().trim();
    }
    data.isCustomizable =
      data.isCustomizable ||
      (Array.isArray(data.customizationOptions) && data.customizationOptions.length > 0);

    const product = await Product.create(data);
    const populated = await product.populate('category', 'name slug');
    res.status(201).json({ success: true, product: populated });
  })
);

// PUT /api/products/:id (admin)
router.put(
  '/:id',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const data = { ...req.body };
    if (data.slug) data.slug = slugify(data.slug);
    if (data.sku) data.sku = String(data.sku).toUpperCase().trim();
    if (Array.isArray(data.customizationOptions)) {
      data.isCustomizable = data.isCustomizable || data.customizationOptions.length > 0;
    }

    const product = await Product.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    }).populate('category', 'name slug');

    if (!product) throw new ApiError(404, 'Product not found.');
    res.json({ success: true, product });
  })
);

// DELETE /api/products/:id (admin)
router.delete(
  '/:id',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) throw new ApiError(404, 'Product not found.');
    await Review.deleteMany({ product: product._id });
    res.json({ success: true, message: 'Product deleted successfully.' });
  })
);

export default router;
