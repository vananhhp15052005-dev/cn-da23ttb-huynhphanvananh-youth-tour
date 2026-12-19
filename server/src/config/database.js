import { Sequelize } from "sequelize";
import dotenv from "dotenv";

dotenv.config();

// Khởi tạo kết nối MySQL
const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: "mysql",

    logging: false,

    timezone: "+07:00",

    define: {
      timestamps: true,
      underscored: true,
    },

    dialectOptions: {
      charset: "utf8mb4",
      allowPublicKeyRetrieval: true,
    },
  },
);

// Kiểm tra kết nối database
const connectDB = async () => {
  try {
    await sequelize.authenticate();

    console.log("Kết nối MySQL thành công!");
  } catch (error) {
    console.error("Lỗi kết nối MySQL:", error.message);
    throw error;
  }
};

// Export để sử dụng ở các file khác
export { sequelize, connectDB };
