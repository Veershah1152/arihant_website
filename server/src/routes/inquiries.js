import express from 'express';
import Inquiry from '../models/Inquiry.js';
import { protect, requireAdmin } from '../middleware/auth.js';
import { ApiError, asyncHandler } from '../utils/apiError.js';

const router = express.Router();

// POST /api/inquiries (public contact, corporate gifting, wedding bulk)
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { name, email, message } = req.body;
    if (!name || !email || !message) {
      throw new ApiError(400, 'Name, email, and message are required.');
    }
    const inquiry = await Inquiry.create(req.body);
    res.status(201).json({
      success: true,
      inquiry,
      message: 'Thank you for reaching out to Arihant. Our gifting concierge will respond within 24 hours.',
    });
  })
);

// GET /api/inquiries (admin)
router.get(
  '/',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { status, type } = req.query;
    const filter = {};
    if (status && status !== 'all') filter.status = status;
    if (type && type !== 'all') filter.type = type;
    const inquiries = await Inquiry.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ success: true, inquiries });
  })
);

// PUT /api/inquiries/:id (admin)
router.put(
  '/:id',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const inquiry = await Inquiry.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!inquiry) throw new ApiError(404, 'Inquiry not found.');
    res.json({ success: true, inquiry });
  })
);

// DELETE /api/inquiries/:id (admin)
router.delete(
  '/:id',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    await Inquiry.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Inquiry deleted.' });
  })
);

export default router;
