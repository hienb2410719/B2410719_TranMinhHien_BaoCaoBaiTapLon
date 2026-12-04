// app/services/dashboard.service.js

class DashboardService {
  constructor(client) {
    this.User = client.db().collection("nguoidung");
    this.Book = client.db().collection("sach");
    this.Borrow = client.db().collection("theodoimuonsach");
    this.Author = client.db().collection("tacgia");
    this.Category = client.db().collection("theloai");
    this.Comment = client.db().collection("danhgia");
    this.Penalty = client.db().collection("phieuphat");
  }

  async getOverview() {
    // 1. Số liệu tổng quan
    const totalReaders = await this.User.countDocuments({ vai_tro: "reader" });
    const totalBooks = await this.Book.countDocuments();
    const totalBorrows = await this.Borrow.countDocuments();

    // 2. Độc giả mới
    const recentUsers = await this.User.find({ vai_tro: "reader" })
      .sort({ ngay_tao: -1 })
      .limit(5)
      .toArray();

    // 3. Top sách có đánh giá cao nhất
    const topBooks = await this.Comment.aggregate([
      {
        $group: {
          _id: "$ma_sach",
          avgRating: { $avg: "$ti_le" },
          totalReviews: { $sum: 1 },
        },
      },
      { $sort: { avgRating: -1, totalReviews: -1 } },
      { $limit: 5 },
      {
        $addFields: { bookIdObj: { $toObjectId: "$_id" } },
      },
      {
        $lookup: {
          from: "sach",
          localField: "bookIdObj",
          foreignField: "_id",
          as: "bookInfo",
        },
      },
      { $unwind: "$bookInfo" },
      {
        $addFields: { authorIdObj: { $toObjectId: "$bookInfo.ma_tac_gia" } },
      },
      {
        $lookup: {
          from: "tacgia",
          localField: "authorIdObj",
          foreignField: "_id",
          as: "authorInfo",
        },
      },
      { $unwind: { path: "$authorInfo", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          ten_sach: "$bookInfo.ten_sach",
          anh_bia: "$bookInfo.anh_bia",
          avgRating: 1,
          totalReviews: 1,
          ten_tac_gia: "$authorInfo.ho_ten",
        },
      },
    ]).toArray();

    // 4. Thống kê phiếu phạt
    const [penaltyStats, recentPenalties] = await Promise.all([
      this.Penalty.aggregate([
        {
          $group: {
            _id: "$trang_thai",
            count: { $sum: 1 },
            amount: { $sum: "$so_tien" },
          },
        },
      ]).toArray(),
      this.Penalty.aggregate([
        { $match: { trang_thai: { $ne: "huy" } } },
        { $sort: { ngay_lap: -1 } },
        { $limit: 5 },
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
            ten_sach: 1,
            ly_do: 1,
            so_tien: 1,
            ngay_lap: 1,
            trang_thai: 1,
            "docgia.ho_ten": 1,
            "docgia.email": 1,
          },
        },
      ]).toArray(),
    ]);

    const fineSummary = {
      totalFines: 0,
      totalPenalties: 0,
      paidFines: 0,
      paidPenalties: 0,
      unpaidFines: 0,
      unpaidPenalties: 0,
      cancelledPenalties: 0,
    };

    for (const row of penaltyStats) {
      if (row._id === "huy") {
        fineSummary.cancelledPenalties += row.count || 0;
        continue;
      }

      fineSummary.totalFines += row.amount || 0;
      fineSummary.totalPenalties += row.count || 0;

      if (row._id === "da_thanh_toan") {
        fineSummary.paidFines += row.amount || 0;
        fineSummary.paidPenalties += row.count || 0;
      } else if (row._id === "chua_thanh_toan") {
        fineSummary.unpaidFines += row.amount || 0;
        fineSummary.unpaidPenalties += row.count || 0;
      }
    }

    // 5. Biểu đồ mượn sách 7 ngày gần nhất
    const borrowStatsLast7Days = await this.Borrow.aggregate([
      {
        $addFields: {
          ngay_thong_ke: {
            $convert: {
              input: {
                $ifNull: [
                  "$ngay_duyet",
                  { $ifNull: ["$ngay_tao", "$ngay_muon"] },
                ],
              },
              to: "date",
              onError: null,
              onNull: null,
            },
          },
        },
      },
      { $match: { ngay_thong_ke: { $ne: null } } },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$ngay_thong_ke",
              timezone: "+07:00",
            },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]).toArray();

    return {
      totalReaders,
      totalBooks,
      totalBorrows,
      ...fineSummary,
      recentUsers,
      recentPenalties,
      topBooks,
      borrowStatsLast7Days,
    };
  }
}

module.exports = DashboardService;
