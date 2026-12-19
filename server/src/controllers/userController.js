import bcrypt from "bcryptjs";
import { User, Role } from "../models/index.js";

// Lấy danh sách người dùng
export const getUsers = async (req, res) => {
  try {
    const { search, roleId, status } = req.query;

    const where = {};

    // Lọc theo từ khóa
    if (search) {
      const { Op } = await import("sequelize");

      where[Op.or] = [
        { fullName: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
        { phone: { [Op.like]: `%${search}%` } },
      ];
    }

    // Lọc theo vai trò
    if (roleId) {
      where.roleId = roleId;
    }

    // Lọc theo trạng thái
    if (status) {
      where.status = status;
    }

    const users = await User.findAll({
      where,
      attributes: { exclude: ["passwordHash"] },
      include: [
        {
          model: Role,
          as: "role",
          attributes: ["id", "name"],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      message: "Lấy danh sách người dùng thành công.",
      data: users,
    });
  } catch (error) {
    console.error("getUsers error:", error);

    return res.status(500).json({
      success: false,
      message: "Không thể lấy danh sách người dùng.",
    });
  }
};

// Lấy thông tin một người dùng
export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id, {
      attributes: { exclude: ["passwordHash"] },
      include: [
        {
          model: Role,
          as: "role",
          attributes: ["id", "name"],
        },
      ],
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy người dùng.",
      });
    }

    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error("getUserById error:", error);

    return res.status(500).json({
      success: false,
      message: "Không thể lấy thông tin người dùng.",
    });
  }
};

// Thêm người dùng
export const createUser = async (req, res) => {
  try {
    const { fullName, email, password, phone, roleId, address, status } =
      req.body;

    if (!fullName || !email || !password || !roleId) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập đầy đủ họ tên, email, mật khẩu và vai trò.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Mật khẩu phải có ít nhất 8 ký tự.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email đã được sử dụng.",
      });
    }

    const role = await Role.findByPk(roleId);

    if (!role) {
      return res.status(400).json({
        success: false,
        message: "Vai trò không tồn tại.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      passwordHash,
      phone: phone || null,
      address: address || null,
      roleId,
      status: status || "ACTIVE",
    });

    const result = await User.findByPk(user.id, {
      attributes: { exclude: ["passwordHash"] },
      include: [
        {
          model: Role,
          as: "role",
          attributes: ["id", "name"],
        },
      ],
    });

    return res.status(201).json({
      success: true,
      message: "Thêm người dùng thành công.",
      data: result,
    });
  } catch (error) {
    console.error("createUser error:", error);

    return res.status(500).json({
      success: false,
      message: "Không thể thêm người dùng.",
    });
  }
};

// Cập nhật người dùng
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { fullName, email, password, phone, address, roleId, status } =
      req.body;

    const user = await User.findByPk(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy người dùng.",
      });
    }

    // Kiểm tra email trùng với tài khoản khác
    if (email) {
      const normalizedEmail = email.trim().toLowerCase();

      const existingUser = await User.findOne({
        where: { email: normalizedEmail },
      });

      if (existingUser && String(existingUser.id) !== String(id)) {
        return res.status(409).json({
          success: false,
          message: "Email đã được sử dụng bởi người dùng khác.",
        });
      }

      user.email = normalizedEmail;
    }

    if (fullName !== undefined) user.fullName = fullName.trim();
    if (phone !== undefined) user.phone = phone || null;
    if (address !== undefined) user.address = address || null;
    if (status !== undefined) user.status = status;

    if (roleId !== undefined) {
      const role = await Role.findByPk(roleId);

      if (!role) {
        return res.status(400).json({
          success: false,
          message: "Vai trò không tồn tại.",
        });
      }

      // Không cho ADMIN tự hạ quyền tài khoản của mình
      if (String(user.id) === String(req.user.id) && role.name !== "ADMIN") {
        return res.status(403).json({
          success: false,
          message: "Bạn không thể tự thay đổi vai trò ADMIN của mình.",
        });
      }

      user.roleId = roleId;
    }

    if (password) {
      if (password.length < 8) {
        return res.status(400).json({
          success: false,
          message: "Mật khẩu phải có ít nhất 8 ký tự.",
        });
      }

      user.passwordHash = await bcrypt.hash(password, 10);
    }

    await user.save();

    const result = await User.findByPk(id, {
      attributes: { exclude: ["passwordHash"] },
      include: [
        {
          model: Role,
          as: "role",
          attributes: ["id", "name"],
        },
      ],
    });

    return res.status(200).json({
      success: true,
      message: "Cập nhật người dùng thành công.",
      data: result,
    });
  } catch (error) {
    console.error("updateUser error:", error);

    return res.status(500).json({
      success: false,
      message: "Không thể cập nhật người dùng.",
    });
  }
};

// Xóa người dùng
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Không cho phép ADMIN tự xóa tài khoản đang đăng nhập
    if (String(id) === String(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: "Bạn không thể xóa tài khoản đang đăng nhập.",
      });
    }

    const user = await User.findByPk(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy người dùng.",
      });
    }

    await user.destroy();

    return res.status(200).json({
      success: true,
      message: "Xóa người dùng thành công.",
    });
  } catch (error) {
    console.error("deleteUser error:", error);

    return res.status(500).json({
      success: false,
      message: "Không thể xóa người dùng.",
    });
  }
};
// Lấy danh sách vai trò
export const getRoles = async (req, res) => {
  try {
    const roles = await Role.findAll({
      attributes: ["id", "name"],
      order: [["id", "ASC"]],
    });

    return res.status(200).json({
      success: true,
      message: "Lấy danh sách vai trò thành công.",
      data: roles,
    });
  } catch (error) {
    console.error("getRoles error:", error);

    return res.status(500).json({
      success: false,
      message: "Không thể lấy danh sách vai trò.",
    });
  }
};
