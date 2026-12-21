import express from 'express';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { optionalAuth } from '../middleware/auth.js';
import { ApiError, asyncHandler } from '../utils/apiError.js';

const router = express.Router();

const getCartQuery = (req) => {
  if (req.user) return { user: req.user._id };
  const sessionId = req.headers['x-session-id'];
  if (!sessionId) return null;
  return { sessionId: String(sessionId).trim() };
};

const populateAndFormatCart = async (cartDoc) => {
  if (!cartDoc) {
    return { items: [], itemCount: 0, subtotal: 0 };
  }
  await cartDoc.populate(
    'items.product',
    'name slug sku price compareAtPrice stock images variants giftPackagingOptions allowGiftMessage gstRate isActive'
  );

  // Filter out deleted products cleanly
  const validItems = cartDoc.items.filter((i) => i.product && i.product.isActive);
  let subtotal = 0;
  let itemCount = 0;

  const formattedItems = validItems.map((i) => {
    const lineUnit =
      Number(i.unitPrice || 0) +
      Number(i.customizationPrice || 0) +
      Number(i.packagingPrice || 0);
    const lineTotal = lineUnit * i.quantity;
    subtotal += lineTotal;
    itemCount += i.quantity;
    return {
      _id: i._id,
      product: i.product,
      variantLabel: i.variantLabel,
      quantity: i.quantity,
      customizationData: i.customizationData || {},
      giftPackaging: i.giftPackaging,
      giftMessage: i.giftMessage || '',
      unitPrice: i.unitPrice,
      customizationPrice: i.customizationPrice,
      packagingPrice: i.packagingPrice,
      lineTotal,
    };
  });

  return {
    items: formattedItems,
    itemCount,
    subtotal,
  };
};

// GET /api/cart
router.get(
  '/',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const query = getCartQuery(req);
    if (!query) {
      return res.json({ success: true, cart: { items: [], itemCount: 0, subtotal: 0 } });
    }
    const cart = await Cart.findOne(query);
    res.json({ success: true, cart: await populateAndFormatCart(cart) });
  })
);

// POST /api/cart/items
router.post(
  '/items',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const query = getCartQuery(req);
    if (!query) {
      throw new ApiError(400, 'Cart session identifier is missing.');
    }

    const {
      productId,
      variantLabel = '',
      quantity = 1,
      customizationData = {},
      giftPackagingId = '',
      giftMessage = '',
    } = req.body;

    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      throw new ApiError(404, 'Product is unavailable.');
    }

    const qty = Math.max(1, Math.min(100, Number(quantity) || 1));

    // Resolve authoritative unit price & stock from variant or base product
    let unitPrice = product.price;
    let availableStock = product.stock;
    if (variantLabel && product.variants?.length) {
      const variant = product.variants.find((v) => v.label === variantLabel);
      if (variant) {
        unitPrice = variant.price;
        availableStock = variant.stock;
      }
    }

    if (availableStock < qty) {
      throw new ApiError(400, `Only ${availableStock} unit(s) currently available in stock.`);
    }

    // Calculate customization extra price server-side
    let customizationPrice = 0;
    if (product.customizationOptions?.length && customizationData) {
      for (const opt of product.customizationOptions) {
        const val = customizationData[opt.id];
        const hasValue =
          val !== undefined && val !== null && val !== '' && val !== false;
        if (opt.required && !hasValue) {
          throw new ApiError(400, `Please complete required customization: ${opt.label}`);
        }
        if (hasValue && opt.extraPrice > 0) {
          customizationPrice += Number(opt.extraPrice);
        }
      }
    }

    // Resolve gift packaging price server-side
    let giftPackaging = { id: '', name: '', price: 0 };
    if (giftPackagingId && product.giftPackagingOptions?.length) {
      const pack = product.giftPackagingOptions.find((p) => p.id === giftPackagingId);
      if (pack) {
        giftPackaging = { id: pack.id, name: pack.name, price: Number(pack.price) || 0 };
      }
    }

    let cart = await Cart.findOne(query);
    if (!cart) {
      cart = await Cart.create({ ...query, items: [] });
    }

    const cleanMessage = String(giftMessage || '').trim().slice(0, 300);
    const existing = cart.items.find(
      (i) =>
        i.product.toString() === product._id.toString() &&
        i.variantLabel === variantLabel &&
        i.giftMessage === cleanMessage &&
        (i.giftPackaging?.id || '') === giftPackaging.id &&
        JSON.stringify(i.customizationData || {}) === JSON.stringify(customizationData || {})
    );

    if (existing) {
      existing.quantity = Math.min(availableStock, existing.quantity + qty);
      existing.unitPrice = unitPrice;
      existing.customizationPrice = customizationPrice;
      existing.packagingPrice = giftPackaging.price;
    } else {
      cart.items.push({
        product: product._id,
        variantLabel,
        quantity: qty,
        customizationData,
        giftPackaging,
        giftMessage: cleanMessage,
        unitPrice,
        customizationPrice,
        packagingPrice: giftPackaging.price,
      });
    }

    await cart.save();
    res.status(201).json({ success: true, cart: await populateAndFormatCart(cart) });
  })
);

// PUT /api/cart/items/:itemId
router.put(
  '/items/:itemId',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const query = getCartQuery(req);
    if (!query) throw new ApiError(400, 'Cart session identifier is missing.');

    const cart = await Cart.findOne(query);
    if (!cart) throw new ApiError(404, 'Cart not found.');

    const item = cart.items.id(req.params.itemId);
    if (!item) throw new ApiError(404, 'Cart item not found.');

    const qty = Number(req.body.quantity);
    if (qty <= 0) {
      cart.items.pull(item._id);
    } else {
      const product = await Product.findById(item.product);
      if (product) {
        let maxStock = product.stock;
        if (item.variantLabel && product.variants?.length) {
          const v = product.variants.find((vr) => vr.label === item.variantLabel);
          if (v) maxStock = v.stock;
        }
        if (qty > maxStock) {
          throw new ApiError(400, `Only ${maxStock} unit(s) available in stock.`);
        }
      }
      item.quantity = Math.min(100, qty);
    }

    await cart.save();
    res.json({ success: true, cart: await populateAndFormatCart(cart) });
  })
);

// DELETE /api/cart/items/:itemId
router.delete(
  '/items/:itemId',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const query = getCartQuery(req);
    if (!query) throw new ApiError(400, 'Cart session identifier is missing.');

    const cart = await Cart.findOne(query);
    if (!cart) return res.json({ success: true, cart: { items: [], itemCount: 0, subtotal: 0 } });

    cart.items.pull(req.params.itemId);
    await cart.save();
    res.json({ success: true, cart: await populateAndFormatCart(cart) });
  })
);

// DELETE /api/cart
router.delete(
  '/',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const query = getCartQuery(req);
    if (query) {
      await Cart.findOneAndUpdate(query, { items: [] });
    }
    res.json({ success: true, cart: { items: [], itemCount: 0, subtotal: 0 } });
  })
);

export default router;
