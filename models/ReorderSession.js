const mongoose = require('mongoose');

const reorderSessionSchema = new mongoose.Schema({
  originalOrderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true,
    index: true
  },
  customerEmail: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  linkTokenHash: {
    type: String,
    required: true,
    unique: true,
    select: false
  },
  flowTokenHash: {
    type: String,
    default: null,
    select: false
  },
  status: {
    type: String,
    enum: ['issued', 'started', 'confirming', 'completed', 'expired'],
    default: 'issued',
    index: true
  },
  expiresAt: {
    type: Date,
    required: true,
    index: { expires: 0 }
  },
  flowExpiresAt: {
    type: Date,
    default: null
  },
  linkUsedAt: Date,
  completedAt: Date,
  newOrderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    default: null
  }
}, { timestamps: true });

reorderSessionSchema.index({ originalOrderId: 1, createdAt: -1 });

module.exports = mongoose.model('ReorderSession', reorderSessionSchema);
