const express = require("express");
const penaltyController = require("../controllers/penalty.controller");
const verifyToken = require("../middlewares/authJwt");
const { requireRole } = require("../middlewares/authorize");

const router = express.Router();

// Nhân viên thư viện và quản trị viên đều được lập/quản lý phiếu phạt
router
  .route("/")
  .get(
    verifyToken,
    requireRole("admin", "staff"),
    penaltyController.findAll
  )
  .post(
    verifyToken,
    requireRole("admin", "staff"),
    penaltyController.create
  );

router.get(
  "/overview",
  verifyToken,
  requireRole("admin", "staff"),
  penaltyController.overview
);

router
  .route("/:id")
  .get(verifyToken, requireRole("admin", "staff"), penaltyController.findOne)
  .put(verifyToken, requireRole("admin", "staff"), penaltyController.update)
  .delete(
    verifyToken,
    requireRole("admin", "staff"),
    penaltyController.delete
  );

module.exports = router;
