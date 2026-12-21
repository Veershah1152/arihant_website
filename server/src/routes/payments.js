import express from 'express';
import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import { optionalAuth } from '../middleware/auth.js';
import { ApiError, asyncHandler } from '../utils/apiError.js';
import {
  getRazorpayClient,
  isRazorpayConfigured,
  verifyRazorpaySignature,
  verifyRazorpayWebhookSignature,
} from '../services/paymentService.js';

const router = express.Router();

// POST /api/payments/razorpay/create-order
router.post(
  '/razorpay/create-order',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const { orderId } = req.body;
    const order = await Order.findById(orderId);
    if (!order) throw new ApiError(404, 'Order not found.');

    if (!isRazorpayConfigured()) {
      throw new ApiError(
        503,
        'Razorpay live/test credentials are not configured yet. Please add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in server/.env, or complete checkout with Manual UPI / Cash on Delivery.'
      );
    }

    const razorpay = getRazorpayClient();
    const rpOrder = await razorpay.orders.create({
      amount: Math.round(order.totalAmount * 100), // paise
      currency: 'INR',
      receipt: order.orderNumber,
      notes: {
        orderId: order._id.toString(),
        orderNumber: order.orderNumber,
        store: 'Arihant',
      },
    });

    order.razorpayOrderId = rpOrder.id;
    await order.save();

    res.json({
      success: true,
      keyId: process.env.RAZORPAY_KEY_ID,
      razorpayOrderId: rpOrder.id,
      amount: rpOrder.amount,
      currency: rpOrder.currency,
      orderNumber: order.orderNumber,
    });
  })
);

// POST /api/payments/razorpay/verify
router.post(
  '/razorpay/verify',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const order = await Order.findById(orderId);
    if (!order) throw new ApiError(404, 'Order not found.');

    const valid = verifyRazorpaySignature({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature,
    });

    if (!valid) {
      order.paymentStatus = 'failed';
      order.statusHistory.push({
        status: order.orderStatus,
        note: 'Razorpay payment signature verification failed.',
        updatedBy: 'Payment Gateway',
      });
      await order.save();
      throw new ApiError(400, 'Payment verification failed. Please contact Arihant support.');
    }

    order.razorpayOrderId = razorpay_order_id;
    order.razorpayPaymentId = razorpay_payment_id;
    order.razorpaySignature = razorpay_signature;
    order.paymentStatus = 'paid';
    order.orderStatus = 'confirmed';
    order.statusHistory.push({
      status: 'confirmed',
      note: `Online payment verified via Razorpay (${razorpay_payment_id}).`,
      updatedBy: 'Payment Gateway',
    });
    await order.save();

    // Clear cart after successful online payment
    const sessionId = req.headers['x-session-id'];
    if (order.user) await Cart.findOneAndUpdate({ user: order.user }, { items: [] });
    else if (sessionId) await Cart.findOneAndUpdate({ sessionId }, { items: [] });

    res.json({ success: true, order });
  })
);

// POST /api/payments/manual/submit (customer submits UPI UTR / bank reference)
router.post(
  '/manual/submit',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const { orderId, referenceNumber, note } = req.body;
    if (!referenceNumber || !String(referenceNumber).trim()) {
      throw new ApiError(400, 'Please enter your UPI UTR / transaction reference number.');
    }

    const order = await Order.findById(orderId);
    if (!order) throw new ApiError(404, 'Order not found.');

    order.manualPaymentReference = String(referenceNumber).trim();
    order.manualPaymentNote = String(note || '').trim();
    order.manualPaymentSubmittedAt = new Date();
    order.paymentStatus = 'verification_pending';
    order.statusHistory.push({
      status: order.orderStatus,
      note: `UPI/Bank transfer reference submitted (${order.manualPaymentReference}). Awaiting admin verification.`,
      updatedBy: 'Customer',
    });
    await order.save();

    const sessionId = req.headers['x-session-id'];
    if (order.user) await Cart.findOneAndUpdate({ user: order.user }, { items: [] });
    else if (sessionId) await Cart.findOneAndUpdate({ sessionId }, { items: [] });

    res.json({ success: true, order });
  })
);

// POST /api/payments/webhook (Razorpay server-to-server webhook)
export const razorpayWebhookHandler = asyncHandler(async (req, res) => {
  const signature = req.headers['x-razorpay-signature'];
  const rawBody = req.rawBody;

  if (!verifyRazorpayWebhookSignature({ rawBody, signature })) {
    throw new ApiError(400, 'Invalid webhook signature.');
  }

  const event = req.body?.event;
  const paymentEntity = req.body?.payload?.payment?.entity;

  if (paymentEntity?.order_id) {
    const order = await Order.findOne({ razorpayOrderId: paymentEntity.order_id });
    if (order) {
      if (event === 'payment.captured' || event === 'order.paid') {
        if (order.paymentStatus !== 'paid') {
          order.paymentStatus = 'paid';
          order.razorpayPaymentId = paymentEntity.id || order.razorpayPaymentId;
          if (order.orderStatus === 'pending') order.orderStatus = 'confirmed';
          order.statusHistory.push({
            status: order.orderStatus,
            note: `Webhook confirmed payment (${paymentEntity.id}).`,
            updatedBy: 'Razorpay Webhook',
          });
          await order.save();
        }
      } else if (event === 'payment.failed') {
        order.paymentStatus = 'failed';
        order.statusHistory.push({
          status: order.orderStatus,
          note: `Webhook reported failed payment: ${paymentEntity.error_description || 'Payment declined'}.`,
          updatedBy: 'Razorpay Webhook',
        });
        await order.save();
      } else if (event === 'refund.processed') {
        order.paymentStatus = 'refunded';
        order.statusHistory.push({
          status: order.orderStatus,
          note: 'Refund processed via Razorpay.',
          updatedBy: 'Razorpay Webhook',
        });
        await order.save();
      }
    }
  }

  res.json({ status: 'ok' });
});

export default router;
