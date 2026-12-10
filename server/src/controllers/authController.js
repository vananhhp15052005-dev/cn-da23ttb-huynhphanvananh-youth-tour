import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { Role, User, YouthProfile } from "../models/index.js";

// ===============================
// ĐĂNG KÝ TÀI KHOẢN
// ===============================
export const register = async (req, res) => {
  const transaction = await User.sequelize.transaction();

  try {
    const { fullName, email, password, phone, role } = req.body;

    // Kiểm tra dữ liệu đầu vào
    if (!fullName || !email || !password) {
      await transaction.rollback();

      return res.status(400).json({
        message: "Vui lòng nhập đầy đủ họ tên, email và mật khẩu!",
      });
    }

    if (password.length < 8) {
      await transaction.rollback();

      return res.status(400).json({
        message: "Mật khẩu phải có ít nhất 8 ký tự!",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Chỉ cho phép đăng ký TOURIST hoặc YOUTH
    const selectedRole = role || "TOURIST";

    if (!["TOURIST", "YOUTH"].includes(selectedRole)) {
      await transaction.rollback();

      return res.status(403).json({
        message: "Vai trò đăng ký không hợp lệ!",
      });
    }

    // Kiểm tra email đã tồn tại
    const existingUser = await User.findOne({
      where: { email: normalizedEmail },
      transaction,
    });

    if (existingUser) {
      await transaction.rollback();

      return res.status(409).json({
        message: "Email đã được sử dụng!",
      });
    }

    // Lấy thông tin vai trò
    const roleRecord = await Role.findOne({
      where: { name: selectedRole },
      transaction,
    });

    if (!roleRecord) {
      await transaction.rollback();

      return res.status(500).json({
        message: "Vai trò chưa được khởi tạo trong hệ thống!",
      });
    }

    // Mã hóa mật khẩu
    const passwordHash = await bcrypt.hash(password, 12);

    // Tạo tài khoản
    const newUser = await User.create(
      {
        fullName: fullName.trim(),
        email: normalizedEmail,
        passwordHash,
        phone: phone || null,
        roleId: roleRecord.id,
        status: "ACTIVE",
      },
      { transaction },
    );

    // Nếu là thanh niên địa phương thì tạo hồ sơ tương ứng
    if (selectedRole === "YOUTH") {
      await YouthProfile.create(
        {
          userId: newUser.id,
        },
        { transaction },
      );
    }

    await transaction.commit();

    return res.status(201).json({
      message: "Đăng ký tài khoản thành công!",
      user: {
        id: newUser.id,
        fullName: newUser.fullName,
        email: newUser.email,
        role: selectedRole,
      },
    });
  } catch (error) {
    await transaction.rollback();

    console.error("Lỗi đăng ký:", error);

    return res.status(500).json({
      message: "Có lỗi xảy ra khi đăng ký tài khoản!",
    });
  }
};

// ===============================
// ĐĂNG NHẬP
// ===============================
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Vui lòng nhập email và mật khẩu!",
      });
    }

    // Tìm tài khoản theo email
    const user = await User.findOne({
      where: {
        email: email.trim().toLowerCase(),
      },
      include: [
        {
          model: Role,
          as: "role",
          attributes: ["id", "name"],
        },
      ],
    });

    if (!user) {
      return res.status(401).json({
        message: "Email hoặc mật khẩu không chính xác!",
      });
    }

    // Kiểm tra mật khẩu
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Email hoặc mật khẩu không chính xác!",
      });
    }

    // Kiểm tra trạng thái tài khoản
    if (user.status !== "ACTIVE") {
      return res.status(403).json({
        message: "Tài khoản hiện không được phép đăng nhập!",
      });
    }

    // Tạo JWT
    const token = jwt.sign(
      {
        userId: user.id,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || "1d",
      },
    );

    return res.status(200).json({
      message: "Đăng nhập thành công!",
      token,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role.name,
      },
    });
  } catch (error) {
    console.error("Lỗi đăng nhập:", error);

    return res.status(500).json({
      message: "Có lỗi xảy ra khi đăng nhập!",
    });
  }
};
