import express from 'express';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Banner from '../models/Banner.js';
import BlogPost from '../models/BlogPost.js';
import GalleryItem from '../models/GalleryItem.js';
import Coupon from '../models/Coupon.js';
import Order from '../models/Order.js';
import Review from '../models/Review.js';
import Inquiry from '../models/Inquiry.js';
import Settings from '../models/Settings.js';
import { protect, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Clear all sample data - Admin only
router.post('/clear-sample-data', protect, requireAdmin, async (req, res) => {
  try {
    // Clear all sample data
    await Product.deleteMany({});
    await Category.deleteMany({});
    await Banner.deleteMany({});
    await BlogPost.deleteMany({});
    await GalleryItem.deleteMany({});
    await Coupon.deleteMany({});
    await Order.deleteMany({});
    await Review.deleteMany({});
    await Inquiry.deleteMany({});

    // Update settings with correct business information
    const updatedSettings = {
      key: 'site_settings',
      storeName: 'Arihant Jewellers Antiques And Metal Art',
      tagline: 'Antique Metal Art, Home Decor & Custom Jewellery',
      email: 'arihantjwels@gmail.com',
      phone: '+91 93734 99993',
      whatsappNumber: '919373499993',
      address: 'Shop No. 1, Riddhi Park, Rajeev Gandhi Bhavan, Sharanpur Rd, Signal, Nashik, Maharashtra 422002',
      gstNumber: '',
      businessHours: 'Open Daily · Closes 9:00 PM',
      footerAboutText: 'A trusted Nashik jeweller since 1996, specializing in antique metal art, home decor, custom jewellery, and personalized gifts for every special occasion.',
      socialLinks: {
        instagram: 'https://www.instagram.com/arihantjwels/',
        facebook: 'https://www.facebook.com/arihant.jwels/',
        pinterest: '',
        youtube: '',
        linkedin: '',
      },
      policies: {
        aboutStory: `Established in 1996, Arihant Jewellers Antiques And Metal Art has been a trusted name in Nashik for exquisite antique metal art, home decor, and custom jewellery craftsmanship.

Located in Sharanpur, Nashik, our store specializes in handcrafted brass art, decorative metal pieces, and personalized jewellery. From traditional pooja items like gold-polish thalis and silver temples to modern home decor pieces including wall hangings, photo frames, and designer bowls, we bring together artistry and tradition.

We accept custom orders for gold, silver, stones, and diamonds, offering both retail and wholesale services. Our collection includes festive items for Diwali and Navratri, unique gifting options, and professional gold and silver polishing services.

At Arihant, we believe in preserving heritage while creating timeless pieces that become family heirlooms.`,
        privacy: '',
        shipping: '',
        returns: '',
        refunds: '',
        terms: '',
      }
    };

    await Settings.findOneAndUpdate(
      { key: 'site_settings' },
      { $set: updatedSettings },
      { upsert: true, new: true }
    );

    res.json({
      success: true,
      message: 'All sample data cleared and settings updated successfully',
      cleared: {
        products: true,
        categories: true,
        banners: true,
        blogs: true,
        gallery: true,
        coupons: true,
        orders: true,
        reviews: true,
        inquiries: true,
        settingsUpdated: true,
      }
    });
  } catch (error) {
    console.error('[SETUP] Clear error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
