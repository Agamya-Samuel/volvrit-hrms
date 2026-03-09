const express = require('express');
const router = express.Router();
const {
  getAllEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
  getEmployeeAttendance
} = require('../controllers/employeeController');
const { protect } = require('../middleware/authMiddleware');
const { isHR } = require('../middleware/roleMiddleware');

// All routes are HR only and protected
router.get('/', protect, isHR, getAllEmployees);
router.get('/:id', protect, isHR, getEmployeeById);
router.get('/:id/attendance', protect, isHR, getEmployeeAttendance);
router.put('/:id', protect, isHR, updateEmployee);
router.delete('/:id', protect, isHR, deleteEmployee);

module.exports = router;
