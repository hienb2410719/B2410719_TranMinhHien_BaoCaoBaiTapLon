const PenaltyService = require("../services/penalty.service");
const MongoDB = require("../utils/mongodb.util");
const ApiError = require("../api-error");

const getService = () => new PenaltyService(MongoDB.client);

exports.create = async (req, res, next) => {
  try {
    const document = await getService().create(req.body, {
      id: req.id,
      role: req.role,
    });
    return res.status(201).json(document);
  } catch (error) {
    return next(
      new ApiError(400, error.message || "Không thể lập phiếu phạt")
    );
  }
};

exports.findAll = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.trang_thai) filter.trang_thai = req.query.trang_thai;
    if (req.query.ma_doc_gia) filter.ma_doc_gia = String(req.query.ma_doc_gia);

    const documents = await getService().findWithDetails(filter);
    return res.send(documents);
  } catch (error) {
    return next(new ApiError(500, "Lỗi khi lấy danh sách phiếu phạt"));
  }
};

exports.findOne = async (req, res, next) => {
  try {
    const document = await getService().findById(req.params.id);
    if (!document) {
      return next(new ApiError(404, "Không tìm thấy phiếu phạt"));
    }
    return res.send(document);
  } catch (error) {
    return next(new ApiError(500, "Lỗi khi tìm phiếu phạt"));
  }
};

exports.update = async (req, res, next) => {
  try {
    const document = await getService().update(req.params.id, req.body);
    if (!document) {
      return next(new ApiError(404, "Không tìm thấy phiếu phạt"));
    }
    return res.send(document);
  } catch (error) {
    return next(
      new ApiError(400, error.message || "Lỗi khi cập nhật phiếu phạt")
    );
  }
};

exports.delete = async (req, res, next) => {
  try {
    const document = await getService().delete(req.params.id);
    if (!document) {
      return next(new ApiError(404, "Không tìm thấy phiếu phạt"));
    }
    return res.send({ message: "Đã xóa phiếu phạt thành công" });
  } catch (error) {
    return next(new ApiError(500, "Lỗi khi xóa phiếu phạt"));
  }
};

exports.overview = async (req, res, next) => {
  try {
    const data = await getService().overview();
    return res.send(data);
  } catch (error) {
    return next(new ApiError(500, "Lỗi khi thống kê phiếu phạt"));
  }
};
