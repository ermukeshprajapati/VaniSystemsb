const crypto = require('crypto');
const ReorderSession = require('../models/ReorderSession');

const hashToken = (token) =>
  crypto.createHash('sha256').update(String(token)).digest('hex');

const createReorderLink = async (order) => {
  try {
    if (!order || !order._id || !order.customerEmail) return null;

    const baseUrl = String(process.env.REORDER_WEB_URL || '').trim().replace(/\/$/, '');
    if (!baseUrl || !/^https:\/\//i.test(baseUrl)) {
      console.error('REORDER_WEB_URL must be configured as an HTTPS URL. Reorder button skipped.');
      return null;
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await ReorderSession.create({
      originalOrderId: order._id,
      customerEmail: String(order.customerEmail).trim().toLowerCase(),
      linkTokenHash: hashToken(rawToken),
      status: 'issued',
      expiresAt
    });

    return `${baseUrl}/?reorderToken=${encodeURIComponent(rawToken)}`;
  } catch (error) {
    console.error('Create reorder link error:', error.message);
    return null;
  }
};

module.exports = { createReorderLink, hashToken };
