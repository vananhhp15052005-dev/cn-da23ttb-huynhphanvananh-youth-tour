import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

// Khởi tạo Model User
const User = sequelize.define(
  "User",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    roleId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "role_id",
    },

    fullName: {
      type: DataTypes.STRING(150),
      allowNull: false,
      field: "full_name",
    },

    email: {
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: true,
    },

    passwordHash: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: "password_hash",
    },

    phone: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },

    avatar: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },

    address: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },

    status: {
      type: DataTypes.ENUM("ACTIVE", "INACTIVE", "LOCKED"),
      allowNull: false,
      defaultValue: "ACTIVE",
    },
  },
  {
    tableName: "users",
    timestamps: true,
    underscored: true,
  },
);

export default User;
