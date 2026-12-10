import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

const Category = sequelize.define(
  "Category",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },

    categoryType: {
      type: DataTypes.ENUM(
        "DESTINATION",
        "ACTIVITY",
        "PRODUCT",
        "SERVICE",
        "CULTURE",
      ),
      allowNull: false,
      field: "category_type",
    },

    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: "categories",
    timestamps: true,
    underscored: true,
  },
);

export default Category;
