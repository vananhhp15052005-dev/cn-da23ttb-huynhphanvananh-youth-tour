import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

const Product = sequelize.define(
  "Product",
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

    sellerId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "seller_id",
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

    unit: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },

    stockQuantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: "stock_quantity",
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
    tableName: "products",
    timestamps: true,
    underscored: true,

    validate: {
      validPrice() {
        if (this.price !== undefined && Number(this.price) < 0) {
          throw new Error("Giá sản phẩm không được âm");
        }
      },

      validStock() {
        if (this.stockQuantity !== undefined && this.stockQuantity < 0) {
          throw new Error("Số lượng sản phẩm không được âm");
        }
      },
    },
  },
);

export default Product;
