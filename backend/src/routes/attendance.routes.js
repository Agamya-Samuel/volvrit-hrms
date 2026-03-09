const express = require('express');
const router = express.Router();
const {
  checkIn,
  checkOut,
  getMyAttendance,
  getTodayAttendance,
  getAllAttendance,
  getDashboardStats,
  updateAttendance,
  deleteAttendance
} = require('../controllers/attendanceController');
const { protect } = require('../middleware/authMiddleware');
const { isHR } = require('../middleware/roleMiddleware');

// Employee routes
router.post('/checkin', protect, checkIn);
router.post('/checkout', protect, checkOut);
router.get('/me', protect, getMyAttendance);
router.get('/today', protect, getTodayAttendance);

// HR routes
router.get('/all', protect, isHR, getAllAttendance);
router.get('/dashboard/stats', protect, isHR, getDashboardStats);
router.put('/:id', protect, isHR, updateAttendance);
router.delete('/:id', protect, isHR, deleteAttendance);

module.exports = router;
