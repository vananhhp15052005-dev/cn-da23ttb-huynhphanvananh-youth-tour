import express from "express";

import {
  createService,
  getApprovedServices,
  getServiceById,
  getMyServices,
  updateService,
  deleteService,
  getPendingServices,
  approveService,
  rejectService,
  hideService,
} from "../controllers/serviceController.js";

import { authenticate } from "../middlewares/authMiddleware.js";
import { authorizeRoles } from "../middlewares/roleMiddleware.js";
import { uploadImage } from "../middlewares/uploadMiddleware.js";

const router = express.Router();

// YOUTH
router.post(
  "/",
  authenticate,
  authorizeRoles("YOUTH"),
  uploadImage,
  createService,
);

router.get("/my/list", authenticate, authorizeRoles("YOUTH"), getMyServices);

router.put(
  "/:id",
  authenticate,
  authorizeRoles("YOUTH"),
  uploadImage,
  updateService,
);

router.delete("/:id", authenticate, authorizeRoles("YOUTH"), deleteService);

// ADMIN
router.get(
  "/admin/pending",
  authenticate,
  authorizeRoles("ADMIN"),
  getPendingServices,
);

router.patch(
  "/admin/:id/approve",
  authenticate,
  authorizeRoles("ADMIN"),
  approveService,
);

router.patch(
  "/admin/:id/reject",
  authenticate,
  authorizeRoles("ADMIN"),
  rejectService,
);

router.patch(
  "/admin/:id/hide",
  authenticate,
  authorizeRoles("ADMIN"),
  hideService,
);

// PUBLIC
router.get("/", getApprovedServices);
router.get("/:id", getServiceById);

export default router;
