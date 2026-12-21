import express from 'express';
import { getOrCreateSettings } from '../models/Settings.js';
import { protect, requireAdmin } from '../middleware/auth.js';
import { asyncHandler } from '../utils/apiError.js';
import { isRazorpayConfigured } from '../services/paymentService.js';

const router = express.Router();

// GET /api/settings (public storefront config — never exposes private secrets)
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const settings = await getOrCreateSettings();
    const publicObj = settings.toObject();
    publicObj.paymentConfig = {
      ...publicObj.paymentConfig,
      razorpayConfigured: isRazorpayConfigured(),
      razorpayKeyId: isRazorpayConfigured() ? process.env.RAZORPAY_KEY_ID : '',
    };
    publicObj.authConfig = {
      googleClientId:
        process.env.GOOGLE_CLIENT_ID && !process.env.GOOGLE_CLIENT_ID.startsWith('your_google_')
          ? process.env.GOOGLE_CLIENT_ID
          : '',
    };
    res.json({ success: true, settings: publicObj });
  })
);

// PUT /api/settings (admin)
router.put(
  '/',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const settings = await getOrCreateSettings();
    const allowed = [
      'storeName',
      'tagline',
      'logoUrl',
      'email',
      'phone',
      'whatsappNumber',
      'address',
      'gstNumber',
      'businessHours',
      'currency',
      'currencySymbol',
      'announcementEnabled',
      'heroAnnouncementText',
      'footerAboutText',
      'invoicePrefix',
      'taxEnabled',
      'defaultGstRate',
      'shippingConfig',
      'paymentConfig',
      'socialLinks',
      'policies',
    ];

    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        if (
          typeof req.body[key] === 'object' &&
          !Array.isArray(req.body[key]) &&
          req.body[key] !== null &&
          settings[key]
        ) {
          settings[key] = { ...settings[key].toObject?.(), ...req.body[key] };
        } else {
          settings[key] = req.body[key];
        }
      }
    }

    await settings.save();
    res.json({ success: true, settings });
  })
);

export default router;
