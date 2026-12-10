import { Activity, Destination, Category, User } from "../models/index.js";

// 1. Thanh niên đăng hoạt động
export const createActivity = async (req, res) => {
  try {
    const {
      destinationId,
      categoryId,
      name,
      description,
      location,
      startTime,
      endTime,
      capacity,
      price,
    } = req.body;

    // Kiểm tra dữ liệu bắt buộc
    if (
      !destinationId ||
      !categoryId ||
      !name?.trim() ||
      !location?.trim() ||
      !startTime ||
      !endTime ||
      !capacity
    ) {
      return res.status(400).json({
        message: "Vui lòng nhập đầy đủ thông tin hoạt động!",
      });
    }

    // Kiểm tra địa điểm
    const destination = await Destination.findByPk(destinationId);

    if (!destination || destination.status !== "APPROVED") {
      return res.status(400).json({
        message: "Địa điểm không tồn tại hoặc chưa được duyệt!",
      });
    }

    // Kiểm tra danh mục hoạt động
    const category = await Category.findByPk(categoryId);

    if (!category || category.categoryType !== "ACTIVITY") {
      return res.status(400).json({
        message: "Danh mục hoạt động không hợp lệ!",
      });
    }

    // Kiểm tra thời gian
    const start = new Date(startTime);
    const end = new Date(endTime);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      end <= start
    ) {
      return res.status(400).json({
        message: "Thời gian kết thúc phải sau thời gian bắt đầu!",
      });
    }

    // Kiểm tra số lượng tham gia
    const participantCapacity = Number(capacity);

    if (!Number.isInteger(participantCapacity) || participantCapacity < 1) {
      return res.status(400).json({
        message: "Số lượng tham gia phải là số nguyên lớn hơn 0!",
      });
    }

    // Kiểm tra giá
    const activityPrice =
      price === undefined || price === "" ? 0 : Number(price);

    if (!Number.isFinite(activityPrice) || activityPrice < 0) {
      return res.status(400).json({
        message: "Giá hoạt động không hợp lệ!",
      });
    }

    // Lấy đường dẫn ảnh từ Multer
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const activity = await Activity.create({
      destinationId,
      categoryId,
      organizerId: req.user.id,
      name: name.trim(),
      description,
      location: location.trim(),
      startTime: start,
      endTime: end,
      capacity: participantCapacity,
      price: activityPrice,
      imageUrl,
      status: "PENDING",
    });

    return res.status(201).json({
      message: "Đăng hoạt động thành công! Vui lòng chờ ADMIN xét duyệt.",
      activity,
    });
  } catch (error) {
    console.error("Lỗi đăng hoạt động:", error);

    return res.status(500).json({
      message: "Có lỗi xảy ra khi đăng hoạt động!",
    });
  }
};

// 2. Xem danh sách hoạt động đã được duyệt theo địa điểm
export const getActivitiesByDestination = async (req, res) => {
  try {
    const { destinationId } = req.params;

    const destination = await Destination.findByPk(destinationId);

    if (!destination || destination.status !== "APPROVED") {
      return res.status(404).json({
        message: "Không tìm thấy địa điểm!",
      });
    }

    const activities = await Activity.findAll({
      where: {
        destinationId,
        status: "APPROVED",
      },
      include: [
        {
          model: Category,
          as: "category",
          attributes: ["id", "name", "description"],
        },
        {
          model: User,
          as: "organizer",
          attributes: ["id", "fullName", "avatar"],
        },
      ],
      order: [["startTime", "ASC"]],
    });

    return res.status(200).json({
      message: "Lấy danh sách hoạt động thành công!",
      destination: {
        id: destination.id,
        name: destination.name,
      },
      activities,
    });
  } catch (error) {
    console.error("Lỗi lấy hoạt động theo địa điểm:", error);

    return res.status(500).json({
      message: "Có lỗi xảy ra!",
    });
  }
};

// 3. Thanh niên xem danh sách hoạt động do mình tổ chức
export const getMyActivities = async (req, res) => {
  try {
    const activities = await Activity.findAll({
      where: {
        organizerId: req.user.id,
      },
      include: [
        {
          model: Destination,
          as: "destination",
          attributes: ["id", "name", "address"],
        },
        {
          model: Category,
          as: "category",
          attributes: ["id", "name"],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({
      message: "Lấy danh sách hoạt động của bạn thành công!",
      activities,
    });
  } catch (error) {
    console.error("Lỗi lấy hoạt động của tôi:", error);

    return res.status(500).json({
      message: "Có lỗi xảy ra!",
    });
  }
};

// 4. ADMIN xem danh sách hoạt động chờ duyệt
export const getPendingActivities = async (req, res) => {
  try {
    const activities = await Activity.findAll({
      where: {
        status: "PENDING",
      },
      include: [
        {
          model: Destination,
          as: "destination",
          attributes: ["id", "name", "address"],
        },
        {
          model: Category,
          as: "category",
          attributes: ["id", "name"],
        },
        {
          model: User,
          as: "organizer",
          attributes: ["id", "fullName", "email"],
        },
      ],
      order: [["createdAt", "ASC"]],
    });

    return res.status(200).json({
      message: "Lấy danh sách hoạt động chờ duyệt thành công!",
      activities,
    });
  } catch (error) {
    console.error("Lỗi lấy hoạt động chờ duyệt:", error);

    return res.status(500).json({
      message: "Có lỗi xảy ra!",
    });
  }
};

// 5. Xem chi tiết hoạt động
export const getActivityById = async (req, res) => {
  try {
    const { id } = req.params;

    const activity = await Activity.findByPk(id, {
      include: [
        {
          model: Destination,
          as: "destination",
          attributes: ["id", "name", "address", "imageUrl"],
        },
        {
          model: Category,
          as: "category",
          attributes: ["id", "name"],
        },
        {
          model: User,
          as: "organizer",
          attributes: ["id", "fullName", "avatar"],
        },
      ],
    });

    if (!activity) {
      return res.status(404).json({
        message: "Không tìm thấy hoạt động!",
      });
    }

    // Hoạt động chưa duyệt chỉ chủ tổ chức hoặc ADMIN được xem
    const isOwner = activity.organizerId === req.user?.id;
    const isAdmin = req.user?.role?.name === "ADMIN";

    if (activity.status !== "APPROVED" && !isOwner && !isAdmin) {
      return res.status(403).json({
        message: "Bạn không có quyền xem hoạt động này!",
      });
    }

    return res.status(200).json({
      message: "Lấy thông tin hoạt động thành công!",
      activity,
    });
  } catch (error) {
    console.error("Lỗi lấy chi tiết hoạt động:", error);

    return res.status(500).json({
      message: "Có lỗi xảy ra!",
    });
  }
};

// 6. Cập nhật hoạt động
export const updateActivity = async (req, res) => {
  try {
    const { id } = req.params;

    const activity = await Activity.findByPk(id);

    if (!activity) {
      return res.status(404).json({
        message: "Không tìm thấy hoạt động!",
      });
    }

    const isOwner = activity.organizerId === req.user.id;
    const isAdmin = req.user.role.name === "ADMIN";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        message: "Bạn không có quyền cập nhật hoạt động này!",
      });
    }

    if (activity.status === "CANCELLED" || activity.status === "COMPLETED") {
      return res.status(400).json({
        message: "Không thể cập nhật hoạt động đã hủy hoặc hoàn thành!",
      });
    }

    const {
      destinationId,
      categoryId,
      name,
      description,
      location,
      startTime,
      endTime,
      capacity,
      price,
    } = req.body;

    // Kiểm tra địa điểm mới nếu có thay đổi
    if (destinationId !== undefined) {
      const destination = await Destination.findByPk(destinationId);

      if (!destination || destination.status !== "APPROVED") {
        return res.status(400).json({
          message: "Địa điểm mới không hợp lệ hoặc chưa được duyệt!",
        });
      }

      activity.destinationId = destinationId;
    }

    // Kiểm tra danh mục mới
    if (categoryId !== undefined) {
      const category = await Category.findByPk(categoryId);

      if (!category || category.categoryType !== "ACTIVITY") {
        return res.status(400).json({
          message: "Danh mục hoạt động không hợp lệ!",
        });
      }

      activity.categoryId = categoryId;
    }

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({
          message: "Tên hoạt động không được để trống!",
        });
      }

      activity.name = name.trim();
    }

    if (description !== undefined) {
      activity.description = description;
    }

    if (location !== undefined) {
      if (!location.trim()) {
        return res.status(400).json({
          message: "Địa điểm tổ chức không được để trống!",
        });
      }

      activity.location = location.trim();
    }

    if (startTime !== undefined) {
      activity.startTime = new Date(startTime);
    }

    if (endTime !== undefined) {
      activity.endTime = new Date(endTime);
    }

    if (
      Number.isNaN(new Date(activity.startTime).getTime()) ||
      Number.isNaN(new Date(activity.endTime).getTime()) ||
      new Date(activity.endTime) <= new Date(activity.startTime)
    ) {
      return res.status(400).json({
        message: "Thời gian kết thúc phải sau thời gian bắt đầu!",
      });
    }

    if (capacity !== undefined) {
      const newCapacity = Number(capacity);

      if (!Number.isInteger(newCapacity) || newCapacity < 1) {
        return res.status(400).json({
          message: "Số lượng tham gia phải lớn hơn 0!",
        });
      }

      activity.capacity = newCapacity;
    }

    if (price !== undefined) {
      const newPrice = Number(price);

      if (!Number.isFinite(newPrice) || newPrice < 0) {
        return res.status(400).json({
          message: "Giá hoạt động không hợp lệ!",
        });
      }

      activity.price = newPrice;
    }

    // Nếu người tổ chức chọn ảnh mới
    if (req.file) {
      activity.imageUrl = `/uploads/${req.file.filename}`;
    }

    // Thanh niên sửa bài đã duyệt thì phải chờ duyệt lại
    if (isOwner) {
      activity.status = "PENDING";
    }

    await activity.save();

    return res.status(200).json({
      message: "Cập nhật hoạt động thành công!",
      activity,
    });
  } catch (error) {
    console.error("Lỗi cập nhật hoạt động:", error);

    return res.status(500).json({
      message: "Có lỗi xảy ra khi cập nhật hoạt động!",
    });
  }
};

// 7. Thanh niên hủy hoạt động của mình
export const cancelActivity = async (req, res) => {
  try {
    const { id } = req.params;

    const activity = await Activity.findByPk(id);

    if (!activity) {
      return res.status(404).json({
        message: "Không tìm thấy hoạt động!",
      });
    }

    if (activity.organizerId !== req.user.id) {
      return res.status(403).json({
        message: "Bạn không có quyền hủy hoạt động này!",
      });
    }

    if (activity.status === "CANCELLED" || activity.status === "COMPLETED") {
      return res.status(400).json({
        message: "Hoạt động đã hủy hoặc hoàn thành!",
      });
    }

    activity.status = "CANCELLED";
    await activity.save();

    return res.status(200).json({
      message: "Hủy hoạt động thành công!",
      activity,
    });
  } catch (error) {
    console.error("Lỗi hủy hoạt động:", error);

    return res.status(500).json({
      message: "Có lỗi xảy ra!",
    });
  }
};

// 8. ADMIN duyệt hoạt động
export const approveActivity = async (req, res) => {
  try {
    const { id } = req.params;

    const activity = await Activity.findByPk(id);

    if (!activity) {
      return res.status(404).json({
        message: "Không tìm thấy hoạt động!",
      });
    }

    if (activity.status !== "PENDING") {
      return res.status(400).json({
        message: "Chỉ có thể duyệt hoạt động đang chờ duyệt!",
      });
    }

    activity.status = "APPROVED";
    await activity.save();

    return res.status(200).json({
      message: "Duyệt hoạt động thành công!",
      activity,
    });
  } catch (error) {
    console.error("Lỗi duyệt hoạt động:", error);

    return res.status(500).json({
      message: "Có lỗi xảy ra!",
    });
  }
};

// 9. ADMIN từ chối hoạt động
export const rejectActivity = async (req, res) => {
  try {
    const { id } = req.params;

    const activity = await Activity.findByPk(id);

    if (!activity) {
      return res.status(404).json({
        message: "Không tìm thấy hoạt động!",
      });
    }

    if (activity.status !== "PENDING") {
      return res.status(400).json({
        message: "Chỉ có thể từ chối hoạt động đang chờ duyệt!",
      });
    }

    activity.status = "REJECTED";
    await activity.save();

    return res.status(200).json({
      message: "Từ chối hoạt động thành công!",
      activity,
    });
  } catch (error) {
    console.error("Lỗi từ chối hoạt động:", error);

    return res.status(500).json({
      message: "Có lỗi xảy ra!",
    });
  }
};
