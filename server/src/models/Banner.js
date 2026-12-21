import mongoose from 'mongoose';

const bannerSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: '', trim: true },
    eyebrow: { type: String, default: '', trim: true },
    description: { type: String, default: '', trim: true },
    image: { type: String, required: true },
    mobileImage: { type: String, default: '' },
    ctaText: { type: String, default: 'Shop Collection' },
    ctaLink: { type: String, default: '/shop' },
    secondaryCtaText: { type: String, default: '' },
    secondaryCtaLink: { type: String, default: '' },
    placement: {
      type: String,
      enum: ['hero', 'mid_promo', 'split_left', 'split_right', 'occasion'],
      default: 'hero',
      index: true,
    },
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
    startDate: { type: Date, default: null },
    endDate: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model('Banner', bannerSchema);
