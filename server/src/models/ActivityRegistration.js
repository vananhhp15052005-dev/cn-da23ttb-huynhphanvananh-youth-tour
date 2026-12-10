import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

const ActivityRegistration = sequelize.define(
  "ActivityRegistration",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    activityId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "activity_id",
    },

    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "user_id",
    },

    participantCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      field: "participant_count",
    },

    registrationDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: "registration_date",
    },

    note: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    status: {
      type: DataTypes.ENUM("PENDING", "CONFIRMED", "CANCELLED", "COMPLETED"),
      allowNull: false,
      defaultValue: "PENDING",
    },
  },
  {
    tableName: "activity_registrations",
    timestamps: true,
    underscored: true,

    indexes: [
      {
        unique: true,
        fields: ["activity_id", "user_id"],
      },
    ],

    validate: {
      validParticipantCount() {
        if (this.participantCount !== undefined && this.participantCount < 1) {
          throw new Error("Số người tham gia phải lớn hơn 0");
        }
      },
    },
  },
);

export default ActivityRegistration;
