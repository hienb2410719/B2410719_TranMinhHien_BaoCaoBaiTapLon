const express = require("express");
const bookController = require("../controllers/book.controller");
const verifyToken = require("../middlewares/authJwt");
const optionalAuth = require("../middlewares/optionalAuth");
const { requireRole } = require("../middlewares/authorize");

const router = express.Router();

// Lấy tất cả sách (basic)
router.get("/", optionalAuth, bookController.findAll);

// Lấy tất cả sách có chi tiết (author, publisher, category)
router.get("/details", optionalAuth, bookController.findWithDetails);

// Lấy sách nổi bật (dùng cho trang chủ)
router.get("/featured", optionalAuth, bookController.findFeatured);

// Tạo sách mới (admin hoặc nhân viên)
router.post(
  "/",
  verifyToken,
  requireRole("admin", "staff"),
  bookController.create
);

// Xoá toàn bộ sách (chỉ admin)
router.delete("/", verifyToken, requireRole("admin"), bookController.deleteAll);

// Lấy sách theo ID
router.get("/:id", optionalAuth, bookController.findOne);

// Cập nhật sách theo ID (admin hoặc nhân viên)
router.put(
  "/:id",
  verifyToken,
  requireRole("admin", "staff"),
  bookController.update
);

// Xoá sách theo ID (chỉ admin, nhân viên không được xoá)
router.delete("/:id", verifyToken, requireRole("admin"), bookController.delete);

module.exports = router;
