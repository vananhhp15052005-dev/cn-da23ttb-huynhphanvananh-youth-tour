import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/database.js";
import authRoutes from "./routes/authRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import destinationRoutes from "./routes/destinationRoutes.js";
import activityRoutes from "./routes/activityRoutes.js";
import culturalContentRoutes from "./routes/culturalContentRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import serviceRoutes from "./routes/serviceRoutes.js";
import userRoutes from "./routes/userRoutes.js";

import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// route
app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/destinations", destinationRoutes);
app.use("/api/activities", activityRoutes);
app.use("/api/cultural-contents", culturalContentRoutes);
app.use("/api/products", productRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/services", serviceRoutes);
// API quản lý người dùng
app.use("/api/admin/users", userRoutes);

// API kiểm tra server
app.get("/", (req, res) => {
  res.json({
    message: "Backend Ket Noi Du Lich dang hoat dong!",
  });
});

// Khởi động server
const startServer = async () => {
  try {
    // Kết nối database
    await connectDB();

    // Khởi chạy Express
    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Server dang chay tai http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Khong the khoi dong server:", error.message);
    process.exit(1);
  }
};

startServer();
