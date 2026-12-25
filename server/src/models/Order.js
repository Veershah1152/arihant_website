import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },
    slug: { type: String, default: '' },
    image: { type: String, default: '' },
    sku: { type: String, default: '' },
    variantLabel: { type: String, default: '' },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    customizationData: { type: mongoose.Schema.Types.Mixed, default: {} },
    customizationPrice: { type: Number, default: 0, min: 0 },
    giftPackagingName: { type: String, default: '' },
    packagingPrice: { type: Number, default: 0, min: 0 },
    giftMessage: { type: String, default: '' },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const orderAddressSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    addressLine1: { type: String, required: true, trim: true },
    addressLine2: { type: String, default: '', trim: true },
    landmark: { type: String, default: '', trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    pincode: { type: String, required: true, trim: true },
    country: { type: String, default: 'India', trim: true },
  },
  { _id: false }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    note: { type: String, default: '' },
    updatedBy: { type: String, default: 'System' },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    invoiceNumber: { type: String, default: '' },
    invoiceDate: { type: Date },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    isGuest: { type: Boolean, default: false },
    guestEmail: { type: String, default: '', lowercase: true, trim: true },
    guestPhone: { type: String, default: '', trim: true },
    items: [orderItemSchema],
    shippingAddress: { type: orderAddressSchema, required: true },
    billingAddress: { type: orderAddressSchema, default: null },
    giftRecipientNote: { type: String, default: '' },
    hidePriceOnSlip: { type: Boolean, default: false },
    subtotal: { type: Number, required: true, min: 0 },
    discountAmount: { type: Number, default: 0, min: 0 },
    couponCode: { type: String, default: '' },
    shippingMethod: { type: String, enum: ['standard', 'express'], default: 'standard' },
    shippingCharge: { type: Number, default: 0, min: 0 },
    codCharge: { type: Number, default: 0, min: 0 },
    taxAmount: { type: Number, default: 0, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    paymentMethod: {
      type: String,
      enum: ['razorpay', 'cod', 'manual_upi'],
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'verification_pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
      index: true,
    },
    razorpayOrderId: { type: String, default: '', index: true },
    razorpayPaymentId: { type: String, default: '' },
    razorpaySignature: { type: String, default: '' },
    manualPaymentReference: { type: String, default: '' },
    manualPaymentNote: { type: String, default: '' },
    manualPaymentSubmittedAt: { type: Date },
    manualVerifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    manualVerifiedAt: { type: Date },
    orderStatus: {
      type: String,
      enum: [
        'pending',
        'confirmed',
        'personalizing',
        'packed',
        'shipped',
        'out_for_delivery',
        'delivered',
        'cancelled',
        'returned',
      ],
      default: 'pending',
      index: true,
    },
    statusHistory: [statusHistorySchema],
    shippingProvider: { type: String, default: 'manual' },
    courierName: { type: String, default: '' },
    trackingNumber: { type: String, default: '' },
    trackingUrl: { type: String, default: '' },
    estimatedDeliveryDate: { type: Date },
    shiprocketOrderId: { type: String, default: '' },
    shipmentId: { type: String, default: '' },
    awbCode: { type: String, default: '' },
    adminNotes: { type: String, default: '' },
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: { type: Date },
    deletedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);
