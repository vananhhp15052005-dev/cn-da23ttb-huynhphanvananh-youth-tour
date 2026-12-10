import express from "express";

import {
  createRegistration,
  getMyRegistrations,
  getMyRegistrationById,
  cancelRegistration,
  getRegistrationsByMyActivity,
  confirmRegistration,
  rejectRegistration,
  getAllRegistrations,
} from "../controllers/activityRegistrationController.js";

import { authenticate } from "../middlewares/authMiddleware.js";
import { authorizeRoles } from "../middlewares/roleMiddleware.js";

const router = express.Router();

// TOURIST đăng ký hoạt động
router.post("/", authenticate, authorizeRoles("TOURIST"), createRegistration);

// TOURIST xem danh sách đăng ký của mình
router.get(
  "/my/list",
  authenticate,
  authorizeRoles("TOURIST"),
  getMyRegistrations,
);

// TOURIST xem chi tiết đăng ký
router.get(
  "/my/:id",
  authenticate,
  authorizeRoles("TOURIST"),
  getMyRegistrationById,
);

// TOURIST hủy đăng ký
router.patch(
  "/:id/cancel",
  authenticate,
  authorizeRoles("TOURIST"),
  cancelRegistration,
);

// YOUTH xem danh sách người đăng ký hoạt động của mình
router.get(
  "/activity/:activityId",
  authenticate,
  authorizeRoles("YOUTH"),
  getRegistrationsByMyActivity,
);

// YOUTH xác nhận đăng ký
router.patch(
  "/:id/confirm",
  authenticate,
  authorizeRoles("YOUTH"),
  confirmRegistration,
);

// YOUTH từ chối đăng ký
router.patch(
  "/:id/reject",
  authenticate,
  authorizeRoles("YOUTH"),
  rejectRegistration,
);

// ADMIN xem tất cả đăng ký
router.get(
  "/admin/all",
  authenticate,
  authorizeRoles("ADMIN"),
  getAllRegistrations,
);

export default router;
