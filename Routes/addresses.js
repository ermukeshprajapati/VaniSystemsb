
const express = require('express');
const { body, validationResult } = require('express-validator');
const { protect } = require('../middleware/auth');

const {
  getAllAddresses,
  getDefaultAddress,
  createAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress
} = require('../controllers/addressController');

const router = express.Router();

// GET all saved addresses
router.get('/', protect, getAllAddresses);

// GET default address (Checkout use)
router.get('/default', protect, getDefaultAddress);

// CREATE address
router.post(
  '/',
  protect,
  [
    body('fullName').notEmpty().withMessage('Full name is required'),
    body('phone')
      .matches(/^[0-9]{10}$/)
      .withMessage('Please provide a valid 10-digit phone number'),
    body('pincode').notEmpty().withMessage('PIN code is required'),
    body('address').notEmpty().withMessage('Address is required'),
    body('city').notEmpty().withMessage('City is required'),
    body('state').notEmpty().withMessage('State is required')
  ],
  (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    return createAddress(req, res, next);
  }
);

// UPDATE address
router.put('/:id', protect, updateAddress);

// DELETE address
router.delete('/:id', protect, deleteAddress);

// SET default address
router.post('/:id/set-default', protect, setDefaultAddress);

module.exports = router;
