const crypto = require('crypto');
const Order = require('../models/Order');
const ReorderSession = require('../models/ReorderSession');
const { hashToken } = require('../services/reorderTokenService');
const { sendOrderEmail } = require('./orderController');

const FLOW_TTL_MS = 30 * 60 * 1000;
const ALLOWED_PAYMENT_METHODS = [
  'Cash On Delivery',
  'UPI',
  'Debit Card',
  'Credit Card',
  'Wallet',
  'Net Banking',
  'EMI'
];

const makeOrderNumber = (prefix) =>
  `${prefix}-${Date.now()}-${crypto.randomInt(100000, 999999)}`;

const getFlowSession = async (req) => {
  const header = String(req.headers.authorization || '');
  const match = header.match(/^Bearer\s+([a-f0-9]{64})$/i);
  if (!match) return null;

  return ReorderSession.findOne({
    flowTokenHash: hashToken(match[1]),
    status: 'started',
    flowExpiresAt: { $gt: new Date() },
    expiresAt: { $gt: new Date() }
  }).select('+flowTokenHash');
};

const startReorder = async (req, res) => {
  try {
    const token = String(req.body.token || '').trim();
    if (!/^[a-f0-9]{64}$/i.test(token)) {
      return res.status(400).json({ success: false, message: 'Invalid or expired reorder link.' });
    }

    const session = await ReorderSession.findOneAndUpdate({
      linkTokenHash: hashToken(token),
      status: 'issued',
      expiresAt: { $gt: new Date() }
    }, {
      $set: {
        status: 'started',
        linkUsedAt: new Date(),
        flowExpiresAt: new Date(Date.now() + FLOW_TTL_MS),
        flowTokenHash: hashToken(crypto.randomBytes(32).toString('hex'))
      }
    }, { new: true }).select('+flowTokenHash');

    if (!session) {
      return res.status(410).json({ success: false, message: 'This reorder link has expired or already been used. Please request a new link.' });
    }

    // The raw flow token is generated separately so only its hash is stored.
    const flowToken = crypto.randomBytes(32).toString('hex');
    session.flowTokenHash = hashToken(flowToken);
    await session.save();

    return res.status(200).json({
      success: true,
      message: 'Reorder session started.',
      flowToken,
      expiresAt: session.flowExpiresAt
    });
  } catch (error) {
    console.error('Start reorder error:', error);
    return res.status(500).json({ success: false, message: 'Unable to start reorder. Please try again.' });
  }
};

const getReorderDetails = async (req, res) => {
  try {
    const session = await getFlowSession(req);
    if (!session) return res.status(401).json({ success: false, message: 'Reorder session expired. Please open a fresh email link.' });

    const order = await Order.findById(session.originalOrderId).lean();
    if (!order || !['Delivered', 'Completed'].includes(order.status)) {
      return res.status(400).json({ success: false, message: 'This order is not eligible for reorder.' });
    }

    return res.status(200).json({
      success: true,
      data: {
        originalOrderId: order.orderId,
        customerName: order.customerName,
        customerEmail: order.customerEmail,
        customerPhone: order.customerPhone,
        address: {
          customerAddress: order.customerAddress || '',
          customerCity: order.customerCity || '',
          customerPinCode: order.customerPinCode || ''
        },
        items: (order.items || []).map((item) => ({
          title: item.title,
          image: item.image,
          price: Number(item.price),
          quantity: Number(item.quantity)
        })),
        totalItems: Number(order.totalItems || 0),
        subtotal: Number(order.subtotal || 0),
        shippingCharge: Number(order.shippingCharge || 0),
        tax: Number(order.tax || 0),
        discount: Number(order.discount || 0),
        grandTotal: Number(order.grandTotal || 0),
        paymentMethods: ALLOWED_PAYMENT_METHODS
      }
    });
  } catch (error) {
    console.error('Get reorder details error:', error);
    return res.status(500).json({ success: false, message: 'Unable to load reorder details.' });
  }
};

const confirmReorder = async (req, res) => {
  let lockedSession = null;
  let orderWasCreated = false;
  try {
    const flowSession = await getFlowSession(req);
    if (!flowSession) return res.status(401).json({ success: false, message: 'Reorder session expired. Please open a fresh email link.' });

    if (req.body.confirmOrder !== true || req.body.confirmSavedAddress !== true) {
      return res.status(400).json({ success: false, message: 'Please confirm the saved delivery address and the final order.' });
    }

    const paymentMethod = String(req.body.paymentMethod || '').trim();
    if (!ALLOWED_PAYMENT_METHODS.includes(paymentMethod)) {
      return res.status(400).json({ success: false, message: 'Please select a valid payment method.' });
    }

    lockedSession = await ReorderSession.findOneAndUpdate({
      _id: flowSession._id,
      status: 'started',
      flowTokenHash: flowSession.flowTokenHash,
      flowExpiresAt: { $gt: new Date() }
    }, { $set: { status: 'confirming' } }, { new: true });

    if (!lockedSession) {
      const latest = await ReorderSession.findById(flowSession._id);
      if (latest?.status === 'completed' && latest.newOrderId) {
        const existing = await Order.findById(latest.newOrderId).select('orderId grandTotal status');
        return res.status(200).json({ success: true, alreadyPlaced: true, data: existing });
      }
      return res.status(409).json({ success: false, message: 'This reorder has already been submitted or has expired.' });
    }

    const original = await Order.findById(lockedSession.originalOrderId);
    if (!original || !['Delivered', 'Completed'].includes(original.status)) {
      throw new Error('Original order is not eligible for reorder.');
    }

    if (String(original.customerEmail).toLowerCase() !== lockedSession.customerEmail) {
      throw new Error('Customer verification failed.');
    }

    const copiedItems = (original.items || []).map((item) => ({
      id: item.id,
      title: item.title,
      image: item.image,
      price: Number(item.price),
      quantity: Number(item.quantity)
    }));

    if (!copiedItems.length || copiedItems.some((item) => !Number.isFinite(item.price) || item.price < 0 || !Number.isInteger(item.quantity) || item.quantity < 1)) {
      throw new Error('Original order item data is invalid.');
    }

    const nowText = new Date().toLocaleString('en-IN');
    const newOrder = await Order.create({
      orderId: makeOrderNumber('ORD'),
      invoiceNumber: makeOrderNumber('INV'),
      trackingNumber: makeOrderNumber('TRK'),
      userId: original.userId,
      customerEmail: original.customerEmail,
      customerName: original.customerName,
      customerPhone: original.customerPhone,
      customerAddress: original.customerAddress,
      customerCity: original.customerCity,
      customerPinCode: original.customerPinCode,
      items: copiedItems,
      totalItems: Number(original.totalItems || copiedItems.reduce((sum, item) => sum + item.quantity, 0)),
      subtotal: Number(original.subtotal || 0),
      shippingCharge: Number(original.shippingCharge || 0),
      tax: Number(original.tax || 0),
      discount: Number(original.discount || 0),
      grandTotal: Number(original.grandTotal || 0),
      paymentMethod,
      // Never mark a new order as paid merely because a payment method was selected.
      paymentStatus: 'Pending',
      status: 'Pending',
      timeline: [{ status: 'Order Placed', date: nowText, remarks: `Reordered from ${original.orderId}` }],
      tracking: {
        currentLocation: 'Order Placed',
        estimatedDelivery: null,
        trackingHistory: [{ status: 'Order Placed', location: 'Order Placed', date: nowText, remarks: 'Reorder successfully placed' }]
      }
    });

    orderWasCreated = true;

    lockedSession.status = 'completed';
    lockedSession.completedAt = new Date();
    lockedSession.newOrderId = newOrder._id;
    await lockedSession.save();

    try {
      await sendOrderEmail(newOrder, 'placed', 'Pending');
    } catch (mailError) {
      console.error('Reorder confirmation email error:', mailError.message);
    }

    const io = req.app.get('io');
    if (io) {
      io.to('admin-room').emit('new-order', newOrder);
      if (newOrder.userId) io.to(`user-${newOrder.userId}`).emit('new-order', newOrder);
    }

    return res.status(201).json({
      success: true,
      message: 'Your reorder has been placed successfully.',
      data: {
        orderId: newOrder.orderId,
        invoiceNumber: newOrder.invoiceNumber,
        grandTotal: newOrder.grandTotal,
        paymentMethod: newOrder.paymentMethod,
        paymentStatus: newOrder.paymentStatus,
        status: newOrder.status
      }
    });
  } catch (error) {
    console.error('Confirm reorder error:', error);
    if (lockedSession && !orderWasCreated) {
      await ReorderSession.updateOne(
        { _id: lockedSession._id, status: 'confirming' },
        { $set: { status: 'started' } }
      ).catch(() => {});
    }
    return res.status(400).json({ success: false, message: error.message || 'Unable to place reorder.' });
  }
};

module.exports = { startReorder, getReorderDetails, confirmReorder };
