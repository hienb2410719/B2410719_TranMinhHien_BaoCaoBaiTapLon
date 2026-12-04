<template>
  <v-container fluid class="dashboard-page">
    <header class="dash-head">
      <div class="dash-head__main">
        <p class="eyebrow">Bảng điều khiển thư viện</p>
        <h1>Tổng quan hoạt động</h1>
      </div>

      <div class="dash-actions">
        <v-btn
          variant="outlined"
          color="primary"
          prepend-icon="mdi-receipt-text-outline"
          @click="$router.push('/admin/penalties')"
        >
          Phiếu phạt
        </v-btn>
        <v-btn
          variant="outlined"
          color="primary"
          prepend-icon="mdi-clipboard-text-clock-outline"
          @click="$router.push('/admin/borrows')"
        >
          Mượn sách
        </v-btn>
        <v-btn
          color="primary"
          variant="flat"
          prepend-icon="mdi-refresh"
          :loading="loading"
          @click="fetchDashboardData"
        >
          Làm mới
        </v-btn>
      </div>
    </header>

    <section class="stat-grid">
      <article
        v-for="card in statCards"
        :key="card.label"
        class="stat-tile"
        :class="`tone-${card.tone}`"
      >
        <div class="stat-tile__icon">
          <v-icon size="22">{{ card.icon }}</v-icon>
        </div>
        <div class="stat-tile__body">
          <p class="stat-tile__label">{{ card.label }}</p>
          <p class="stat-tile__value">{{ card.value }}</p>
          <p class="stat-tile__hint">{{ card.hint }}</p>
        </div>
      </article>
    </section>

    <v-row class="dash-row">
      <v-col cols="12">
        <article class="panel">
          <div class="panel-head">
            <h3 class="panel-title">Xu hướng mượn sách</h3>
          </div>

          <div class="panel-chart panel-chart--trend">
            <BorrowChart v-if="chartData" :chart-data="chartData" />
          </div>

          <div class="trend-legend">
            <span
              v-for="item in trendLegend"
              :key="item.label"
              class="trend-legend__item"
            >
              <i class="legend-dot" :style="{ background: item.color }"></i>
              {{ item.label }}
            </span>
          </div>
        </article>
      </v-col>
    </v-row>

    <v-row class="dash-row">
      <v-col cols="12" lg="5">
        <article class="panel">
          <div class="panel-head">
            <h3 class="panel-title">Tỷ lệ trạng thái</h3>
          </div>

          <div class="status-body">
            <div class="status-chart">
              <BorrowStatusChart
                v-if="pieChartData"
                :chart-data="pieChartData"
              />
              <div v-if="pieChartData" class="donut-center">
                <span class="donut-total">{{ pieTotal }}</span>
                <span class="donut-caption">PHIẾU MƯỢN</span>
              </div>
            </div>

            <div class="status-legend">
              <div
                v-for="item in statusLegend"
                :key="item.label"
                class="status-legend__row"
              >
                <span class="status-legend__label">
                  <i
                    class="legend-dot"
                    :style="{ background: item.color }"
                  ></i>
                  {{ item.label }}
                </span>
                <span class="status-legend__value">{{ item.value }}</span>
              </div>
            </div>
          </div>
        </article>
      </v-col>

      <v-col cols="12" lg="7">
        <article class="panel">
          <div class="panel-head panel-head--split">
            <div>
              <h3 class="panel-title">Top sách được yêu thích</h3>
            </div>
            <v-icon color="#b1803f" size="22">mdi-star-four-points-outline</v-icon>
          </div>

          <div v-if="dashboardData.topBooks.length" class="top-books">
            <div
              v-for="(book, index) in dashboardData.topBooks"
              :key="index"
              class="top-book"
            >
              <span class="top-book__rank" :class="{ top: index < 3 }">
                {{ index + 1 }}
              </span>
              <div class="top-book__body">
                <div class="top-book__title">{{ book.ten_sach }}</div>
                <div class="top-book__author">
                  {{ book.ten_tac_gia || "Chưa rõ tác giả" }}
                </div>
                <div class="rating-bar">
                  <span
                    :style="{ width: ratingPercent(book.avgRating) + '%' }"
                  ></span>
                </div>
              </div>
              <div class="top-book__score">
                <span class="score-line">
                  <v-icon size="14" color="#b1803f">mdi-star</v-icon>
                  {{ Number(book.avgRating || 0).toFixed(1) }}
                </span>
                <small>{{ book.totalReviews }} đánh giá</small>
              </div>
            </div>
          </div>
          <p v-else class="empty-mini">Chưa có đánh giá nào.</p>
        </article>
      </v-col>
    </v-row>

    <v-row class="dash-row">
      <v-col cols="12" lg="6">
        <article class="panel">
          <div class="panel-head panel-head--split">
            <div>
              <h3 class="panel-title">Độc giả mới</h3>
              <p class="panel-sub">5 tài khoản đăng ký gần đây</p>
            </div>
            <span class="panel-badge">{{ dashboardData.recentUsers.length }}</span>
          </div>

          <div v-if="dashboardData.recentUsers.length" class="mini-list">
            <div
              v-for="reader in dashboardData.recentUsers"
              :key="reader._id"
              class="mini-row"
            >
              <div class="user-cell">
                <span class="user-avatar">{{ initial(reader.ho_ten) }}</span>
                <div class="mini-main">
                  <div class="mini-title">{{ reader.ho_ten }}</div>
                  <div class="mini-sub">{{ reader.email }}</div>
                </div>
              </div>
              <v-chip size="x-small" color="primary" variant="tonal" label>
                Mới
              </v-chip>
            </div>
          </div>
          <p v-else class="empty-mini">Chưa có độc giả mới.</p>
        </article>
      </v-col>

      <v-col cols="12" lg="6">
        <article class="panel">
          <div class="panel-head panel-head--split">
            <div>
              <h3 class="panel-title">Phiếu phạt gần đây</h3>
              <p class="panel-sub">5 phiếu phạt mới nhất</p>
            </div>
            <v-btn
              size="small"
              variant="text"
              color="primary"
              append-icon="mdi-arrow-right"
              @click="$router.push('/admin/penalties')"
            >
              Xem tất cả
            </v-btn>
          </div>

          <div v-if="dashboardData.recentPenalties.length" class="mini-list">
            <div
              v-for="penalty in dashboardData.recentPenalties"
              :key="penalty._id"
              class="mini-row"
            >
              <div class="mini-main">
                <div class="mini-title">
                  {{ penalty.docgia?.ho_ten || "Độc giả" }}
                </div>
                <div class="mini-sub">
                  {{ reasonText(penalty.ly_do) }}
                  <template v-if="penalty.ten_sach">
                    · {{ penalty.ten_sach }}
                  </template>
                </div>
              </div>
              <div class="mini-row__right">
                <span class="mini-amount">
                  {{ formatCurrency(penalty.so_tien) }}
                </span>
                <v-chip
                  size="x-small"
                  :color="penaltyStatusColor(penalty.trang_thai)"
                  variant="flat"
                  label
                >
                  {{ penaltyStatusText(penalty.trang_thai) }}
                </v-chip>
              </div>
            </div>
          </div>
          <p v-else class="empty-mini">Chưa có phiếu phạt nào.</p>
        </article>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import BorrowChart from "@/components/admin/BorrowChart.vue";
import BorrowStatusChart from "@/components/admin/BorrowStatusChart.vue";
import api from "@/services/api.service";

const emptyOverview = () => ({
  totalReaders: 0,
  totalBooks: 0,
  totalBorrows: 0,
  totalFines: 0,
  totalPenalties: 0,
  paidFines: 0,
  paidPenalties: 0,
  unpaidFines: 0,
  unpaidPenalties: 0,
  recentUsers: [],
  recentPenalties: [],
  topBooks: [],
  borrowStatsLast7Days: [],
});

export default {
  name: "AdminDashboard",
  components: {
    BorrowChart,
    BorrowStatusChart,
  },
  data() {
    return {
      loading: false,
      dashboardData: emptyOverview(),
      overdueCount: 0,
      chartData: null,
      pieChartData: null,
      pieTotal: 0,
      todayLabel: new Date().toLocaleDateString("vi-VN", {
        weekday: "long",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }),
      trendLegend: [
        { label: "Mượn nhiều", color: "#b31217" },
        { label: "Trung bình", color: "#d46a70" },
        { label: "Mượn ít", color: "#f0d7d8" },
      ],
      statusLegend: [
        { label: "Đã trả", value: 0, color: "#b31217" },
        { label: "Đang mượn", value: 0, color: "#d46a70" },
        { label: "Quá hạn", value: 0, color: "#b1803f" },
        { label: "Chờ xử lý", value: 0, color: "#d9c9bc" },
      ],
    };
  },
  computed: {
    paidPercent() {
      const total = Number(this.dashboardData.totalFines) || 0;
      if (!total) return 0;
      const paid = Number(this.dashboardData.paidFines) || 0;
      return Math.min(100, Math.round((paid / total) * 100));
    },
    statCards() {
      return [
        {
          label: "Tổng độc giả",
          value: this.formatNumber(this.dashboardData.totalReaders),
          icon: "mdi-account-group-outline",
          tone: "blue",
          hint: "Tài khoản độc giả đang hoạt động",
        },
        {
          label: "Kho sách",
          value: this.formatNumber(this.dashboardData.totalBooks),
          icon: "mdi-book-open-page-variant-outline",
          tone: "red",
          hint: "Đầu sách trong thư viện",
        },
        {
          label: "Phiếu mượn",
          value: this.formatNumber(this.dashboardData.totalBorrows),
          icon: "mdi-clipboard-text-clock-outline",
          tone: "gold",
          hint: `${this.overdueCount} phiếu đang quá hạn`,
        },
        {
          label: "Tổng tiền phạt",
          value: this.formatCurrency(this.dashboardData.totalFines),
          icon: "mdi-cash-multiple",
          tone: "rose",
          hint: `${this.dashboardData.unpaidPenalties} phiếu chưa thanh toán`,
        },
      ];
    },
  },
  created() {
    this.fetchDashboardData();
  },
  methods: {
    formatNumber(value) {
      return new Intl.NumberFormat("vi-VN").format(Number(value) || 0);
    },
    formatCurrency(value) {
      return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
        maximumFractionDigits: 0,
      }).format(Number(value) || 0);
    },
    formatDate(value) {
      if (!value) return "---";
      return new Date(value).toLocaleDateString("vi-VN");
    },
    initial(name) {
      return (name || "?").trim().charAt(0).toUpperCase();
    },
    ratingPercent(value) {
      const rating = Math.max(0, Math.min(5, Number(value) || 0));
      return (rating / 5) * 100;
    },
    reasonText(reason) {
      const map = {
        qua_han: "Quá hạn trả sách",
        mat_sach: "Làm mất sách",
        hu_hong: "Làm hư hỏng sách",
        khac: "Vi phạm khác",
      };
      return map[reason] || "Vi phạm";
    },
    penaltyStatusText(status) {
      const map = {
        chua_thanh_toan: "Chưa thu",
        da_thanh_toan: "Đã thu",
        huy: "Đã hủy",
      };
      return map[status] || status;
    },
    penaltyStatusColor(status) {
      const map = {
        chua_thanh_toan: "warning",
        da_thanh_toan: "success",
        huy: "grey",
      };
      return map[status] || "grey";
    },
    calculateDueDate(borrow) {
      if (borrow.han_tra) return borrow.han_tra;
      if (borrow.ngay_muon) {
        const borrowDate = new Date(borrow.ngay_muon);
        const dueDate = new Date(
          borrowDate.getTime() + 14 * 24 * 60 * 60 * 1000
        );
        return dueDate.toISOString();
      }
      return null;
    },
    async fetchDashboardData() {
      this.loading = true;
      try {
        const [overviewRes, borrowsRes] = await Promise.all([
          api.get("/api/dashboard/overview"),
          api.get("/api/borrows"),
        ]);

        this.dashboardData = { ...emptyOverview(), ...overviewRes.data };

        const allBorrows = borrowsRes.data || [];
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        let returnedCount = 0;
        let borrowingCount = 0;
        let overdueCount = 0;
        let pendingCount = 0;

        allBorrows.forEach((borrow) => {
          const status = borrow.trang_thai;

          if (status === "returned" || status === "da_xu_ly") {
            returnedCount++;
            return;
          }

          if (status === "pending" || status === "gap_su_co") {
            pendingCount++;
            return;
          }

          if (status === "borrowing") {
            const due = borrow.han_tra ? new Date(borrow.han_tra) : null;
            if (due) due.setHours(0, 0, 0, 0);

            if (due && due < today) {
              overdueCount++;
            } else {
              borrowingCount++;
            }
            return;
          }

          borrowingCount++;
        });

        this.overdueCount = overdueCount;

        this.pieTotal = allBorrows.length;
        this.statusLegend = [
          { label: "Đã trả", value: returnedCount, color: "#b31217" },
          { label: "Đang mượn", value: borrowingCount, color: "#d46a70" },
          { label: "Quá hạn", value: overdueCount, color: "#b1803f" },
          { label: "Chờ xử lý", value: pendingCount, color: "#d9c9bc" },
        ];

        this.pieChartData = {
          labels: this.statusLegend.map((item) => item.label),
          datasets: [
            {
              backgroundColor: this.statusLegend.map((item) => item.color),
              data: this.statusLegend.map((item) => item.value),
              hoverOffset: 4,
              borderWidth: 0,
            },
          ],
        };

        const last7Days = Array.from({ length: 7 }, (_, index) => {
          const date = new Date();
          date.setDate(today.getDate() - (6 - index));
          return date;
        });

        const formatDateKey = (date) => {
          const year = date.getFullYear();
          const month = (date.getMonth() + 1).toString().padStart(2, "0");
          const day = date.getDate().toString().padStart(2, "0");
          return `${year}-${month}-${day}`;
        };

        const formatLabel = (date) => {
          const day = date.getDate().toString().padStart(2, "0");
          const month = (date.getMonth() + 1).toString().padStart(2, "0");
          return `${day}/${month}`;
        };

        const tierKeys = {
          nhieu: "Mượn nhiều",
          trungBinh: "Trung bình",
          it: "Mượn ít",
        };
        const countMap = {
          [tierKeys.nhieu]: {},
          [tierKeys.trungBinh]: {},
          [tierKeys.it]: {},
        };

        allBorrows.forEach((borrow) => {
          if (!borrow.ngay_muon) return;
          const key = formatDateKey(new Date(borrow.ngay_muon));
          const quantity = parseInt(borrow.so_luong) || 1;
          const tier =
            quantity >= 3
              ? tierKeys.nhieu
              : quantity === 2
              ? tierKeys.trungBinh
              : tierKeys.it;
          countMap[tier][key] = (countMap[tier][key] || 0) + 1;
        });

        const labels = last7Days.map(formatLabel);
        const buildSeries = (tier) =>
          last7Days.map((date) => countMap[tier][formatDateKey(date)] || 0);

        this.chartData = {
          labels,
          datasets: [
            {
              label: tierKeys.nhieu,
              backgroundColor: "#b31217",
              borderRadius: 4,
              data: buildSeries(tierKeys.nhieu),
              barThickness: 26,
              stack: "borrow",
            },
            {
              label: tierKeys.trungBinh,
              backgroundColor: "#d46a70",
              borderRadius: 4,
              data: buildSeries(tierKeys.trungBinh),
              barThickness: 26,
              stack: "borrow",
            },
            {
              label: tierKeys.it,
              backgroundColor: "#f0d7d8",
              borderRadius: 4,
              data: buildSeries(tierKeys.it),
              barThickness: 26,
              stack: "borrow",
            },
          ],
        };
      } catch (error) {
        console.error("Lỗi dashboard:", error);
      } finally {
        this.loading = false;
      }
    },
  },
};
</script>

<style scoped>
.dashboard-page {
  min-height: 100vh;
  background: var(--ivory);
}

.dash-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 22px;
}

.dash-head h1 {
  margin: 6px 0 6px;
  font-family: var(--font-display);
  font-size: 1.7rem;
  font-weight: 700;
  color: var(--ink);
}

.dash-sub {
  margin: 0;
  color: var(--muted);
  font-size: 0.82rem;
}

.dash-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 18px;
}

.stat-tile {
  display: flex;
  gap: 14px;
  padding: 18px;
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: 16px;
  transition: transform 0.2s var(--ease), box-shadow 0.2s var(--ease);
}

.stat-tile:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-soft);
}

.stat-tile__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 46px;
  flex: 0 0 auto;
  border-radius: 13px;
}

.tone-blue .stat-tile__icon {
  background: #eef4fb;
  color: #2f5d8a;
}
.tone-red .stat-tile__icon {
  background: var(--red-soft);
  color: var(--red);
}
.tone-gold .stat-tile__icon {
  background: #fbf3e6;
  color: #a06a1f;
}
.tone-rose .stat-tile__icon {
  background: #fdeef0;
  color: #b31217;
}

.stat-tile__label {
  margin: 0 0 4px;
  color: var(--muted);
  font-size: 0.66rem;
  font-weight: 700 !important;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.stat-tile__value {
  margin: 0;
  font-family: var(--font-display);
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1.1;
  color: var(--ink);
}

.stat-tile__hint {
  margin: 5px 0 0;
  color: var(--muted);
  font-size: 0.72rem;
}

.dash-row {
  margin-top: 2px;
}

.panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 20px 22px;
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: 16px;
}

.panel-head {
  margin-bottom: 14px;
}

.panel-head--split {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.panel-title {
  margin: 0;
  font-family: var(--font-body);
  font-size: 1.02rem;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: var(--ink);
}

.panel-sub {
  margin: 4px 0 0;
  color: var(--muted);
  font-size: 0.76rem;
}

.panel-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 26px;
  height: 26px;
  padding: 0 8px;
  border-radius: 999px;
  background: var(--ivory-deep);
  color: var(--muted);
  font-size: 0.72rem;
  font-weight: 700;
}

.fines-panel {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 24px;
  overflow: hidden;
  border-radius: 18px;
  color: #fff;
  background:
    radial-gradient(circle at 88% 8%, rgba(255, 255, 255, 0.2), transparent 42%),
    linear-gradient(135deg, #8c0d12 0%, #b31217 58%, #d62828 100%);
  box-shadow: 0 30px 60px -38px rgba(140, 13, 18, 0.85);
}

.fines-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.fines-badge {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: rgba(255, 255, 255, 0.82);
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.fines-link {
  color: #fff !important;
}

.fines-label {
  margin: 22px 0 4px;
  color: rgba(255, 255, 255, 0.76);
  font-size: 0.78rem;
}

.fines-value {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(1.7rem, 3vw, 2.4rem);
  font-weight: 700;
  line-height: 1.05;
  letter-spacing: -0.02em;
}

.fines-progress {
  margin-top: 20px;
}

.fines-progress__track {
  height: 8px;
  overflow: hidden;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.22);
}

.fines-progress__track span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: #f4c95d;
  transition: width 0.4s var(--ease);
}

.fines-progress__meta {
  display: flex;
  justify-content: space-between;
  margin-top: 8px;
  color: rgba(255, 255, 255, 0.78);
  font-size: 0.72rem;
}

.fines-split {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 20px;
}

.fines-stat {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 12px 14px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.1);
}

.fines-stat__label {
  display: flex;
  align-items: center;
  gap: 6px;
  color: rgba(255, 255, 255, 0.78);
  font-size: 0.72rem;
}

.dot {
  display: inline-block;
  width: 7px;
  height: 7px;
  border-radius: 50%;
}

.dot.paid {
  background: #f4c95d;
}

.dot.unpaid {
  background: #ffb4b6;
}

.fines-stat strong {
  font-size: 1rem;
  font-weight: 700;
}

.fines-stat small {
  color: rgba(255, 255, 255, 0.65);
  font-size: 0.68rem;
}

.panel-chart {
  width: 100%;
}

.panel-chart--trend {
  height: 250px;
}

.legend-dot {
  display: inline-block;
  width: 9px;
  height: 9px;
  margin-right: 8px;
  border-radius: 50%;
  flex: 0 0 auto;
}

.trend-legend {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 24px;
  margin-top: auto;
  padding-top: 14px;
  border-top: 1px solid var(--line);
}

.trend-legend__item {
  display: inline-flex;
  align-items: center;
  color: var(--ink-soft);
  font-size: 0.76rem;
}

.status-body {
  display: flex;
  align-items: center;
  gap: 22px;
  flex: 1;
}

.status-chart {
  position: relative;
  width: 200px;
  height: 200px;
  flex: 0 0 auto;
}

.donut-center {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.donut-total {
  font-family: var(--font-body);
  font-size: 1.8rem;
  font-weight: 700;
  line-height: 1;
  color: var(--ink);
}

.donut-caption {
  margin-top: 7px;
  color: var(--muted);
  font-size: 0.58rem;
  font-weight: 600;
  letter-spacing: 0.18em;
}

.status-legend {
  flex: 1;
  min-width: 0;
}

.status-legend__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px dashed var(--line);
}

.status-legend__row:last-child {
  border-bottom: 0;
}

.status-legend__label {
  display: inline-flex;
  align-items: center;
  color: var(--ink-soft);
  font-size: 0.8rem;
}

.status-legend__value {
  color: var(--ink);
  font-size: 0.85rem;
  font-weight: 700;
}

.top-books {
  display: flex;
  flex-direction: column;
}

.top-book {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid var(--line);
}

.top-book:last-child {
  border-bottom: 0;
}

.top-book__rank {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  flex: 0 0 auto;
  border-radius: 8px;
  background: var(--ivory-deep);
  color: var(--muted);
  font-size: 0.72rem;
  font-weight: 700;
}

.top-book__rank.top {
  background: var(--red);
  color: #fff;
}

.top-book__body {
  flex: 1;
  min-width: 0;
}

.top-book__title {
  overflow: hidden;
  color: var(--ink);
  font-size: 0.87rem;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.top-book__author {
  color: var(--muted);
  font-size: 0.72rem;
}

.rating-bar {
  height: 4px;
  margin-top: 6px;
  overflow: hidden;
  border-radius: 999px;
  background: var(--ivory-deep);
}

.rating-bar span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--gold);
}

.top-book__score {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
  flex: 0 0 auto;
}

.score-line {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  color: var(--ink);
  font-size: 0.82rem;
  font-weight: 700;
}

.top-book__score small {
  color: var(--muted);
  font-size: 0.62rem;
}

.mini-list {
  display: flex;
  flex-direction: column;
}

.mini-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 11px 0;
  border-bottom: 1px solid var(--line);
}

.mini-row:last-child {
  border-bottom: 0;
}

.user-cell {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
}

.user-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  flex: 0 0 auto;
  border-radius: 50%;
  background: var(--ivory-deep);
  color: var(--red);
  font-weight: 700;
}

.mini-main {
  min-width: 0;
}

.mini-title {
  overflow: hidden;
  color: var(--ink);
  font-size: 0.86rem;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mini-sub {
  overflow: hidden;
  color: var(--muted);
  font-size: 0.72rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mini-row__right {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 0 0 auto;
}

.mini-amount {
  color: var(--red);
  font-size: 0.82rem;
  font-weight: 700;
  white-space: nowrap;
}

.empty-mini {
  padding: 26px 0;
  color: var(--muted);
  font-size: 0.8rem;
  text-align: center;
}

@media (max-width: 1100px) {
  .stat-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .status-body {
    gap: 16px;
  }

  .status-chart {
    width: 170px;
    height: 170px;
  }
}

@media (max-width: 760px) {
  .dash-head {
    flex-direction: column;
    align-items: flex-start;
  }

  .stat-grid {
    grid-template-columns: 1fr;
  }

  .status-body {
    flex-direction: column;
    align-items: stretch;
  }

  .status-chart {
    margin: 0 auto;
  }

  .fines-split {
    grid-template-columns: 1fr;
  }
}
</style>
