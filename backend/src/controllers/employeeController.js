const User = require('../models/User');
const Attendance = require('../models/Attendance');

// @desc    Get all employees (HR only)
// @route   GET /api/employees
// @access  HR
const getAllEmployees = async (req, res) => {
  try {
    const { search, department, status } = req.query;

    // Build query
    const query = { role: 'employee' };

    if (status === 'active') {
      query.isActive = true;
    } else if (status === 'inactive') {
      query.isActive = false;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    if (department) {
      query.department = department;
    }

    const employees = await User.find(query)
      .select('-passwordHash')
      .sort({ createdAt: -1 });

    // Get today's attendance status for each employee
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const attendancePromises = employees.map(async (employee) => {
      const attendance = await Attendance.findOne({
        userId: employee._id,
        date: { $gte: today, $lt: tomorrow }
      });
      return {
        id: employee._id,
        name: employee.name,
        email: employee.email,
        department: employee.department,
        isActive: employee.isActive,
        createdAt: employee.createdAt,
        todayStatus: attendance ? attendance.status : 'absent',
        checkInTime: attendance?.checkInTime,
        checkOutTime: attendance?.checkOutTime
      };
    });

    const employeesWithStatus = await Promise.all(attendancePromises);

    res.json({
      count: employeesWithStatus.length,
      employees: employeesWithStatus
    });

  } catch (error) {
    console.error('Get all employees error:', error);
    res.status(500).json({ message: 'Server error while fetching employees' });
  }
};

// @desc    Get employee by ID (HR only)
// @route   GET /api/employees/:id
// @access  HR
const getEmployeeById = async (req, res) => {
  try {
    const employee = await User.findOne({
      _id: req.params.id,
      role: 'employee'
    }).select('-passwordHash');

    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    res.json({ employee });

  } catch (error) {
    console.error('Get employee by ID error:', error);
    res.status(500).json({ message: 'Server error while fetching employee' });
  }
};

// @desc    Update employee (HR only)
// @route   PUT /api/employees/:id
// @access  HR
const updateEmployee = async (req, res) => {
  try {
    const { name, department, isActive } = req.body;

    const employee = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'employee' },
      { name, department, isActive },
      { new: true, runValidators: true }
    ).select('-passwordHash');

    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    res.json({
      message: 'Employee updated successfully',
      employee
    });

  } catch (error) {
    console.error('Update employee error:', error);
    res.status(500).json({ message: 'Server error while updating employee' });
  }
};

// @desc    Delete employee (HR only)
// @route   DELETE /api/employees/:id
// @access  HR
const deleteEmployee = async (req, res) => {
  try {
    const employee = await User.findOneAndDelete({
      _id: req.params.id,
      role: 'employee'
    });

    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // Delete all attendance records for this employee
    await Attendance.deleteMany({ userId: req.params.id });

    res.json({ message: 'Employee and associated attendance records deleted successfully' });

  } catch (error) {
    console.error('Delete employee error:', error);
    res.status(500).json({ message: 'Server error while deleting employee' });
  }
};

// @desc    Get employee attendance history (HR only)
// @route   GET /api/employees/:id/attendance
// @access  HR
const getEmployeeAttendance = async (req, res) => {
  try {
    const { startDate, endDate, limit = 30, skip = 0 } = req.query;

    // Build date query
    const dateQuery = {};
    if (startDate || endDate) {
      dateQuery.date = {};
      if (startDate) dateQuery.date.$gte = new Date(startDate);
      if (endDate) dateQuery.date.$lte = new Date(endDate);
    }

    const attendance = await Attendance.find({
      userId: req.params.id,
      ...dateQuery
    })
      .populate('userId', 'name email department')
      .sort({ date: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await Attendance.countDocuments({
      userId: req.params.id,
      ...dateQuery
    });

    res.json({
      total,
      count: attendance.length,
      attendance
    });

  } catch (error) {
    console.error('Get employee attendance error:', error);
    res.status(500).json({ message: 'Server error while fetching employee attendance' });
  }
};

module.exports = {
  getAllEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
  getEmployeeAttendance
};
