const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getMe,
  registerValidation,
  loginValidation
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { isHR } = require('../middleware/roleMiddleware');

// Public routes
router.post('/login', loginValidation, login);

// Protected routes
router.post('/register', protect, isHR, registerValidation, register);
router.get('/me', protect, getMe);

module.exports = router;
