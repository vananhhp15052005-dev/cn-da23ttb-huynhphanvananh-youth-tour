import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

const CulturalContent = sequelize.define(
  "CulturalContent",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    authorId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "author_id",
    },

    categoryId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "category_id",
    },

    destinationId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: "destination_id",
    },

    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },

    content: {
      type: DataTypes.TEXT("long"),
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
    tableName: "cultural_contents",
    timestamps: true,
    underscored: true,
  },
);

export default CulturalContent;
