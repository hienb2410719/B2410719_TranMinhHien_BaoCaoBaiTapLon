const express = require("express");
const dashboardController = require("../controllers/dashboard.controller");
const verifyToken = require("../middlewares/authJwt");
const { requireRole } = require("../middlewares/authorize");
const router = express.Router();

router.get(
  "/overview",
  verifyToken,
  requireRole("admin", "staff"),
  dashboardController.getOverview
);

module.exports = router;
