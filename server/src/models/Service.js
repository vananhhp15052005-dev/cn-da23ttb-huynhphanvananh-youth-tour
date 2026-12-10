import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

const Service = sequelize.define(
  "Service",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    categoryId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "category_id",
    },

    providerId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "provider_id",
    },

    destinationId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: "destination_id",
    },

    name: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },

    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    price: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },

    address: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },

    imageUrl: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: "image_url",
    },

    status: {
      type: DataTypes.ENUM("PENDING", "APPROVED", "REJECTED", "HIDDEN"),
      allowNull: false,
      defaultValue: "PENDING",
    },
  },
  {
    tableName: "services",
    timestamps: true,
    underscored: true,

    validate: {
      validPrice() {
        if (this.price !== undefined && Number(this.price) < 0) {
          throw new Error("Giá dịch vụ không được âm");
        }
      },
    },
  },
);

export default Service;
