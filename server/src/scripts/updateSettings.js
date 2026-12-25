import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import Settings from '../models/Settings.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const updateSettings = async () => {
  try {
    console.log('[UPDATE] Connecting to MongoDB...');
    console.log('[UPDATE] URI:', process.env.MONGODB_URI ? 'Found' : 'Not found');
    
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    });
    console.log('[UPDATE] Connected to MongoDB');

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
      },
      policies: {
        aboutStory: `Established in 1996, Arihant Jewellers Antiques And Metal Art has been a trusted name in Nashik for exquisite antique metal art, home decor, and custom jewellery craftsmanship.

Located in Sharanpur, Nashik, our store specializes in handcrafted brass art, decorative metal pieces, and personalized jewellery. From traditional pooja items like gold-polish thalis and silver temples to modern home decor pieces including wall hangings, photo frames, and designer bowls, we bring together artistry and tradition.

We accept custom orders for gold, silver, stones, and diamonds, offering both retail and wholesale services. Our collection includes festive items for Diwali and Navratri, unique gifting options, and professional gold and silver polishing services.

At Arihant, we believe in preserving heritage while creating timeless pieces that become family heirlooms.`,
      }
    };

    const result = await Settings.findOneAndUpdate(
      { key: 'site_settings' },
      { $set: updatedSettings },
      { upsert: true, new: true }
    );

    console.log('[UPDATE] Settings updated successfully!');
    console.log('[UPDATE] Business Name:', result.storeName);
    console.log('[UPDATE] Email:', result.email);
    console.log('[UPDATE] Phone:', result.phone);
    console.log('[UPDATE] Address:', result.address);

    await mongoose.connection.close();
    console.log('[UPDATE] Complete!');
    process.exit(0);
  } catch (error) {
    console.error('[UPDATE] Error:', error);
    process.exit(1);
  }
};

updateSettings();
