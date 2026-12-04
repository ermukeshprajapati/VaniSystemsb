// const {
//   generateToken,
//   generateRefreshToken
// } = require('../middleware/auth');

// const bcrypt = require('bcryptjs');
// const nodemailer = require('nodemailer');
// const crypto = require('crypto');

// const User = require('../models/User');

// // =====================================================
// // HELPER: HTML ESCAPE
// // =====================================================

// const escapeHtml = (value = '') => {
//   return String(value).replace(/[&<>"']/g, (char) => {
//     const entities = {
//       '&': '&amp;',
//       '<': '&lt;',
//       '>': '&gt;',
//       '"': '&quot;',
//       "'": '&#39;'
//     };

//     return entities[char];
//   });
// };

// // =====================================================
// // REGISTER
// // POST /api/auth/register
// // =====================================================

// exports.register = async (req, res) => {
//   try {
//     const {
//       name,
//       email,
//       password,
//       confirmPassword
//     } = req.body;

//     if (!name || !email || !password || !confirmPassword) {
//       return res.status(400).json({
//         success: false,
//         error: 'Name, email, password and confirm password are required'
//       });
//     }

//     if (password !== confirmPassword) {
//       return res.status(400).json({
//         success: false,
//         error: 'Password and confirm password do not match'
//       });
//     }

//     if (password.length < 6) {
//       return res.status(400).json({
//         success: false,
//         error: 'Password must be at least 6 characters'
//       });
//     }

//     const normalizedEmail = email.trim().toLowerCase();

//     const userExists = await User.findOne({
//       email: normalizedEmail
//     });

//     if (userExists) {
//       return res.status(400).json({
//         success: false,
//         error: 'User already exists with this email'
//       });
//     }

//     const newUser = await User.create({
//       name: name.trim(),
//       email: normalizedEmail,
//       password,
//       confirmPassword,
//       role: 'user',
//       isBlocked: false,
//       isActive: true
//     });

//     const token = generateToken(
//       newUser._id.toString()
//     );

//     const refreshToken = generateRefreshToken(
//       newUser._id.toString()
//     );

//     return res.status(201).json({
//       success: true,
//       message: 'Registration successful',
//       data: {
//         user: {
//           id: newUser._id.toString(),
//           name: newUser.name,
//           email: newUser.email,
//           role: newUser.role
//         },
//         token,
//         refreshToken
//       }
//     });

//   } catch (error) {
//     console.error('Register error:', error);

//     if (error.name === 'ValidationError') {
//       const errors = Object.values(error.errors).map(
//         err => err.message
//       );

//       return res.status(400).json({
//         success: false,
//         error: errors.join(', ')
//       });
//     }

//     if (error.code === 11000) {
//       return res.status(400).json({
//         success: false,
//         error: 'User already exists with this email'
//       });
//     }

//     return res.status(500).json({
//       success: false,
//       error: 'Server error'
//     });
//   }
// };

// // =====================================================
// // LOGIN
// // POST /api/auth/login
// // =====================================================

// exports.login = async (req, res) => {
//   try {
//     const { email, password } = req.body;

//     if (!email || !password) {
//       return res.status(400).json({
//         success: false,
//         error: 'Email and password are required'
//       });
//     }

//     const normalizedEmail = email.trim().toLowerCase();

//     const user = await User.findOne({
//       email: normalizedEmail
//     }).select('+password');

//     if (!user) {
//       return res.status(401).json({
//         success: false,
//         error: 'Invalid credentials'
//       });
//     }

//     if (user.isBlocked) {
//       return res.status(403).json({
//         success: false,
//         error: 'Your account has been blocked. Please contact administrator.'
//       });
//     }

//     if (!user.isActive) {
//       return res.status(403).json({
//         success: false,
//         error: 'Your account is inactive. Please contact administrator.'
//       });
//     }

//     const isPasswordMatch = await user.matchPassword(password);

//     if (!isPasswordMatch) {
//       return res.status(401).json({
//         success: false,
//         error: 'Invalid credentials'
//       });
//     }

//     user.lastLogin = new Date();

//     user.loginHistory.push({
//       date: new Date(),
//       ipAddress:
//         req.ip ||
//         req.headers['x-forwarded-for'] ||
//         '',
//       userAgent: req.get('user-agent') || ''
//     });

//     await user.save();

//     const token = generateToken(
//       user._id.toString()
//     );

//     const refreshToken = generateRefreshToken(
//       user._id.toString()
//     );

//     return res.status(200).json({
//       success: true,
//       message: 'Login successful',
//       data: {
//         user: {
//           id: user._id.toString(),
//           name: user.name,
//           email: user.email,
//           role: user.role
//         },
//         token,
//         refreshToken
//       }
//     });

//   } catch (error) {
//     console.error('Login error:', error);

//     return res.status(500).json({
//       success: false,
//       error: 'Server error'
//     });
//   }
// };

// // =====================================================
// // GET CURRENT USER
// // GET /api/auth/me
// // =====================================================

// exports.getMe = async (req, res) => {
//   try {
//     const user = await User.findById(req.user.id);

//     if (!user) {
//       return res.status(404).json({
//         success: false,
//         error: 'User not found'
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       data: {
//         user: {
//           id: user._id.toString(),
//           name: user.name,
//           email: user.email,
//           role: user.role,
//           isActive: user.isActive,
//           isBlocked: user.isBlocked,
//           lastLogin: user.lastLogin,
//           registrationDate: user.registrationDate
//         }
//       }
//     });

//   } catch (error) {
//     console.error('Get user error:', error);

//     return res.status(500).json({
//       success: false,
//       error: 'Server error'
//     });
//   }
// };

// // =====================================================
// // UPDATE PROFILE
// // PUT /api/auth/update-profile
// // =====================================================

// exports.updateProfile = async (req, res) => {
//   try {
//     const { name } = req.body;

//     const user = await User.findById(req.user.id);

//     if (!user) {
//       return res.status(404).json({
//         success: false,
//         error: 'User not found'
//       });
//     }

//     if (name !== undefined) {
//       user.name = name.trim();
//     }

//     await user.save();

//     return res.status(200).json({
//       success: true,
//       message: 'Profile updated successfully',
//       data: {
//         user: {
//           id: user._id.toString(),
//           name: user.name,
//           email: user.email,
//           role: user.role
//         }
//       }
//     });

//   } catch (error) {
//     console.error('Update profile error:', error);

//     return res.status(500).json({
//       success: false,
//       error: 'Server error'
//     });
//   }
// };

// // =====================================================
// // CHANGE PASSWORD
// // POST /api/auth/change-password
// // =====================================================

// exports.changePassword = async (req, res) => {
//   try {
//     const {
//       currentPassword,
//       newPassword,
//       confirmPassword
//     } = req.body;

//     if (!currentPassword || !newPassword || !confirmPassword) {
//       return res.status(400).json({
//         success: false,
//         error: 'Current password, new password and confirm password are required'
//       });
//     }

//     if (newPassword.length < 6) {
//       return res.status(400).json({
//         success: false,
//         error: 'New password must be at least 6 characters'
//       });
//     }

//     if (newPassword !== confirmPassword) {
//       return res.status(400).json({
//         success: false,
//         error: 'New password and confirm password do not match'
//       });
//     }

//     const user = await User.findById(req.user.id).select('+password');

//     if (!user) {
//       return res.status(404).json({
//         success: false,
//         error: 'User not found'
//       });
//     }

//     const isMatch = await user.matchPassword(currentPassword);

//     if (!isMatch) {
//       return res.status(401).json({
//         success: false,
//         error: 'Current password is incorrect'
//       });
//     }

//     user.password = newPassword;
//     user.confirmPassword = confirmPassword;

//     await user.save();

//     return res.status(200).json({
//       success: true,
//       message: 'Password changed successfully'
//     });

//   } catch (error) {
//     console.error('Change password error:', error);

//     return res.status(500).json({
//       success: false,
//       error: 'Server error'
//     });
//   }
// };

// // =====================================================
// // LOGOUT
// // POST /api/auth/logout
// // =====================================================

// exports.logout = async (req, res) => {
//   try {
//     return res.status(200).json({
//       success: true,
//       message: 'Logged out successfully'
//     });

//   } catch (error) {
//     console.error('Logout error:', error);

//     return res.status(500).json({
//       success: false,
//       error: 'Server error'
//     });
//   }
// };

// // =====================================================
// // FORGOT PASSWORD
// // POST /api/auth/forgot-password
// // =====================================================

// exports.forgotPassword = async (req, res) => {
//   let user = null;

//   try {
//     const { email } = req.body;

//     if (!email || typeof email !== 'string') {
//       return res.status(400).json({
//         success: false,
//         error: 'Please provide email address'
//       });
//     }

//     const normalizedEmail = email.trim().toLowerCase();

//     user = await User.findOne({
//       email: normalizedEmail
//     });

//     if (!user) {
//       return res.status(404).json({
//         success: false,
//         error: 'No user found with this email'
//       });
//     }

//     if (user.role === 'admin') {
//       return res.status(403).json({
//         success: false,
//         error: 'Admin users cannot use forgot password. Please contact system administrator.'
//       });
//     }

//     // EMAIL CONFIGURATION

//     const emailUser = process.env.EMAIL_USER;
//     const emailPass = process.env.EMAIL_PASS;

//     if (!emailUser || !emailPass) {
//       console.error('EMAIL_USER or EMAIL_PASS is missing');

//       return res.status(500).json({
//         success: false,
//         error: 'Email configuration is missing on server'
//       });
//     }

//     // FRONTEND URL

//     const frontendUrl = (
//       process.env.FRONTEND_URL || 'http://localhost:5173'
//     ).replace(/\/+$/, '');

//     // SMTP SETTINGS

//     const smtpHost = process.env.EMAIL_HOST || 'smtp.gmail.com';
//     const smtpPort = Number(process.env.EMAIL_PORT) || 587;

//     if (![465, 587].includes(smtpPort)) {
//       return res.status(500).json({
//         success: false,
//         error: 'Invalid SMTP port configuration'
//       });
//     }

//     const transporter = nodemailer.createTransport({
//       host: smtpHost,
//       port: smtpPort,
//       secure: smtpPort === 465,
//       auth: {
//         user: emailUser,
//         pass: emailPass
//       },
//       connectionTimeout: 15000,
//       greetingTimeout: 15000,
//       socketTimeout: 20000
//     });

//     // VERIFY SMTP CONNECTION

//     try {
//       await transporter.verify();
//       console.log('GMAIL SMTP VERIFIED SUCCESSFULLY');
//     } catch (smtpError) {
//       console.error('Gmail SMTP verification failed:', smtpError);

//       return res.status(500).json({
//         success: false,
//         error: 'Gmail SMTP connection failed. Check server email configuration.'
//       });
//     }

//     // CREATE RESET TOKEN

//     const resetToken = crypto.randomBytes(32).toString('hex');

//     const resetTokenExpiry = new Date(
//       Date.now() + 60 * 60 * 1000
//     );

//     // RESET LINK

//     const resetLink =
//       `${frontendUrl}/reset-password?token=${encodeURIComponent(resetToken)}`;

//     // EMAIL CONTENT

//     const safeName = escapeHtml(user.name || 'User');

//     const mailOptions = {
//       from: {
//         name: 'Vani Systems',
//         address: emailUser
//       },

//       to: user.email,

//       subject: 'Password Reset Request - Vani Systems',

//       text: `
// Hello ${user.name || 'User'},

// We received a request to reset your password.

// Open this link to reset your password:

// ${resetLink}

// This link expires in 1 hour.

// If you did not request this, ignore this email.

// Vani Systems Team
//       `,

//       html: `
//         <!DOCTYPE html>
//         <html>
//         <head>
//           <meta charset="UTF-8">
//           <meta name="viewport" content="width=device-width, initial-scale=1.0">
//           <title>Password Reset</title>
//         </head>

//         <body style="
//           margin:0;
//           padding:20px;
//           background:#f4f6f9;
//           font-family:Arial,sans-serif;
//         ">

//           <div style="
//             max-width:600px;
//             margin:20px auto;
//             background:#ffffff;
//             padding:30px;
//             border-radius:10px;
//             border:1px solid #e5e7eb;
//           ">

//             <h2 style="color:#102a43;">
//               Password Reset Request
//             </h2>

//             <p>Hello ${safeName},</p>

//             <p>
//               We received a request to reset your password
//               for your Vani Systems account.
//             </p>

//             <p>
//               Click the button below to reset your password:
//             </p>

//             <div style="margin:30px 0;">
//               <a href="${resetLink}" style="
//                 display:inline-block;
//                 background:#0759d6;
//                 color:#ffffff;
//                 padding:14px 25px;
//                 border-radius:6px;
//                 text-decoration:none;
//                 font-weight:bold;
//               ">
//                 Reset Password
//               </a>
//             </div>

//             <p>
//               If the button does not work, copy this link:
//             </p>

//             <p style="
//               word-break:break-all;
//               background:#f3f4f6;
//               padding:12px;
//               border-radius:5px;
//               color:#0759d6;
//             ">
//               ${resetLink}
//             </p>

//             <p>
//               <strong>This link expires in 1 hour.</strong>
//             </p>

//             <p>
//               If you did not request a password reset,
//               you can safely ignore this email.
//             </p>

//             <hr style="border:none;border-top:1px solid #eee;margin:25px 0;">

//             <p style="color:#777;">
//               Best regards,<br>
//               Vani Systems Team
//             </p>

//           </div>
//         </body>
//         </html>
//       `
//     };

//     // SEND EMAIL FIRST

//     console.log('========== PASSWORD RESET EMAIL ==========');
//     console.log('Sender:', emailUser);
//     console.log('Recipient:', user.email);
//     console.log('SMTP Host:', smtpHost);

//     let mailResult;

//     try {
//       mailResult = await transporter.sendMail(mailOptions);
//     } catch (mailError) {
//       console.error('EMAIL SENDING FAILED:', mailError);

//       return res.status(500).json({
//         success: false,
//         error: 'Unable to send password reset email. Please check Gmail SMTP configuration.'
//       });
//     }

//     // CHECK SMTP ACCEPTANCE

//     console.log('Message ID:', mailResult.messageId);
//     console.log('Accepted:', mailResult.accepted);
//     console.log('Rejected:', mailResult.rejected);
//     console.log('SMTP Response:', mailResult.response);

//     const acceptedEmails = (mailResult.accepted || []).map(
//       item => String(item.address || item).toLowerCase()
//     );

//     const rejectedEmails = (mailResult.rejected || []).map(
//       item => String(item.address || item).toLowerCase()
//     );

//     const recipientAccepted = acceptedEmails.includes(
//       user.email.toLowerCase()
//     );

//     const recipientRejected = rejectedEmails.includes(
//       user.email.toLowerCase()
//     );

//     if (!recipientAccepted || recipientRejected) {
//       console.error('Recipient was not accepted by SMTP');

//       return res.status(500).json({
//         success: false,
//         error: 'Email recipient was not accepted by Gmail'
//       });
//     }

//     // SAVE TOKEN ONLY AFTER SMTP ACCEPTANCE

//     user.resetToken = resetToken;
//     user.resetTokenExpiry = resetTokenExpiry;

//     await user.save({
//       validateBeforeSave: false
//     });

//     console.log('PASSWORD RESET EMAIL ACCEPTED BY GMAIL SMTP');
//     console.log('==========================================');

//     return res.status(200).json({
//       success: true,
//       message: 'Password reset email accepted by Gmail SMTP'
//     });

//   } catch (error) {
//     console.error('Forgot password error:', error);

//     return res.status(500).json({
//       success: false,
//       error: 'Server error while processing forgot password'
//     });
//   }
// };

// // =====================================================
// // RESET PASSWORD
// // POST /api/auth/reset-password
// // =====================================================

// exports.resetPassword = async (req, res) => {
//   try {
//     const {
//       token,
//       newPassword,
//       confirmPassword
//     } = req.body;

//     if (!token || !newPassword || !confirmPassword) {
//       return res.status(400).json({
//         success: false,
//         error: 'Token, new password and confirm password are required'
//       });
//     }

//     if (newPassword.length < 6) {
//       return res.status(400).json({
//         success: false,
//         error: 'New password must be at least 6 characters'
//       });
//     }

//     if (newPassword !== confirmPassword) {
//       return res.status(400).json({
//         success: false,
//         error: 'New password and confirm password do not match'
//       });
//     }

//     const user = await User.findOne({
//       resetToken: token,
//       resetTokenExpiry: {
//         $gt: new Date()
//       }
//     }).select(
//       '+resetToken +resetTokenExpiry +password +confirmPassword'
//     );

//     if (!user) {
//       return res.status(400).json({
//         success: false,
//         error: 'Invalid or expired reset token'
//       });
//     }
// // =====================================================
// // SEND LOGIN OTP
// // POST /api/auth/send-login-otp
// // =====================================================

// exports.sendLoginOtp = async (req, res) => {
//   try {
//     const { email } = req.body;

//     if (!email || typeof email !== 'string') {
//       return res.status(400).json({
//         success: false,
//         error: 'Please provide a valid email address'
//       });
//     }

//     const normalizedEmail = email.trim().toLowerCase();

//     const user = await User.findOne({
//       email: normalizedEmail
//     });

//     if (!user) {
//       return res.status(404).json({
//         success: false,
//         error: 'No registered account found with this email'
//       });
//     }

//     if (user.isBlocked) {
//       return res.status(403).json({
//         success: false,
//         error: 'Your account has been blocked. Please contact administrator.'
//       });
//     }

//     if (!user.isActive) {
//       return res.status(403).json({
//         success: false,
//         error: 'Your account is inactive. Please contact administrator.'
//       });
//     }

//     // Prevent repeated OTP requests within 60 seconds
//     const now = Date.now();

//     if (
//       user.loginOtpSentAt &&
//       now - new Date(user.loginOtpSentAt).getTime() < 60 * 1000
//     ) {
//       return res.status(429).json({
//         success: false,
//         error: 'Please wait 60 seconds before requesting another OTP'
//       });
//     }

//     const emailUser = process.env.EMAIL_USER;
//     const emailPass = process.env.EMAIL_PASS;

//     if (!emailUser || !emailPass) {
//       console.error('EMAIL_USER or EMAIL_PASS is missing');

//       return res.status(500).json({
//         success: false,
//         error: 'Email configuration is missing on server'
//       });
//     }

//     const smtpHost = process.env.EMAIL_HOST || 'smtp.gmail.com';
//     const smtpPort = Number(process.env.EMAIL_PORT) || 587;

//     if (![465, 587].includes(smtpPort)) {
//       return res.status(500).json({
//         success: false,
//         error: 'Invalid SMTP port configuration'
//       });
//     }

//     const transporter = nodemailer.createTransport({
//       host: smtpHost,
//       port: smtpPort,
//       secure: smtpPort === 465,
//       auth: {
//         user: emailUser,
//         pass: emailPass
//       },
//       connectionTimeout: 15000,
//       greetingTimeout: 15000,
//       socketTimeout: 20000
//     });

//     // Generate a 6-digit OTP
//     const otp = crypto.randomInt(100000, 1000000).toString();

//     // Store only the hashed OTP
//     const otpHash = crypto
//       .createHash('sha256')
//       .update(otp)
//       .digest('hex');

//     const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

//     const safeName = escapeHtml(user.name || 'User');

//     const mailOptions = {
//       from: {
//         name: 'Vani Systems',
//         address: emailUser
//       },

//       to: user.email,

//       subject: 'Your Vani Login OTP',

//       text: `
// Hello ${user.name || 'User'},

// Your Vani login OTP is: ${otp}

// This OTP is valid for 5 minutes.

// Do not share this OTP with anyone.

// Vani Systems Team
//       `,

//       html: `
//         <div style="
//           max-width:550px;
//           margin:20px auto;
//           padding:25px;
//           font-family:Arial,sans-serif;
//           border:1px solid #e5e7eb;
//           border-radius:10px;
//         ">
//           <h2 style="color:#102a43;">Vani Login Verification</h2>

//           <p>Hello ${safeName},</p>

//           <p>Your one-time password for Vani login is:</p>

//           <div style="
//             background:#f1f5f9;
//             padding:18px;
//             text-align:center;
//             font-size:32px;
//             font-weight:bold;
//             letter-spacing:8px;
//             color:#0759d6;
//             border-radius:8px;
//           ">
//             ${otp}
//           </div>

//           <p><strong>This OTP expires in 5 minutes.</strong></p>

//           <p>Do not share this OTP with anyone.</p>

//           <p>Regards,<br>Vani Systems Team</p>
//         </div>
//       `
//     };

//     // Send email before saving OTP
//     const mailResult = await transporter.sendMail(mailOptions);

//     const acceptedEmails = (mailResult.accepted || []).map(
//       item => String(item.address || item).toLowerCase()
//     );

//     const rejectedEmails = (mailResult.rejected || []).map(
//       item => String(item.address || item).toLowerCase()
//     );

//     if (
//       !acceptedEmails.includes(user.email.toLowerCase()) ||
//       rejectedEmails.includes(user.email.toLowerCase())
//     ) {
//       return res.status(500).json({
//         success: false,
//         error: 'OTP email was not accepted by the email server'
//       });
//     }

//     // Save OTP only after email server accepts it
//     user.loginOtpHash = otpHash;
//     user.loginOtpExpiry = otpExpiry;
//     user.loginOtpAttempts = 0;
//     user.loginOtpSentAt = new Date();

//     await user.save({
//       validateBeforeSave: false
//     });

//     return res.status(200).json({
//       success: true,
//       message: 'Login OTP sent successfully to your registered email'
//     });

//   } catch (error) {
//     console.error('Send login OTP error:', error);

//     return res.status(500).json({
//       success: false,
//       error: 'Unable to send login OTP. Please try again later.'
//     });
//   }
// };


// // =====================================================
// // VERIFY LOGIN OTP
// // POST /api/auth/verify-login-otp
// // =====================================================

// exports.verifyLoginOtp = async (req, res) => {
//   try {
//     const { email, otp } = req.body;

//     if (
//       !email ||
//       typeof email !== 'string' ||
//       !otp ||
//       !/^\d{6}$/.test(String(otp))
//     ) {
//       return res.status(400).json({
//         success: false,
//         error: 'Valid email and 6-digit OTP are required'
//       });
//     }

//     const normalizedEmail = email.trim().toLowerCase();

//     const user = await User.findOne({
//       email: normalizedEmail
//     }).select(
//       '+loginOtpHash +loginOtpExpiry +loginOtpAttempts'
//     );

//     if (!user) {
//       return res.status(404).json({
//         success: false,
//         error: 'User not found'
//       });
//     }

//     if (user.isBlocked) {
//       return res.status(403).json({
//         success: false,
//         error: 'Your account has been blocked. Please contact administrator.'
//       });
//     }

//     if (!user.isActive) {
//       return res.status(403).json({
//         success: false,
//         error: 'Your account is inactive. Please contact administrator.'
//       });
//     }

//     if (!user.loginOtpHash || !user.loginOtpExpiry) {
//       return res.status(400).json({
//         success: false,
//         error: 'Please request a new login OTP'
//       });
//     }

//     if (new Date(user.loginOtpExpiry).getTime() <= Date.now()) {
//       user.loginOtpHash = null;
//       user.loginOtpExpiry = null;
//       user.loginOtpAttempts = 0;

//       await user.save({
//         validateBeforeSave: false
//       });

//       return res.status(400).json({
//         success: false,
//         error: 'OTP has expired. Please request a new OTP'
//       });
//     }

//     if ((user.loginOtpAttempts || 0) >= 5) {
//       user.loginOtpHash = null;
//       user.loginOtpExpiry = null;
//       user.loginOtpAttempts = 0;

//       await user.save({
//         validateBeforeSave: false
//       });

//       return res.status(429).json({
//         success: false,
//         error: 'Too many incorrect OTP attempts. Please request a new OTP'
//       });
//     }

//     const submittedOtpHash = crypto
//       .createHash('sha256')
//       .update(String(otp))
//       .digest('hex');

//     const storedHash = Buffer.from(user.loginOtpHash, 'hex');
//     const submittedHash = Buffer.from(submittedOtpHash, 'hex');

//     const isOtpMatch =
//       storedHash.length === submittedHash.length &&
//       crypto.timingSafeEqual(storedHash, submittedHash);

//     if (!isOtpMatch) {
//       user.loginOtpAttempts = (user.loginOtpAttempts || 0) + 1;

//       await user.save({
//         validateBeforeSave: false
//       });

//       return res.status(401).json({
//         success: false,
//         error: 'Incorrect OTP'
//       });
//     }

//     // Update login information
//     user.lastLogin = new Date();

//     user.loginHistory.push({
//       date: new Date(),
//       ipAddress:
//         req.ip ||
//         req.headers['x-forwarded-for'] ||
//         '',
//       userAgent: req.get('user-agent') || ''
//     });

//     // OTP is one-time use: clear it after successful verification
//     user.loginOtpHash = null;
//     user.loginOtpExpiry = null;
//     user.loginOtpAttempts = 0;
//     user.loginOtpSentAt = null;

//     await user.save({
//       validateBeforeSave: false
//     });

//     // Generate the same tokens as normal password login
//     const token = generateToken(user._id.toString());

//     const refreshToken = generateRefreshToken(
//       user._id.toString()
//     );

//     return res.status(200).json({
//       success: true,
//       message: 'OTP verified. Login successful',
//       data: {
//         user: {
//           id: user._id.toString(),
//           name: user.name,
//           email: user.email,
//           role: user.role
//         },
//         token,
//         refreshToken
//       }
//     });

//   } catch (error) {
//     console.error('Verify login OTP error:', error);

//     return res.status(500).json({
//       success: false,
//       error: 'Server error while verifying login OTP'
//     });
//   }
// };
//     // UPDATE PASSWORD

//     user.password = newPassword;
//     user.confirmPassword = confirmPassword;

//     // CLEAR RESET TOKEN

//     user.resetToken = null;
//     user.resetTokenExpiry = null;

//     await user.save();

//     return res.status(200).json({
//       success: true,
//       message: 'Password reset successfully'
//     });

//   } catch (error) {
//     console.error('Reset password error:', error);

//     return res.status(500).json({
//       success: false,
//       error: 'Server error'
//     });
//   }
// };



// // =====================================================
// // ADMIN LOGIN
// // POST /api/auth/admin-login
// // =====================================================

// exports.adminLogin = async (req, res) => {
//   try {
//     const { email, password } = req.body;

//     if (!email || !password) {
//       return res.status(400).json({
//         success: false,
//         error: 'Email and password are required'
//       });
//     }

//     const normalizedEmail = email.trim().toLowerCase();

//     const admin = await User.findOne({
//       email: normalizedEmail,
//       role: 'admin'
//     }).select('+password');

//     if (!admin) {
//       return res.status(401).json({
//         success: false,
//         error: 'Invalid admin credentials'
//       });
//     }

//     if (admin.isBlocked) {
//       return res.status(403).json({
//         success: false,
//         error: 'Admin account has been blocked'
//       });
//     }

//     if (!admin.isActive) {
//       return res.status(403).json({
//         success: false,
//         error: 'Admin account is inactive'
//       });
//     }

//     const isPasswordMatch = await admin.matchPassword(password);

//     if (!isPasswordMatch) {
//       return res.status(401).json({
//         success: false,
//         error: 'Invalid admin credentials'
//       });
//     }

//     admin.lastLogin = new Date();

//     admin.loginHistory.push({
//       date: new Date(),
//       ipAddress:
//         req.ip ||
//         req.headers['x-forwarded-for'] ||
//         '',
//       userAgent: req.get('user-agent') || ''
//     });

//     await admin.save();

//     const token = generateToken(admin._id.toString());

//     const refreshToken = generateRefreshToken(
//       admin._id.toString()
//     );

//     return res.status(200).json({
//       success: true,
//       message: 'Admin login successful',
//       data: {
//         user: {
//           id: admin._id.toString(),
//           name: admin.name,
//           email: admin.email,
//           role: admin.role
//         },
//         token,
//         refreshToken
//       }
//     });

//   } catch (error) {
//     console.error('Admin login error:', error);

//     return res.status(500).json({
//       success: false,
//       error: 'Server error'
//     });
//   }
// };



const {
  generateToken,
  generateRefreshToken
} = require('../middleware/auth');

const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');
const crypto = require('crypto');

const User = require('../models/User');

// =====================================================
// HELPER: HTML ESCAPE
// =====================================================

const escapeHtml = (value = '') => {
  return String(value).replace(/[&<>"']/g, (char) => {
    const entities = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    };

    return entities[char];
  });
};

// =====================================================
// HELPER: PROFILE RESPONSE
// =====================================================

const getUserProfile = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  role: user.role,
  isActive: user.isActive,
  isBlocked: user.isBlocked,
  lastLogin: user.lastLogin,
  registrationDate: user.registrationDate,

  phone: user.phone || '',
  address: user.address || '',
  city: user.city || '',
  state: user.state || '',
  pincode: user.pincode || '',

  location: {
    latitude: user.location?.latitude ?? null,
    longitude: user.location?.longitude ?? null,
    accuracy: user.location?.accuracy ?? null
  },

  addressUpdatedAt: user.addressUpdatedAt || null
});

// =====================================================
// REGISTER
// POST /api/auth/register
// =====================================================

exports.register = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      confirmPassword
    } = req.body;

    if (!name || !email || !password || !confirmPassword) {
      return res.status(400).json({
        success: false,
        error: 'Name, email, password and confirm password are required'
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        error: 'Password and confirm password do not match'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'Password must be at least 6 characters'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const userExists = await User.findOne({
      email: normalizedEmail
    });

    if (userExists) {
      return res.status(400).json({
        success: false,
        error: 'User already exists with this email'
      });
    }

    const newUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      confirmPassword,
      role: 'user',
      isBlocked: false,
      isActive: true
    });

    const token = generateToken(
      newUser._id.toString()
    );

    const refreshToken = generateRefreshToken(
      newUser._id.toString()
    );

    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: {
        user: getUserProfile(newUser),
        token,
        refreshToken
      }
    });

  } catch (error) {
    console.error('Register error:', error);

    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(
        err => err.message
      );

      return res.status(400).json({
        success: false,
        error: errors.join(', ')
      });
    }

    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        error: 'User already exists with this email'
      });
    }

    return res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
};

// =====================================================
// LOGIN
// POST /api/auth/login
// =====================================================

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Email and password are required'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail
    }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        error: 'Your account has been blocked. Please contact administrator.'
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        error: 'Your account is inactive. Please contact administrator.'
      });
    }

    const isPasswordMatch = await user.matchPassword(password);

    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    user.lastLogin = new Date();

    user.loginHistory.push({
      date: new Date(),
      ipAddress:
        req.ip ||
        req.headers['x-forwarded-for'] ||
        '',
      userAgent: req.get('user-agent') || ''
    });

    await user.save();

    const token = generateToken(
      user._id.toString()
    );

    const refreshToken = generateRefreshToken(
      user._id.toString()
    );

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: getUserProfile(user),
        token,
        refreshToken
      }
    });

  } catch (error) {
    console.error('Login error:', error);

    return res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
};

// =====================================================
// GET CURRENT USER
// GET /api/auth/me
// =====================================================

exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(
      req.user.id || req.user._id
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        user: getUserProfile(user)
      }
    });

  } catch (error) {
    console.error('Get user error:', error);

    return res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
};

// =====================================================
// UPDATE PROFILE AND SAVED ADDRESS
// PUT /api/auth/update-profile
// =====================================================

exports.updateProfile = async (req, res) => {
  try {
    const {
      name,
      phone,
      address,
      city,
      state,
      pincode,
      location
    } = req.body;

    const user = await User.findById(
      req.user.id || req.user._id
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // UPDATE NAME

    if (name !== undefined) {
      if (typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({
          success: false,
          error: 'Name cannot be empty'
        });
      }

      user.name = name.trim();
    }

    // UPDATE PHONE

    if (phone !== undefined) {
      user.phone = String(phone).trim();
    }

    // UPDATE ADDRESS

    if (address !== undefined) {
      user.address = String(address).trim();
    }

    if (city !== undefined) {
      user.city = String(city).trim();
    }

    if (state !== undefined) {
      user.state = String(state).trim();
    }

    if (pincode !== undefined) {
      user.pincode = String(pincode).trim();
    }

    // UPDATE GPS LOCATION
    // GPS coordinates are received from frontend.
    // Backend does not detect GPS itself.

    if (location !== undefined) {
      if (
        !location ||
        typeof location !== 'object' ||
        Array.isArray(location)
      ) {
        return res.status(400).json({
          success: false,
          error: 'Invalid location data'
        });
      }

      const latitude = location.latitude;
      const longitude = location.longitude;
      const accuracy = location.accuracy;

      if (
        latitude !== undefined &&
        (
          !Number.isFinite(Number(latitude)) ||
          Number(latitude) < -90 ||
          Number(latitude) > 90
        )
      ) {
        return res.status(400).json({
          success: false,
          error: 'Invalid latitude'
        });
      }

      if (
        longitude !== undefined &&
        (
          !Number.isFinite(Number(longitude)) ||
          Number(longitude) < -180 ||
          Number(longitude) > 180
        )
      ) {
        return res.status(400).json({
          success: false,
          error: 'Invalid longitude'
        });
      }

      if (
        accuracy !== undefined &&
        (
          !Number.isFinite(Number(accuracy)) ||
          Number(accuracy) < 0
        )
      ) {
        return res.status(400).json({
          success: false,
          error: 'Invalid GPS accuracy'
        });
      }

      user.location = {
        latitude:
          latitude !== undefined
            ? Number(latitude)
            : user.location?.latitude ?? null,

        longitude:
          longitude !== undefined
            ? Number(longitude)
            : user.location?.longitude ?? null,

        accuracy:
          accuracy !== undefined
            ? Number(accuracy)
            : user.location?.accuracy ?? null
      };
    }

    // UPDATE ADDRESS TIMESTAMP

    const addressFields = [
      'address',
      'city',
      'state',
      'pincode',
      'location'
    ];

    const addressChanged = addressFields.some(
      field => req.body[field] !== undefined
    );

    if (addressChanged) {
      user.addressUpdatedAt = new Date();
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        user: getUserProfile(user)
      }
    });

  } catch (error) {
    console.error('Update profile error:', error);

    return res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
};

// =====================================================
// REMOVE SAVED ADDRESS
// DELETE /api/auth/remove-address
// =====================================================

exports.removeAddress = async (req, res) => {
  try {
    const user = await User.findById(
      req.user.id || req.user._id
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    user.address = '';
    user.city = '';
    user.state = '';
    user.pincode = '';

    user.location = {
      latitude: null,
      longitude: null,
      accuracy: null
    };

    user.addressUpdatedAt = new Date();

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Saved address removed successfully',
      data: {
        user: getUserProfile(user)
      }
    });

  } catch (error) {
    console.error('Remove address error:', error);

    return res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
};

// =====================================================
// CHANGE PASSWORD
// POST /api/auth/change-password
// =====================================================

exports.changePassword = async (req, res) => {
  try {
    const {
      currentPassword,
      newPassword,
      confirmPassword
    } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        error: 'Current password, new password and confirm password are required'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'New password must be at least 6 characters'
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        error: 'New password and confirm password do not match'
      });
    }

    const user = await User.findById(
      req.user.id || req.user._id
    ).select('+password');

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    const isMatch = await user.matchPassword(currentPassword);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: 'Current password is incorrect'
      });
    }

    user.password = newPassword;
    user.confirmPassword = confirmPassword;

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Password changed successfully'
    });

  } catch (error) {
    console.error('Change password error:', error);

    return res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
};

// =====================================================
// LOGOUT
// POST /api/auth/logout
// =====================================================

exports.logout = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });

  } catch (error) {
    console.error('Logout error:', error);

    return res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
};

// =====================================================
// FORGOT PASSWORD
// POST /api/auth/forgot-password
// =====================================================

exports.forgotPassword = async (req, res) => {
  let user = null;

  try {
    const { email } = req.body;

    if (!email || typeof email !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Please provide email address'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    user = await User.findOne({
      email: normalizedEmail
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'No user found with this email'
      });
    }

    if (user.role === 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Admin users cannot use forgot password. Please contact system administrator.'
      });
    }

    const emailUser = process.env.EMAIL_USER;
    const emailPass = process.env.EMAIL_PASS;

    if (!emailUser || !emailPass) {
      console.error('EMAIL_USER or EMAIL_PASS is missing');

      return res.status(500).json({
        success: false,
        error: 'Email configuration is missing on server'
      });
    }

    const frontendUrl = (
      process.env.FRONTEND_URL || 'http://localhost:5173'
    ).replace(/\/+$/, '');

    const smtpHost = process.env.EMAIL_HOST || 'smtp.gmail.com';
    const smtpPort = Number(process.env.EMAIL_PORT) || 587;

    if (![465, 587].includes(smtpPort)) {
      return res.status(500).json({
        success: false,
        error: 'Invalid SMTP port configuration'
      });
    }

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: emailUser,
        pass: emailPass
      },
      connectionTimeout: 15000,
      greetingTimeout: 15000,
      socketTimeout: 20000
    });

    try {
      await transporter.verify();
      console.log('GMAIL SMTP VERIFIED SUCCESSFULLY');
    } catch (smtpError) {
      console.error('Gmail SMTP verification failed:', smtpError);

      return res.status(500).json({
        success: false,
        error: 'Gmail SMTP connection failed. Check server email configuration.'
      });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');

    const resetTokenExpiry = new Date(
      Date.now() + 60 * 60 * 1000
    );

    const resetLink =
      `${frontendUrl}/reset-password?token=${encodeURIComponent(resetToken)}`;

    const safeName = escapeHtml(user.name || 'User');

    const mailOptions = {
      from: {
        name: 'Vani Systems',
        address: emailUser
      },

      to: user.email,

      subject: 'Password Reset Request - Vani Systems',

      text: `
Hello ${user.name || 'User'},

We received a request to reset your password.

Open this link to reset your password:

${resetLink}

This link expires in 1 hour.

If you did not request this, ignore this email.

Vani Systems Team
      `,

      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Password Reset</title>
        </head>

        <body style="
          margin:0;
          padding:20px;
          background:#f4f6f9;
          font-family:Arial,sans-serif;
        ">

          <div style="
            max-width:600px;
            margin:20px auto;
            background:#ffffff;
            padding:30px;
            border-radius:10px;
            border:1px solid #e5e7eb;
          ">

            <h2 style="color:#102a43;">
              Password Reset Request
            </h2>

            <p>Hello ${safeName},</p>

            <p>
              We received a request to reset your password
              for your Vani Systems account.
            </p>

            <p>
              Click the button below to reset your password:
            </p>

            <div style="margin:30px 0;">
              <a href="${resetLink}" style="
                display:inline-block;
                background:#0759d6;
                color:#ffffff;
                padding:14px 25px;
                border-radius:6px;
                text-decoration:none;
                font-weight:bold;
              ">
                Reset Password
              </a>
            </div>

            <p>
              If the button does not work, copy this link:
            </p>

            <p style="
              word-break:break-all;
              background:#f3f4f6;
              padding:12px;
              border-radius:5px;
              color:#0759d6;
            ">
              ${resetLink}
            </p>

            <p>
              <strong>This link expires in 1 hour.</strong>
            </p>

            <p>
              If you did not request a password reset,
              you can safely ignore this email.
            </p>

            <hr style="border:none;border-top:1px solid #eee;margin:25px 0;">

            <p style="color:#777;">
              Best regards,<br>
              Vani Systems Team
            </p>

          </div>
        </body>
        </html>
      `
    };

    console.log('========== PASSWORD RESET EMAIL ==========');
    console.log('Sender:', emailUser);
    console.log('Recipient:', user.email);
    console.log('SMTP Host:', smtpHost);

    let mailResult;

    try {
      mailResult = await transporter.sendMail(mailOptions);
    } catch (mailError) {
      console.error('EMAIL SENDING FAILED:', mailError);

      return res.status(500).json({
        success: false,
        error: 'Unable to send password reset email. Please check Gmail SMTP configuration.'
      });
    }

    console.log('Message ID:', mailResult.messageId);
    console.log('Accepted:', mailResult.accepted);
    console.log('Rejected:', mailResult.rejected);
    console.log('SMTP Response:', mailResult.response);

    const acceptedEmails = (mailResult.accepted || []).map(
      item => String(item.address || item).toLowerCase()
    );

    const rejectedEmails = (mailResult.rejected || []).map(
      item => String(item.address || item).toLowerCase()
    );

    const recipientAccepted = acceptedEmails.includes(
      user.email.toLowerCase()
    );

    const recipientRejected = rejectedEmails.includes(
      user.email.toLowerCase()
    );

    if (!recipientAccepted || recipientRejected) {
      console.error('Recipient was not accepted by SMTP');

      return res.status(500).json({
        success: false,
        error: 'Email recipient was not accepted by Gmail'
      });
    }

    user.resetToken = resetToken;
    user.resetTokenExpiry = resetTokenExpiry;

    await user.save({
      validateBeforeSave: false
    });

    console.log('PASSWORD RESET EMAIL ACCEPTED BY GMAIL SMTP');
    console.log('==========================================');

    return res.status(200).json({
      success: true,
      message: 'Password reset email accepted by Gmail SMTP'
    });

  } catch (error) {
    console.error('Forgot password error:', error);

    return res.status(500).json({
      success: false,
      error: 'Server error while processing forgot password'
    });
  }
};

// =====================================================
// RESET PASSWORD
// POST /api/auth/reset-password
// =====================================================

exports.resetPassword = async (req, res) => {
  try {
    const {
      token,
      newPassword,
      confirmPassword
    } = req.body;

    if (!token || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        error: 'Token, new password and confirm password are required'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'New password must be at least 6 characters'
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        error: 'New password and confirm password do not match'
      });
    }

    const user = await User.findOne({
      resetToken: token,
      resetTokenExpiry: {
        $gt: new Date()
      }
    }).select(
      '+resetToken +resetTokenExpiry +password +confirmPassword'
    );

    if (!user) {
      return res.status(400).json({
        success: false,
        error: 'Invalid or expired reset token'
      });
    }

    // UPDATE PASSWORD

    user.password = newPassword;
    user.confirmPassword = confirmPassword;

    // CLEAR RESET TOKEN

    user.resetToken = null;
    user.resetTokenExpiry = null;

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Password reset successfully'
    });

  } catch (error) {
    console.error('Reset password error:', error);

    return res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
};

// =====================================================
// SEND LOGIN OTP
// POST /api/auth/send-login-otp
// =====================================================

exports.sendLoginOtp = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Please provide a valid email address'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'No registered account found with this email'
      });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        error: 'Your account has been blocked. Please contact administrator.'
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        error: 'Your account is inactive. Please contact administrator.'
      });
    }

    const now = Date.now();

    if (
      user.loginOtpSentAt &&
      now - new Date(user.loginOtpSentAt).getTime() < 60 * 1000
    ) {
      return res.status(429).json({
        success: false,
        error: 'Please wait 60 seconds before requesting another OTP'
      });
    }

    const emailUser = process.env.EMAIL_USER;
    const emailPass = process.env.EMAIL_PASS;

    if (!emailUser || !emailPass) {
      console.error('EMAIL_USER or EMAIL_PASS is missing');

      return res.status(500).json({
        success: false,
        error: 'Email configuration is missing on server'
      });
    }

    const smtpHost = process.env.EMAIL_HOST || 'smtp.gmail.com';
    const smtpPort = Number(process.env.EMAIL_PORT) || 587;

    if (![465, 587].includes(smtpPort)) {
      return res.status(500).json({
        success: false,
        error: 'Invalid SMTP port configuration'
      });
    }

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: emailUser,
        pass: emailPass
      },
      connectionTimeout: 15000,
      greetingTimeout: 15000,
      socketTimeout: 20000
    });

    const otp = crypto.randomInt(100000, 1000000).toString();

    const otpHash = crypto
      .createHash('sha256')
      .update(otp)
      .digest('hex');

    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

    const safeName = escapeHtml(user.name || 'User');

    const mailOptions = {
      from: {
        name: 'Vani Systems',
        address: emailUser
      },

      to: user.email,

      subject: 'Your Vani Login OTP',

      text: `
Hello ${user.name || 'User'},

Your Vani login OTP is: ${otp}

This OTP is valid for 5 minutes.

Do not share this OTP with anyone.

Vani Systems Team
      `,

      html: `
        <div style="
          max-width:550px;
          margin:20px auto;
          padding:25px;
          font-family:Arial,sans-serif;
          border:1px solid #e5e7eb;
          border-radius:10px;
        ">
          <h2 style="color:#102a43;">Vani Login Verification</h2>

          <p>Hello ${safeName},</p>

          <p>Your one-time password for Vani login is:</p>

          <div style="
            background:#f1f5f9;
            padding:18px;
            text-align:center;
            font-size:32px;
            font-weight:bold;
            letter-spacing:8px;
            color:#0759d6;
            border-radius:8px;
          ">
            ${otp}
          </div>

          <p><strong>This OTP expires in 5 minutes.</strong></p>

          <p>Do not share this OTP with anyone.</p>

          <p>Regards,<br>Vani Systems Team</p>
        </div>
      `
    };

    const mailResult = await transporter.sendMail(mailOptions);

    const acceptedEmails = (mailResult.accepted || []).map(
      item => String(item.address || item).toLowerCase()
    );

    const rejectedEmails = (mailResult.rejected || []).map(
      item => String(item.address || item).toLowerCase()
    );

    if (
      !acceptedEmails.includes(user.email.toLowerCase()) ||
      rejectedEmails.includes(user.email.toLowerCase())
    ) {
      return res.status(500).json({
        success: false,
        error: 'OTP email was not accepted by the email server'
      });
    }

    user.loginOtpHash = otpHash;
    user.loginOtpExpiry = otpExpiry;
    user.loginOtpAttempts = 0;
    user.loginOtpSentAt = new Date();

    await user.save({
      validateBeforeSave: false
    });

    return res.status(200).json({
      success: true,
      message: 'Login OTP sent successfully to your registered email'
    });

  } catch (error) {
    console.error('Send login OTP error:', error);

    return res.status(500).json({
      success: false,
      error: 'Unable to send login OTP. Please try again later.'
    });
  }
};

// =====================================================
// VERIFY LOGIN OTP
// POST /api/auth/verify-login-otp
// =====================================================

exports.verifyLoginOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (
      !email ||
      typeof email !== 'string' ||
      !otp ||
      !/^\d{6}$/.test(String(otp))
    ) {
      return res.status(400).json({
        success: false,
        error: 'Valid email and 6-digit OTP are required'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail
    }).select(
      '+loginOtpHash +loginOtpExpiry +loginOtpAttempts'
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        error: 'Your account has been blocked. Please contact administrator.'
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        error: 'Your account is inactive. Please contact administrator.'
      });
    }

    if (!user.loginOtpHash || !user.loginOtpExpiry) {
      return res.status(400).json({
        success: false,
        error: 'Please request a new login OTP'
      });
    }

    if (new Date(user.loginOtpExpiry).getTime() <= Date.now()) {
      user.loginOtpHash = null;
      user.loginOtpExpiry = null;
      user.loginOtpAttempts = 0;

      await user.save({
        validateBeforeSave: false
      });

      return res.status(400).json({
        success: false,
        error: 'OTP has expired. Please request a new OTP'
      });
    }

    if ((user.loginOtpAttempts || 0) >= 5) {
      user.loginOtpHash = null;
      user.loginOtpExpiry = null;
      user.loginOtpAttempts = 0;

      await user.save({
        validateBeforeSave: false
      });

      return res.status(429).json({
        success: false,
        error: 'Too many incorrect OTP attempts. Please request a new OTP'
      });
    }

    const submittedOtpHash = crypto
      .createHash('sha256')
      .update(String(otp))
      .digest('hex');

    const storedHash = Buffer.from(user.loginOtpHash, 'hex');
    const submittedHash = Buffer.from(submittedOtpHash, 'hex');

    const isOtpMatch =
      storedHash.length === submittedHash.length &&
      crypto.timingSafeEqual(storedHash, submittedHash);

    if (!isOtpMatch) {
      user.loginOtpAttempts = (user.loginOtpAttempts || 0) + 1;

      await user.save({
        validateBeforeSave: false
      });

      return res.status(401).json({
        success: false,
        error: 'Incorrect OTP'
      });
    }

    user.lastLogin = new Date();

    user.loginHistory.push({
      date: new Date(),
      ipAddress:
        req.ip ||
        req.headers['x-forwarded-for'] ||
        '',
      userAgent: req.get('user-agent') || ''
    });

    user.loginOtpHash = null;
    user.loginOtpExpiry = null;
    user.loginOtpAttempts = 0;
    user.loginOtpSentAt = null;

    await user.save({
      validateBeforeSave: false
    });

    const token = generateToken(user._id.toString());

    const refreshToken = generateRefreshToken(
      user._id.toString()
    );

    return res.status(200).json({
      success: true,
      message: 'OTP verified. Login successful',
      data: {
        user: getUserProfile(user),
        token,
        refreshToken
      }
    });

  } catch (error) {
    console.error('Verify login OTP error:', error);

    return res.status(500).json({
      success: false,
      error: 'Server error while verifying login OTP'
    });
  }
};

// =====================================================
// ADMIN LOGIN
// POST /api/auth/admin-login
// =====================================================

exports.adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Email and password are required'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const admin = await User.findOne({
      email: normalizedEmail,
      role: 'admin'
    }).select('+password');

    if (!admin) {
      return res.status(401).json({
        success: false,
        error: 'Invalid admin credentials'
      });
    }

    if (admin.isBlocked) {
      return res.status(403).json({
        success: false,
        error: 'Admin account has been blocked'
      });
    }

    if (!admin.isActive) {
      return res.status(403).json({
        success: false,
        error: 'Admin account is inactive'
      });
    }

    const isPasswordMatch = await admin.matchPassword(password);

    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        error: 'Invalid admin credentials'
      });
    }

    admin.lastLogin = new Date();

    admin.loginHistory.push({
      date: new Date(),
      ipAddress:
        req.ip ||
        req.headers['x-forwarded-for'] ||
        '',
      userAgent: req.get('user-agent') || ''
    });

    await admin.save();

    const token = generateToken(admin._id.toString());

    const refreshToken = generateRefreshToken(
      admin._id.toString()
    );

    return res.status(200).json({
      success: true,
      message: 'Admin login successful',
      data: {
        user: getUserProfile(admin),
        token,
        refreshToken
      }
    });

  } catch (error) {
    console.error('Admin login error:', error);

    return res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
};





