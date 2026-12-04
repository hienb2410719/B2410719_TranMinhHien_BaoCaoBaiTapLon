const jwt = require("jsonwebtoken");

const optionalAuth = (req, res, next) => {
  const header = req.headers["authorization"];

  if (!header) {
    return next();
  }

  try {
    const bearerToken = header.split(" ")[1];
    const decoded = jwt.verify(
      bearerToken,
      process.env.JWT_SECRET || "library_staff_secret"
    );

    req.id = decoded.id;
    req.role = decoded.role;
  } catch (err) {
    req.role = null;
  }

  next();
};

module.exports = optionalAuth;
