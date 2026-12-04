// Phân quyền theo vai trò sau khi verifyToken đã gán req.role
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.role || !roles.includes(req.role)) {
      return res.status(403).json({
        message: "Bạn không có quyền thực hiện chức năng này",
      });
    }
    return next();
  };
};

// Cho phép admin hoặc chính chủ tài khoản
const adminOrSelf = (paramName = "id") => {
  return (req, res, next) => {
    if (
      req.role === "admin" ||
      String(req.id) === String(req.params[paramName])
    ) {
      return next();
    }
    return res.status(403).json({
      message: "Bạn không có quyền thực hiện chức năng này",
    });
  };
};

module.exports = { requireRole, adminOrSelf };
