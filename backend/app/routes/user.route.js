const express = require("express");
const router = express.Router();
const userController = require("../controllers/user.controller");
const verifyToken = require("../middlewares/authJwt");
const optionalAuth = require("../middlewares/optionalAuth");
const { requireRole, adminOrSelf } = require("../middlewares/authorize");

router.get(
  "/",
  verifyToken,
  requireRole("admin", "staff"),
  userController.getAllUser
);
router.get("/profile", verifyToken, userController.getProfile);

router.post("/register", optionalAuth, userController.register);

router.post("/login", userController.login);

router.put("/:id", verifyToken, adminOrSelf("id"), userController.update);
router.get("/:id", verifyToken, requireRole("admin"), userController.getById);
router.delete(
  "/:id",
  verifyToken,
  requireRole("admin"),
  userController.deleteById
);

module.exports = router;
