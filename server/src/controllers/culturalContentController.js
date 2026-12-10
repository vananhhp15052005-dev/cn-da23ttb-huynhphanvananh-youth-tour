import CulturalContent from "../models/CulturalContent.js";
import Category from "../models/Category.js";
import Destination from "../models/Destination.js";
import User from "../models/User.js";

// 1. Thanh niên đăng nội dung văn hóa
export const createCulturalContent = async (req, res) => {
  try {
    const { categoryId, destinationId, title, content } = req.body;

    if (!categoryId || !title?.trim() || !content?.trim()) {
      return res.status(400).json({
        message: "Vui lòng nhập danh mục, tiêu đề và nội dung.",
      });
    }

    // Kiểm tra danh mục
    const category = await Category.findByPk(categoryId);

    if (!category || category.categoryType !== "CULTURE") {
      return res.status(400).json({
        message: "Danh mục không hợp lệ hoặc không thuộc loại văn hóa.",
      });
    }

    // Kiểm tra địa điểm nếu người dùng có chọn
    if (destinationId) {
      const destination = await Destination.findOne({
        where: {
          id: destinationId,
          status: "APPROVED",
        },
      });

      if (!destination) {
        return res.status(400).json({
          message: "Địa điểm du lịch không tồn tại hoặc chưa được duyệt.",
        });
      }
    }

    const newContent = await CulturalContent.create({
      authorId: req.user.id,
      categoryId,
      destinationId: destinationId || null,
      title: title.trim(),
      content: content.trim(),
      imageUrl: req.file ? `/uploads/${req.file.filename}` : null,
      status: "PENDING",
    });

    return res.status(201).json({
      message:
        "Đăng nội dung văn hóa thành công. Bài viết đang chờ admin duyệt.",
      data: newContent,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi khi đăng nội dung văn hóa.",
      error: error.message,
    });
  }
};

// 2. Khách truy cập xem danh sách nội dung đã được duyệt
export const getApprovedCulturalContents = async (req, res) => {
  try {
    const contents = await CulturalContent.findAll({
      where: {
        status: "APPROVED",
      },
      include: [
        {
          model: Category,
          as: "category",
          attributes: ["id", "name"],
        },
        {
          model: Destination,
          as: "destination",
          attributes: ["id", "name", "address"],
          required: false,
        },
        {
          model: User,
          as: "author",
          attributes: ["id", "fullName"],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({
      message: "Lấy danh sách nội dung văn hóa thành công.",
      data: contents,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi khi lấy danh sách nội dung văn hóa.",
      error: error.message,
    });
  }
};

// 3. Xem chi tiết nội dung văn hóa đã được duyệt
export const getCulturalContentById = async (req, res) => {
  try {
    const { id } = req.params;

    const content = await CulturalContent.findOne({
      where: {
        id,
        status: "APPROVED",
      },
      include: [
        {
          model: Category,
          as: "category",
          attributes: ["id", "name"],
        },
        {
          model: Destination,
          as: "destination",
          attributes: ["id", "name", "address"],
          required: false,
        },
        {
          model: User,
          as: "author",
          attributes: ["id", "fullName"],
        },
      ],
    });

    if (!content) {
      return res.status(404).json({
        message:
          "Không tìm thấy nội dung văn hóa hoặc nội dung chưa được duyệt.",
      });
    }

    return res.status(200).json({
      message: "Lấy chi tiết nội dung thành công.",
      data: content,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi khi lấy chi tiết nội dung.",
      error: error.message,
    });
  }
};

// 4. Thanh niên xem danh sách nội dung do mình đăng
export const getMyCulturalContents = async (req, res) => {
  try {
    const contents = await CulturalContent.findAll({
      where: {
        authorId: req.user.id,
      },
      include: [
        {
          model: Category,
          as: "category",
          attributes: ["id", "name"],
        },
        {
          model: Destination,
          as: "destination",
          attributes: ["id", "name"],
          required: false,
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({
      message: "Lấy danh sách nội dung của bạn thành công.",
      data: contents,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi khi lấy danh sách nội dung.",
      error: error.message,
    });
  }
};

// 5. Thanh niên cập nhật nội dung do mình đăng
export const updateCulturalContent = async (req, res) => {
  try {
    const { id } = req.params;
    const { categoryId, destinationId, title, content } = req.body;

    const culturalContent = await CulturalContent.findByPk(id);

    if (!culturalContent) {
      return res.status(404).json({
        message: "Không tìm thấy nội dung văn hóa.",
      });
    }

    if (culturalContent.authorId !== req.user.id) {
      return res.status(403).json({
        message: "Bạn không có quyền chỉnh sửa nội dung này.",
      });
    }

    if (categoryId !== undefined) {
      const category = await Category.findByPk(categoryId);

      if (!category || category.categoryType !== "CULTURE") {
        return res.status(400).json({
          message: "Danh mục không hợp lệ hoặc không thuộc loại văn hóa.",
        });
      }

      culturalContent.categoryId = categoryId;
    }

    if (destinationId !== undefined) {
      if (destinationId === "" || destinationId === null) {
        culturalContent.destinationId = null;
      } else {
        const destination = await Destination.findOne({
          where: {
            id: destinationId,
            status: "APPROVED",
          },
        });

        if (!destination) {
          return res.status(400).json({
            message: "Địa điểm không tồn tại hoặc chưa được duyệt.",
          });
        }

        culturalContent.destinationId = destinationId;
      }
    }

    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
          message: "Tiêu đề không được để trống.",
        });
      }

      culturalContent.title = title.trim();
    }

    if (content !== undefined) {
      if (typeof content !== "string" || !content.trim()) {
        return res.status(400).json({
          message: "Nội dung không được để trống.",
        });
      }

      culturalContent.content = content.trim();
    }

    if (req.file) {
      culturalContent.imageUrl = `/uploads/${req.file.filename}`;
    }

    // Nội dung chỉnh sửa cần được admin duyệt lại
    culturalContent.status = "PENDING";

    await culturalContent.save();

    return res.status(200).json({
      message:
        "Cập nhật nội dung thành công. Bài viết đang chờ admin duyệt lại.",
      data: culturalContent,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi khi cập nhật nội dung văn hóa.",
      error: error.message,
    });
  }
};

// 6. Thanh niên xóa nội dung do mình đăng
export const deleteCulturalContent = async (req, res) => {
  try {
    const { id } = req.params;

    const culturalContent = await CulturalContent.findByPk(id);

    if (!culturalContent) {
      return res.status(404).json({
        message: "Không tìm thấy nội dung văn hóa.",
      });
    }

    if (culturalContent.authorId !== req.user.id) {
      return res.status(403).json({
        message: "Bạn không có quyền xóa nội dung này.",
      });
    }

    await culturalContent.destroy();

    return res.status(200).json({
      message: "Xóa nội dung văn hóa thành công.",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi khi xóa nội dung văn hóa.",
      error: error.message,
    });
  }
};

// 7. Admin xem danh sách nội dung đang chờ duyệt
export const getPendingCulturalContents = async (req, res) => {
  try {
    const contents = await CulturalContent.findAll({
      where: {
        status: "PENDING",
      },
      include: [
        {
          model: Category,
          as: "category",
          attributes: ["id", "name"],
        },
        {
          model: Destination,
          as: "destination",
          attributes: ["id", "name"],
          required: false,
        },
        {
          model: User,
          as: "author",
          attributes: ["id", "fullName", "email"],
        },
      ],
      order: [["createdAt", "ASC"]],
    });

    return res.status(200).json({
      message: "Lấy danh sách nội dung chờ duyệt thành công.",
      data: contents,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi khi lấy danh sách chờ duyệt.",
      error: error.message,
    });
  }
};

// 8. Admin duyệt nội dung văn hóa
export const approveCulturalContent = async (req, res) => {
  try {
    const { id } = req.params;

    const culturalContent = await CulturalContent.findByPk(id);

    if (!culturalContent) {
      return res.status(404).json({
        message: "Không tìm thấy nội dung văn hóa.",
      });
    }

    if (culturalContent.status !== "PENDING") {
      return res.status(400).json({
        message: "Chỉ có thể duyệt nội dung đang chờ duyệt.",
      });
    }

    culturalContent.status = "APPROVED";
    await culturalContent.save();

    return res.status(200).json({
      message: "Duyệt nội dung văn hóa thành công.",
      data: culturalContent,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi khi duyệt nội dung văn hóa.",
      error: error.message,
    });
  }
};

// 9. Admin từ chối nội dung văn hóa
export const rejectCulturalContent = async (req, res) => {
  try {
    const { id } = req.params;

    const culturalContent = await CulturalContent.findByPk(id);

    if (!culturalContent) {
      return res.status(404).json({
        message: "Không tìm thấy nội dung văn hóa.",
      });
    }

    if (culturalContent.status !== "PENDING") {
      return res.status(400).json({
        message: "Chỉ có thể từ chối nội dung đang chờ duyệt.",
      });
    }

    culturalContent.status = "REJECTED";
    await culturalContent.save();

    return res.status(200).json({
      message: "Đã từ chối nội dung văn hóa.",
      data: culturalContent,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi khi từ chối nội dung văn hóa.",
      error: error.message,
    });
  }
};

// 10. Admin ẩn nội dung đã được duyệt
export const hideCulturalContent = async (req, res) => {
  try {
    const { id } = req.params;

    const culturalContent = await CulturalContent.findByPk(id);

    if (!culturalContent) {
      return res.status(404).json({
        message: "Không tìm thấy nội dung văn hóa.",
      });
    }

    if (culturalContent.status !== "APPROVED") {
      return res.status(400).json({
        message: "Chỉ có thể ẩn nội dung đã được duyệt.",
      });
    }

    culturalContent.status = "HIDDEN";
    await culturalContent.save();

    return res.status(200).json({
      message: "Ẩn nội dung văn hóa thành công.",
      data: culturalContent,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi khi ẩn nội dung văn hóa.",
      error: error.message,
    });
  }
};
