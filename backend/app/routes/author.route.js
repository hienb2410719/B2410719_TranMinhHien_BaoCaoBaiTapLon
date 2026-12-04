const express = require("express");
const router = express.Router();
const authorController = require("../controllers/author.controller");
const verifyToken = require("../middlewares/authJwt");
const { requireRole } = require("../middlewares/authorize");

router.post(
  "/",
  verifyToken,
  requireRole("admin", "staff"),
  authorController.create
);
router.get("/", authorController.findAll);
router.get("/search", authorController.findByName);
router.get("/:id", authorController.findById);
router.put(
  "/:id",
  verifyToken,
  requireRole("admin", "staff"),
  authorController.update
);
router.delete(
  "/:id",
  verifyToken,
  requireRole("admin"),
  authorController.delete
);
router.delete("/", verifyToken, requireRole("admin"), authorController.deleteAll);

module.exports = router;
