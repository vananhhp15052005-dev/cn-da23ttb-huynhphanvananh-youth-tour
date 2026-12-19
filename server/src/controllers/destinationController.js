import { Destination, Category, User } from "../models/index.js";
import { Op } from "sequelize";

// ========================================
// CẤU HÌNH INCLUDE DÙNG CHUNG
// ========================================

const categoryInclude = {
  model: Category,
  as: "category",
};

const creatorInclude = {
  model: User,
  as: "creator",
  attributes: ["id", "fullName", "email"],
};

// ========================================
// 1. YOUTH ĐĂNG ĐỊA ĐIỂM DU LỊCH
// ========================================

export const createDestination = async (req, res) => {
  try {
    const { categoryId, name, description, address, latitude, longitude } =
      req.body;

    if (!categoryId || !name?.trim() || !address?.trim()) {
      return res.status(400).json({
        message: "Vui lòng nhập danh mục, tên và địa chỉ địa điểm!",
      });
    }

    const category = await Category.findByPk(categoryId);

    if (!category) {
      return res.status(404).json({
        message: "Danh mục địa điểm không tồn tại!",
      });
    }

    if (category.categoryType !== "DESTINATION") {
      return res.status(400).json({
        message: "Danh mục được chọn không phải danh mục địa điểm!",
      });
    }

    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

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
      error: error.message,
    });
  }
};

// ========================================
// 2. CẬP NHẬT ĐỊA ĐIỂM
// ========================================

export const updateDestination = async (req, res) => {
  try {
    const { id } = req.params;

    const { categoryId, name, description, address, latitude, longitude } =
      req.body;

    const destination = await Destination.findByPk(id);

    if (!destination) {
      return res.status(404).json({
        message: "Không tìm thấy địa điểm!",
      });
    }

    const userRole = req.user.role?.name || req.user.role;

    // Chỉ chủ sở hữu mới được cập nhật nếu là YOUTH
    if (
      userRole === "YOUTH" &&
      Number(destination.createdBy) !== Number(req.user.id)
    ) {
      return res.status(403).json({
        message: "Bạn không có quyền cập nhật địa điểm này!",
      });
    }

    // Kiểm tra danh mục
    if (categoryId) {
      const category = await Category.findByPk(categoryId);

      if (!category || category.categoryType !== "DESTINATION") {
        return res.status(400).json({
          message: "Danh mục địa điểm không hợp lệ!",
        });
      }
    }

    destination.categoryId = categoryId || destination.categoryId;
    destination.name = name?.trim() || destination.name;
    destination.description = description ?? destination.description;
    destination.address = address?.trim() || destination.address;
    destination.latitude = latitude ?? destination.latitude;
    destination.longitude = longitude ?? destination.longitude;

    if (req.file) {
      destination.imageUrl = `/uploads/${req.file.filename}`;
    }

    // YOUTH chỉnh sửa thì chuyển về trạng thái chờ duyệt
    if (userRole === "YOUTH") {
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
      error: error.message,
    });
  }
};

// ========================================
// 3. YOUTH XEM ĐỊA ĐIỂM DO MÌNH ĐĂNG
// ========================================

export const getMyDestinations = async (req, res) => {
  try {
    const destinations = await Destination.findAll({
      where: {
        createdBy: req.user.id,
      },
      include: [categoryInclude],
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
      error: error.message,
    });
  }
};

// ========================================
// 4. ADMIN XEM DANH SÁCH ĐỊA ĐIỂM CHỜ DUYỆT
// ========================================

export const getPendingDestinations = async (req, res) => {
  try {
    const destinations = await Destination.findAll({
      where: {
        status: "PENDING",
      },
      include: [categoryInclude, creatorInclude],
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
      error: error.message,
    });
  }
};

// ========================================
// 5. ADMIN DUYỆT ĐỊA ĐIỂM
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
      error: error.message,
    });
  }
};

// ========================================
// 6. ADMIN TỪ CHỐI ĐỊA ĐIỂM
// ========================================

export const rejectDestination = async (req, res) => {
  try {
    const { id } = req.params;
    const { rejectionReason } = req.body;

    if (!rejectionReason?.trim()) {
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
      error: error.message,
    });
  }
};

// ========================================
// 7. KHÁCH TRUY CẬP XEM ĐỊA ĐIỂM ĐÃ DUYỆT
// ========================================

export const getApprovedDestinations = async (req, res) => {
  try {
    const destinations = await Destination.findAll({
      where: {
        status: "APPROVED",
      },
      include: [categoryInclude],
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
      error: error.message,
    });
  }
};

// ========================================
// 8. XEM CHI TIẾT ĐỊA ĐIỂM ĐÃ DUYỆT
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
        categoryInclude,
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
      error: error.message,
    });
  }
};

// ========================================
// 9. ADMIN XEM TẤT CẢ ĐỊA ĐIỂM
// ========================================

export const getAdminDestinations = async (req, res) => {
  try {
    const { search, status, categoryId } = req.query;

    const where = {};

    // Tìm kiếm theo tên hoặc địa chỉ
    if (search?.trim()) {
      where[Op.or] = [
        {
          name: {
            [Op.like]: `%${search.trim()}%`,
          },
        },
        {
          address: {
            [Op.like]: `%${search.trim()}%`,
          },
        },
      ];
    }

    // Lọc theo trạng thái
    if (status) {
      const validStatuses = ["PENDING", "APPROVED", "REJECTED", "HIDDEN"];

      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          message: "Trạng thái địa điểm không hợp lệ!",
        });
      }

      where.status = status;
    }

    // Lọc theo danh mục
    if (categoryId) {
      where.categoryId = categoryId;
    }

    const destinations = await Destination.findAll({
      where,
      include: [categoryInclude, creatorInclude],
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({
      message: "Lấy danh sách địa điểm thành công!",
      total: destinations.length,
      destinations,
    });
  } catch (error) {
    console.error("========== LỖI LẤY DANH SÁCH ĐỊA ĐIỂM ==========");
    console.error("Message:", error.message);
    console.error("Name:", error.name);
    console.error("SQL:", error.sql);
    console.error("Stack:", error.stack);

    return res.status(500).json({
      message: "Không thể lấy danh sách địa điểm!",
      error: error.message,
    });
  }
};
