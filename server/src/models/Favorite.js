import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

const Favorite = sequelize.define(
  "Favorite",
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
      allowNull: false,
      field: "destination_id",
    },
  },
  {
    tableName: "favorites",
    timestamps: true,
    updatedAt: false,
    underscored: true,

    indexes: [
      {
        unique: true,
        fields: ["user_id", "destination_id"],
      },
    ],
  },
);

export default Favorite;
