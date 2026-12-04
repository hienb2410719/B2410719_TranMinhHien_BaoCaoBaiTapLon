const { ObjectId } = require("mongodb");
const MongoDB = require("../utils/mongodb.util");

const STAFF_ROLES = ["admin", "staff"];

const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

class UserService {
  constructor(client) {
    // Độc giả nằm ở collection nguoidung
    this.User = client.db().collection("nguoidung");
    // Nhân viên và quản trị viên nằm ở collection nhanvien
    this.Staff = client.db().collection("nhanvien");
    this.Book = client.db().collection("sach");
    this.Borrow = client.db().collection("theodoimuonsach");
  }

  collectionForRole(role) {
    return STAFF_ROLES.includes(role) ? this.Staff : this.User;
  }

  // Tìm document kèm collection để biết cần cập nhật/xóa ở đâu
  async findDocument(id) {
    if (!ObjectId.isValid(id)) return null;
    const _id = new ObjectId(id);

    const staff = await this.Staff.findOne({ _id });
    if (staff) {
      return { doc: staff, collection: this.Staff, isStaff: true };
    }

    const reader = await this.User.findOne({ _id });
    if (reader) {
      return { doc: reader, collection: this.User, isStaff: false };
    }

    return null;
  }

  extractUserData(payload) {
    const user = {
      ho_ten: payload.ho_ten,
      email: payload.email
        ? String(payload.email).trim().toLowerCase()
        : payload.email,
      so_dien_thoai: payload.so_dien_thoai,
      mat_khau: payload.mat_khau,
      dia_chi: payload.dia_chi,
      vai_tro: payload.vai_tro ?? "reader",
      chuc_vu: payload.chuc_vu || null,
      trang_thai: payload.trang_thai ?? "active",
      ngay_tao: new Date(),
      anh_dai_dien: payload.avatar || null,

      // ➤ THÊM 2 TRƯỜNG MỚI
      phai: payload.phai || null,
      ngaysinh: payload.ngaysinh ? new Date(payload.ngaysinh) : null,
    };

    Object.keys(user).forEach(
      (key) => user[key] === undefined && delete user[key]
    );

    return user;
  }

  async create(payload) {
    const user = this.extractUserData(payload);
    user.ngay_tao = new Date();

    // Tài khoản nhân viên/quản trị vào bảng nhanvien, độc giả vào nguoidung
    const collection = this.collectionForRole(user.vai_tro);
    const result = await collection.insertOne(user);
    return { value: { _id: result.insertedId, ...user } };
  }

  async find(filter) {
    const cursor = await this.User.find(filter);
    return await cursor.toArray();
  }

  async findByName(name) {
    return await this.find({
      ho_ten: { $regex: new RegExp(name, "i") },
    });
  }

  async findById(id) {
    const found = await this.findDocument(id);
    return found ? found.doc : null;
  }

  async update(id, payload) {
    const found = await this.findDocument(id);
    if (!found) return null;

    const updateData = {};
    if (payload.ho_ten) updateData.ho_ten = payload.ho_ten;
    if (payload.email)
      updateData.email = String(payload.email).trim().toLowerCase();
    if (payload.so_dien_thoai) updateData.so_dien_thoai = payload.so_dien_thoai;
    if (payload.dia_chi) updateData.dia_chi = payload.dia_chi;
    if (payload.trang_thai) updateData.trang_thai = payload.trang_thai;
    if (payload.vai_tro) updateData.vai_tro = payload.vai_tro;
    if (payload.chuc_vu !== undefined) updateData.chuc_vu = payload.chuc_vu;
    if (payload.anh_dai_dien !== undefined)
      updateData.anh_dai_dien = payload.anh_dai_dien;
    // Hỗ trợ client gửi trường "avatar" (trang hồ sơ độc giả)
    if (payload.avatar !== undefined)
      updateData.anh_dai_dien = payload.avatar;

    // 2 trường mới
    if (payload.phai !== undefined) updateData.phai = payload.phai;
    if (payload.ngaysinh !== undefined)
      updateData.ngaysinh = payload.ngaysinh
        ? new Date(payload.ngaysinh)
        : null;

    // Nếu đổi vai trò giữa độc giả <-> nhân viên thì chuyển document
    // sang đúng collection tương ứng.
    if (updateData.vai_tro) {
      const shouldBeStaff = STAFF_ROLES.includes(updateData.vai_tro);
      if (shouldBeStaff !== found.isStaff) {
        const target = this.collectionForRole(updateData.vai_tro);
        const movedDoc = { ...found.doc, ...updateData };
        await target.replaceOne({ _id: found.doc._id }, movedDoc, {
          upsert: true,
        });
        await found.collection.deleteOne({ _id: found.doc._id });
        return await target.findOne({ _id: found.doc._id });
      }
    }

    return await found.collection.findOneAndUpdate(
      { _id: found.doc._id },
      { $set: updateData },
      { returnDocument: "after" }
    );
  }

  async delete(id) {
    const found = await this.findDocument(id);
    if (!found) return null;
    return await found.collection.findOneAndDelete({ _id: found.doc._id });
  }

  async deleteAll() {
    const result = await this.User.deleteMany({});
    return result.deletedCount;
  }

  async findByEmail(email) {
    if (!email) return null;

    // So khớp không phân biệt hoa/thường để tài khoản cũ (email viết hoa)
    // vẫn đăng nhập được.
    const filter = {
      email: {
        $regex: `^${escapeRegex(String(email).trim())}$`,
        $options: "i",
      },
    };

    // Ưu tiên bảng nhân viên/quản trị, sau đó tới độc giả
    const staff = await this.Staff.findOne(filter);
    if (staff) return staff;

    return await this.User.findOne(filter);
  }

  async findAll() {
    try {
      const [readers, staff] = await Promise.all([
        this.User.find({}).toArray(),
        this.Staff.find({}).toArray(),
      ]);
      return [...readers, ...staff];
    } catch (error) {
      console.error("Error in findAll:", error);
      throw error;
    }
  }

  async overview() {
    try {
      // Tính ngày bắt đầu và kết thúc cho thống kê 7 ngày gần đây (không tính hôm nay)
      const today = new Date();
      const startDate = new Date(today);
      startDate.setDate(startDate.getDate() - 6); // 7 ngày trước
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(today);
      //endDate.setDate(endDate.getDate() - 1); // hôm qua
      endDate.setHours(23, 59, 59, 999);
      // Tính tổng tiền phạt bằng aggregate + toArray()
      const totalFinesResult = await this.Borrow.aggregate([
        {
          $group: {
            _id: null,
            totalFine: { $sum: "$tien_phat" },
          },
        },
      ]).toArray();
      // Thực hiện các tác vụ còn lại song song
      const [
        totalReaders,
        totalBooks,
        totalBorrows,
        recentUsers,
        recentBooks,
        borrowStatsLast7Days,
      ] = await Promise.all([
        this.User.countDocuments({ vai_tro: "reader" }), // Tổng số độc giả
        this.Book.countDocuments(), // Tổng số sách
        this.Borrow.countDocuments(), // Tổng số đơn mượn
        this.User.find({ vai_tro: "reader" }) // 5 người dùng gần đây
          .sort({ ngay_tao: -1 })
          .limit(5)
          .toArray(),
        this.Book.aggregate([
          // Lấy 5 sách mới và join thêm tên tác giả, thể loại
          { $sort: { ngay_tao: -1 } },
          { $limit: 5 },
          {
            $lookup: {
              from: "tacgia",
              localField: "ma_tac_gia",
              foreignField: "_id",
              as: "author",
            },
          },
          {
            $unwind: {
              path: "$author",
              preserveNullAndEmptyArrays: true,
            },
          },
          {
            $lookup: {
              from: "theloai",
              localField: "ma_the_loai",
              foreignField: "_id",
              as: "category",
            },
          },
          {
            $unwind: {
              path: "$category",
              preserveNullAndEmptyArrays: true,
            },
          },
          {
            $project: {
              ten_sach: 1,
              ngay_tao: 1,
              "author.ho_ten": 1,
              "category.ten_the_loai": 1,
            },
          },
        ]).toArray(),
        this.Borrow.aggregate([
          {
            $match: {
              ngay_muon: {
                $gte: startDate,
                $lte: endDate,
              },
            },
          },
          {
            $project: {
              ngay_muon: {
                $dateToString: { format: "%Y-%m-%d", date: "$ngay_muon" },
              },
            },
          },
          {
            $group: {
              _id: "$ngay_muon",
              count: { $sum: 1 },
            },
          },
          {
            $sort: { _id: 1 },
          },
        ]).toArray(),
      ]);
      return {
        totalReaders,
        totalBooks,
        totalBorrows,
        totalFines: totalFinesResult[0]?.totalFine || 0,
        recentUsers,
        recentBooks,
        borrowStatsLast7Days,
      };
    } catch (error) {
      console.error("Error in overview:", error);
      throw error;
    }
  }
}

module.exports = UserService;
