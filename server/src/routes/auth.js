import express from 'express';
import bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';
import User from '../models/User.js';
import Cart from '../models/Cart.js';
import { protect, signToken } from '../middleware/auth.js';
import { ApiError, asyncHandler } from '../utils/apiError.js';

const router = express.Router();

const serializeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  avatar: user.avatar,
  authProvider: user.authProvider,
  savedAddresses: user.savedAddresses || [],
  wishlist: user.wishlist || [],
  createdAt: user.createdAt,
});

const mergeGuestCartIntoUser = async (userId, sessionId) => {
  if (!sessionId) return;
  const guestCart = await Cart.findOne({ sessionId });
  if (!guestCart || guestCart.items.length === 0) return;

  let userCart = await Cart.findOne({ user: userId });
  if (!userCart) {
    guestCart.user = userId;
    guestCart.sessionId = undefined;
    await guestCart.save();
    return;
  }

  for (const guestItem of guestCart.items) {
    const existing = userCart.items.find(
      (i) =>
        i.product.toString() === guestItem.product.toString() &&
        i.variantLabel === guestItem.variantLabel &&
        i.giftMessage === guestItem.giftMessage &&
        JSON.stringify(i.customizationData || {}) ===
          JSON.stringify(guestItem.customizationData || {}) &&
        (i.giftPackaging?.id || '') === (guestItem.giftPackaging?.id || '')
    );
    if (existing) {
      existing.quantity = Math.min(100, existing.quantity + guestItem.quantity);
    } else {
      userCart.items.push(guestItem);
    }
  }
  await userCart.save();
  await Cart.deleteOne({ _id: guestCart._id });
};

// POST /api/auth/register
router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) {
      throw new ApiError(400, 'Name, email, and password are required.');
    }
    if (String(password).length < 6) {
      throw new ApiError(400, 'Password must be at least 6 characters long.');
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      throw new ApiError(409, 'An account with this email already exists.');
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      phone: phone ? String(phone).trim() : '',
      authProvider: 'local',
      lastLogin: new Date(),
    });

    await mergeGuestCartIntoUser(user._id, req.headers['x-session-id']);
    const token = signToken(user);

    res.status(201).json({
      success: true,
      token,
      user: serializeUser(user),
    });
  })
);

// POST /api/auth/login
router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      throw new ApiError(400, 'Email and password are required.');
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
    if (!user) {
      throw new ApiError(401, 'Invalid email or password.');
    }
    if (!user.isActive) {
      throw new ApiError(403, 'Your account has been deactivated. Please contact Arihant support.');
    }
    if (!user.passwordHash) {
      throw new ApiError(
        400,
        'This account was created with Google Sign-In. Please continue with Google.'
      );
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new ApiError(401, 'Invalid email or password.');
    }

    user.lastLogin = new Date();
    await user.save();

    await mergeGuestCartIntoUser(user._id, req.headers['x-session-id']);
    const token = signToken(user);

    res.json({
      success: true,
      token,
      user: serializeUser(user),
    });
  })
);

// POST /api/auth/google
router.post(
  '/google',
  asyncHandler(async (req, res) => {
    const { credential } = req.body;
    if (!credential) {
      throw new ApiError(400, 'Google credential token is required.');
    }

    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId || clientId.startsWith('your_google_')) {
      throw new ApiError(
        503,
        'Google Sign-In is not configured yet. Please add GOOGLE_CLIENT_ID to server/.env.'
      );
    }

    const client = new OAuth2Client(clientId);
    let payload;
    try {
      const ticket = await client.verifyIdToken({
        idToken: credential,
        audience: clientId,
      });
      payload = ticket.getPayload();
    } catch {
      throw new ApiError(401, 'Invalid Google authentication token.');
    }

    const email = payload.email?.toLowerCase().trim();
    if (!email || !payload.email_verified) {
      throw new ApiError(401, 'Google email is not verified.');
    }

    let user = await User.findOne({ $or: [{ googleId: payload.sub }, { email }] });
    if (!user) {
      user = await User.create({
        name: payload.name || email.split('@')[0],
        email,
        googleId: payload.sub,
        avatar: payload.picture || '',
        authProvider: 'google',
        lastLogin: new Date(),
      });
    } else {
      if (!user.googleId) user.googleId = payload.sub;
      if (!user.avatar && payload.picture) user.avatar = payload.picture;
      user.lastLogin = new Date();
      await user.save();
    }

    if (!user.isActive) {
      throw new ApiError(403, 'Your account has been deactivated.');
    }

    await mergeGuestCartIntoUser(user._id, req.headers['x-session-id']);
    const token = signToken(user);

    res.json({
      success: true,
      token,
      user: serializeUser(user),
    });
  })
);

// GET /api/auth/me
router.get(
  '/me',
  protect,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).populate(
      'wishlist',
      'name slug price compareAtPrice images stock isActive averageRating'
    );
    res.json({ success: true, user: serializeUser(user) });
  })
);

// PUT /api/auth/profile
router.put(
  '/profile',
  protect,
  asyncHandler(async (req, res) => {
    const { name, phone, avatar } = req.body;
    const user = await User.findById(req.user._id);
    if (name) user.name = name.trim();
    if (phone !== undefined) user.phone = String(phone).trim();
    if (avatar !== undefined) user.avatar = String(avatar).trim();
    await user.save();
    res.json({ success: true, user: serializeUser(user) });
  })
);

// PUT /api/auth/password
router.put(
  '/password',
  protect,
  asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    if (!newPassword || String(newPassword).length < 6) {
      throw new ApiError(400, 'New password must be at least 6 characters.');
    }
    const user = await User.findById(req.user._id).select('+passwordHash');
    if (user.passwordHash) {
      const ok = await bcrypt.compare(currentPassword || '', user.passwordHash);
      if (!ok) {
        throw new ApiError(400, 'Current password is incorrect.');
      }
    }
    user.passwordHash = await bcrypt.hash(newPassword, 12);
    await user.save();
    res.json({ success: true, message: 'Password updated successfully.' });
  })
);

// POST /api/auth/addresses
router.post(
  '/addresses',
  protect,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);
    const address = req.body;
    if (!address.fullName || !address.phone || !address.addressLine1 || !address.city || !address.state || !address.pincode) {
      throw new ApiError(400, 'Please fill all required address fields.');
    }
    if (address.isDefault || user.savedAddresses.length === 0) {
      user.savedAddresses.forEach((a) => {
        a.isDefault = false;
      });
      address.isDefault = true;
    }
    user.savedAddresses.push(address);
    await user.save();
    res.status(201).json({ success: true, savedAddresses: user.savedAddresses });
  })
);

// DELETE /api/auth/addresses/:addressId
router.delete(
  '/addresses/:addressId',
  protect,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);
    user.savedAddresses = user.savedAddresses.filter(
      (a) => a._id.toString() !== req.params.addressId
    );
    await user.save();
    res.json({ success: true, savedAddresses: user.savedAddresses });
  })
);

export default router;
