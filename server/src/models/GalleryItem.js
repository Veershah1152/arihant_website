import mongoose from 'mongoose';

const galleryItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    caption: { type: String, default: '', trim: true },
    image: { type: String, required: true },
    category: {
      type: String,
      enum: ['Hampers', 'Weddings', 'Corporate', 'Festivals', 'Personalized', 'Unboxing', 'Home Decor'],
      default: 'Hampers',
      index: true,
    },
    productLink: { type: String, default: '' },
    tags: [{ type: String, lowercase: true, trim: true }],
    displayOrder: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('GalleryItem', galleryItemSchema);
