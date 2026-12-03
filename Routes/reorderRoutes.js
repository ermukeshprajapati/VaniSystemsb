const express = require('express');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const {
  startReorder,
  getReorderDetails,
  confirmReorder
} = require('../controllers/reorderController');

const router = express.Router();

const reorderLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many reorder requests. Please try again later.' }
});

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }
  next();
};

router.use(reorderLimiter);

router.post('/start',
  body('token').isString().matches(/^[a-f0-9]{64}$/i),
  validate,
  startReorder
);

router.get('/details', getReorderDetails);

router.post('/confirm',
  body('paymentMethod').isString().isLength({ min: 3, max: 40 }),
  body('confirmSavedAddress').isBoolean(),
  body('confirmOrder').isBoolean(),
  validate,
  confirmReorder
);

module.exports = router;
