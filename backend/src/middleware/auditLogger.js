const AuditLog = require('../models/AuditLog');

const auditLogger = (action, entity) => async (req, res, next) => {
  const originalJson = res.json.bind(res);
  res.json = async (data) => {
    if (data && data.success !== false) {
      try {
        await AuditLog.create({
          action,
          entity,
          entityId: data.data?._id || req.params.id,
          entityRef: data.data?.tripNumber || data.data?.invoiceNumber || data.data?.vehicleNumber || data.data?.driverCode,
          userId: req.user?._id,
          userName: req.user?.name,
          ipAddress: req.ip,
          userAgent: req.get('User-Agent'),
          timestamp: new Date(),
        });
      } catch (e) {
        // Non-blocking - don't fail request if audit fails
        console.error('Audit log error:', e.message);
      }
    }
    return originalJson(data);
  };
  next();
};

module.exports = { auditLogger };
