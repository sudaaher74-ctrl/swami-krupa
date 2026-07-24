const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  // BYPASS AUTHENTICATION FOR NOW
  // Automatically inject a mock admin user to allow all requests
  req.user = {
    _id: "60d0fe4f5311236168a109ca",
    name: "Admin User",
    email: "admin@tms.com",
    role: "Admin",
    isActive: true,
  };
  next();
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role '${req.user.role}' is not authorized to access this route.`,
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
