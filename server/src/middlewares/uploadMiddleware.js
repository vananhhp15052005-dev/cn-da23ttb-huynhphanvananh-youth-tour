import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { randomUUID } from "crypto";

// Xác định đường dẫn thư mục hiện tại
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Tạo thư mục lưu ảnh nếu chưa tồn tại
const uploadDir = path.join(__dirname, "../uploads/");

fs.mkdirSync(uploadDir, { recursive: true });

// Cấu hình nơi lưu và tên file
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {
    const allowedExtensions = {
      "image/jpeg": ".jpg",
      "image/png": ".png",
      "image/webp": ".webp",
    };

    const extension = allowedExtensions[file.mimetype];

    cb(null, `${randomUUID()}${extension}`);
  },
});

// Kiểm tra định dạng hình ảnh
const fileFilter = (req, file, cb) => {
  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Chỉ chấp nhận hình ảnh JPG, PNG hoặc WEBP!"), false);
  }
};

// Khởi tạo Multer
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // Tối đa 5MB
  },
});

// Upload một hình ảnh địa điểm
export const uploadImage = upload.single("image");
