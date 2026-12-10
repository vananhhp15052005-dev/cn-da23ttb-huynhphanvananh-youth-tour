import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

// Khởi tạo Model YouthProfile
const YouthProfile = sequelize.define(
  "YouthProfile",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
      field: "user_id",
    },

    bio: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    hometown: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },

    skills: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    experience: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: "youth_profiles",
    timestamps: true,
    underscored: true,
  },
);

export default YouthProfile;
