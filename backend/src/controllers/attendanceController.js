const Attendance = require('../models/Attendance');

// @desc    Check in
// @route   POST /api/attendance/checkin
// @access  Employee
const checkIn = async (req, res) => {
  try {
    const { notes } = req.body;

    // Get today's date (start of day)
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check if already checked in today
    const existingAttendance = await Attendance.getTodayAttendance(req.user.userId);

    if (existingAttendance) {
      if (existingAttendance.checkInTime && !existingAttendance.checkOutTime) {
        return res.status(400).json({
          message: 'Already checked in today. Please check out first.',
          attendance: existingAttendance
        });
      }
      return res.status(400).json({
        message: 'Already checked in and out for today.',
        attendance: existingAttendance
      });
    }

    // Create new attendance record
    const attendance = new Attendance({
      userId: req.user.userId,
      date: today,
      checkInTime: new Date(),
      status: 'present',
      notes: notes || ''
    });

    await attendance.save();

    res.status(201).json({
      message: 'Checked in successfully',
      attendance
    });

  } catch (error) {
    console.error('Check in error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Already checked in today' });
    }
    res.status(500).json({ message: 'Server error during check in' });
  }
};

// @desc    Check out
// @route   POST /api/attendance/checkout
// @access  Employee
const checkOut = async (req, res) => {
  try {
    // Get today's attendance
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const attendance = await Attendance.getTodayAttendance(req.user.userId);

    if (!attendance) {
      return res.status(404).json({
        message: 'No check-in record found for today. Please check in first.'
      });
    }

    if (attendance.checkOutTime) {
      return res.status(400).json({
        message: 'Already checked out today.',
        attendance
      });
    }

    // Update check out time
    attendance.checkOutTime = new Date();

    // Calculate duration and determine status
    const duration = attendance.checkOutTime - attendance.checkInTime;
    const hoursWorked = duration / (1000 * 60 * 60);

    // Update status based on hours worked (less than 4 hours = half-day)
    if (hoursWorked < 4) {
      attendance.status = 'half-day';
    }

    await attendance.save();

    res.json({
      message: 'Checked out successfully',
      attendance: {
        ...attendance.toObject(),
        duration: attendance.duration, // in minutes
        hoursWorked: hoursWorked.toFixed(2)
      }
    });

  } catch (error) {
    console.error('Check out error:', error);
    res.status(500).json({ message: 'Server error during check out' });
  }
};

// @desc    Get my attendance history
// @route   GET /api/attendance/me
// @access  Employee
const getMyAttendance = async (req, res) => {
  try {
    const { limit = 30, skip = 0, startDate, endDate } = req.query;

    // Build date query
    const query = { userId: req.user.userId };

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const attendance = await Attendance.find(query)
      .sort({ date: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await Attendance.countDocuments(query);

    res.json({
      total,
      count: attendance.length,
      attendance
    });

  } catch (error) {
    console.error('Get my attendance error:', error);
    res.status(500).json({ message: 'Server error while fetching attendance history' });
  }
};

// @desc    Get today's attendance for current user
// @route   GET /api/attendance/today
// @access  Employee
const getTodayAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.getTodayAttendance(req.user.userId);

    if (!attendance) {
      return res.json({
        message: 'No attendance record for today',
        attendance: null
      });
    }

    res.json({ attendance });

  } catch (error) {
    console.error('Get today attendance error:', error);
    res.status(500).json({ message: 'Server error while fetching today\'s attendance' });
  }
};

// @desc    Get all attendance records (HR only)
// @route   GET /api/attendance/all
// @access  HR
const getAllAttendance = async (req, res) => {
  try {
    const {
      limit = 50,
      skip = 0,
      startDate,
      endDate,
      userId,
      status
    } = req.query;

    // Build query
    const query = {};

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    if (userId) {
      query.userId = userId;
    }

    if (status) {
      query.status = status;
    }

    const attendance = await Attendance.find(query)
      .populate('userId', 'name email department')
      .sort({ date: -1, checkInTime: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await Attendance.countDocuments(query);

    res.json({
      total,
      count: attendance.length,
      attendance
    });

  } catch (error) {
    console.error('Get all attendance error:', error);
    res.status(500).json({ message: 'Server error while fetching all attendance' });
  }
};

// @desc    Get dashboard statistics (HR only)
// @route   GET /api/dashboard/stats
// @access  HR
const getDashboardStats = async (req, res) => {
  try {
    const User = require('../models/User');

    // Get today's date range
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Get total employees
    const totalEmployees = await User.countDocuments({ role: 'employee', isActive: true });

    // Get present today (employees who checked in)
    const presentToday = await Attendance.countDocuments({
      date: { $gte: today, $lt: tomorrow },
      checkInTime: { $ne: null }
    });

    // Get absent today
    const absentToday = totalEmployees - presentToday;

    // Get last 30 days attendance trend
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const trendData = await Attendance.getAttendanceStats(thirtyDaysAgo, today);

    // Get weekly summary (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const weeklyData = await Attendance.aggregate([
      {
        $match: {
          date: { $gte: sevenDaysAgo, $lte: today }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            week: { $week: '$date' }
          },
          presentCount: {
            $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] }
          },
          absentCount: {
            $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] }
          },
          halfDayCount: {
            $sum: { $cond: [{ $eq: ['$status', 'half-day'] }, 1, 0] }
          },
          totalCount: { $sum: 1 }
        }
      }
    ]);

    // Get recent check-ins (last 10)
    const recentCheckIns = await Attendance.find({
      checkInTime: { $gte: today }
    })
      .populate('userId', 'name email department')
      .sort({ checkInTime: -1 })
      .limit(10);

    res.json({
      summary: {
        totalEmployees,
        presentToday,
        absentToday
      },
      trend: trendData.map(item => ({
        date: item._id,
        present: item.presentCount,
        absent: item.absentCount,
        halfDay: item.halfDayCount,
        total: item.totalCount
      })),
      weekly: weeklyData.length > 0 ? {
        present: weeklyData[0].presentCount,
        absent: weeklyData[0].absentCount,
        halfDay: weeklyData[0].halfDayCount,
        total: weeklyData[0].totalCount
      } : null,
      recentCheckIns
    });

  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ message: 'Server error while fetching dashboard statistics' });
  }
};

// @desc    Update attendance record (HR only)
// @route   PUT /api/attendance/:id
// @access  HR
const updateAttendance = async (req, res) => {
  try {
    const { status, notes, checkInTime, checkOutTime } = req.body;

    const attendance = await Attendance.findByIdAndUpdate(
      req.params.id,
      { status, notes, checkInTime, checkOutTime },
      { new: true, runValidators: true }
    ).populate('userId', 'name email department');

    if (!attendance) {
      return res.status(404).json({ message: 'Attendance record not found' });
    }

    res.json({
      message: 'Attendance updated successfully',
      attendance
    });

  } catch (error) {
    console.error('Update attendance error:', error);
    res.status(500).json({ message: 'Server error while updating attendance' });
  }
};

// @desc    Delete attendance record (HR only)
// @route   DELETE /api/attendance/:id
// @access  HR
const deleteAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.findByIdAndDelete(req.params.id);

    if (!attendance) {
      return res.status(404).json({ message: 'Attendance record not found' });
    }

    res.json({ message: 'Attendance record deleted successfully' });

  } catch (error) {
    console.error('Delete attendance error:', error);
    res.status(500).json({ message: 'Server error while deleting attendance' });
  }
};

module.exports = {
  checkIn,
  checkOut,
  getMyAttendance,
  getTodayAttendance,
  getAllAttendance,
  getDashboardStats,
  updateAttendance,
  deleteAttendance
};
