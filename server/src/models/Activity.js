import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

const Activity = sequelize.define(
  "Activity",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    destinationId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "destination_id",
    },

    categoryId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "category_id",
    },

    organizerId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "organizer_id",
    },

    name: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },

    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    location: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },

    startTime: {
      type: DataTypes.DATE,
      allowNull: false,
      field: "start_time",
    },

    endTime: {
      type: DataTypes.DATE,
      allowNull: false,
      field: "end_time",
    },

    capacity: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    price: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0,
    },

    imageUrl: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: "image_url",
    },

    status: {
      type: DataTypes.ENUM(
        "PENDING",
        "APPROVED",
        "REJECTED",
        "CANCELLED",
        "COMPLETED",
      ),
      allowNull: false,
      defaultValue: "PENDING",
    },
  },
  {
    tableName: "activities",
    timestamps: true,
    underscored: true,

    validate: {
      validTime() {
        if (
          this.startTime &&
          this.endTime &&
          new Date(this.endTime) <= new Date(this.startTime)
        ) {
          throw new Error("Thời gian kết thúc phải sau thời gian bắt đầu");
        }
      },

      validCapacity() {
        if (this.capacity !== undefined && this.capacity < 1) {
          throw new Error("Số lượng tham gia phải lớn hơn 0");
        }
      },

      validPrice() {
        if (this.price !== undefined && Number(this.price) < 0) {
          throw new Error("Giá hoạt động không được âm");
        }
      },
    },
  },
);

export default Activity;
