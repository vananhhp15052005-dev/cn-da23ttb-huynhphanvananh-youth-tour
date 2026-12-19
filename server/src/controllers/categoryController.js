import {
  Category,
  Destination,
  Activity,
  Product,
  Service,
  CulturalContent,
} from "../models/index.js";

// Các loại danh mục được phép sử dụng
const CATEGORY_TYPES = [
  "DESTINATION",
  "ACTIVITY",
  "PRODUCT",
  "SERVICE",
  "CULTURE",
];

// ========================================
// 1. LẤY DANH SÁCH DANH MỤC
// ========================================
export const getCategories = async (req, res) => {
  try {
    const { type } = req.query;

    const where = {};

    // Lọc theo loại danh mục nếu có truyền type
    if (type) {
      if (!CATEGORY_TYPES.includes(type)) {
        return res.status(400).json({
          message: "Loại danh mục không hợp lệ!",
        });
      }

      where.categoryType = type;
    }

    const categories = await Category.findAll({
      where,
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({
      message: "Lấy danh sách danh mục thành công!",
      total: categories.length,
      categories,
    });
  } catch (error) {
    console.error("Lỗi lấy danh sách danh mục:", error);

    return res.status(500).json({
      message: "Không thể lấy danh sách danh mục!",
    });
  }
};

// ========================================
// 2. XEM CHI TIẾT DANH MỤC
// ========================================
export const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findByPk(id);

    if (!category) {
      return res.status(404).json({
        message: "Không tìm thấy danh mục!",
      });
    }

    return res.status(200).json({
      message: "Lấy thông tin danh mục thành công!",
      category,
    });
  } catch (error) {
    console.error("Lỗi xem danh mục:", error);

    return res.status(500).json({
      message: "Không thể lấy thông tin danh mục!",
    });
  }
};

// ========================================
// 3. THÊM DANH MỤC
// ========================================
export const createCategory = async (req, res) => {
  try {
    const { name, categoryType, description } = req.body;

    // Kiểm tra dữ liệu bắt buộc
    if (!name || !categoryType) {
      return res.status(400).json({
        message: "Vui lòng nhập tên và loại danh mục!",
      });
    }

    const normalizedName = name.trim();

    if (!normalizedName) {
      return res.status(400).json({
        message: "Tên danh mục không được để trống!",
      });
    }

    // Kiểm tra loại danh mục
    if (!CATEGORY_TYPES.includes(categoryType)) {
      return res.status(400).json({
        message: "Loại danh mục không hợp lệ!",
      });
    }

    // Kiểm tra tên danh mục đã tồn tại trong cùng loại
    const existingCategory = await Category.findOne({
      where: {
        name: normalizedName,
        categoryType,
      },
    });

    if (existingCategory) {
      return res.status(409).json({
        message: "Tên danh mục này đã tồn tại!",
      });
    }

    const category = await Category.create({
      name: normalizedName,
      categoryType,
      description: description?.trim() || null,
    });

    return res.status(201).json({
      message: "Thêm danh mục thành công!",
      category,
    });
  } catch (error) {
    console.error("========== LỖI CẬP NHẬT DANH MỤC ==========");
    console.error("Tên lỗi:", error.name);
    console.error("Thông báo:", error.message);
    console.error("Chi tiết:", error);

    return res.status(500).json({
      message: "Không thể cập nhật danh mục!",
      error: error.message,
    });
  }
};

// ========================================
// 4. CẬP NHẬT DANH MỤC
// ========================================
export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, categoryType, description } = req.body;

    const category = await Category.findByPk(id);

    if (!category) {
      return res.status(404).json({
        message: "Không tìm thấy danh mục!",
      });
    }

    // Kiểm tra tên
    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          message: "Tên danh mục không hợp lệ!",
        });
      }
    }

    // Kiểm tra loại danh mục
    if (categoryType !== undefined && !CATEGORY_TYPES.includes(categoryType)) {
      return res.status(400).json({
        message: "Loại danh mục không hợp lệ!",
      });
    }

    const newName = name !== undefined ? name.trim() : category.name;

    const newType =
      categoryType !== undefined ? categoryType : category.categoryType;

    // Kiểm tra trùng tên trong cùng loại, bỏ qua chính danh mục đang sửa
    const existingCategory = await Category.findOne({
      where: {
        name: newName,
        categoryType: newType,
      },
    });

    if (existingCategory && existingCategory.id !== category.id) {
      return res.status(409).json({
        message: "Tên danh mục này đã tồn tại!",
      });
    }

    await category.update({
      name: newName,
      categoryType: newType,
      description:
        description !== undefined
          ? description?.trim() || null
          : category.description,
    });

    return res.status(200).json({
      message: "Cập nhật danh mục thành công!",
      category,
    });
  } catch (error) {
    console.error("Lỗi cập nhật danh mục:", error);

    return res.status(500).json({
      message: "Không thể cập nhật danh mục!",
    });
  }
};

// ========================================
// 5. XÓA DANH MỤC
// ========================================
export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findByPk(id);

    if (!category) {
      return res.status(404).json({
        message: "Không tìm thấy danh mục!",
      });
    }

    // Kiểm tra danh mục đã được sử dụng hay chưa
    const [
      destinationCount,
      activityCount,
      productCount,
      serviceCount,
      culturalContentCount,
    ] = await Promise.all([
      Destination.count({ where: { categoryId: id } }),
      Activity.count({ where: { categoryId: id } }),
      Product.count({ where: { categoryId: id } }),
      Service.count({ where: { categoryId: id } }),
      CulturalContent.count({ where: { categoryId: id } }),
    ]);

    const isBeingUsed =
      destinationCount > 0 ||
      activityCount > 0 ||
      productCount > 0 ||
      serviceCount > 0 ||
      culturalContentCount > 0;

    if (isBeingUsed) {
      return res.status(400).json({
        message: "Không thể xóa danh mục vì đang được sử dụng!",
        usage: {
          destinations: destinationCount,
          activities: activityCount,
          products: productCount,
          services: serviceCount,
          culturalContents: culturalContentCount,
        },
      });
    }

    await category.destroy();

    return res.status(200).json({
      message: "Xóa danh mục thành công!",
    });
  } catch (error) {
    console.error("Lỗi xóa danh mục:", error);

    return res.status(500).json({
      message: "Không thể xóa danh mục!",
    });
  }
};
