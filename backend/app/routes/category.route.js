const express = require("express");
const categoryController = require("../controllers/category.controller");
const verifyToken = require("../middlewares/authJwt");
const { requireRole } = require("../middlewares/authorize");
const router = express.Router();

router.post(
  "/",
  verifyToken,
  requireRole("admin", "staff"),
  categoryController.create
);
router.get("/", categoryController.findAll);
router.get("/:id", categoryController.findOne);
router.put(
  "/:id",
  verifyToken,
  requireRole("admin", "staff"),
  categoryController.update
);
router.delete(
  "/:id",
  verifyToken,
  requireRole("admin"),
  categoryController.delete
);
router.delete(
  "/",
  verifyToken,
  requireRole("admin"),
  categoryController.deleteAll
);

module.exports = router;
