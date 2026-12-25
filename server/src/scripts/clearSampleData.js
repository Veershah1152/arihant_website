import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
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

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const clearSampleData = async () => {
  try {
    console.log('[CLEAR] Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    });
    console.log('[CLEAR] Connected to MongoDB');

    // Clear all sample data
    console.log('[CLEAR] Clearing products...');
    await Product.deleteMany({});
    
    console.log('[CLEAR] Clearing categories...');
    await Category.deleteMany({});
    
    console.log('[CLEAR] Clearing banners...');
    await Banner.deleteMany({});
    
    console.log('[CLEAR] Clearing blog posts...');
    await BlogPost.deleteMany({});
    
    console.log('[CLEAR] Clearing gallery items...');
    await GalleryItem.deleteMany({});
    
    console.log('[CLEAR] Clearing coupons...');
    await Coupon.deleteMany({});
    
    console.log('[CLEAR] Clearing orders...');
    await Order.deleteMany({});
    
    console.log('[CLEAR] Clearing reviews...');
    await Review.deleteMany({});
    
    console.log('[CLEAR] Clearing inquiries...');
    await Inquiry.deleteMany({});

    // Update settings with correct business information
    console.log('[CLEAR] Updating settings...');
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

    console.log('');
    console.log('✅ ========================================');
    console.log('✅  ALL SAMPLE DATA CLEARED SUCCESSFULLY');
    console.log('✅ ========================================');
    console.log('');
    console.log('📊 Summary:');
    console.log('   • Products: Cleared');
    console.log('   • Categories: Cleared');
    console.log('   • Banners: Cleared');
    console.log('   • Blog Posts: Cleared');
    console.log('   • Gallery: Cleared');
    console.log('   • Coupons: Cleared');
    console.log('   • Orders: Cleared');
    console.log('   • Reviews: Cleared');
    console.log('   • Inquiries: Cleared');
    console.log('   • Settings: Updated with correct business info');
    console.log('');
    console.log('✅ Admin panel is now clean and ready for real data!');
    console.log('');
    console.log('🔑 Admin Login:');
    console.log('   Email: admin@arihantgifts.com');
    console.log('   Password: ChangeMe@Arihant2026');
    console.log('');
    console.log('📝 Next Steps:');
    console.log('   1. Login to admin panel');
    console.log('   2. Go to Settings and verify business info');
    console.log('   3. Add your product categories');
    console.log('   4. Add your actual products');
    console.log('   5. Upload real product images');
    console.log('');

    await mongoose.connection.close();
    console.log('[CLEAR] Database connection closed');
    process.exit(0);
  } catch (error) {
    console.error('[CLEAR] Error:', error.message);
    process.exit(1);
  }
};

clearSampleData();
