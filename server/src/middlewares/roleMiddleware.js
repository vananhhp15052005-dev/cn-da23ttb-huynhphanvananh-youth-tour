export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    // Kiểm tra người dùng đã được xác thực chưa
    if (!req.user || !req.user.role) {
      return res.status(401).json({
        message: "Bạn chưa được xác thực!",
      });
    }

    // Kiểm tra vai trò
    const userRole = req.user.role.name;

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({
        message: "Bạn không có quyền truy cập chức năng này!",
      });
    }

    next();
  };
};
