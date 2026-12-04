const { ObjectId } = require("mongodb");

const REASONS = ["qua_han", "mat_sach", "hu_hong", "khac"];
const STATUSES = ["chua_thanh_toan", "da_thanh_toan", "huy"];

class PenaltyService {
  constructor(client) {
    this.Penalty = client.db().collection("phieuphat");
    this.User = client.db().collection("nguoidung");
    this.Staff = client.db().collection("nhanvien");
    this.Borrow = client.db().collection("theodoimuonsach");
    this.Book = client.db().collection("sach");
  }

  async generateCode() {
    const prefix = `PP-${new Date().getFullYear()}-`;
    const last = await this.Penalty.find({
      ma_phieu: { $regex: `^${prefix}` },
    })
      .sort({ ma_phieu: -1 })
      .limit(1)
      .toArray();

    let next = 1;
    if (last[0]?.ma_phieu) {
      const value = parseInt(last[0].ma_phieu.split("-").pop(), 10);
      if (!Number.isNaN(value)) next = value + 1;
    }

    return prefix + String(next).padStart(4, "0");
  }

  extractPenaltyData(payload) {
    const penalty = {
      ma_doc_gia: payload.ma_doc_gia ? String(payload.ma_doc_gia) : null,
      ma_phieu_muon: payload.ma_phieu_muon
        ? String(payload.ma_phieu_muon)
        : null,
      ma_sach: null,
      ten_sach: null,
      ly_do: payload.ly_do,
      so_tien: Number(payload.so_tien) || 0,
      han_thanh_toan: payload.han_thanh_toan
        ? new Date(payload.han_thanh_toan)
        : null,
      ghi_chu: payload.ghi_chu ? String(payload.ghi_chu).trim() : "",
    };

    Object.keys(penalty).forEach(
      (key) => penalty[key] === undefined && delete penalty[key]
    );

    return penalty;
  }

  async create(payload, creator = {}) {
    const penalty = this.extractPenaltyData(payload);

    if (!penalty.ma_doc_gia || !ObjectId.isValid(penalty.ma_doc_gia)) {
      throw new Error("Độc giả không hợp lệ");
    }

    const reader = await this.User.findOne({
      _id: new ObjectId(penalty.ma_doc_gia),
    });
    if (!reader) throw new Error("Không tìm thấy độc giả");

    if (!REASONS.includes(penalty.ly_do)) {
      throw new Error("Lý do phạt không hợp lệ");
    }

    if (!penalty.so_tien || penalty.so_tien <= 0) {
      throw new Error("Số tiền phạt phải lớn hơn 0");
    }

    // Nếu phiếu phạt gắn với một phiếu mượn, lưu kèm thông tin sách
    if (penalty.ma_phieu_muon) {
      if (!ObjectId.isValid(penalty.ma_phieu_muon)) {
        throw new Error("Phiếu mượn không hợp lệ");
      }

      const borrow = await this.Borrow.findOne({
        _id: new ObjectId(penalty.ma_phieu_muon),
      });
      if (!borrow) throw new Error("Không tìm thấy phiếu mượn");

      if (String(borrow.ma_doc_gia) !== String(penalty.ma_doc_gia)) {
        throw new Error("Phiếu mượn không thuộc độc giả đã chọn");
      }

      penalty.ma_sach = borrow.ma_sach ? String(borrow.ma_sach) : null;

      if (penalty.ma_sach && ObjectId.isValid(penalty.ma_sach)) {
        const book = await this.Book.findOne({
          _id: new ObjectId(penalty.ma_sach),
        });
        penalty.ten_sach = book?.ten_sach || null;
      }
    }

    // Lưu thông tin người lập (nhân viên hoặc quản trị viên)
    let staff = null;
    if (creator.id && ObjectId.isValid(creator.id)) {
      staff = await this.Staff.findOne({ _id: new ObjectId(creator.id) });
    }

    penalty.ma_phieu = await this.generateCode();
    penalty.ngay_lap = new Date();
    penalty.trang_thai = "chua_thanh_toan";
    penalty.ngay_thanh_toan = null;
    penalty.nguoi_lap = {
      ma_nguoi_lap: creator.id ? String(creator.id) : null,
      ten_nguoi_lap:
        staff?.ho_ten ||
        (creator.role === "admin" ? "Quản trị viên" : "Nhân viên thư viện"),
      vai_tro: creator.role || "staff",
    };

    const result = await this.Penalty.insertOne(penalty);
    return { _id: result.insertedId, ...penalty };
  }

  async findWithDetails(filter = {}) {
    const pipeline = [
      { $match: filter },
      {
        $addFields: {
          docgiaId: {
            $convert: {
              input: "$ma_doc_gia",
              to: "objectId",
              onError: null,
              onNull: null,
            },
          },
        },
      },
      {
        $lookup: {
          from: "nguoidung",
          localField: "docgiaId",
          foreignField: "_id",
          as: "docgia",
        },
      },
      {
        $unwind: {
          path: "$docgia",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          ma_phieu: 1,
          ma_doc_gia: 1,
          ma_phieu_muon: 1,
          ma_sach: 1,
          ten_sach: 1,
          ly_do: 1,
          so_tien: 1,
          ngay_lap: 1,
          han_thanh_toan: 1,
          trang_thai: 1,
          ghi_chu: 1,
          ngay_thanh_toan: 1,
          nguoi_lap: 1,
          "docgia._id": 1,
          "docgia.ho_ten": 1,
          "docgia.email": 1,
          "docgia.so_dien_thoai": 1,
        },
      },
      { $sort: { ngay_lap: -1 } },
    ];

    return await this.Penalty.aggregate(pipeline).toArray();
  }

  async findById(id) {
    if (!ObjectId.isValid(id)) return null;
    return await this.Penalty.findOne({ _id: new ObjectId(id) });
  }

  async update(id, payload) {
    if (!ObjectId.isValid(id)) return null;

    const updateData = {};

    if (payload.trang_thai !== undefined) {
      if (!STATUSES.includes(payload.trang_thai)) {
        throw new Error("Trạng thái phiếu phạt không hợp lệ");
      }
      updateData.trang_thai = payload.trang_thai;
      updateData.ngay_thanh_toan =
        payload.trang_thai === "da_thanh_toan" ? new Date() : null;
    }

    if (payload.ghi_chu !== undefined) {
      updateData.ghi_chu = String(payload.ghi_chu).trim();
    }

    if (Object.keys(updateData).length === 0) {
      throw new Error("Không có dữ liệu cần cập nhật");
    }

    return await this.Penalty.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: updateData },
      { returnDocument: "after" }
    );
  }

  async delete(id) {
    if (!ObjectId.isValid(id)) return null;
    return await this.Penalty.findOneAndDelete({ _id: new ObjectId(id) });
  }

  async overview() {
    const [total, unpaid] = await Promise.all([
      this.Penalty.countDocuments({}),
      this.Penalty.aggregate([
        { $match: { trang_thai: "chua_thanh_toan" } },
        {
          $group: {
            _id: null,
            count: { $sum: 1 },
            amount: { $sum: "$so_tien" },
          },
        },
      ]).toArray(),
    ]);

    return {
      total,
      unpaidCount: unpaid[0]?.count || 0,
      unpaidAmount: unpaid[0]?.amount || 0,
    };
  }
}

module.exports = PenaltyService;
