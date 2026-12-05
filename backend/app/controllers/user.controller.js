const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const ApiError = require("../api-error");
const UserService = require("../services/user.service");
const MongoDB = require("../utils/mongodb.util");

const JWT_SECRET = process.env.JWT_SECRET || "library_staff_secret";

// Không trả mật khẩu (đã mã hóa) ra ngoài
const sanitizeUser = (user) => {
  if (!user) return user;
  const { mat_khau, ...safeUser } = user;
  return safeUser;
};

exports.register = async (req, res, next) => {
  const {
    ho_ten,
    so_dien_thoai,
    dia_chi,
    email,
    mat_khau,
    trang_thai,
    vai_tro,
    phai, // <── thêm giới tính
    ngaysinh, // <── thêm ngày sinh
  } = req.body;

  if (!ho_ten || !email || !mat_khau) {
    return next(new ApiError(400, "Vui lòng điền đầy đủ thông tin bắt buộc"));
  }

  try {
    const normalizedEmail = String(email).trim().toLowerCase();
    const userService = new UserService(MongoDB.client);
    const existing = await userService.findByEmail(normalizedEmail);

    if (existing) {
      return next(new ApiError(400, "Email người dùng đã tồn tại"));
    }

    const hashedPassword = await bcrypt.hash(mat_khau, 10);

    // Chỉ admin được tạo tài khoản nhân viên/quản trị.
    // Người dùng tự đăng ký luôn được gán vai trò độc giả.
    const requestedRole = ["reader", "staff", "admin"].includes(vai_tro)
      ? vai_tro
      : "reader";
    const finalRole = req.role === "admin" ? requestedRole : "reader";

    const newUser = {
      ho_ten,
      so_dien_thoai,
      dia_chi,
      email: normalizedEmail,
      mat_khau: hashedPassword,
      trang_thai,
      vai_tro: finalRole,
      chuc_vu: req.body.chuc_vu || null,
      phai: phai || null, // <── thêm
      ngaysinh: ngaysinh ? new Date(ngaysinh) : null, // <── thêm
    };

    const result = await userService.create(newUser);

    return res.status(201).json({
      message: "Đăng ký người dùng thành công",
      user: result.value,
    });
  } catch (error) {
    return next(new ApiError(500, "Đã xảy ra lỗi khi đăng ký người dùng"));
  }
};

exports.login = async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new ApiError(400, "Email và mật khẩu là bắt buộc"));
  }

  try {
    const userService = new UserService(MongoDB.client);
    const user = await userService.findByEmail(email);

    if (!user) {
      return next(new ApiError(404, "Không tìm thấy người dùng"));
    }
    const isMatch = await bcrypt.compare(password, user.mat_khau);

    if (!isMatch) {
      return next(new ApiError(401, "Mật khẩu không đúng"));
    }

    if (user.trang_thai !== "active") {
      return next(new ApiError(401, "Tài khoản của bạn đang bị khóa!!!"));
    }

    const token = jwt.sign({ id: user._id, role: user.vai_tro }, JWT_SECRET, {
      expiresIn: "1d",
    });

    return res.send({
      token,
      user: {
        id: user._id,
        name: user.ho_ten,
        email: user.email,
        role: user.vai_tro,
        anh_dai_dien: user.anh_dai_dien || null,
        phai: user.phai || null, // <── thêm
        ngaysinh: user.ngaysinh || null, // <── thêm
      },
    });
  } catch (error) {
    return next(new ApiError(500, "Đã xảy ra lỗi khi đăng nhập"));
  }
};

// Cập nhật thông tin người dùng
exports.update = async (req, res, next) => {
  try {
    const userService = new UserService(MongoDB.client);
    const currentUser = await userService.findById(req.params.id);
    if (!currentUser) {
      return next(new ApiError(404, "User not found"));
    }
    // 2. Nếu email được cập nhật và khác với email hiện tại, kiểm tra xem đã tồn tại chưa
    if (req.body.email && req.body.email !== currentUser.email) {
      const emailExists = await userService.findByEmail(req.body.email);
      if (emailExists) {
        return next(
          new ApiError(400, "Email đã được sử dụng bởi người dùng khác")
        );
      }
    }
    const updateData = { ...req.body };

    // Người dùng/nhân viên không được tự đổi vai trò/trạng thái tài khoản
    if (req.role !== "admin") {
      delete updateData.vai_tro;
      delete updateData.trang_thai;
      delete updateData.mat_khau;
    }

    const updated = await userService.update(req.params.id, updateData);

    if (!updated) {
      return next(new ApiError(404, "User not found"));
    }

    return res.send({
      message: "User updated successfully",
      data: sanitizeUser(updated),
    });
  } catch (error) {
    console.error("Update error:", error);
    return next(new ApiError(500, "An error occurred while updating the user"));
  }
};

// Kích hoạt / tạm ngừng tài khoản độc giả (admin & staff) và nhân viên (chỉ admin)
exports.updateStatus = async (req, res, next) => {
  try {
    const { trang_thai } = req.body;

    if (!["active", "inactive"].includes(trang_thai)) {
      return next(new ApiError(400, "Trạng thái tài khoản không hợp lệ"));
    }

    const userService = new UserService(MongoDB.client);
    const currentUser = await userService.findById(req.params.id);

    if (!currentUser) {
      return next(new ApiError(404, "Không tìm thấy người dùng"));
    }

    if (currentUser.vai_tro === "admin") {
      return next(
        new ApiError(
          403,
          "Không thể thay đổi trạng thái tài khoản quản trị viên"
        )
      );
    }

    // Nhân viên chỉ được thay đổi trạng thái độc giả;
    // riêng admin được phép tạm ngừng/kích hoạt tài khoản nhân viên.
    if (currentUser.vai_tro === "staff" && req.role !== "admin") {
      return next(
        new ApiError(
          403,
          "Chỉ quản trị viên mới có quyền thay đổi trạng thái tài khoản nhân viên"
        )
      );
    }

    const updated = await userService.update(req.params.id, { trang_thai });

    const targetLabel =
      currentUser.vai_tro === "staff" ? "nhân viên" : "độc giả";

    return res.send({
      message:
        trang_thai === "active"
          ? `Đã kích hoạt tài khoản ${targetLabel}`
          : `Đã tạm ngừng tài khoản ${targetLabel}`,
      data: sanitizeUser(updated),
    });
  } catch (error) {
    console.error("Update status error:", error);
    return next(
      new ApiError(500, "Không thể cập nhật trạng thái tài khoản")
    );
  }
};

exports.getProfile = async (req, res, next) => {
  try {
    const userService = new UserService(MongoDB.client);

    const user = await userService.findById(req.id);

    if (!user) {
      return next(new ApiError(404, "User not found"));
    }

    return res.send(sanitizeUser(user));
  } catch (error) {
    console.error("Find by ID error:", error);
    return next(
      new ApiError(500, "An error occurred while retrieving the user")
    );
  }
};

exports.getById = async (req, res, next) => {
  try {
    const userService = new UserService(MongoDB.client);
    const user = await userService.findById(req.params.id);

    if (!user) {
      return next(new ApiError(404, "User not found"));
    }

    return res.send(sanitizeUser(user));
  } catch (error) {
    console.error("Find by ID error:", error);
    return next(
      new ApiError(500, "An error occurred while retrieving the user")
    );
  }
};

exports.deleteById = async (req, res, next) => {
  try {
    const userService = new UserService(MongoDB.client);
    const id = req.params.id;

    const user = await userService.findById(id);
    if (!user) {
      return next(new ApiError(404, "User không tồn tại"));
    }

    await userService.delete(id); // đổi tên cho rõ nghĩa
    return res.status(200).json({
      message: "Xoá người dùng thành công",
    });
  } catch (error) {
    console.error("Lỗi xoá user:", error);
    return next(new ApiError(500, "Lỗi khi xoá user"));
  }
};

exports.getAllUser = async (req, res, next) => {
  try {
    const userService = new UserService(MongoDB.client);
    const userList = await userService.findAll();

    // Nhân viên chỉ được xem danh sách độc giả, không xem tài khoản nhân viên/quản trị
    const visibleUsers =
      req.role === "staff"
        ? userList.filter((user) => user.vai_tro === "reader")
        : userList;

    return res.send(visibleUsers.map(sanitizeUser));
  } catch (error) {
    console.error("Get all user error:", error);
    return next(
      new ApiError(500, "An error occurred while retrieving user list")
    );
  }
};

exports.getOverview = async (req, res, next) => {
  try {
    const dashboardService = new UserService(MongoDB.client); // tuỳ bạn đặt tên
    const overview = await dashboardService.overview();
    res.send(overview);
  } catch (error) {
    next(new ApiError(500, "An error occurred while getting overview"));
  }
};
