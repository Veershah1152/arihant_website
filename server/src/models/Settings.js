import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'site_settings', unique: true },
    storeName: { type: String, default: 'Arihant Jewellers Antiques And Metal Art' },
    tagline: { type: String, default: 'Antique Metal Art, Home Decor & Custom Jewellery' },
    logoUrl: { type: String, default: '' },
    email: { type: String, default: 'arihantjwels@gmail.com' },
    phone: { type: String, default: '+91 93734 99993' },
    whatsappNumber: { type: String, default: '919373499993' },
    address: {
      type: String,
      default: 'Shop No. 1, Riddhi Park, Rajeev Gandhi Bhavan, Sharanpur Rd, Signal, Nashik, Maharashtra 422002',
    },
    gstNumber: { type: String, default: '' },
    businessHours: { type: String, default: 'Open Daily · Closes 9:00 PM' },
    currency: { type: String, default: 'INR' },
    currencySymbol: { type: String, default: '₹' },
    announcementEnabled: { type: Boolean, default: true },
    heroAnnouncementText: {
      type: String,
      default: 'Complimentary Silk Ribbon Wrapping & Wax-Sealed Gift Note on Orders Above ₹1,999 • Pan-India Express Delivery',
    },
    footerAboutText: {
      type: String,
      default:
        'A modern Indian gifting atelier crafting thoughtful keepsakes, personalized hampers, and celebratory experiences for life’s defining moments.',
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
