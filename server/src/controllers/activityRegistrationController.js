import { Activity, ActivityRegistration, User } from "../models/index.js";

import sequelize from "../config/database.js";

// 1. TOURIST đăng ký tham gia hoạt động
export const createRegistration = async (req, res) => {
  try {
    const { activityId, participantCount, note } = req.body;

    if (!activityId) {
      return res.status(400).json({
        message: "Vui lòng chọn hoạt động muốn đăng ký!",
      });
    }

    const count = participantCount === undefined ? 1 : Number(participantCount);

    if (!Number.isInteger(count) || count < 1) {
      return res.status(400).json({
        message: "Số người tham gia phải là số nguyên lớn hơn 0!",
      });
    }

    const activity = await Activity.findByPk(activityId);

    if (!activity || activity.status !== "APPROVED") {
      return res.status(404).json({
        message: "Hoạt động không tồn tại hoặc chưa được duyệt!",
      });
    }

    if (new Date(activity.startTime) <= new Date()) {
      return res.status(400).json({
        message: "Hoạt động đã bắt đầu hoặc kết thúc, không thể đăng ký!",
      });
    }

    if (count > activity.capacity) {
      return res.status(400).json({
        message: "Số người đăng ký vượt quá sức chứa hoạt động!",
      });
    }

    // Kiểm tra đăng ký trước đó
    const existingRegistration = await ActivityRegistration.findOne({
      where: {
        activityId,
        userId: req.user.id,
      },
    });

    if (existingRegistration) {
      // Cho phép đăng ký lại bằng cách sử dụng bản ghi cũ
      if (existingRegistration.status === "CANCELLED") {
        existingRegistration.participantCount = count;
        existingRegistration.registrationDate = new Date();
        existingRegistration.note = note || null;
        existingRegistration.status = "PENDING";

        await existingRegistration.save();

        return res.status(200).json({
          message: "Đăng ký lại hoạt động thành công!",
          registration: existingRegistration,
        });
      }

      return res.status(409).json({
        message: "Bạn đã đăng ký hoạt động này rồi!",
      });
    }

    const registration = await ActivityRegistration.create({
      activityId,
      userId: req.user.id,
      participantCount: count,
      note: note || null,
      status: "PENDING",
    });

    return res.status(201).json({
      message: "Đăng ký hoạt động thành công! Vui lòng chờ xác nhận.",
      registration,
    });
  } catch (error) {
    console.error("Lỗi đăng ký hoạt động:", error);

    // Phòng trường hợp hai request đăng ký cùng lúc
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({
        message: "Bạn đã đăng ký hoạt động này rồi!",
      });
    }

    return res.status(500).json({
      message: "Có lỗi xảy ra khi đăng ký hoạt động!",
    });
  }
};

// 2. TOURIST xem danh sách đăng ký của mình
export const getMyRegistrations = async (req, res) => {
  try {
    const registrations = await ActivityRegistration.findAll({
      where: {
        userId: req.user.id,
      },
      include: [
        {
          model: Activity,
          as: "activity",
          attributes: [
            "id",
            "name",
            "location",
            "startTime",
            "endTime",
            "price",
            "imageUrl",
            "status",
          ],
        },
      ],
      order: [["registrationDate", "DESC"]],
    });

    return res.status(200).json({
      message: "Lấy danh sách đăng ký thành công!",
      registrations,
    });
  } catch (error) {
    console.error("Lỗi lấy đăng ký của tôi:", error);

    return res.status(500).json({
      message: "Có lỗi xảy ra!",
    });
  }
};

// 3. TOURIST xem chi tiết đăng ký của mình
export const getMyRegistrationById = async (req, res) => {
  try {
    const registration = await ActivityRegistration.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id,
      },
      include: [
        {
          model: Activity,
          as: "activity",
        },
      ],
    });

    if (!registration) {
      return res.status(404).json({
        message: "Không tìm thấy đăng ký!",
      });
    }

    return res.status(200).json({
      message: "Lấy thông tin đăng ký thành công!",
      registration,
    });
  } catch (error) {
    console.error("Lỗi lấy chi tiết đăng ký:", error);

    return res.status(500).json({
      message: "Có lỗi xảy ra!",
    });
  }
};

// 4. TOURIST hủy đăng ký của mình
export const cancelRegistration = async (req, res) => {
  try {
    const registration = await ActivityRegistration.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id,
      },
    });

    if (!registration) {
      return res.status(404).json({
        message: "Không tìm thấy đăng ký!",
      });
    }

    if (
      registration.status === "CANCELLED" ||
      registration.status === "COMPLETED"
    ) {
      return res.status(400).json({
        message: "Đăng ký đã hủy hoặc hoàn thành!",
      });
    }

    registration.status = "CANCELLED";
    await registration.save();

    return res.status(200).json({
      message: "Hủy đăng ký thành công!",
      registration,
    });
  } catch (error) {
    console.error("Lỗi hủy đăng ký:", error);

    return res.status(500).json({
      message: "Có lỗi xảy ra!",
    });
  }
};

// 5. YOUTH xem danh sách đăng ký hoạt động do mình tổ chức
export const getRegistrationsByMyActivity = async (req, res) => {
  try {
    const { activityId } = req.params;

    const activity = await Activity.findOne({
      where: {
        id: activityId,
        organizerId: req.user.id,
      },
    });

    if (!activity) {
      return res.status(404).json({
        message: "Không tìm thấy hoạt động hoặc bạn không phải người tổ chức!",
      });
    }

    const registrations = await ActivityRegistration.findAll({
      where: {
        activityId,
      },
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "fullName", "email", "phone", "avatar"],
        },
      ],
      order: [["registrationDate", "DESC"]],
    });

    return res.status(200).json({
      message: "Lấy danh sách người đăng ký thành công!",
      activity: {
        id: activity.id,
        name: activity.name,
        capacity: activity.capacity,
      },
      registrations,
    });
  } catch (error) {
    console.error("Lỗi lấy danh sách người đăng ký:", error);

    return res.status(500).json({
      message: "Có lỗi xảy ra!",
    });
  }
};

// 6. YOUTH xác nhận đăng ký
export const confirmRegistration = async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const { id } = req.params;

    const registration = await ActivityRegistration.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!registration) {
      await transaction.rollback();

      return res.status(404).json({
        message: "Không tìm thấy đăng ký!",
      });
    }

    const activity = await Activity.findByPk(registration.activityId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!activity || activity.organizerId !== req.user.id) {
      await transaction.rollback();

      return res.status(403).json({
        message: "Bạn không có quyền xác nhận đăng ký này!",
      });
    }

    if (registration.status !== "PENDING") {
      await transaction.rollback();

      return res.status(400).json({
        message: "Chỉ có thể xác nhận đăng ký đang chờ xử lý!",
      });
    }

    if (
      activity.status !== "APPROVED" ||
      new Date(activity.startTime) <= new Date()
    ) {
      await transaction.rollback();

      return res.status(400).json({
        message: "Hoạt động không còn nhận đăng ký!",
      });
    }

    // Tính tổng số người đã được xác nhận
    const confirmedRegistrations = await ActivityRegistration.findAll({
      where: {
        activityId: activity.id,
        status: "CONFIRMED",
      },
      attributes: ["participantCount"],
      transaction,
    });

    const totalConfirmed = confirmedRegistrations.reduce(
      (total, item) => total + Number(item.participantCount),
      0,
    );

    if (
      totalConfirmed + Number(registration.participantCount) >
      Number(activity.capacity)
    ) {
      await transaction.rollback();

      return res.status(400).json({
        message: "Không đủ chỗ để xác nhận số lượng người đăng ký này!",
      });
    }

    registration.status = "CONFIRMED";

    await registration.save({ transaction });
    await transaction.commit();

    return res.status(200).json({
      message: "Xác nhận đăng ký thành công!",
      registration,
    });
  } catch (error) {
    await transaction.rollback();

    console.error("Lỗi xác nhận đăng ký:", error);

    return res.status(500).json({
      message: "Có lỗi xảy ra!",
    });
  }
};

// 7. YOUTH từ chối đăng ký
export const rejectRegistration = async (req, res) => {
  try {
    const { id } = req.params;

    const registration = await ActivityRegistration.findByPk(id);

    if (!registration) {
      return res.status(404).json({
        message: "Không tìm thấy đăng ký!",
      });
    }

    const activity = await Activity.findOne({
      where: {
        id: registration.activityId,
        organizerId: req.user.id,
      },
    });

    if (!activity) {
      return res.status(403).json({
        message: "Bạn không có quyền xử lý đăng ký này!",
      });
    }

    if (registration.status !== "PENDING") {
      return res.status(400).json({
        message: "Chỉ có thể từ chối đăng ký đang chờ xử lý!",
      });
    }

    registration.status = "CANCELLED";
    await registration.save();

    return res.status(200).json({
      message: "Từ chối đăng ký thành công!",
      registration,
    });
  } catch (error) {
    console.error("Lỗi từ chối đăng ký:", error);

    return res.status(500).json({
      message: "Có lỗi xảy ra!",
    });
  }
};

// 8. ADMIN xem tất cả đăng ký
export const getAllRegistrations = async (req, res) => {
  try {
    const registrations = await ActivityRegistration.findAll({
      include: [
        {
          model: Activity,
          as: "activity",
          attributes: ["id", "name", "startTime", "endTime"],
        },
        {
          model: User,
          as: "user",
          attributes: ["id", "fullName", "email", "phone"],
        },
      ],
      order: [["registrationDate", "DESC"]],
    });

    return res.status(200).json({
      message: "Lấy tất cả đăng ký thành công!",
      registrations,
    });
  } catch (error) {
    console.error("Lỗi lấy tất cả đăng ký:", error);

    return res.status(500).json({
      message: "Có lỗi xảy ra!",
    });
  }
};
