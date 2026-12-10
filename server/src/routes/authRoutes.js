import express from "express";

import { register, login } from "../controllers/authController.js";

import { authenticate } from "../middlewares/authMiddleware.js";
import { authorizeRoles } from "../middlewares/roleMiddleware.js";

const router = express.Router();

// API đăng ký
router.post("/register", register);

// API đăng nhập
router.post("/login", login);

// API kiểm tra thông tin tài khoản đang đăng nhập
router.get("/me", authenticate, (req, res) => {
  res.status(200).json({
    message: "Lấy thông tin tài khoản thành công!",
    user: {
      id: req.user.id,
      fullName: req.user.fullName,
      email: req.user.email,
      role: req.user.role.name,
    },
  });
});

// API chỉ ADMIN được truy cập
router.get("/admin", authenticate, authorizeRoles("ADMIN"), (req, res) => {
  res.json({
    message: "Chào mừng quản trị viên!",
  });
});

// API dành cho YOUTH
router.get("/youth", authenticate, authorizeRoles("YOUTH"), (req, res) => {
  res.json({
    message: "Chào mừng thanh niên địa phương!",
  });
});

// API dành cho TOURIST
router.get("/tourist", authenticate, authorizeRoles("TOURIST"), (req, res) => {
  res.json({
    message: "Chào mừng khách du lịch!",
  });
});

export default router;
