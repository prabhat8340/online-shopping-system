const express = require('express');
const router = express.Router();
const { registerUser, loginUser, getUserProfile, addVendor } = require('../controllers/authController');
const { protect, admin } = require('../middleware/authMiddleware');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/profile', protect, getUserProfile);

// Admin routes
router.post('/vendor', protect, admin, addVendor);

module.exports = router;
