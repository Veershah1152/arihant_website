import express from 'express';
import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import { getOrCreateSettings } from '../models/Settings.js';
import { protect, requireAdmin, optionalAuth } from '../middleware/auth.js';
import { ApiError, asyncHandler } from '../utils/apiError.js';
import { generateOrderNumber, generateInvoiceNumber, escapeRegex } from '../utils/helpers.js';
import { getShippingAdapter } from '../services/shippingService.js';

const router = express.Router();

const calculateTotals = async ({
  itemsInput,
  couponCode,
  shippingMethod = 'standard',
  paymentMethod = 'razorpay',
}) => {
  const settings = await getOrCreateSettings();
  if (!Array.isArray(itemsInput) || itemsInput.length === 0) {
    throw new ApiError(400, 'Your order must include at least one item.');
  }

  let subtotal = 0;
  let taxAmount = 0;
  const orderItems = [];

  for (const raw of itemsInput) {
    const product = await Product.findById(raw.productId || raw.product);
    if (!product || !product.isActive) {
      throw new ApiError(400, `One of the products in your cart is no longer available.`);
    }

    const qty = Math.max(1, Number(raw.quantity) || 1);
    let unitPrice = product.price;
    let sku = product.sku;
    let stock = product.stock;
    let variantLabel = raw.variantLabel || '';
    let image = product.images?.[0]?.url || '';

    if (variantLabel && product.variants?.length) {
      const variant = product.variants.find((v) => v.label === variantLabel);
      if (variant) {
        unitPrice = variant.price;
        sku = variant.sku || sku;
        stock = variant.stock;
        if (variant.image) image = variant.image;
      }
    }

    if (stock < qty) {
      throw new ApiError(
        400,
        `Insufficient stock for "${product.name}". Only ${stock} left in inventory.`
      );
    }

    let customizationPrice = 0;
    const customizationData = raw.customizationData || {};
    if (product.customizationOptions?.length) {
      for (const opt of product.customizationOptions) {
        const val = customizationData[opt.id];
        const hasValue = val !== undefined && val !== null && val !== '' && val !== false;
        if (opt.required && !hasValue) {
          throw new ApiError(
            400,
            `Required customization "${opt.label}" is missing for ${product.name}.`
          );
        }
        if (hasValue && opt.extraPrice > 0) {
          customizationPrice += Number(opt.extraPrice);
        }
      }
    }

    let giftPackagingName = '';
    let packagingPrice = 0;
    const packId = raw.giftPackagingId || raw.giftPackaging?.id || '';
    if (packId && product.giftPackagingOptions?.length) {
      const pack = product.giftPackagingOptions.find((p) => p.id === packId);
      if (pack) {
        giftPackagingName = pack.name;
        packagingPrice = Number(pack.price) || 0;
      }
    }

    const lineTotal = (unitPrice + customizationPrice + packagingPrice) * qty;
    subtotal += lineTotal;

    if (settings.taxEnabled) {
      const rate = Number(product.gstRate ?? settings.defaultGstRate ?? 12);
      // Inclusive GST extraction for transparent Indian invoices
      const gstComponent = lineTotal - lineTotal / (1 + rate / 100);
      taxAmount += gstComponent;
    }

    orderItems.push({
      product: product._id,
      name: product.name,
      slug: product.slug,
      image,
      sku,
      variantLabel,
      quantity: qty,
      unitPrice,
      customizationData,
      customizationPrice,
      giftPackagingName,
      packagingPrice,
      giftMessage: String(raw.giftMessage || '').trim().slice(0, 300),
      lineTotal,
    });
  }

  let discountAmount = 0;
  let appliedCoupon = null;
  if (couponCode && String(couponCode).trim()) {
    const code = String(couponCode).trim().toUpperCase();
    const coupon = await Coupon.findOne({ code, isActive: true });
    if (
      coupon &&
      (!coupon.expiresAt || new Date(coupon.expiresAt) >= new Date()) &&
      (coupon.usageLimit === 0 || coupon.usedCount < coupon.usageLimit) &&
      subtotal >= coupon.minOrderAmount
    ) {
      appliedCoupon = coupon;
      if (coupon.discountType === 'percentage') {
        discountAmount = Math.round((subtotal * coupon.discountValue) / 100);
        if (coupon.maxDiscountAmount > 0) {
          discountAmount = Math.min(discountAmount, coupon.maxDiscountAmount);
        }
      } else {
        discountAmount = Math.min(subtotal, coupon.discountValue);
      }
    }
  }

  const netAfterDiscount = Math.max(0, subtotal - discountAmount);
  const shipCfg = settings.shippingConfig;
  let shippingCharge = 0;
  if (shippingMethod === 'express') {
    shippingCharge = Number(shipCfg.expressCharge) || 249;
  } else {
    shippingCharge =
      netAfterDiscount >= (Number(shipCfg.freeShippingThreshold) || 1999)
        ? 0
        : Number(shipCfg.standardCharge) || 99;
  }

  let codCharge = 0;
  if (paymentMethod === 'cod') {
    if (!shipCfg.codEnabled || !settings.paymentConfig.codEnabled) {
      throw new ApiError(400, 'Cash on Delivery is currently unavailable.');
    }
    codCharge = Number(shipCfg.codCharge) || 0;
  }

  const totalAmount = Math.max(0, Math.round(netAfterDiscount + shippingCharge + codCharge));

  return {
    settings,
    orderItems,
    subtotal: Math.round(subtotal),
    discountAmount: Math.round(discountAmount),
    appliedCoupon,
    shippingCharge: Math.round(shippingCharge),
    codCharge: Math.round(codCharge),
    taxAmount: Math.round(taxAmount),
    totalAmount,
  };
};

// POST /api/orders/quote (preview totals server-side)
router.post(
  '/quote',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const { items, couponCode, shippingMethod, paymentMethod } = req.body;
    const totals = await calculateTotals({
      itemsInput: items,
      couponCode,
      shippingMethod,
      paymentMethod,
    });
    res.json({
      success: true,
      quote: {
        subtotal: totals.subtotal,
        discountAmount: totals.discountAmount,
        couponCode: totals.appliedCoupon?.code || '',
        shippingCharge: totals.shippingCharge,
        codCharge: totals.codCharge,
        taxAmount: totals.taxAmount,
        totalAmount: totals.totalAmount,
      },
    });
  })
);

// POST /api/orders (create guest or authenticated order)
router.post(
  '/',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const {
      items,
      shippingAddress,
      billingAddress,
      couponCode,
      shippingMethod = 'standard',
      paymentMethod = 'cod',
      giftRecipientNote = '',
      hidePriceOnSlip = false,
      manualPaymentReference = '',
      manualPaymentNote = '',
    } = req.body;

    if (
      !shippingAddress ||
      !shippingAddress.fullName ||
      !shippingAddress.email ||
      !shippingAddress.phone ||
      !shippingAddress.addressLine1 ||
      !shippingAddress.city ||
      !shippingAddress.state ||
      !shippingAddress.pincode
    ) {
      throw new ApiError(400, 'Please complete all required shipping address fields.');
    }

    if (!['razorpay', 'cod', 'manual_upi'].includes(paymentMethod)) {
      throw new ApiError(400, 'Invalid payment method selected.');
    }

    const totals = await calculateTotals({
      itemsInput: items,
      couponCode,
      shippingMethod,
      paymentMethod,
    });

    const isGuest = !req.user;
    let initialPaymentStatus = 'pending';
    let initialOrderStatus = 'pending';
    if (paymentMethod === 'cod') {
      initialOrderStatus = 'confirmed';
    } else if (paymentMethod === 'manual_upi' && manualPaymentReference) {
      initialPaymentStatus = 'verification_pending';
    }

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      invoiceNumber: generateInvoiceNumber(totals.settings.invoicePrefix || 'ARI-INV'),
      invoiceDate: new Date(),
      user: req.user?._id || null,
      isGuest,
      guestEmail: shippingAddress.email.toLowerCase().trim(),
      guestPhone: shippingAddress.phone.trim(),
      items: totals.orderItems,
      shippingAddress,
      billingAddress: billingAddress || shippingAddress,
      giftRecipientNote: String(giftRecipientNote || '').trim(),
      hidePriceOnSlip: Boolean(hidePriceOnSlip),
      subtotal: totals.subtotal,
      discountAmount: totals.discountAmount,
      couponCode: totals.appliedCoupon?.code || '',
      shippingMethod,
      shippingCharge: totals.shippingCharge,
      codCharge: totals.codCharge,
      taxAmount: totals.taxAmount,
      totalAmount: totals.totalAmount,
      paymentMethod,
      paymentStatus: initialPaymentStatus,
      orderStatus: initialOrderStatus,
      manualPaymentReference: String(manualPaymentReference || '').trim(),
      manualPaymentNote: String(manualPaymentNote || '').trim(),
      manualPaymentSubmittedAt: manualPaymentReference ? new Date() : undefined,
      shippingProvider: totals.settings.shippingConfig?.activeProvider || 'manual',
      statusHistory: [
        {
          status: initialOrderStatus,
          note:
            paymentMethod === 'cod'
              ? 'Order placed with Cash on Delivery.'
              : paymentMethod === 'manual_upi'
              ? manualPaymentReference
                ? `Manual UPI payment submitted (Ref: ${manualPaymentReference}). Awaiting verification.`
                : 'Order created. Awaiting UPI/Bank transfer payment reference.'
              : 'Order created. Awaiting Razorpay payment confirmation.',
          updatedBy: req.user?.name || 'Customer',
        },
      ],
    });

    // Decrement stock and increment soldCount atomically
    for (const item of totals.orderItems) {
      const product = await Product.findById(item.product);
      if (product) {
        if (item.variantLabel && product.variants?.length) {
          const variant = product.variants.find((v) => v.label === item.variantLabel);
          if (variant) {
            variant.stock = Math.max(0, variant.stock - item.quantity);
          }
        }
        product.stock = Math.max(0, product.stock - item.quantity);
        product.soldCount = (product.soldCount || 0) + item.quantity;
        await product.save();
      }
    }

    if (totals.appliedCoupon) {
      await Coupon.updateOne({ _id: totals.appliedCoupon._id }, { $inc: { usedCount: 1 } });
    }

    // Clear cart for COD or submitted manual UPI orders immediately
    if (paymentMethod === 'cod' || (paymentMethod === 'manual_upi' && manualPaymentReference)) {
      const sessionId = req.headers['x-session-id'];
      if (req.user) await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
      else if (sessionId) await Cart.findOneAndUpdate({ sessionId }, { items: [] });
    }

    res.status(201).json({ success: true, order });
  })
);

// GET /api/orders/bin/list (list deleted orders) - MUST BE BEFORE /:id routes
router.get(
  '/bin/list',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const orders = await Order.find({ isDeleted: true })
      .sort({ deletedAt: -1 })
      .limit(100)
      .lean();
    res.json({ success: true, orders });
  })
);

// GET /api/orders/my (authenticated customer's orders)
router.get(
  '/my',
  protect,
  asyncHandler(async (req, res) => {
    const orders = await Order.find({
      $or: [{ user: req.user._id }, { guestEmail: req.user.email }],
      isDeleted: { $ne: true },
    })
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, orders });
  })
);

// GET /api/orders/track (public order tracking by orderNumber + email/phone)
router.get(
  '/track',
  asyncHandler(async (req, res) => {
    const { orderNumber, contact } = req.query;
    if (!orderNumber) throw new ApiError(400, 'Please enter your order number.');

    const order = await Order.findOne({
      orderNumber: String(orderNumber).trim().toUpperCase(),
    }).lean();

    if (!order) throw new ApiError(404, 'No order found with that order number.');

    if (contact && String(contact).trim()) {
      const cleaned = String(contact).trim().toLowerCase();
      const digits = cleaned.replace(/\D/g, '');
      const emailMatch =
        order.guestEmail?.toLowerCase() === cleaned ||
        order.shippingAddress?.email?.toLowerCase() === cleaned;
      const phoneMatch =
        digits.length >= 6 &&
        ((order.guestPhone || '').replace(/\D/g, '').includes(digits) ||
          (order.shippingAddress?.phone || '').replace(/\D/g, '').includes(digits));
      if (!emailMatch && !phoneMatch) {
        throw new ApiError(403, 'The email or phone number does not match this order.');
      }
    }

    res.json({ success: true, order });
  })
);

// GET /api/orders (admin list all orders)
router.get(
  '/',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { status, paymentStatus, paymentMethod, search, page = 1, limit = 20, includeDeleted = 'false' } = req.query;
    const filter = {};
    
    // Exclude deleted orders by default
    if (includeDeleted !== 'true') {
      filter.isDeleted = { $ne: true };
    }
    
    if (status && status !== 'all') filter.orderStatus = status;
    if (paymentStatus && paymentStatus !== 'all') filter.paymentStatus = paymentStatus;
    if (paymentMethod && paymentMethod !== 'all') filter.paymentMethod = paymentMethod;

    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { orderNumber: regex },
        { 'shippingAddress.fullName': regex },
        { 'shippingAddress.email': regex },
        { 'shippingAddress.phone': regex },
        { manualPaymentReference: regex },
        { trackingNumber: regex },
      ];
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [orders, total] = await Promise.all([
      Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum).lean(),
      Order.countDocuments(filter),
    ]);

    res.json({
      success: true,
      orders,
      pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) },
    });
  })
);

// GET /api/orders/:id (owner or admin)
router.get(
  '/:id',
  protect,
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id).lean();
    if (!order) throw new ApiError(404, 'Order not found.');
    const isOwner =
      order.user?.toString() === req.user._id.toString() ||
      order.guestEmail === req.user.email;
    if (!isOwner && req.user.role !== 'admin') {
      throw new ApiError(403, 'Not authorized to view this order.');
    }
    res.json({ success: true, order });
  })
);

// PUT /api/orders/:id/status (admin)
router.put(
  '/:id/status',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { orderStatus, paymentStatus, note, adminNotes } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) throw new ApiError(404, 'Order not found.');

    if (orderStatus && orderStatus !== order.orderStatus) {
      order.orderStatus = orderStatus;
      order.statusHistory.push({
        status: orderStatus,
        note: note || `Order status updated to ${orderStatus.replace(/_/g, ' ')}.`,
        updatedBy: req.user.name,
      });
    }
    if (paymentStatus) order.paymentStatus = paymentStatus;
    if (adminNotes !== undefined) order.adminNotes = adminNotes;

    await order.save();
    res.json({ success: true, order });
  })
);

// PUT /api/orders/:id/ship (admin — uses modular shipping adapter)
router.put(
  '/:id/ship',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { provider, courierName, trackingNumber, trackingUrl, estimatedDeliveryDate } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) throw new ApiError(404, 'Order not found.');

    const adapter = getShippingAdapter(provider || order.shippingProvider);
    const shipment = await adapter.createShipment({
      order,
      courierName,
      trackingNumber,
      trackingUrl,
      estimatedDeliveryDate,
    });

    order.shippingProvider = shipment.provider;
    order.courierName = shipment.courierName;
    order.trackingNumber = shipment.trackingNumber;
    order.awbCode = shipment.awbCode;
    order.trackingUrl = shipment.trackingUrl;
    order.shipmentId = shipment.shipmentId;
    order.estimatedDeliveryDate = shipment.estimatedDeliveryDate;
    order.orderStatus = 'shipped';
    order.statusHistory.push({
      status: 'shipped',
      note: `Shipped via ${shipment.courierName}${shipment.trackingNumber ? ` (AWB: ${shipment.trackingNumber})` : ''}.`,
      updatedBy: req.user.name,
    });

    await order.save();
    res.json({ success: true, order });
  })
);

// PUT /api/orders/:id/verify-payment (admin manual payment verification)
router.put(
  '/:id/verify-payment',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { action = 'approve', note = '' } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) throw new ApiError(404, 'Order not found.');

    if (action === 'approve') {
      order.paymentStatus = 'paid';
      order.manualVerifiedBy = req.user._id;
      order.manualVerifiedAt = new Date();
      if (order.orderStatus === 'pending') {
        order.orderStatus = 'confirmed';
      }
      order.statusHistory.push({
        status: order.orderStatus,
        note: note || `Manual payment verified & approved (${order.manualPaymentReference || 'UPI/Bank'}).`,
        updatedBy: req.user.name,
      });
    } else {
      order.paymentStatus = 'failed';
      order.statusHistory.push({
        status: order.orderStatus,
        note: note || 'Manual payment verification rejected. Please contact support.',
        updatedBy: req.user.name,
      });
    }

    await order.save();
    res.json({ success: true, order });
  })
);

// GET /api/orders/:id/invoice (JSON data for printable invoice & packing slip)
router.get(
  '/:id/invoice',
  protect,
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id).lean();
    if (!order) throw new ApiError(404, 'Order not found.');
    const isOwner =
      order.user?.toString() === req.user._id.toString() ||
      order.guestEmail === req.user.email;
    if (!isOwner && req.user.role !== 'admin') {
      throw new ApiError(403, 'Not authorized.');
    }
    const settings = await getOrCreateSettings();
    res.json({
      success: true,
      order,
      store: {
        name: settings.storeName,
        tagline: settings.tagline,
        email: settings.email,
        phone: settings.phone,
        address: settings.address,
        gstNumber: settings.gstNumber,
      },
    });
  })
);

// POST /api/orders/check-pincode (public shipping serviceability)
router.post(
  '/check-pincode',
  asyncHandler(async (req, res) => {
    const { pincode } = req.body;
    const settings = await getOrCreateSettings();
    const adapter = getShippingAdapter(settings.shippingConfig?.activeProvider);
    const result = await adapter.checkServiceability({ pincode });
    res.json({ success: true, ...result });
  })
);

// DELETE /api/orders/:id (move to bin - soft delete)
router.delete(
  '/:id',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (!order) throw new ApiError(404, 'Order not found.');
    
    order.isDeleted = true;
    order.deletedAt = new Date();
    order.deletedBy = req.user._id;
    await order.save();
    
    res.json({ success: true, message: 'Order moved to bin' });
  })
);

// PUT /api/orders/:id/restore (restore from bin)
router.put(
  '/:id/restore',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (!order) throw new ApiError(404, 'Order not found.');
    
    order.isDeleted = false;
    order.deletedAt = null;
    order.deletedBy = null;
    await order.save();
    
    res.json({ success: true, order });
  })
);

// DELETE /api/orders/:id (move to bin - soft delete)
router.delete(
  '/:id',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (!order) throw new ApiError(404, 'Order not found.');
    
    order.isDeleted = true;
    order.deletedAt = new Date();
    order.deletedBy = req.user._id;
    await order.save();
    
    res.json({ success: true, message: 'Order moved to bin' });
  })
);

// PUT /api/orders/:id/restore (restore from bin)
router.put(
  '/:id/restore',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (!order) throw new ApiError(404, 'Order not found.');
    
    order.isDeleted = false;
    order.deletedAt = null;
    order.deletedBy = null;
    await order.save();
    
    res.json({ success: true, order });
  })
);

// DELETE /api/orders/bin/empty (permanently delete all bin orders)
router.delete(
  '/bin/empty',
  protect,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const result = await Order.deleteMany({ isDeleted: true });
    res.json({ 
      success: true, 
      message: `Permanently deleted ${result.deletedCount} orders from bin`,
      deletedCount: result.deletedCount 
    });
  })
);

export default router;
