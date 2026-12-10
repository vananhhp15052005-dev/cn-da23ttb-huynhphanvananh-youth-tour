import Review from "../models/Review.js";
import Destination from "../models/Destination.js";
import Activity from "../models/Activity.js";
import Product from "../models/Product.js";
import Service from "../models/Service.js";
import User from "../models/User.js";

// Các đối tượng được phép đánh giá
const targetModels = {
  destinationId: Destination,
  activityId: Activity,
  productId: Product,
  serviceId: Service,
};

// Kiểm tra đối tượng được đánh giá
const validateReviewTarget = async (targetField, targetId) => {
  const Model = targetModels[targetField];

  if (!Model) {
    return {
      valid: false,
      message: "Đối tượng đánh giá không hợp lệ.",
    };
  }

  const target = await Model.findByPk(targetId);

  if (!target) {
    return {
      valid: false,
      message: "Không tìm thấy đối tượng cần đánh giá.",
    };
  }

  // Các đối tượng có trạng thái phải được duyệt trước khi đánh giá
  if (target.status !== undefined && target.status !== "APPROVED") {
    return {
      valid: false,
      message: "Bạn chỉ có thể đánh giá đối tượng đã được duyệt.",
    };
  }

  return {
    valid: true,
    target,
  };
};

// 1. TOURIST tạo đánh giá
export const createReview = async (req, res) => {
  try {
    const { destinationId, activityId, productId, serviceId, rating, comment } =
      req.body;

    const targets = {
      destinationId,
      activityId,
      productId,
      serviceId,
    };

    const selectedTargets = Object.entries(targets).filter(
      ([key, value]) => value !== undefined && value !== null && value !== "",
    );

    // Chỉ được đánh giá một đối tượng
    if (selectedTargets.length !== 1) {
      return res.status(400).json({
        message: "Mỗi đánh giá chỉ được liên kết với một đối tượng.",
      });
    }

    const numericRating = Number(rating);

    if (
      rating === undefined ||
      rating === "" ||
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        message: "Điểm đánh giá phải là số nguyên từ 1 đến 5.",
      });
    }

    const [targetField, targetId] = selectedTargets[0];

    const validation = await validateReviewTarget(targetField, targetId);

    if (!validation.valid) {
      return res.status(400).json({
        message: validation.message,
      });
    }

    const review = await Review.create({
      userId: req.user.id,
      destinationId: targetField === "destinationId" ? targetId : null,
      activityId: targetField === "activityId" ? targetId : null,
      productId: targetField === "productId" ? targetId : null,
      serviceId: targetField === "serviceId" ? targetId : null,
      rating: numericRating,
      comment: comment?.trim() || null,
    });

    return res.status(201).json({
      message: "Đánh giá thành công.",
      data: review,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi khi tạo đánh giá.",
      error: error.message,
    });
  }
};

// 2. Công khai danh sách đánh giá theo đối tượng
// Ví dụ: GET /api/reviews?destinationId=1
export const getReviewsByTarget = async (req, res) => {
  try {
    const targetFields = [
      "destinationId",
      "activityId",
      "productId",
      "serviceId",
    ];

    const selectedTargets = targetFields.filter(
      (field) => req.query[field] !== undefined && req.query[field] !== "",
    );

    if (selectedTargets.length !== 1) {
      return res.status(400).json({
        message: "Vui lòng cung cấp đúng một ID đối tượng cần xem đánh giá.",
      });
    }

    const targetField = selectedTargets[0];
    const targetId = req.query[targetField];

    if (!Number.isInteger(Number(targetId)) || Number(targetId) < 1) {
      return res.status(400).json({
        message: "ID đối tượng không hợp lệ.",
      });
    }

    const validation = await validateReviewTarget(targetField, targetId);

    if (!validation.valid) {
      return res.status(404).json({
        message: validation.message,
      });
    }

    const reviews = await Review.findAll({
      where: {
        [targetField]: targetId,
      },
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "fullName", "avatar"],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    const averageRating = reviews.length
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
      : 0;

    return res.status(200).json({
      message: "Lấy danh sách đánh giá thành công.",
      totalReviews: reviews.length,
      averageRating: Number(averageRating.toFixed(1)),
      data: reviews,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi khi lấy danh sách đánh giá.",
      error: error.message,
    });
  }
};

// 3. TOURIST xem các đánh giá do mình tạo
export const getMyReviews = async (req, res) => {
  try {
    const reviews = await Review.findAll({
      where: {
        userId: req.user.id,
      },
      include: [
        {
          model: Destination,
          as: "destination",
          attributes: ["id", "name"],
          required: false,
        },
        {
          model: Activity,
          as: "activity",
          attributes: ["id", "name"],
          required: false,
        },
        {
          model: Product,
          as: "product",
          attributes: ["id", "name"],
          required: false,
        },
        {
          model: Service,
          as: "service",
          required: false,
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({
      message: "Lấy danh sách đánh giá của bạn thành công.",
      data: reviews,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi khi lấy danh sách đánh giá.",
      error: error.message,
    });
  }
};

// 4. TOURIST cập nhật đánh giá của mình
export const updateReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;

    const review = await Review.findByPk(id);

    if (!review) {
      return res.status(404).json({
        message: "Không tìm thấy đánh giá.",
      });
    }

    if (review.userId !== req.user.id) {
      return res.status(403).json({
        message: "Bạn không có quyền chỉnh sửa đánh giá này.",
      });
    }

    if (rating !== undefined) {
      const numericRating = Number(rating);

      if (
        rating === "" ||
        !Number.isInteger(numericRating) ||
        numericRating < 1 ||
        numericRating > 5
      ) {
        return res.status(400).json({
          message: "Điểm đánh giá phải là số nguyên từ 1 đến 5.",
        });
      }

      review.rating = numericRating;
    }

    if (comment !== undefined) {
      if (comment !== null && typeof comment !== "string") {
        return res.status(400).json({
          message: "Nội dung nhận xét không hợp lệ.",
        });
      }

      review.comment = comment?.trim() || null;
    }

    await review.save();

    return res.status(200).json({
      message: "Cập nhật đánh giá thành công.",
      data: review,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi khi cập nhật đánh giá.",
      error: error.message,
    });
  }
};

// 5. TOURIST xóa đánh giá của mình
export const deleteReview = async (req, res) => {
  try {
    const { id } = req.params;

    const review = await Review.findByPk(id);

    if (!review) {
      return res.status(404).json({
        message: "Không tìm thấy đánh giá.",
      });
    }

    if (review.userId !== req.user.id) {
      return res.status(403).json({
        message: "Bạn không có quyền xóa đánh giá này.",
      });
    }

    await review.destroy();

    return res.status(200).json({
      message: "Xóa đánh giá thành công.",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi khi xóa đánh giá.",
      error: error.message,
    });
  }
};

// 6. ADMIN xem tất cả đánh giá
export const getAllReviews = async (req, res) => {
  try {
    const reviews = await Review.findAll({
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "fullName", "email"],
        },
        {
          model: Destination,
          as: "destination",
          attributes: ["id", "name"],
          required: false,
        },
        {
          model: Activity,
          as: "activity",
          attributes: ["id", "name"],
          required: false,
        },
        {
          model: Product,
          as: "product",
          attributes: ["id", "name"],
          required: false,
        },
        {
          model: Service,
          as: "service",
          required: false,
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({
      message: "Lấy tất cả đánh giá thành công.",
      totalReviews: reviews.length,
      data: reviews,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi khi lấy tất cả đánh giá.",
      error: error.message,
    });
  }
};

// 7. ADMIN xóa đánh giá vi phạm
export const adminDeleteReview = async (req, res) => {
  try {
    const { id } = req.params;

    const review = await Review.findByPk(id);

    if (!review) {
      return res.status(404).json({
        message: "Không tìm thấy đánh giá.",
      });
    }

    await review.destroy();

    return res.status(200).json({
      message: "Admin đã xóa đánh giá thành công.",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi khi xóa đánh giá.",
      error: error.message,
    });
  }
};
