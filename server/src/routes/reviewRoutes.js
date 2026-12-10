import express from "express";

import {
  createReview,
  getReviewsByTarget,
  getMyReviews,
  updateReview,
  deleteReview,
  getAllReviews,
  adminDeleteReview,
} from "../controllers/reviewController.js";

import { authenticate } from "../middlewares/authMiddleware.js";
import { authorizeRoles } from "../middlewares/roleMiddleware.js";

const router = express.Router();

// TOURIST tạo đánh giá
router.post("/", authenticate, authorizeRoles("TOURIST"), createReview);

// TOURIST xem đánh giá của mình
router.get("/my/list", authenticate, authorizeRoles("TOURIST"), getMyReviews);

// ADMIN xem tất cả đánh giá
router.get("/admin/all", authenticate, authorizeRoles("ADMIN"), getAllReviews);

// ADMIN xóa đánh giá vi phạm
router.delete(
  "/admin/:id",
  authenticate,
  authorizeRoles("ADMIN"),
  adminDeleteReview,
);

// TOURIST cập nhật đánh giá
router.put("/:id", authenticate, authorizeRoles("TOURIST"), updateReview);

// TOURIST xóa đánh giá của mình
router.delete("/:id", authenticate, authorizeRoles("TOURIST"), deleteReview);

// Công khai xem đánh giá theo đối tượng
router.get("/", getReviewsByTarget);

export default router;
