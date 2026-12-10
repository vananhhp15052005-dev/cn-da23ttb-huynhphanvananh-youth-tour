import express from "express";

import {
  createDestination,
  getMyDestinations,
  getPendingDestinations,
  approveDestination,
  rejectDestination,
  getApprovedDestinations,
  getDestinationById,
  updateDestination,
} from "../controllers/destinationController.js";

import { authenticate } from "../middlewares/authMiddleware.js";
import { authorizeRoles } from "../middlewares/roleMiddleware.js";
import { uploadImage } from "../middlewares/uploadMiddleware.js";

const router = express.Router();

// 1. API công khai
router.get("/", getApprovedDestinations);

// 2. API dành cho YOUTH
router.post(
  "/",
  authenticate,
  authorizeRoles("YOUTH"),
  uploadImage,
  createDestination,
);

router.put(
  "/:id",
  authenticate,
  authorizeRoles("YOUTH", "ADMIN"),
  uploadImage,
  updateDestination,
);

// 3. API dành cho ADMIN
router.get(
  "/admin/pending",
  authenticate,
  authorizeRoles("ADMIN"),
  getPendingDestinations,
);

router.patch(
  "/admin/:id/approve",
  authenticate,
  authorizeRoles("ADMIN"),
  approveDestination,
);

router.patch(
  "/admin/:id/reject",
  authenticate,
  authorizeRoles("ADMIN"),
  rejectDestination,
);

// 4. API xem chi tiết địa điểm
router.get("/:id", getDestinationById);

export default router;
