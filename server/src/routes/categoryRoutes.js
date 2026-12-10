import express from "express";

import {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/categoryController.js";

import { authenticate } from "../middlewares/authMiddleware.js";
import { authorizeRoles } from "../middlewares/roleMiddleware.js";

const router = express.Router();

// ========================================
// API CÔNG KHAI
// ========================================

// Lấy danh sách danh mục
router.get("/", getCategories);

// Xem chi tiết danh mục
router.get("/:id", getCategoryById);

// ========================================
// API CHỈ DÀNH CHO ADMIN
// ========================================

// Thêm danh mục
router.post("/", authenticate, authorizeRoles("ADMIN"), createCategory);

// Cập nhật danh mục
router.put("/:id", authenticate, authorizeRoles("ADMIN"), updateCategory);

// Xóa danh mục
router.delete("/:id", authenticate, authorizeRoles("ADMIN"), deleteCategory);

export default router;
