const BookService = require("../services/book.service");
const MongoDB = require("../utils/mongodb.util");
const ApiError = require("../api-error");

// Chỉ admin mới được xem đơn giá sách
const hidePriceForReader = (book, role) => {
  if (!book || role === "admin") return book;
  const { don_gia, ...rest } = book;
  return rest;
};

const hidePriceListForReader = (books, role) => {
  if (role === "admin") return books;
  return books.map((book) => hidePriceForReader(book, role));
};

exports.create = async (req, res, next) => {
  try {
    const bookService = new BookService(MongoDB.client);
    const payload = { ...req.body, ngay_tao: new Date() };
    const document = await bookService.create(payload);
    return res.send(document);
  } catch (error) {
    return next(new ApiError(500, "Không thể tạo sách"));
  }
};

exports.findAll = async (req, res, next) => {
  let documents = [];

  try {
    const bookService = new BookService(MongoDB.client);
    const { title } = req.query;
    const categoryId = req.query.category;
    if (title) {
      documents = await bookService.findByTitle(title);
    } else {
      documents = await bookService.findAll(categoryId);
    }
  } catch (error) {
    return next(new ApiError(500, "Lỗi khi lấy danh sách sách"));
  }

  return res.send(hidePriceListForReader(documents, req.role));
};

exports.findOne = async (req, res, next) => {
  try {
    const bookService = new BookService(MongoDB.client);
    const document = await bookService.findById(req.params.id);

    if (!document) {
      return next(new ApiError(404, "Không tìm thấy sách"));
    }

    return res.send(hidePriceForReader(document, req.role));
  } catch (error) {
    return next(
      new ApiError(500, `Lỗi khi truy xuất sách id=${req.params.id}`)
    );
  }
};

exports.update = async (req, res, next) => {
  try {
    const bookService = new BookService(MongoDB.client);
    const document = await bookService.update(req.params.id, req.body);

    if (!document) {
      return next(new ApiError(404, "Không tìm thấy sách để cập nhật"));
    }

    return res.send({ message: "Cập nhật sách thành công", document });
  } catch (error) {
    return next(new ApiError(500, `Lỗi khi cập nhật sách id=${req.params.id}`));
  }
};

exports.delete = async (req, res, next) => {
  try {
    const bookService = new BookService(MongoDB.client);
    const document = await bookService.delete(req.params.id);

    if (!document) {
      return next(new ApiError(404, "Không tìm thấy sách để xoá"));
    }

    return res.send({ message: "Xoá sách thành công" });
  } catch (error) {
    return next(new ApiError(500, error.message || "Có lỗi khi xóa sách"));
  }
};

exports.deleteAll = async (req, res, next) => {
  try {
    const bookService = new BookService(MongoDB.client);
    const deletedCount = await bookService.deleteAll();

    return res.send({
      message: `${deletedCount} sách đã được xoá`,
    });
  } catch (error) {
    return next(new ApiError(500, "Lỗi khi xoá toàn bộ sách"));
  }
};

exports.findWithDetails = async (req, res, next) => {
  try {
    const bookService = new BookService(MongoDB.client);
    const books = await bookService.findWithDetails();
    return res.send(hidePriceListForReader(books, req.role));
  } catch (error) {
    return next(new ApiError(500, "Lỗi khi lấy danh sách sách chi tiết"));
  }
};

exports.findFeatured = async (req, res, next) => {
  try {
    const bookService = new BookService(MongoDB.client);
    const books = await bookService.findFeatured(req.query.limit);
    return res.send(hidePriceListForReader(books, req.role));
  } catch (error) {
    return next(new ApiError(500, "Lỗi khi lấy danh sách sách nổi bật"));
  }
};
