const User = require('../models/User');
const Attendance = require('../models/Attendance');

/**
 * @swagger
 * /api/employees:
 *   get:
 *     summary: Get all employees
 *     description: Retrieve a list of all employees with optional filtering by department, status, and search term. Includes today's attendance status. HR only.
 *     tags: [Employees]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: search
 *         in: query
 *         description: Search by name or email
 *         schema:
 *           type: string
 *       - name: department
 *         in: query
 *         description: Filter by department
 *         schema:
 *           type: string
 *       - name: status
 *         in: query
 *         description: Filter by status (active or inactive)
 *         schema:
 *           type: string
 *           enum: [active, inactive]
 *     responses:
 *       200:
 *         description: List of employees retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 count:
 *                   type: integer
 *                   description: Number of employees
 *                 employees:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                       name:
 *                         type: string
 *                       email:
 *                         type: string
 *                       department:
 *                         type: string
 *                       isActive:
 *                         type: boolean
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                       todayStatus:
 *                         type: string
 *                         enum: [present, absent, half-day]
 *                       checkInTime:
 *                         type: string
 *                         format: date-time
 *                       checkOutTime:
 *                         type: string
 *                         format: date-time
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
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

/**
 * @swagger
 * /api/employees/{id}:
 *   get:
 *     summary: Get employee by ID
 *     description: Retrieve detailed information about a specific employee. HR only.
 *     tags: [Employees]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: Employee ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Employee details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 employee:
 *                   $ref: '#/components/schemas/User'
 *       404:
 *         description: Employee not found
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

/**
 * @swagger
 * /api/employees/{id}:
 *   put:
 *     summary: Update employee
 *     description: Update employee information such as name, department, and active status. HR only.
 *     tags: [Employees]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: Employee ID
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 description: Full name
 *                 example: John Smith
 *               department:
 *                 type: string
 *                 description: Department name
 *                 example: Marketing
 *               isActive:
 *                 type: boolean
 *                 description: Account active status
 *                 example: true
 *     responses:
 *       200:
 *         description: Employee updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Employee updated successfully
 *                 employee:
 *                   $ref: '#/components/schemas/User'
 *       404:
 *         description: Employee not found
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

/**
 * @swagger
 * /api/employees/{id}:
 *   delete:
 *     summary: Delete employee
 *     description: Delete an employee and all associated attendance records. This action cannot be undone. HR only.
 *     tags: [Employees]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: Employee ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Employee deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Employee and associated attendance records deleted successfully
 *       404:
 *         description: Employee not found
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

/**
 * @swagger
 * /api/employees/{id}/attendance:
 *   get:
 *     summary: Get employee attendance history
 *     description: Retrieve attendance records for a specific employee with optional date filtering. HR only.
 *     tags: [Employees]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: Employee ID
 *         schema:
 *           type: string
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
