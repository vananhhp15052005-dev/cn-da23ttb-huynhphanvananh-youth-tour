import { Destination, Category, User } from "../models/index.js";

// ========================================
// 1. YOUTH ĐĂNG ĐỊA ĐIỂM DU LỊCH
// ========================================
export const createDestination = async (req, res) => {
  try {
    const { categoryId, name, description, address, latitude, longitude } =
      req.body;

    // Kiểm tra dữ liệu bắt buộc
    if (!categoryId || !name?.trim() || !address?.trim()) {
      return res.status(400).json({
        message: "Vui lòng nhập danh mục, tên và địa chỉ địa điểm!",
      });
    }

    // Kiểm tra danh mục
    const category = await Category.findByPk(categoryId);

    if (!category) {
      return res.status(404).json({
        message: "Danh mục địa điểm không tồn tại!",
      });
    }

    // Kiểm tra loại danh mục
    if (category.categoryType !== "DESTINATION") {
      return res.status(400).json({
        message: "Danh mục được chọn không phải danh mục địa điểm!",
      });
    }

    // Lấy đường dẫn hình ảnh từ Multer
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    // Tạo địa điểm mới
    const destination = await Destination.create({
      categoryId,
      createdBy: req.user.id,
      name: name.trim(),
      description,
      address: address.trim(),
      latitude: latitude || null,
      longitude: longitude || null,
      imageUrl,
      status: "PENDING",
      rejectionReason: null,
    });

    return res.status(201).json({
      message: "Đăng địa điểm thành công! Vui lòng chờ ADMIN xét duyệt.",
      destination,
    });
  } catch (error) {
    console.error("Lỗi đăng địa điểm:", error);

    return res.status(500).json({
      message: "Có lỗi xảy ra khi đăng địa điểm!",
    });
  }
};

export const updateDestination = async (req, res) => {
  try {
    const { id } = req.params;
    const { categoryId, name, description, address, latitude, longitude } =
      req.body;

    // Tìm địa điểm cần cập nhật
    const destination = await Destination.findByPk(id);

    if (!destination) {
      return res.status(404).json({
        message: "Không tìm thấy địa điểm!",
      });
    }

    // Chỉ chủ sở hữu mới được cập nhật
    if (
      req.user.role.name === "YOUTH" &&
      destination.createdBy !== req.user.id
    ) {
      return res.status(403).json({
        message: "Bạn không có quyền cập nhật địa điểm này!",
      });
    }

    // Kiểm tra danh mục nếu có gửi lên
    if (categoryId) {
      const category = await Category.findByPk(categoryId);

      if (!category || category.categoryType !== "DESTINATION") {
        return res.status(400).json({
          message: "Danh mục địa điểm không hợp lệ!",
        });
      }
    }

    // Cập nhật thông tin
    destination.categoryId = categoryId || destination.categoryId;
    destination.name = name?.trim() || destination.name;
    destination.description = description ?? destination.description;
    destination.address = address?.trim() || destination.address;
    destination.latitude = latitude ?? destination.latitude;
    destination.longitude = longitude ?? destination.longitude;

    // Nếu có ảnh mới thì cập nhật đường dẫn ảnh
    if (req.file) {
      destination.imageUrl = `/uploads/${req.file.filename}`;
    }

    // Nếu thanh niên chỉnh sửa bài viết đã duyệt,
    // chuyển về trạng thái chờ duyệt
    if (req.user.role.name === "YOUTH") {
      destination.status = "PENDING";
      destination.rejectionReason = null;
    }

    await destination.save();

    return res.status(200).json({
      message: "Cập nhật địa điểm thành công!",
      destination,
    });
  } catch (error) {
    console.error("Lỗi cập nhật địa điểm:", error);

    return res.status(500).json({
      message: "Có lỗi xảy ra khi cập nhật địa điểm!",
    });
  }
};

// ========================================
// 2. YOUTH XEM ĐỊA ĐIỂM DO MÌNH ĐĂNG
// ========================================
export const getMyDestinations = async (req, res) => {
  try {
    const destinations = await Destination.findAll({
      where: {
        createdBy: req.user.id,
      },
      include: [
        {
          model: Category,
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({
      message: "Lấy danh sách địa điểm thành công!",
      total: destinations.length,
      destinations,
    });
  } catch (error) {
    console.error("Lỗi lấy địa điểm của tôi:", error);

    return res.status(500).json({
      message: "Không thể lấy danh sách địa điểm!",
    });
  }
};

// ========================================
// 3. ADMIN XEM DANH SÁCH ĐỊA ĐIỂM CHỜ DUYỆT
// ========================================
export const getPendingDestinations = async (req, res) => {
  try {
    const destinations = await Destination.findAll({
      where: {
        status: "PENDING",
      },
      include: [
        {
          model: Category,
        },
        {
          model: User,
          as: "creator",
          attributes: ["id", "fullName", "email"],
        },
      ],
      order: [["createdAt", "ASC"]],
    });

    return res.status(200).json({
      message: "Lấy danh sách địa điểm chờ duyệt thành công!",
      total: destinations.length,
      destinations,
    });
  } catch (error) {
    console.error("Lỗi lấy danh sách chờ duyệt:", error);

    return res.status(500).json({
      message: "Không thể lấy danh sách địa điểm chờ duyệt!",
    });
  }
};

// ========================================
// 4. ADMIN DUYỆT ĐỊA ĐIỂM
// ========================================
export const approveDestination = async (req, res) => {
  try {
    const { id } = req.params;

    const destination = await Destination.findByPk(id);

    if (!destination) {
      return res.status(404).json({
        message: "Không tìm thấy địa điểm!",
      });
    }

    if (destination.status !== "PENDING") {
      return res.status(400).json({
        message: "Chỉ có thể duyệt địa điểm đang chờ xét duyệt!",
      });
    }

    await destination.update({
      status: "APPROVED",
      rejectionReason: null,
    });

    return res.status(200).json({
      message: "Duyệt địa điểm thành công!",
      destination,
    });
  } catch (error) {
    console.error("Lỗi duyệt địa điểm:", error);

    return res.status(500).json({
      message: "Không thể duyệt địa điểm!",
    });
  }
};

// ========================================
// 5. ADMIN TỪ CHỐI ĐỊA ĐIỂM
// ========================================
export const rejectDestination = async (req, res) => {
  try {
    const { id } = req.params;
    const { rejectionReason } = req.body;

    if (!rejectionReason || !rejectionReason.trim()) {
      return res.status(400).json({
        message: "Vui lòng nhập lý do từ chối địa điểm!",
      });
    }

    const destination = await Destination.findByPk(id);

    if (!destination) {
      return res.status(404).json({
        message: "Không tìm thấy địa điểm!",
      });
    }

    if (destination.status !== "PENDING") {
      return res.status(400).json({
        message: "Chỉ có thể từ chối địa điểm đang chờ xét duyệt!",
      });
    }

    await destination.update({
      status: "REJECTED",
      rejectionReason: rejectionReason.trim(),
    });

    return res.status(200).json({
      message: "Từ chối địa điểm thành công!",
      destination,
    });
  } catch (error) {
    console.error("Lỗi từ chối địa điểm:", error);

    return res.status(500).json({
      message: "Không thể từ chối địa điểm!",
    });
  }
};

// ========================================
// 6. KHÁCH TRUY CẬP XEM ĐỊA ĐIỂM ĐÃ DUYỆT
// ========================================
export const getApprovedDestinations = async (req, res) => {
  try {
    const destinations = await Destination.findAll({
      where: {
        status: "APPROVED",
      },
      include: [
        {
          model: Category,
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({
      message: "Lấy danh sách địa điểm thành công!",
      total: destinations.length,
      destinations,
    });
  } catch (error) {
    console.error("Lỗi lấy danh sách địa điểm:", error);

    return res.status(500).json({
      message: "Không thể lấy danh sách địa điểm!",
    });
  }
};

// ========================================
// 7. XEM CHI TIẾT ĐỊA ĐIỂM ĐÃ DUYỆT
// ========================================
export const getDestinationById = async (req, res) => {
  try {
    const { id } = req.params;

    const destination = await Destination.findOne({
      where: {
        id,
        status: "APPROVED",
      },
      include: [
        {
          model: Category,
        },
        {
          model: User,
          as: "creator",
          attributes: ["id", "fullName"],
        },
      ],
    });

    if (!destination) {
      return res.status(404).json({
        message: "Không tìm thấy địa điểm hoặc địa điểm chưa được duyệt!",
      });
    }

    return res.status(200).json({
      message: "Lấy thông tin địa điểm thành công!",
      destination,
    });
  } catch (error) {
    console.error("Lỗi lấy chi tiết địa điểm:", error);

    return res.status(500).json({
      message: "Không thể lấy thông tin địa điểm!",
    });
  }
};
