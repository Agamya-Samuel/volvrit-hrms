// @desc    Check if user has HR role
const isHR = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Not authorized' });
  }

  if (req.user.role !== 'hr') {
    return res.status(403).json({ message: 'Access denied. HR role required.' });
  }

  next();
};

// @desc    Check if user has Employee role
const isEmployee = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Not authorized' });
  }

  if (req.user.role !== 'employee') {
    return res.status(403).json({ message: 'Access denied. Employee role required.' });
  }

  next();
};

// @desc    Check if user has specific role(s)
const hasRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied. Required role(s): ${roles.join(' or ')}`
      });
    }

    next();
  };
};

module.exports = { isHR, isEmployee, hasRole };
