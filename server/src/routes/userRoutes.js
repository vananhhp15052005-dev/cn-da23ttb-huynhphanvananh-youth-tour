import express from "express";

import {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  getRoles,
} from "../controllers/userController.js";
import { authenticate } from "../middlewares/authMiddleware.js";
import { authorizeRoles } from "../middlewares/roleMiddleware.js";

const router = express.Router();

// // Tất cả API quản lý người dùng chỉ dành cho ADMIN
// router.use(authenticate, authorizeRoles("ADMIN"));

// GET: Lấy danh sách người dùng
router.get("/", getUsers);

router.get("/roles", getRoles);

// GET: Lấy thông tin người dùng theo ID
router.get("/:id/user", getUserById);

// POST: Thêm người dùng
router.post("/", createUser);

// PUT: Cập nhật người dùng
router.put("/:id", updateUser);

// DELETE: Xóa người dùng
router.delete("/:id", deleteUser);

export default router;
