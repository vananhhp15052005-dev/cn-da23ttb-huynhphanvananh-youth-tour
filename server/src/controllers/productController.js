import Product from "../models/Product.js";
import Category from "../models/Category.js";
import User from "../models/User.js";

// Hàm kiểm tra danh mục sản phẩm
const validateProductCategory = async (categoryId) => {
  const category = await Category.findByPk(categoryId);

  return category && category.categoryType === "PRODUCT";
};

// 1. Thanh niên đăng sản phẩm
export const createProduct = async (req, res) => {
  try {
    const { categoryId, name, description, price, unit, stockQuantity } =
      req.body;

    if (
      !categoryId ||
      !name?.trim() ||
      price === undefined ||
      price === "" ||
      !unit?.trim()
    ) {
      return res.status(400).json({
        message: "Vui lòng nhập danh mục, tên, giá và đơn vị sản phẩm.",
      });
    }

    if (!(await validateProductCategory(categoryId))) {
      return res.status(400).json({
        message: "Danh mục không hợp lệ hoặc không thuộc loại PRODUCT.",
      });
    }

    const productPrice = Number(price);
    const stock =
      stockQuantity === undefined || stockQuantity === ""
        ? 0
        : Number(stockQuantity);

    if (!Number.isFinite(productPrice) || productPrice < 0) {
      return res.status(400).json({
        message: "Giá sản phẩm phải là số và không được âm.",
      });
    }

    if (!Number.isInteger(stock) || stock < 0) {
      return res.status(400).json({
        message: "Số lượng tồn kho phải là số nguyên không âm.",
      });
    }

    const product = await Product.create({
      categoryId,
      sellerId: req.user.id,
      name: name.trim(),
      description: description?.trim() || null,
      price: productPrice,
      unit: unit.trim(),
      stockQuantity: stock,
      imageUrl: req.file ? `/uploads/${req.file.filename}` : null,
      status: "PENDING",
    });

    return res.status(201).json({
      message: "Đăng sản phẩm thành công. Sản phẩm đang chờ admin duyệt.",
      data: product,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi khi đăng sản phẩm.",
      error: error.message,
    });
  }
};

// 2. Khách truy cập xem danh sách sản phẩm đã duyệt
export const getApprovedProducts = async (req, res) => {
  try {
    const products = await Product.findAll({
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
          model: User,
          as: "seller",
          attributes: ["id", "fullName"],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({
      message: "Lấy danh sách sản phẩm thành công.",
      data: products,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi khi lấy danh sách sản phẩm.",
      error: error.message,
    });
  }
};

// 3. Xem chi tiết sản phẩm đã được duyệt
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findOne({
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
          model: User,
          as: "seller",
          attributes: ["id", "fullName"],
        },
      ],
    });

    if (!product) {
      return res.status(404).json({
        message: "Không tìm thấy sản phẩm hoặc sản phẩm chưa được duyệt.",
      });
    }

    return res.status(200).json({
      message: "Lấy chi tiết sản phẩm thành công.",
      data: product,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi khi lấy chi tiết sản phẩm.",
      error: error.message,
    });
  }
};

// 4. Thanh niên xem danh sách sản phẩm do mình đăng
export const getMyProducts = async (req, res) => {
  try {
    const products = await Product.findAll({
      where: {
        sellerId: req.user.id,
      },
      include: [
        {
          model: Category,
          as: "category",
          attributes: ["id", "name"],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({
      message: "Lấy danh sách sản phẩm của bạn thành công.",
      data: products,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi khi lấy danh sách sản phẩm.",
      error: error.message,
    });
  }
};

// 5. Thanh niên cập nhật sản phẩm của mình
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const { categoryId, name, description, price, unit, stockQuantity } =
      req.body;

    const product = await Product.findByPk(id);

    if (!product) {
      return res.status(404).json({
        message: "Không tìm thấy sản phẩm.",
      });
    }

    if (product.sellerId !== req.user.id) {
      return res.status(403).json({
        message: "Bạn không có quyền chỉnh sửa sản phẩm này.",
      });
    }

    if (categoryId !== undefined) {
      if (!(await validateProductCategory(categoryId))) {
        return res.status(400).json({
          message: "Danh mục không hợp lệ hoặc không thuộc loại PRODUCT.",
        });
      }

      product.categoryId = categoryId;
    }

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          message: "Tên sản phẩm không được để trống.",
        });
      }

      product.name = name.trim();
    }

    if (description !== undefined) {
      product.description = description?.trim() || null;
    }

    if (price !== undefined) {
      const productPrice = Number(price);

      if (!Number.isFinite(productPrice) || productPrice < 0) {
        return res.status(400).json({
          message: "Giá sản phẩm phải là số và không được âm.",
        });
      }

      product.price = productPrice;
    }

    if (unit !== undefined) {
      if (typeof unit !== "string" || !unit.trim()) {
        return res.status(400).json({
          message: "Đơn vị sản phẩm không được để trống.",
        });
      }

      product.unit = unit.trim();
    }

    if (stockQuantity !== undefined) {
      const stock = Number(stockQuantity);

      if (!Number.isInteger(stock) || stock < 0) {
        return res.status(400).json({
          message: "Số lượng tồn kho phải là số nguyên không âm.",
        });
      }

      product.stockQuantity = stock;
    }

    if (req.file) {
      product.imageUrl = `/uploads/${req.file.filename}`;
    }

    // Chỉnh sửa xong cần admin duyệt lại
    product.status = "PENDING";

    await product.save();

    return res.status(200).json({
      message:
        "Cập nhật sản phẩm thành công. Sản phẩm đang chờ admin duyệt lại.",
      data: product,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi khi cập nhật sản phẩm.",
      error: error.message,
    });
  }
};

// 6. Thanh niên xóa sản phẩm của mình
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findByPk(id);

    if (!product) {
      return res.status(404).json({
        message: "Không tìm thấy sản phẩm.",
      });
    }

    if (product.sellerId !== req.user.id) {
      return res.status(403).json({
        message: "Bạn không có quyền xóa sản phẩm này.",
      });
    }

    await product.destroy();

    return res.status(200).json({
      message: "Xóa sản phẩm thành công.",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi khi xóa sản phẩm.",
      error: error.message,
    });
  }
};

// 7. Admin xem danh sách sản phẩm chờ duyệt
export const getPendingProducts = async (req, res) => {
  try {
    const products = await Product.findAll({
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
          model: User,
          as: "seller",
          attributes: ["id", "fullName", "email"],
        },
      ],
      order: [["createdAt", "ASC"]],
    });

    return res.status(200).json({
      message: "Lấy danh sách sản phẩm chờ duyệt thành công.",
      data: products,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi khi lấy danh sách sản phẩm chờ duyệt.",
      error: error.message,
    });
  }
};

// 8. Admin duyệt sản phẩm
export const approveProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findByPk(id);

    if (!product) {
      return res.status(404).json({
        message: "Không tìm thấy sản phẩm.",
      });
    }

    if (product.status !== "PENDING") {
      return res.status(400).json({
        message: "Chỉ có thể duyệt sản phẩm đang chờ duyệt.",
      });
    }

    product.status = "APPROVED";
    await product.save();

    return res.status(200).json({
      message: "Duyệt sản phẩm thành công.",
      data: product,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi khi duyệt sản phẩm.",
      error: error.message,
    });
  }
};

// 9. Admin từ chối sản phẩm
export const rejectProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findByPk(id);

    if (!product) {
      return res.status(404).json({
        message: "Không tìm thấy sản phẩm.",
      });
    }

    if (product.status !== "PENDING") {
      return res.status(400).json({
        message: "Chỉ có thể từ chối sản phẩm đang chờ duyệt.",
      });
    }

    product.status = "REJECTED";
    await product.save();

    return res.status(200).json({
      message: "Đã từ chối sản phẩm.",
      data: product,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi khi từ chối sản phẩm.",
      error: error.message,
    });
  }
};

// 10. Admin ẩn sản phẩm đã duyệt
export const hideProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findByPk(id);

    if (!product) {
      return res.status(404).json({
        message: "Không tìm thấy sản phẩm.",
      });
    }

    if (product.status !== "APPROVED") {
      return res.status(400).json({
        message: "Chỉ có thể ẩn sản phẩm đã được duyệt.",
      });
    }

    product.status = "HIDDEN";
    await product.save();

    return res.status(200).json({
      message: "Ẩn sản phẩm thành công.",
      data: product,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi khi ẩn sản phẩm.",
      error: error.message,
    });
  }
};
