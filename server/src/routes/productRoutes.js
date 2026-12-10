import express from "express";

import {
  createProduct,
  getApprovedProducts,
  getProductById,
  getMyProducts,
  updateProduct,
  deleteProduct,
  getPendingProducts,
  approveProduct,
  rejectProduct,
  hideProduct,
} from "../controllers/productController.js";

import { authenticate } from "../middlewares/authMiddleware.js";
import { authorizeRoles } from "../middlewares/roleMiddleware.js";
import { uploadImage } from "../middlewares/uploadMiddleware.js";

const router = express.Router();

// Thanh niên đăng sản phẩm
router.post(
  "/",
  authenticate,
  authorizeRoles("YOUTH"),
  uploadImage,
  createProduct,
);

// Thanh niên xem sản phẩm của mình
router.get("/my/list", authenticate, authorizeRoles("YOUTH"), getMyProducts);

// Admin xem sản phẩm chờ duyệt
router.get(
  "/admin/pending",
  authenticate,
  authorizeRoles("ADMIN"),
  getPendingProducts,
);

// Admin duyệt sản phẩm
router.patch(
  "/admin/:id/approve",
  authenticate,
  authorizeRoles("ADMIN"),
  approveProduct,
);

// Admin từ chối sản phẩm
router.patch(
  "/admin/:id/reject",
  authenticate,
  authorizeRoles("ADMIN"),
  rejectProduct,
);

// Admin ẩn sản phẩm
router.patch(
  "/admin/:id/hide",
  authenticate,
  authorizeRoles("ADMIN"),
  hideProduct,
);

// Thanh niên cập nhật sản phẩm
router.put(
  "/:id",
  authenticate,
  authorizeRoles("YOUTH"),
  uploadImage,
  updateProduct,
);

// Thanh niên xóa sản phẩm
router.delete("/:id", authenticate, authorizeRoles("YOUTH"), deleteProduct);

// Công khai danh sách sản phẩm đã duyệt
router.get("/", getApprovedProducts);

// Công khai chi tiết sản phẩm đã duyệt
router.get("/:id", getProductById);

export default router;
