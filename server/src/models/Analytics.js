import mongoose from 'mongoose';

const pageViewSchema = new mongoose.Schema(
  {
    page: { type: String, required: true }, // e.g., '/shop', '/about'
    referrer: { type: String, default: '' },
    userAgent: { type: String, default: '' },
    deviceType: { type: String, enum: ['mobile', 'tablet', 'desktop'], default: 'desktop' },
    browser: { type: String, default: '' },
    os: { type: String, default: '' },
    country: { type: String, default: '' },
    city: { type: String, default: '' },
    ip: { type: String, default: '' },
    sessionId: { type: String, default: '' },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    duration: { type: Number, default: 0 }, // seconds spent on page
  },
  { timestamps: true }
);

pageViewSchema.index({ createdAt: -1 });
pageViewSchema.index({ page: 1, createdAt: -1 });
pageViewSchema.index({ sessionId: 1 });

const userSessionSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    deviceType: { type: String, enum: ['mobile', 'tablet', 'desktop'], default: 'desktop' },
    browser: { type: String, default: '' },
    os: { type: String, default: '' },
    country: { type: String, default: '' },
    city: { type: String, default: '' },
    ip: { type: String, default: '' },
    pagesViewed: { type: Number, default: 0 },
    totalDuration: { type: Number, default: 0 }, // total seconds
    lastActivity: { type: Date, default: Date.now },
    isReturning: { type: Boolean, default: false },
    source: { type: String, default: 'direct' }, // direct, google, facebook, etc.
  },
  { timestamps: true }
);

userSessionSchema.index({ sessionId: 1 });
userSessionSchema.index({ createdAt: -1 });
userSessionSchema.index({ lastActivity: -1 });

export const PageView = mongoose.model('PageView', pageViewSchema);
export const UserSession = mongoose.model('UserSession', userSessionSchema);
