import mongoose from 'mongoose';

const inquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true },
    email: { type: String, required: [true, 'Email is required'], trim: true, lowercase: true },
    phone: { type: String, default: '', trim: true },
    company: { type: String, default: '', trim: true },
    type: {
      type: String,
      enum: ['general', 'corporate_gifting', 'wedding_bulk', 'custom_order', 'support'],
      default: 'general',
      index: true,
    },
    occasion: { type: String, default: '', trim: true },
    estimatedQuantity: { type: String, default: '', trim: true },
    budgetRange: { type: String, default: '', trim: true },
    eventDate: { type: String, default: '', trim: true },
    message: { type: String, required: [true, 'Message is required'], trim: true },
    status: {
      type: String,
      enum: ['new', 'contacted', 'quoted', 'converted', 'closed'],
      default: 'new',
      index: true,
    },
    adminNotes: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Inquiry', inquirySchema);
