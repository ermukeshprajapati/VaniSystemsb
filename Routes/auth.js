
// const express = require('express');

// const {
//   body,
//   validationResult
// } = require('express-validator');

// const {
//   protect
// } = require('../middleware/auth');

// const authController =
//   require('../controllers/authController');

// const {
//   register,
//   login,
//   adminLogin, // ADD THIS
//   getMe,
//   updateProfile,
//   changePassword,
//   logout,
//   forgotPassword,
//   resetPassword,
//   sendLoginOtp,
//   verifyLoginOtp
// } = authController;

// const router = express.Router();

// /*
// |--------------------------------------------------------------------------
// | REGISTER
// |--------------------------------------------------------------------------
// | POST /api/auth/register
// | Public
// |
// | Fields:
// | name
// | email
// | password
// | confirmPassword
// |--------------------------------------------------------------------------
// */

// router.post(
//   '/register',
//   [
//     body('name')
//       .trim()
//       .notEmpty()
//       .withMessage('Name is required')
//       .isLength({ max: 50 })
//       .withMessage(
//         'Name cannot be more than 50 characters'
//       ),

//     body('email')
//       .trim()
//       .isEmail()
//       .withMessage(
//         'Please provide a valid email'
//       )
//       .normalizeEmail(),

//     body('password')
//       .notEmpty()
//       .withMessage('Password is required')
//       .isLength({ min: 6 })
//       .withMessage(
//         'Password must be at least 6 characters'
//       ),

//     body('confirmPassword')
//       .notEmpty()
//       .withMessage(
//         'Confirm password is required'
//       )
//       .isLength({ min: 6 })
//       .withMessage(
//         'Confirm password must be at least 6 characters'
//       ),

//     body('confirmPassword').custom(
//       (confirmPassword, { req }) => {
//         if (
//           confirmPassword !==
//           req.body.password
//         ) {
//           throw new Error(
//             'Password and confirm password do not match'
//           );
//         }

//         return true;
//       }
//     )
//   ],
//   (req, res) => {
//     const errors =
//       validationResult(req);

//     if (!errors.isEmpty()) {
//       return res.status(400).json({
//         success: false,
//         errors: errors.array()
//       });
//     }

//     return register(req, res);
//   }
// );

// /*
// |--------------------------------------------------------------------------
// | LOGIN
// |--------------------------------------------------------------------------
// | POST /api/auth/login
// | Public
// |
// | Fields:
// | email
// | password
// |--------------------------------------------------------------------------
// */

// router.post(
//   '/login',
//   [
//     body('email')
//       .trim()
//       .notEmpty()
//       .withMessage('Email is required')
//       .isEmail()
//       .withMessage(
//         'Please provide a valid email'
//       )
//       .normalizeEmail(),

//     body('password')
//       .notEmpty()
//       .withMessage(
//         'Password is required'
//       )
//   ],
//   (req, res) => {
//     const errors =
//       validationResult(req);

//     if (!errors.isEmpty()) {
//       return res.status(400).json({
//         success: false,
//         errors: errors.array()
//       });
//     }

//     return login(req, res);
//   }
// );



// /*
// |--------------------------------------------------------------------------
// | ADMIN LOGIN
// |--------------------------------------------------------------------------
// | POST /api/auth/admin-login
// | Public
// |--------------------------------------------------------------------------
// */

// router.post(
//   '/admin-login',
//   [
//     body('email')
//       .trim()
//       .notEmpty()
//       .withMessage('Email is required')
//       .isEmail()
//       .withMessage('Please provide a valid email')
//       .normalizeEmail(),

//     body('password')
//       .notEmpty()
//       .withMessage('Password is required')
//   ],
//   (req, res) => {
//     const errors = validationResult(req);

//     if (!errors.isEmpty()) {
//       return res.status(400).json({
//         success: false,
//         errors: errors.array()
//       });
//     }

//     return adminLogin(req, res);
//   }
// );

// /*
// |--------------------------------------------------------------------------
// | GET CURRENT USER
// |--------------------------------------------------------------------------
// | GET /api/auth/me
// | Private
// |--------------------------------------------------------------------------
// */

// router.get(
//   '/me',
//   protect,
//   getMe
// );

// /*
// |--------------------------------------------------------------------------
// | UPDATE PROFILE
// |--------------------------------------------------------------------------
// | PUT /api/auth/update-profile
// | Private
// |--------------------------------------------------------------------------
// |
// | Only name is allowed.
// |--------------------------------------------------------------------------
// */

// router.put(
//   '/update-profile',
//   protect,
//   [
//     body('name')
//       .optional()
//       .trim()
//       .notEmpty()
//       .withMessage(
//         'Name cannot be empty'
//       )
//       .isLength({ max: 50 })
//       .withMessage(
//         'Name cannot be more than 50 characters'
//       )
//   ],
//   (req, res) => {
//     const errors =
//       validationResult(req);

//     if (!errors.isEmpty()) {
//       return res.status(400).json({
//         success: false,
//         errors: errors.array()
//       });
//     }

//     return updateProfile(req, res);
//   }
// );

// /*
// |--------------------------------------------------------------------------
// | CHANGE PASSWORD
// |--------------------------------------------------------------------------
// | POST /api/auth/change-password
// | Private
// |
// | Fields:
// | currentPassword
// | newPassword
// | confirmPassword
// |--------------------------------------------------------------------------
// */

// router.post(
//   '/change-password',
//   protect,
//   [
//     body('currentPassword')
//       .notEmpty()
//       .withMessage(
//         'Current password is required'
//       ),

//     body('newPassword')
//       .notEmpty()
//       .withMessage(
//         'New password is required'
//       )
//       .isLength({ min: 6 })
//       .withMessage(
//         'New password must be at least 6 characters'
//       ),

//     body('confirmPassword')
//       .notEmpty()
//       .withMessage(
//         'Confirm password is required'
//       ),

//     body('confirmPassword').custom(
//       (confirmPassword, { req }) => {
//         if (
//           confirmPassword !==
//           req.body.newPassword
//         ) {
//           throw new Error(
//             'New password and confirm password do not match'
//           );
//         }

//         return true;
//       }
//     )
//   ],
//   (req, res) => {
//     const errors =
//       validationResult(req);

//     if (!errors.isEmpty()) {
//       return res.status(400).json({
//         success: false,
//         errors: errors.array()
//       });
//     }

//     return changePassword(req, res);
//   }
// );

// /*
// |--------------------------------------------------------------------------
// | LOGOUT
// |--------------------------------------------------------------------------
// | POST /api/auth/logout
// | Private
// |--------------------------------------------------------------------------
// */

// router.post(
//   '/logout',
//   protect,
//   logout
// );

// /*
// |--------------------------------------------------------------------------
// | FORGOT PASSWORD
// |--------------------------------------------------------------------------
// | POST /api/auth/forgot-password
// | Public
// |--------------------------------------------------------------------------
// */

// router.post(
//   '/forgot-password',
//   [
//     body('email')
//       .trim()
//       .notEmpty()
//       .withMessage(
//         'Email is required'
//       )
//       .isEmail()
//       .withMessage(
//         'Please provide a valid email'
//       )
//       .normalizeEmail()
//   ],
//   (req, res) => {
//     console.log(
//       'Forgot password route hit'
//     );

//     const errors =
//       validationResult(req);

//     if (!errors.isEmpty()) {
//       return res.status(400).json({
//         success: false,
//         errors: errors.array()
//       });
//     }

//     return forgotPassword(req, res);
//   }
// );

// /*
// |--------------------------------------------------------------------------
// | RESET PASSWORD
// |--------------------------------------------------------------------------
// | POST /api/auth/reset-password
// | Public
// |
// | Fields:
// | token
// | newPassword
// | confirmPassword
// |--------------------------------------------------------------------------
// */

// router.post(
//   '/reset-password',
//   [
//     body('token')
//       .notEmpty()
//       .withMessage(
//         'Token is required'
//       ),

//     body('newPassword')
//       .notEmpty()
//       .withMessage(
//         'New password is required'
//       )
//       .isLength({ min: 6 })
//       .withMessage(
//         'New password must be at least 6 characters'
//       ),

//     body('confirmPassword')
//       .notEmpty()
//       .withMessage(
//         'Confirm password is required'
//       ),

//     body('confirmPassword').custom(
//       (confirmPassword, { req }) => {
//         if (
//           confirmPassword !==
//           req.body.newPassword
//         ) {
//           throw new Error(
//             'New password and confirm password do not match'
//           );
//         }

//         return true;
//       }
//     )
//   ],
//   (req, res) => {
//     const errors =
//       validationResult(req);

//     if (!errors.isEmpty()) {
//       return res.status(400).json({
//         success: false,
//         errors: errors.array()
//       });
//     }

//     return resetPassword(req, res);
//   }
// );

// /*
// |--------------------------------------------------------------------------
// | SEND LOGIN OTP
// |--------------------------------------------------------------------------
// | POST /api/auth/send-login-otp
// | Public
// |--------------------------------------------------------------------------
// */

// router.post(
//   '/send-login-otp',
//   [
//     body('email')
//       .trim()
//       .notEmpty()
//       .withMessage('Email is required')
//       .isEmail()
//       .withMessage(
//         'Please provide a valid email'
//       )
//   ],
//   (req, res) => {
//     const errors =
//       validationResult(req);

//     if (!errors.isEmpty()) {
//       return res.status(400).json({
//         success: false,
//         errors: errors.array()
//       });
//     }

//     return sendLoginOtp(req, res);
//   }
// );

// /*
// |--------------------------------------------------------------------------
// | VERIFY LOGIN OTP
// |--------------------------------------------------------------------------
// | POST /api/auth/verify-login-otp
// | Public
// |--------------------------------------------------------------------------
// */

// router.post(
//   '/verify-login-otp',
//   [
//     body('email')
//       .trim()
//       .notEmpty()
//       .withMessage('Email is required')
//       .isEmail()
//       .withMessage(
//         'Please provide a valid email'
//       ),

//     body('otp')
//       .notEmpty()
//       .withMessage('OTP is required')
//       .isLength({ min: 6, max: 6 })
//       .withMessage('OTP must be 6 digits')
//       .isNumeric()
//       .withMessage('OTP must be 6 digits')
//   ],
//   (req, res) => {
//     const errors =
//       validationResult(req);

//     if (!errors.isEmpty()) {
//       return res.status(400).json({
//         success: false,
//         errors: errors.array()
//       });
//     }

//     return verifyLoginOtp(req, res);
//   }
// );

// module.exports = router;



const express = require('express');

const {
  body,
  validationResult
} = require('express-validator');

const {
  protect
} = require('../middleware/auth');

const authController =
  require('../controllers/authController');

const {
  register,
  login,
  adminLogin,
  getMe,
  updateProfile,
  removeAddress,
  changePassword,
  logout,
  forgotPassword,
  resetPassword,
  sendLoginOtp,
  verifyLoginOtp
} = authController;

const router = express.Router();

/*
|--------------------------------------------------------------------------
| REGISTER
|--------------------------------------------------------------------------
| POST /api/auth/register
| Public
|
| Fields:
| name
| email
| password
| confirmPassword
|--------------------------------------------------------------------------
*/

router.post(
  '/register',
  [
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Name is required')
      .isLength({ max: 50 })
      .withMessage(
        'Name cannot be more than 50 characters'
      ),

    body('email')
      .trim()
      .isEmail()
      .withMessage(
        'Please provide a valid email'
      )
      .normalizeEmail(),

    body('password')
      .notEmpty()
      .withMessage('Password is required')
      .isLength({ min: 6 })
      .withMessage(
        'Password must be at least 6 characters'
      ),

    body('confirmPassword')
      .notEmpty()
      .withMessage(
        'Confirm password is required'
      )
      .isLength({ min: 6 })
      .withMessage(
        'Confirm password must be at least 6 characters'
      ),

    body('confirmPassword').custom(
      (confirmPassword, { req }) => {
        if (
          confirmPassword !==
          req.body.password
        ) {
          throw new Error(
            'Password and confirm password do not match'
          );
        }

        return true;
      }
    )
  ],
  (req, res) => {
    const errors =
      validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    return register(req, res);
  }
);

/*
|--------------------------------------------------------------------------
| LOGIN
|--------------------------------------------------------------------------
| POST /api/auth/login
| Public
|
| Fields:
| email
| password
|--------------------------------------------------------------------------
*/

router.post(
  '/login',
  [
    body('email')
      .trim()
      .notEmpty()
      .withMessage('Email is required')
      .isEmail()
      .withMessage(
        'Please provide a valid email'
      )
      .normalizeEmail(),

    body('password')
      .notEmpty()
      .withMessage(
        'Password is required'
      )
  ],
  (req, res) => {
    const errors =
      validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    return login(req, res);
  }
);

/*
|--------------------------------------------------------------------------
| ADMIN LOGIN
|--------------------------------------------------------------------------
| POST /api/auth/admin-login
| Public
|--------------------------------------------------------------------------
*/

router.post(
  '/admin-login',
  [
    body('email')
      .trim()
      .notEmpty()
      .withMessage('Email is required')
      .isEmail()
      .withMessage('Please provide a valid email')
      .normalizeEmail(),

    body('password')
      .notEmpty()
      .withMessage('Password is required')
  ],
  (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    return adminLogin(req, res);
  }
);

/*
|--------------------------------------------------------------------------
| GET CURRENT USER / PROFILE
|--------------------------------------------------------------------------
| GET /api/auth/me
| Private
|--------------------------------------------------------------------------
*/

router.get(
  '/me',
  protect,
  getMe
);

/*
|--------------------------------------------------------------------------
| UPDATE PROFILE AND SAVED ADDRESS
|--------------------------------------------------------------------------
| PUT /api/auth/update-profile
| Private
|
| Allowed fields:
| name
| phone
| address
| city
| state
| pincode
| location.latitude
| location.longitude
| location.accuracy
|--------------------------------------------------------------------------
*/

router.put(
  '/update-profile',
  protect,
  [
    body('name')
      .optional()
      .trim()
      .notEmpty()
      .withMessage(
        'Name cannot be empty'
      )
      .isLength({ max: 50 })
      .withMessage(
        'Name cannot be more than 50 characters'
      ),

    body('phone')
      .optional()
      .trim()
      .isLength({ max: 20 })
      .withMessage(
        'Invalid phone number'
      ),

    body('address')
      .optional()
      .trim(),

    body('city')
      .optional()
      .trim(),

    body('state')
      .optional()
      .trim(),

    body('pincode')
      .optional()
      .trim()
      .isLength({ max: 10 })
      .withMessage(
        'Invalid PIN code'
      ),

    body('location.latitude')
      .optional()
      .isFloat({
        min: -90,
        max: 90
      })
      .withMessage(
        'Invalid latitude'
      ),

    body('location.longitude')
      .optional()
      .isFloat({
        min: -180,
        max: 180
      })
      .withMessage(
        'Invalid longitude'
      ),

    body('location.accuracy')
      .optional()
      .isFloat({
        min: 0
      })
      .withMessage(
        'Invalid GPS accuracy'
      )
  ],
  (req, res) => {
    const errors =
      validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    return updateProfile(req, res);
  }
);

/*
|--------------------------------------------------------------------------
| REMOVE SAVED ADDRESS
|--------------------------------------------------------------------------
| DELETE /api/auth/remove-address
| Private
|--------------------------------------------------------------------------
*/

router.delete(
  '/remove-address',
  protect,
  removeAddress
);

/*
|--------------------------------------------------------------------------
| CHANGE PASSWORD
|--------------------------------------------------------------------------
| POST /api/auth/change-password
| Private
|
| Fields:
| currentPassword
| newPassword
| confirmPassword
|--------------------------------------------------------------------------
*/

router.post(
  '/change-password',
  protect,
  [
    body('currentPassword')
      .notEmpty()
      .withMessage(
        'Current password is required'
      ),

    body('newPassword')
      .notEmpty()
      .withMessage(
        'New password is required'
      )
      .isLength({ min: 6 })
      .withMessage(
        'New password must be at least 6 characters'
      ),

    body('confirmPassword')
      .notEmpty()
      .withMessage(
        'Confirm password is required'
      ),

    body('confirmPassword').custom(
      (confirmPassword, { req }) => {
        if (
          confirmPassword !==
          req.body.newPassword
        ) {
          throw new Error(
            'New password and confirm password do not match'
          );
        }

        return true;
      }
    )
  ],
  (req, res) => {
    const errors =
      validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    return changePassword(req, res);
  }
);

/*
|--------------------------------------------------------------------------
| LOGOUT
|--------------------------------------------------------------------------
| POST /api/auth/logout
| Private
|--------------------------------------------------------------------------
*/

router.post(
  '/logout',
  protect,
  logout
);

/*
|--------------------------------------------------------------------------
| FORGOT PASSWORD
|--------------------------------------------------------------------------
| POST /api/auth/forgot-password
| Public
|--------------------------------------------------------------------------
*/

router.post(
  '/forgot-password',
  [
    body('email')
      .trim()
      .notEmpty()
      .withMessage(
        'Email is required'
      )
      .isEmail()
      .withMessage(
        'Please provide a valid email'
      )
      .normalizeEmail()
  ],
  (req, res) => {
    console.log(
      'Forgot password route hit'
    );

    const errors =
      validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    return forgotPassword(req, res);
  }
);

/*
|--------------------------------------------------------------------------
| RESET PASSWORD
|--------------------------------------------------------------------------
| POST /api/auth/reset-password
| Public
|
| Fields:
| token
| newPassword
| confirmPassword
|--------------------------------------------------------------------------
*/

router.post(
  '/reset-password',
  [
    body('token')
      .notEmpty()
      .withMessage(
        'Token is required'
      ),

    body('newPassword')
      .notEmpty()
      .withMessage(
        'New password is required'
      )
      .isLength({ min: 6 })
      .withMessage(
        'New password must be at least 6 characters'
      ),

    body('confirmPassword')
      .notEmpty()
      .withMessage(
        'Confirm password is required'
      ),

    body('confirmPassword').custom(
      (confirmPassword, { req }) => {
        if (
          confirmPassword !==
          req.body.newPassword
        ) {
          throw new Error(
            'New password and confirm password do not match'
          );
        }

        return true;
      }
    )
  ],
  (req, res) => {
    const errors =
      validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    return resetPassword(req, res);
  }
);

/*
|--------------------------------------------------------------------------
| SEND LOGIN OTP
|--------------------------------------------------------------------------
| POST /api/auth/send-login-otp
| Public
|--------------------------------------------------------------------------
*/

router.post(
  '/send-login-otp',
  [
    body('email')
      .trim()
      .notEmpty()
      .withMessage('Email is required')
      .isEmail()
      .withMessage(
        'Please provide a valid email'
      )
      .normalizeEmail()
  ],
  (req, res) => {
    const errors =
      validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    return sendLoginOtp(req, res);
  }
);

/*
|--------------------------------------------------------------------------
| VERIFY LOGIN OTP
|--------------------------------------------------------------------------
| POST /api/auth/verify-login-otp
| Public
|--------------------------------------------------------------------------
*/

router.post(
  '/verify-login-otp',
  [
    body('email')
      .trim()
      .notEmpty()
      .withMessage('Email is required')
      .isEmail()
      .withMessage(
        'Please provide a valid email'
      )
      .normalizeEmail(),

    body('otp')
      .notEmpty()
      .withMessage('OTP is required')
      .isLength({
        min: 6,
        max: 6
      })
      .withMessage('OTP must be 6 digits')
      .isNumeric()
      .withMessage('OTP must be 6 digits')
  ],
  (req, res) => {
    const errors =
      validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    return verifyLoginOtp(req, res);
  }
);

module.exports = router;






