import { Op } from "sequelize";
import Service from "../models/Service.js";
import Category from "../models/Category.js";
import Destination from "../models/Destination.js";
import User from "../models/User.js";

// Kiểm tra danh mục dịch vụ
const validateCategory = async (categoryId) => {
  const category = await Category.findByPk(categoryId);

  if (!category || category.categoryType !== "SERVICE") {
    throw new Error("Danh mục không hợp lệ hoặc không thuộc loại dịch vụ");
  }

  return category;
};

// Kiểm tra địa điểm du lịch (nếu có)
const validateDestination = async (destinationId) => {
  if (!destinationId) return null;

  const destination = await Destination.findOne({
    where: {
      id: destinationId,
      status: "APPROVED",
    },
  });

  if (!destination) {
    throw new Error("Địa điểm du lịch không tồn tại hoặc chưa được duyệt");
  }

  return destination;
};

// 1. Thanh niên đăng dịch vụ
export const createService = async (req, res) => {
  try {
    const { categoryId, destinationId, name, description, price, address } =
      req.body;

    if (
      !categoryId ||
      !name?.trim() ||
      price === undefined ||
      !address?.trim()
    ) {
      return res.status(400).json({
        message: "Vui lòng nhập đầy đủ danh mục, tên dịch vụ, giá và địa chỉ",
      });
    }

    if (!Number.isFinite(Number(price)) || Number(price) < 0) {
      return res.status(400).json({
        message: "Giá dịch vụ phải là số không âm",
      });
    }

    await validateCategory(categoryId);
    await validateDestination(destinationId);

    const service = await Service.create({
      categoryId,
      providerId: req.user.id,
      destinationId: destinationId || null,
      name: name.trim(),
      description: description?.trim() || null,
      price: Number(price),
      address: address.trim(),
      imageUrl: req.file ? `/uploads/${req.file.filename}` : null,
      status: "PENDING",
    });

    return res.status(201).json({
      message: "Đăng dịch vụ thành công. Vui lòng chờ admin duyệt.",
      data: service,
    });
  } catch (error) {
    return res.status(400).json({
      message: error.message,
    });
  }
};

// 2. Mọi người xem danh sách dịch vụ đã được duyệt
export const getApprovedServices = async (req, res) => {
  try {
    const services = await Service.findAll({
      where: { status: "APPROVED" },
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
          as: "provider",
          attributes: ["id", "fullName", "avatar"],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({
      message: "Lấy danh sách dịch vụ thành công",
      total: services.length,
      data: services,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi khi lấy danh sách dịch vụ",
      error: error.message,
    });
  }
};

// 3. Xem chi tiết một dịch vụ đã được duyệt
export const getServiceById = async (req, res) => {
  try {
    const service = await Service.findOne({
      where: {
        id: req.params.id,
        status: "APPROVED",
      },
      include: [
        { model: Category, as: "category" },
        {
          model: Destination,
          as: "destination",
          required: false,
        },
        {
          model: User,
          as: "provider",
          attributes: ["id", "fullName", "avatar"],
        },
      ],
    });

    if (!service) {
      return res.status(404).json({
        message: "Không tìm thấy dịch vụ",
      });
    }

    return res.status(200).json({
      message: "Lấy thông tin dịch vụ thành công",
      data: service,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi khi lấy thông tin dịch vụ",
      error: error.message,
    });
  }
};

// 4. Thanh niên xem các dịch vụ do mình đăng
export const getMyServices = async (req, res) => {
  try {
    const services = await Service.findAll({
      where: { providerId: req.user.id },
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
      message: "Lấy danh sách dịch vụ của bạn thành công",
      total: services.length,
      data: services,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi khi lấy danh sách dịch vụ",
      error: error.message,
    });
  }
};

// 5. Thanh niên cập nhật dịch vụ của mình
export const updateService = async (req, res) => {
  try {
    const service = await Service.findByPk(req.params.id);

    if (!service) {
      return res.status(404).json({
        message: "Không tìm thấy dịch vụ",
      });
    }

    if (service.providerId !== req.user.id) {
      return res.status(403).json({
        message: "Bạn không có quyền cập nhật dịch vụ này",
      });
    }

    const { categoryId, destinationId, name, description, price, address } =
      req.body;

    if (categoryId !== undefined) {
      await validateCategory(categoryId);
      service.categoryId = categoryId;
    }

    if (destinationId !== undefined) {
      await validateDestination(destinationId);
      service.destinationId = destinationId || null;
    }

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({
          message: "Tên dịch vụ không được để trống",
        });
      }
      service.name = name.trim();
    }

    if (description !== undefined) {
      service.description = description.trim() || null;
    }

    if (price !== undefined) {
      if (!Number.isFinite(Number(price)) || Number(price) < 0) {
        return res.status(400).json({
          message: "Giá dịch vụ phải là số không âm",
        });
      }
      service.price = Number(price);
    }

    if (address !== undefined) {
      if (!address.trim()) {
        return res.status(400).json({
          message: "Địa chỉ không được để trống",
        });
      }
      service.address = address.trim();
    }

    if (req.file) {
      service.imageUrl = `/uploads/${req.file.filename}`;
    }

    // Sau khi chỉnh sửa, dịch vụ cần được admin duyệt lại
    service.status = "PENDING";

    await service.save();

    return res.status(200).json({
      message: "Cập nhật dịch vụ thành công. Dịch vụ đang chờ admin duyệt lại.",
      data: service,
    });
  } catch (error) {
    return res.status(400).json({
      message: error.message,
    });
  }
};

// 6. Thanh niên xóa dịch vụ của mình
export const deleteService = async (req, res) => {
  try {
    const service = await Service.findByPk(req.params.id);

    if (!service) {
      return res.status(404).json({
        message: "Không tìm thấy dịch vụ",
      });
    }

    if (service.providerId !== req.user.id) {
      return res.status(403).json({
        message: "Bạn không có quyền xóa dịch vụ này",
      });
    }

    await service.destroy();

    return res.status(200).json({
      message: "Xóa dịch vụ thành công",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi khi xóa dịch vụ",
      error: error.message,
    });
  }
};

// 7. Admin xem danh sách dịch vụ chờ duyệt
export const getPendingServices = async (req, res) => {
  try {
    const services = await Service.findAll({
      where: { status: "PENDING" },
      include: [
        { model: Category, as: "category" },
        {
          model: User,
          as: "provider",
          attributes: ["id", "fullName", "email"],
        },
        {
          model: Destination,
          as: "destination",
          required: false,
        },
      ],
      order: [["createdAt", "ASC"]],
    });

    return res.status(200).json({
      message: "Lấy danh sách dịch vụ chờ duyệt thành công",
      total: services.length,
      data: services,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi khi lấy danh sách dịch vụ chờ duyệt",
      error: error.message,
    });
  }
};

// 8. Admin duyệt dịch vụ
export const approveService = async (req, res) => {
  try {
    const service = await Service.findByPk(req.params.id);

    if (!service) {
      return res.status(404).json({
        message: "Không tìm thấy dịch vụ",
      });
    }

    if (service.status !== "PENDING") {
      return res.status(400).json({
        message: "Chỉ có thể duyệt dịch vụ đang chờ duyệt",
      });
    }

    service.status = "APPROVED";
    await service.save();

    return res.status(200).json({
      message: "Duyệt dịch vụ thành công",
      data: service,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi khi duyệt dịch vụ",
      error: error.message,
    });
  }
};

// 9. Admin từ chối dịch vụ
export const rejectService = async (req, res) => {
  try {
    const service = await Service.findByPk(req.params.id);

    if (!service) {
      return res.status(404).json({
        message: "Không tìm thấy dịch vụ",
      });
    }

    if (service.status !== "PENDING") {
      return res.status(400).json({
        message: "Chỉ có thể từ chối dịch vụ đang chờ duyệt",
      });
    }

    service.status = "REJECTED";
    await service.save();

    return res.status(200).json({
      message: "Từ chối dịch vụ thành công",
      data: service,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi khi từ chối dịch vụ",
      error: error.message,
    });
  }
};

// 10. Admin ẩn dịch vụ đã duyệt
export const hideService = async (req, res) => {
  try {
    const service = await Service.findByPk(req.params.id);

    if (!service) {
      return res.status(404).json({
        message: "Không tìm thấy dịch vụ",
      });
    }

    if (service.status !== "APPROVED") {
      return res.status(400).json({
        message: "Chỉ có thể ẩn dịch vụ đã được duyệt",
      });
    }

    service.status = "HIDDEN";
    await service.save();

    return res.status(200).json({
      message: "Ẩn dịch vụ thành công",
      data: service,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi khi ẩn dịch vụ",
      error: error.message,
    });
  }
};
