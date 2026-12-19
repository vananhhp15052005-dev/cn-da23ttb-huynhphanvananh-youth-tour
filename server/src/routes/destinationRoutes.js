import express from "express";

import {
  createDestination,
  updateDestination,
  getMyDestinations,
  getPendingDestinations,
  approveDestination,
  rejectDestination,
  getApprovedDestinations,
  getDestinationById,
  getAdminDestinations,
} from "../controllers/destinationController.js";

import { authenticate } from "../middlewares/authMiddleware.js";
import { authorizeRoles } from "../middlewares/roleMiddleware.js";
import { uploadImage } from "../middlewares/uploadMiddleware.js";

const router = express.Router();

// ========================================
// 1. API CÔNG KHAI
// ========================================

// Khách xem danh sách địa điểm đã duyệt
router.get("/", getApprovedDestinations);

// Xem chi tiết địa điểm
router.get("/:id", getDestinationById);

// ========================================
// 2. API DÀNH CHO YOUTH
// ========================================

// Đăng địa điểm
router.post(
  "/",
  authenticate,
  authorizeRoles("YOUTH"),
  uploadImage,
  createDestination,
);

// Xem địa điểm do mình đăng
router.get("/my", authenticate, authorizeRoles("YOUTH"), getMyDestinations);

// Cập nhật địa điểm
router.put(
  "/:id",
  authenticate,
  authorizeRoles("YOUTH", "ADMIN"),
  uploadImage,
  updateDestination,
);

// ========================================
// 3. API DÀNH CHO ADMIN
// ========================================

// Xem địa điểm chờ duyệt
router.get(
  "/admin/pending",
  authenticate,
  authorizeRoles("ADMIN"),
  getPendingDestinations,
);

// Duyệt địa điểm
router.patch(
  "/admin/:id/approve",
  authenticate,
  authorizeRoles("ADMIN"),
  approveDestination,
);

// Từ chối địa điểm
router.patch(
  "/admin/:id/reject",
  authenticate,
  authorizeRoles("ADMIN"),
  rejectDestination,
);

// ADMIN xem tất cả địa điểm
router.get(
  "/admin",
  authenticate,
  authorizeRoles("ADMIN"),
  getAdminDestinations,
);

export default router;
