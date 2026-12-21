import mongoose from 'mongoose';

const cartItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    variantLabel: { type: String, default: '' },
    quantity: { type: Number, required: true, min: 1, max: 100 },
    customizationData: { type: mongoose.Schema.Types.Mixed, default: {} },
    giftPackaging: {
      id: { type: String, default: '' },
      name: { type: String, default: '' },
      price: { type: Number, default: 0 },
    },
    giftMessage: { type: String, default: '', maxLength: 300 },
    unitPrice: { type: Number, required: true, min: 0 },
    customizationPrice: { type: Number, default: 0, min: 0 },
    packagingPrice: { type: Number, default: 0, min: 0 },
  },
  { _id: true }
);

const cartSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', sparse: true, unique: true },
    sessionId: { type: String, sparse: true, unique: true, index: true },
    items: [cartItemSchema],
  },
  { timestamps: true }
);

export default mongoose.model('Cart', cartSchema);
