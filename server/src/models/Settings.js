import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'site_settings', unique: true },
    storeName: { type: String, default: 'Arihant' },
    tagline: { type: String, default: 'Curated Luxury Gifting & Personalized Keepsakes' },
    logoUrl: { type: String, default: '' },
    email: { type: String, default: 'concierge@arihantgifts.com' },
    phone: { type: String, default: '+91 98200 12345' },
    whatsappNumber: { type: String, default: '919820012345' },
    address: {
      type: String,
      default: '14 Heritage Arcade, MG Road, Pune, Maharashtra 411001, India',
    },
    gstNumber: { type: String, default: '27AABCA1234F1Z5' },
    businessHours: { type: String, default: 'Mon – Sat, 10:00 AM – 7:30 PM IST' },
    currency: { type: String, default: 'INR' },
    currencySymbol: { type: String, default: '₹' },
    announcementEnabled: { type: Boolean, default: true },
    heroAnnouncementText: {
      type: String,
      default: 'Complimentary Signature Gift Wrapping & Free Pan-India Shipping on orders above ₹1,999  ·  Use code ARIHANT10 for 10% off your first gift',
    },
    footerAboutText: {
      type: String,
      default:
        'Arihant curates thoughtful, heirloom-quality gifts for every milestone — crafted with artisanal care, bespoke personalization, and timeless presentation.',
    },
    invoicePrefix: { type: String, default: 'ARI-INV' },
    taxEnabled: { type: Boolean, default: true },
    defaultGstRate: { type: Number, default: 12 },
    shippingConfig: {
      freeShippingThreshold: { type: Number, default: 1999 },
      standardCharge: { type: Number, default: 99 },
      expressCharge: { type: Number, default: 249 },
      codEnabled: { type: Boolean, default: true },
      codCharge: { type: Number, default: 59 },
      estimatedDaysText: { type: String, default: '3–6 business days across India' },
      activeProvider: {
        type: String,
        enum: ['manual', 'shiprocket', 'delhivery'],
        default: 'manual',
      },
      shiprocketPickupLocation: { type: String, default: 'Primary' },
      dispatchLeadTimeText: { type: String, default: '24–48 hours (personalized gifts: 2–3 days)' },
    },
    paymentConfig: {
      razorpayEnabled: { type: Boolean, default: true },
      codEnabled: { type: Boolean, default: true },
      manualUpiEnabled: { type: Boolean, default: true },
      upiId: { type: String, default: 'arihantgifts@icici' },
      upiAccountName: { type: String, default: 'Arihant Gifting Studio' },
      bankDetails: {
        type: String,
        default: 'Account Name: Arihant Gifting Studio | Bank: HDFC Bank | A/C: XXXX-XXXX-4521 | IFSC: HDFC0001234',
      },
    },
    socialLinks: {
      instagram: { type: String, default: 'https://instagram.com' },
      facebook: { type: String, default: 'https://facebook.com' },
      pinterest: { type: String, default: 'https://pinterest.com' },
      youtube: { type: String, default: 'https://youtube.com' },
      linkedin: { type: String, default: 'https://linkedin.com' },
    },
    policies: {
      privacy: { type: String, default: '' },
      shipping: { type: String, default: '' },
      returns: { type: String, default: '' },
      refunds: { type: String, default: '' },
      terms: { type: String, default: '' },
      aboutStory: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

export const getOrCreateSettings = async () => {
  let settings = await mongoose.model('Settings').findOne({ key: 'site_settings' });
  if (!settings) {
    settings = await mongoose.model('Settings').create({ key: 'site_settings' });
  }
  return settings;
};

export default mongoose.model('Settings', settingsSchema);
