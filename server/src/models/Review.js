import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

const Review = sequelize.define(
  "Review",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "user_id",
    },

    destinationId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: "destination_id",
    },

    activityId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: "activity_id",
    },

    productId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: "product_id",
    },

    serviceId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: "service_id",
    },

    rating: {
      type: DataTypes.TINYINT,
      allowNull: false,
      validate: {
        min: 1,
        max: 5,
      },
    },

    comment: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: "reviews",
    timestamps: true,
    underscored: true,

    validate: {
      onlyOneTarget() {
        const targets = [
          this.destinationId,
          this.activityId,
          this.productId,
          this.serviceId,
        ];

        const selectedTargets = targets.filter(
          (value) => value !== null && value !== undefined,
        );

        if (selectedTargets.length !== 1) {
          throw new Error("Mỗi đánh giá chỉ được liên kết với một đối tượng");
        }
      },
    },
  },
);

export default Review;
