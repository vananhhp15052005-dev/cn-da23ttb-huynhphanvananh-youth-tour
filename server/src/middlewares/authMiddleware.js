import jwt from "jsonwebtoken";

import { User, Role } from "../models/index.js";

export const authenticate = async (req, res, next) => {
  try {
    // Lấy token từ Header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Bạn cần đăng nhập để thực hiện chức năng này!",
      });
    }

    const token = authHeader.split(" ")[1];

    // Kiểm tra token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Lấy tài khoản từ database
    const user = await User.findByPk(decoded.userId, {
      include: [
        {
          model: Role,
          as: "role",
          attributes: ["id", "name"],
        },
      ],
    });

    if (!user) {
      return res.status(401).json({
        message: "Tài khoản không tồn tại!",
      });
    }

    if (user.status !== "ACTIVE") {
      return res.status(403).json({
        message: "Tài khoản đã bị khóa hoặc ngừng hoạt động!",
      });
    }

    // Gắn thông tin người dùng vào request
    req.user = user;

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Token không hợp lệ hoặc đã hết hạn!",
    });
  }
};
