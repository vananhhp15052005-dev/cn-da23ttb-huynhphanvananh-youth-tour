import express from "express";

import {
  createCulturalContent,
  getApprovedCulturalContents,
  getCulturalContentById,
  getMyCulturalContents,
  updateCulturalContent,
  deleteCulturalContent,
  getPendingCulturalContents,
  approveCulturalContent,
  rejectCulturalContent,
  hideCulturalContent,
} from "../controllers/culturalContentController.js";

import { authenticate } from "../middlewares/authMiddleware.js";
import { authorizeRoles } from "../middlewares/roleMiddleware.js";

import { uploadImage } from "../middlewares/uploadMiddleware.js";

const router = express.Router();

// Thanh niên đăng nội dung văn hóa
router.post(
  "/",
  authenticate,
  authorizeRoles("YOUTH"),
  uploadImage,
  createCulturalContent,
);

// Thanh niên xem nội dung do mình đăng
router.get(
  "/my/list",
  authenticate,
  authorizeRoles("YOUTH"),
  getMyCulturalContents,
);

// Admin xem nội dung đang chờ duyệt
router.get(
  "/admin/pending",
  authenticate,
  authorizeRoles("ADMIN"),
  getPendingCulturalContents,
);

// Admin duyệt nội dung
router.patch(
  "/admin/:id/approve",
  authenticate,
  authorizeRoles("ADMIN"),
  approveCulturalContent,
);

// Admin từ chối nội dung
router.patch(
  "/admin/:id/reject",
  authenticate,
  authorizeRoles("ADMIN"),
  rejectCulturalContent,
);

// Admin ẩn nội dung đã duyệt
router.patch(
  "/admin/:id/hide",
  authenticate,
  authorizeRoles("ADMIN"),
  hideCulturalContent,
);

// Thanh niên cập nhật nội dung
router.put(
  "/:id",
  authenticate,
  authorizeRoles("YOUTH"),
  uploadImage,
  updateCulturalContent,
);

// Thanh niên xóa nội dung
router.delete(
  "/:id",
  authenticate,
  authorizeRoles("YOUTH"),
  deleteCulturalContent,
);

// Khách truy cập xem danh sách nội dung đã duyệt
router.get("/", getApprovedCulturalContents);

// Khách truy cập xem chi tiết nội dung đã duyệt
router.get("/:id", getCulturalContentById);

export default router;
