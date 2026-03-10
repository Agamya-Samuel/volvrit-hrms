const Attendance = require('../models/Attendance');

/**
 * @swagger
 * /api/attendance/checkin:
 *   post:
 *     summary: Check in
 *     description: Record check-in time for the current user. Can only check in once per day. Employee only.
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               notes:
 *                 type: string
 *                 description: Optional notes for the check-in
 *                 example: Working from home
 *     responses:
 *       201:
 *         description: Checked in successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Checked in successfully
 *                 attendance:
 *                   $ref: '#/components/schemas/Attendance'
 *       400:
 *         description: Already checked in today or other error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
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

/**
 * @swagger
 * /api/attendance/checkout:
 *   post:
 *     summary: Check out
 *     description: Record check-out time for the current user. Must have checked in first. Employee only.
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Checked out successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Checked out successfully
 *                 attendance:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                     userId:
 *                       type: string
 *                     date:
 *                       type: string
 *                       format: date
 *                     checkInTime:
 *                       type: string
 *                       format: date-time
 *                     checkOutTime:
 *                       type: string
 *                       format: date-time
 *                     status:
 *                       type: string
 *                       enum: [present, absent, half-day]
 *                     duration:
 *                       type: integer
 *                       description: Duration in minutes
 *                     hoursWorked:
 *                       type: string
 *                       description: Hours worked (decimal)
 *       400:
 *         description: Not checked in or already checked out
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: No check-in record found for today
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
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

/**
 * @swagger
 * /api/attendance/me:
 *   get:
 *     summary: Get my attendance history
 *     description: Retrieve attendance history for the currently authenticated employee with optional date filtering. Employee only.
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: limit
 *         in: query
 *         description: Number of records to return
 *         schema:
 *           type: integer
 *           default: 30
 *       - name: skip
 *         in: query
 *         description: Number of records to skip
 *         schema:
 *           type: integer
 *           default: 0
 *       - name: startDate
 *         in: query
 *         description: Filter attendance from this date (YYYY-MM-DD)
 *         schema:
 *           type: string
 *           format: date
 *       - name: endDate
 *         in: query
 *         description: Filter attendance until this date (YYYY-MM-DD)
 *         schema:
 *           type: string
 *           format: date
 *     responses:
 *       200:
 *         description: Attendance history retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 total:
 *                   type: integer
 *                   description: Total number of records
 *                 count:
 *                   type: integer
 *                   description: Number of records returned
 *                 attendance:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Attendance'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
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

/**
 * @swagger
 * /api/attendance/today:
 *   get:
 *     summary: Get today's attendance
 *     description: Retrieve today's attendance record for the currently authenticated employee. Employee only.
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Today's attendance retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: No attendance record for today
 *                 attendance:
 *                   type: object
 *                   nullable: true
 *                   description: Attendance record or null if no record exists
 *                   allOf:
 *                     - $ref: '#/components/schemas/Attendance'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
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

/**
 * @swagger
 * /api/attendance/all:
 *   get:
 *     summary: Get all attendance records
 *     description: Retrieve all attendance records with optional filtering by date, user, and status. HR only.
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: limit
 *         in: query
 *         description: Number of records to return
 *         schema:
 *           type: integer
 *           default: 50
 *       - name: skip
 *         in: query
 *         description: Number of records to skip
 *         schema:
 *           type: integer
 *           default: 0
 *       - name: startDate
 *         in: query
 *         description: Filter attendance from this date (YYYY-MM-DD)
 *         schema:
 *           type: string
 *           format: date
 *       - name: endDate
 *         in: query
 *         description: Filter attendance until this date (YYYY-MM-DD)
 *         schema:
 *           type: string
 *           format: date
 *       - name: userId
 *         in: query
 *         description: Filter by user ID
 *         schema:
 *           type: string
 *       - name: status
 *         in: query
 *         description: Filter by attendance status
 *         schema:
 *           type: string
 *           enum: [present, absent, half-day]
 *     responses:
 *       200:
 *         description: Attendance records retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 total:
 *                   type: integer
 *                   description: Total number of records
 *                 count:
 *                   type: integer
 *                   description: Number of records returned
 *                 attendance:
 *                   type: array
 *                   items:
 *                     allOf:
 *                       - $ref: '#/components/schemas/Attendance'
 *                       - type: object
 *                         properties:
 *                           userId:
 *                             type: object
 *                             description: Populated user details
 *                             properties:
 *                               name:
 *                                 type: string
 *                               email:
 *                                 type: string
 *                               department:
 *                                 type: string
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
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

/**
 * @swagger
 * /api/dashboard/stats:
 *   get:
 *     summary: Get dashboard statistics
 *     description: Retrieve dashboard statistics including employee counts, attendance trends, weekly summary, and recent check-ins. HR only.
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 summary:
 *                   type: object
 *                   properties:
 *                     totalEmployees:
 *                       type: integer
 *                       description: Total active employees
 *                     presentToday:
 *                       type: integer
 *                       description: Employees present today
 *                     absentToday:
 *                       type: integer
 *                       description: Employees absent today
 *                 trend:
 *                   type: array
 *                   description: Last 30 days attendance trend
 *                   items:
 *                     type: object
 *                     properties:
 *                       date:
 *                         type: string
 *                         format: date
 *                       present:
 *                         type: integer
 *                       absent:
 *                         type: integer
 *                       halfDay:
 *                         type: integer
 *                       total:
 *                         type: integer
 *                 weekly:
 *                   type: object
 *                   nullable: true
 *                   description: Last 7 days summary
 *                   properties:
 *                     present:
 *                       type: integer
 *                     absent:
 *                       type: integer
 *                     halfDay:
 *                       type: integer
 *                     total:
 *                       type: integer
 *                 recentCheckIns:
 *                   type: array
 *                   description: Last 10 check-ins today
 *                   items:
 *                     $ref: '#/components/schemas/Attendance'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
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

/**
 * @swagger
 * /api/attendance/{id}:
 *   put:
 *     summary: Update attendance record
 *     description: Update an attendance record's status, notes, or times. HR only.
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: Attendance record ID
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [present, absent, half-day]
 *                 description: Attendance status
 *               notes:
 *                 type: string
 *                 description: Optional notes
 *               checkInTime:
 *                 type: string
 *                 format: date-time
 *                 description: Check-in timestamp
 *               checkOutTime:
 *                 type: string
 *                 format: date-time
 *                 description: Check-out timestamp
 *     responses:
 *       200:
 *         description: Attendance updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Attendance updated successfully
 *                 attendance:
 *                   allOf:
 *                     - $ref: '#/components/schemas/Attendance'
 *                     - type: object
 *                       properties:
 *                         userId:
 *                           type: object
 *                           description: Populated user details
 *                           properties:
 *                             name:
 *                               type: string
 *                             email:
 *                               type: string
 *                             department:
 *                               type: string
 *       404:
 *         description: Attendance record not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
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

/**
 * @swagger
 * /api/attendance/{id}:
 *   delete:
 *     summary: Delete attendance record
 *     description: Delete an attendance record. This action cannot be undone. HR only.
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: Attendance record ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Attendance record deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Attendance record deleted successfully
 *       404:
 *         description: Attendance record not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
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
