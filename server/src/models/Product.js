import mongoose from 'mongoose';

const productImageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    alt: { type: String, default: '' },
  },
  { _id: false }
);

const variantSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    sku: { type: String, default: '', trim: true },
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, default: 0, min: 0 },
    stock: { type: Number, default: 0, min: 0 },
    colorHex: { type: String, default: '' },
    image: { type: String, default: '' },
  },
  { _id: true }
);

const customizationOptionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['text', 'textarea', 'select', 'checkbox', 'date', 'color'],
      default: 'text',
    },
    required: { type: Boolean, default: false },
    placeholder: { type: String, default: '' },
    maxLength: { type: Number, default: 60 },
    extraPrice: { type: Number, default: 0, min: 0 },
    options: [{ type: String }],
  },
  { _id: false }
);

const giftPackagingSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    price: { type: Number, default: 0, min: 0 },
    image: { type: String, default: '' },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Product name is required'], trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    sku: { type: String, required: true, unique: true, trim: true, uppercase: true },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
      index: true,
    },
    collections: [{ type: String, lowercase: true, trim: true, index: true }],
    shortDescription: { type: String, default: '', trim: true },
    description: { type: String, default: '', trim: true },
    highlights: [{ type: String }],
    contentsIncluded: [{ type: String }],
    price: { type: Number, required: [true, 'Price is required'], min: 0 },
    compareAtPrice: { type: Number, default: 0, min: 0 },
    costPrice: { type: Number, default: 0, min: 0 },
    gstRate: { type: Number, default: 12, min: 0, max: 28 },
    stock: { type: Number, default: 0, min: 0 },
    lowStockThreshold: { type: Number, default: 5, min: 0 },
    images: [productImageSchema],
    variants: [variantSchema],
    customizationOptions: [customizationOptionSchema],
    giftPackagingOptions: [giftPackagingSchema],
    allowGiftMessage: { type: Boolean, default: true },
    isCustomizable: { type: Boolean, default: false },
    tags: [{ type: String, lowercase: true, trim: true }],
    occasions: [{ type: String, lowercase: true, trim: true }],
    dispatchDays: { type: String, default: '2-3 business days' },
    weightGrams: { type: Number, default: 500 },
    dimensions: { type: String, default: '' },
    isFeatured: { type: Boolean, default: false, index: true },
    isBestseller: { type: Boolean, default: false, index: true },
    isNewArrival: { type: Boolean, default: false, index: true },
    isActive: { type: Boolean, default: true, index: true },
    averageRating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    soldCount: { type: Number, default: 0, min: 0 },
    seoTitle: { type: String, default: '' },
    seoDescription: { type: String, default: '' },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', shortDescription: 'text', description: 'text', tags: 'text' });

export default mongoose.model('Product', productSchema);
