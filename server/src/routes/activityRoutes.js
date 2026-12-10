import express from "express";

import {
  createActivity,
  getActivitiesByDestination,
  getMyActivities,
  getPendingActivities,
  getActivityById,
  updateActivity,
  cancelActivity,
  approveActivity,
  rejectActivity,
} from "../controllers/activityController.js";

import { authenticate } from "../middlewares/authMiddleware.js";
import { authorizeRoles } from "../middlewares/roleMiddleware.js";
import { uploadImage } from "../middlewares/uploadMiddleware.js";

const router = express.Router();

// 1. Thanh niên đăng hoạt động
router.post(
  "/",
  authenticate,
  authorizeRoles("YOUTH"),
  uploadImage,
  createActivity,
);

// 2. Xem hoạt động của tôi
router.get("/my/list", authenticate, authorizeRoles("YOUTH"), getMyActivities);

// 3. ADMIN xem hoạt động chờ duyệt
router.get(
  "/admin/pending",
  authenticate,
  authorizeRoles("ADMIN"),
  getPendingActivities,
);

// 4. ADMIN duyệt hoạt động
router.patch(
  "/admin/:id/approve",
  authenticate,
  authorizeRoles("ADMIN"),
  approveActivity,
);

// 5. ADMIN từ chối hoạt động
router.patch(
  "/admin/:id/reject",
  authenticate,
  authorizeRoles("ADMIN"),
  rejectActivity,
);

// 6. Xem hoạt động theo địa điểm
router.get("/destination/:destinationId", getActivitiesByDestination);

// 7. Cập nhật hoạt động
router.put(
  "/:id",
  authenticate,
  authorizeRoles("YOUTH", "ADMIN"),
  uploadImage,
  updateActivity,
);

// 8. Hủy hoạt động
router.patch(
  "/:id/cancel",
  authenticate,
  authorizeRoles("YOUTH"),
  cancelActivity,
);

// 9. Xem chi tiết hoạt động đã duyệt
router.get("/:id", getActivityById);

export default router;
