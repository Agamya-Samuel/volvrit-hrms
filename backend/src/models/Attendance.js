const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  date: {
    type: Date,
    required: [true, 'Date is required']
  },
  checkInTime: {
    type: Date,
    default: null
  },
  checkOutTime: {
    type: Date,
    default: null
  },
  status: {
    type: String,
    enum: ['present', 'absent', 'half-day'],
    default: 'present'
  },
  notes: {
    type: String,
    default: ''
  },
  duration: {
    type: Number, // Duration in minutes
    default: null
  }
}, {
  timestamps: true
});

// Compound index to prevent duplicate check-ins per user per day
attendanceSchema.index({ userId: 1, date: 1 }, { unique: true });

// Index for queries
attendanceSchema.index({ date: -1 });
attendanceSchema.index({ userId: 1, date: -1 });

// Pre-save middleware to calculate duration
attendanceSchema.pre('save', function(next) {
  if (this.checkInTime && this.checkOutTime) {
    const duration = this.checkOutTime - this.checkInTime;
    this.duration = Math.round(duration / (1000 * 60)); // Convert to minutes
  }
  next();
});

// Method to check if user is checked in
attendanceSchema.methods.isCheckedIn = function() {
  return this.checkInTime !== null && this.checkOutTime === null;
};

// Method to check if user is checked out
attendanceSchema.methods.isCheckedOut = function() {
  return this.checkOutTime !== null;
};

// Static method to get today's attendance for a user
attendanceSchema.statics.getTodayAttendance = async function(userId) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  return await this.findOne({
    userId,
    date: {
      $gte: today,
      $lt: tomorrow
    }
  });
};

// Static method to get attendance stats for a date range
attendanceSchema.statics.getAttendanceStats = async function(startDate, endDate) {
  return await this.aggregate([
    {
      $match: {
        date: { $gte: startDate, $lte: endDate }
      }
    },
    {
      $group: {
        _id: '$date',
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
    },
    {
      $sort: { _id: 1 }
    }
  ]);
};

const Attendance = mongoose.model('Attendance', attendanceSchema);

module.exports = Attendance;
