<template>
  <v-container fluid class="workspace-page">
    <div class="workspace-head">
      <div>
        <p class="eyebrow">Nghiệp vụ thư viện</p>
        <h1>Bàn làm việc nhân viên</h1>
      </div>

      <div class="head-actions">
        <v-btn
          variant="outlined"
          color="primary"
          prepend-icon="mdi-refresh"
          :loading="loading"
          @click="fetchAll"
        >
          Làm mới
        </v-btn>
        <v-btn
          variant="tonal"
          color="primary"
          prepend-icon="mdi-receipt-text-outline"
          @click="$router.push('/admin/penalties?create=1')"
        >
          Lập phiếu phạt
        </v-btn>
        <v-btn
          color="primary"
          prepend-icon="mdi-plus"
          @click="openCreateDialog"
        >
          Lập phiếu mượn
        </v-btn>
      </div>
    </div>

    <v-alert
      v-if="message"
      :type="messageType"
      variant="tonal"
      density="comfortable"
      closable
      class="mb-5"
      @click:close="message = ''"
    >
      {{ message }}
    </v-alert>

    <v-row class="mb-2">
      <v-col
        v-for="stat in stats"
        :key="stat.label"
        cols="12"
        sm="6"
        md="3"
      >
        <v-card class="stat-card" flat>
          <div class="stat-icon" :class="stat.tone">
            <v-icon size="20">{{ stat.icon }}</v-icon>
          </div>
          <div>
            <p class="stat-label">{{ stat.label }}</p>
            <p class="stat-value">{{ stat.value }}</p>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <v-card class="workspace-card" flat>
      <v-tabs v-model="tab" color="primary" align-tabs="start">
        <v-tab value="pending">
          Chờ duyệt
          <v-chip size="x-small" class="ml-2" color="warning" variant="flat">
            {{ pendingBorrows.length }}
          </v-chip>
        </v-tab>
        <v-tab value="borrowing">
          Đang mượn
          <v-chip size="x-small" class="ml-2" color="primary" variant="flat">
            {{ borrowingList.length }}
          </v-chip>
        </v-tab>
        <v-tab value="overdue">
          Quá hạn
          <v-chip size="x-small" class="ml-2" color="error" variant="flat">
            {{ overdueList.length }}
          </v-chip>
        </v-tab>
        <v-tab value="incidents">
          Sự cố
          <v-chip size="x-small" class="ml-2" color="deep-orange" variant="flat">
            {{ incidentList.length }}
          </v-chip>
        </v-tab>
        <v-tab value="returned">
          Đã trả
          <v-chip size="x-small" class="ml-2" color="success" variant="flat">
            {{ returnedList.length }}
          </v-chip>
        </v-tab>
      </v-tabs>

      <v-window v-model="tab">
        <v-window-item
          v-for="view in views"
          :key="view.value"
          :value="view.value"
        >
          <div v-if="loading" class="empty-state">
            <v-progress-circular indeterminate color="primary" />
            <p>Đang tải dữ liệu...</p>
          </div>

          <div v-else-if="view.items.length === 0" class="empty-state">
            <v-icon size="42" color="grey-lighten-1">
              {{ view.emptyIcon }}
            </v-icon>
            <p>{{ view.emptyText }}</p>
          </div>

          <div v-else class="record-list">
            <article
              v-for="borrow in view.items"
              :key="borrow._id"
              class="record"
            >
              <div class="record-main">
                <div class="record-book">
                  <span class="book-dot"></span>
                  <div>
                    <h3>{{ borrow.sach?.ten_sach || "Sách" }}</h3>
                    <p>
                      {{ borrow.docgia?.ho_ten || "Độc giả" }}
                      <span class="dot">·</span>
                      {{ borrow.docgia?.email || "---" }}
                    </p>
                  </div>
                </div>

                <div class="record-meta">
                  <span>
                    <b>SL:</b> {{ borrow.so_luong || 1 }}
                  </span>
                  <span>
                    <b>Mượn:</b> {{ formatDate(borrow.ngay_muon) }}
                  </span>
                  <span>
                    <b>Hạn:</b> {{ formatDate(borrow.han_tra) }}
                  </span>
                  <span v-if="borrow.trang_thai === 'gap_su_co'" class="issue">
                    {{ issueText(borrow.loai_su_co) }}
                  </span>
                  <span
                    v-if="['returned', 'da_xu_ly'].includes(borrow.trang_thai)"
                  >
                    <b>Trả:</b>
                    {{ formatDate(borrow.ngay_tra_thuc_te || borrow.ngay_tra) }}
                  </span>
                  <span v-if="isOverdue(borrow)" class="fine">
                    Phạt tạm tính: {{ formatCurrency(calculateFine(borrow)) }}
                  </span>
                </div>
              </div>

              <div class="record-actions">
                <v-btn
                  v-if="borrow.trang_thai === 'pending'"
                  color="success"
                  size="small"
                  variant="flat"
                  prepend-icon="mdi-check"
                  @click="approveBorrow(borrow)"
                >
                  Duyệt
                </v-btn>
                <v-btn
                  v-if="borrow.trang_thai === 'pending'"
                  color="grey-darken-1"
                  size="small"
                  variant="tonal"
                  prepend-icon="mdi-close"
                  @click="rejectBorrow(borrow)"
                >
                  Từ chối
                </v-btn>
                <v-btn
                  v-if="borrow.trang_thai === 'borrowing'"
                  color="primary"
                  size="small"
                  variant="flat"
                  prepend-icon="mdi-book-arrow-left"
                  @click="returnBorrow(borrow)"
                >
                  Xác nhận trả
                </v-btn>
                <v-btn
                  v-if="borrow.trang_thai === 'gap_su_co'"
                  color="deep-orange"
                  size="small"
                  variant="flat"
                  prepend-icon="mdi-gavel"
                  @click="openResolveDialog(borrow)"
                >
                  Xử lý sự cố
                </v-btn>
              </div>
            </article>
          </div>
        </v-window-item>
      </v-window>
    </v-card>

    <!-- Dialog lập phiếu mượn -->
    <v-dialog v-model="createDialog" max-width="620">
      <v-card class="dialog-card">
        <div class="dialog-head">
          <p class="eyebrow">Phiếu mượn</p>
          <h2>Lập phiếu mượn tại quầy</h2>
        </div>

        <v-card-text class="pt-5">
          <v-alert
            v-if="formError"
            type="error"
            variant="tonal"
            density="compact"
            class="mb-4"
          >
            {{ formError }}
          </v-alert>

          <v-row dense>
            <v-col cols="12">
              <v-select
                v-model="form.readerId"
                :items="readerOptions"
                item-title="ho_ten"
                item-value="_id"
                label="Độc giả"
                variant="outlined"
                density="comfortable"
                color="primary"
                no-data-text="Chưa có độc giả"
              >
                <template #item="{ props: itemProps, item }">
                  <v-list-item
                    v-bind="itemProps"
                    :subtitle="item.raw.email"
                  ></v-list-item>
                </template>
              </v-select>
            </v-col>

            <v-col cols="12">
              <v-select
                v-model="form.bookId"
                :items="bookOptions"
                item-title="ten_sach"
                item-value="_id"
                label="Sách"
                variant="outlined"
                density="comfortable"
                color="primary"
                no-data-text="Không còn sách để mượn"
              >
                <template #item="{ props: itemProps, item }">
                  <v-list-item
                    v-bind="itemProps"
                    :subtitle="`${item.raw.ten_tac_gia || '---'} · Còn ${item.raw.so_luong} bản`"
                  ></v-list-item>
                </template>
              </v-select>
            </v-col>

            <v-col cols="12" sm="4">
              <v-text-field
                v-model.number="form.quantity"
                label="Số lượng"
                type="number"
                min="1"
                max="5"
                variant="outlined"
                density="comfortable"
                color="primary"
              ></v-text-field>
            </v-col>
            <v-col cols="12" sm="4">
              <v-text-field
                v-model="form.borrowDate"
                label="Ngày mượn"
                type="date"
                variant="outlined"
                density="comfortable"
                color="primary"
              ></v-text-field>
            </v-col>
            <v-col cols="12" sm="4">
              <v-text-field
                v-model="form.dueDate"
                label="Hạn trả"
                type="date"
                variant="outlined"
                density="comfortable"
                color="primary"
              ></v-text-field>
            </v-col>
          </v-row>
        </v-card-text>

        <v-card-actions class="pa-5 pt-0">
          <v-spacer />
          <v-btn variant="text" @click="createDialog = false">Hủy</v-btn>
          <v-btn
            color="primary"
            variant="flat"
            :loading="saving"
            @click="submitBorrow"
          >
            Tạo phiếu
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Dialog xử lý sự cố -->
    <v-dialog v-model="resolveDialog" max-width="520">
      <v-card class="dialog-card">
        <div class="dialog-head">
          <p class="eyebrow">Sự cố</p>
          <h2>Xác nhận xử lý</h2>
        </div>

        <v-card-text class="pt-5">
          <p class="resolve-book">
            {{ selectedBorrow?.sach?.ten_sach }}
            <span>· {{ selectedBorrow?.docgia?.ho_ten }}</span>
          </p>
          <v-textarea
            v-model="resolveNote"
            label="Ghi chú xử lý"
            variant="outlined"
            density="comfortable"
            rows="3"
            color="primary"
          ></v-textarea>
          <p class="resolve-hint">
            Hệ thống sẽ hoàn kho và mở khóa tài khoản độc giả nếu đủ điều kiện.
          </p>
        </v-card-text>

        <v-card-actions class="pa-5 pt-0">
          <v-spacer />
          <v-btn variant="text" @click="resolveDialog = false">Hủy</v-btn>
          <v-btn color="primary" variant="flat" @click="confirmResolve">
            Xác nhận hoàn tất
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="snackbar" :color="snackbarColor" timeout="2500">
      {{ message }}
    </v-snackbar>
  </v-container>
</template>

<script>
import api from "@/services/api.service";
import pushNotify, { confirmDialog } from "@/plugins/notify";

const toDateInput = (date) => {
  const d = new Date(date);
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
};

export default {
  name: "StaffWorkspace",
  data() {
    const today = new Date();
    const due = new Date(today);
    due.setDate(due.getDate() + 14);

    return {
      loading: false,
      saving: false,
      tab: "pending",
      borrows: [],
      readers: [],
      books: [],
      message: "",
      messageType: "success",
      snackbar: false,
      snackbarColor: "success",
      createDialog: false,
      resolveDialog: false,
      selectedBorrow: null,
      resolveNote: "",
      formError: "",
      form: {
        readerId: "",
        bookId: "",
        quantity: 1,
        borrowDate: toDateInput(today),
        dueDate: toDateInput(due),
      },
    };
  },
  computed: {
    readerOptions() {
      return this.readers;
    },
    bookOptions() {
      return this.books.filter((book) => (book.so_luong || 0) > 0);
    },
    pendingBorrows() {
      return this.borrows.filter((b) => b.trang_thai === "pending");
    },
    borrowingList() {
      return this.borrows.filter((b) => b.trang_thai === "borrowing");
    },
    overdueList() {
      return this.borrowingList.filter((b) => this.isOverdue(b));
    },
    incidentList() {
      return this.borrows.filter((b) => b.trang_thai === "gap_su_co");
    },
    returnedList() {
      return this.borrows
        .filter((b) => ["returned", "da_xu_ly"].includes(b.trang_thai))
        .sort(
          (a, b) =>
            new Date(b.ngay_tra_thuc_te || b.ngay_tra || 0) -
            new Date(a.ngay_tra_thuc_te || a.ngay_tra || 0)
        );
    },
    stats() {
      return [
        {
          label: "Chờ duyệt",
          value: this.pendingBorrows.length,
          icon: "mdi-clock-outline",
          tone: "warning",
        },
        {
          label: "Đang mượn",
          value: this.borrowingList.length,
          icon: "mdi-book-open-page-variant-outline",
          tone: "primary",
        },
        {
          label: "Quá hạn",
          value: this.overdueList.length,
          icon: "mdi-alert-circle-outline",
          tone: "danger",
        },
        {
          label: "Sự cố chờ xử lý",
          value: this.incidentList.length,
          icon: "mdi-gavel",
          tone: "orange",
        },
      ];
    },
    views() {
      return [
        {
          value: "pending",
          items: this.pendingBorrows,
          emptyIcon: "mdi-inbox-outline",
          emptyText: "Không có yêu cầu mượn nào đang chờ duyệt.",
        },
        {
          value: "borrowing",
          items: this.borrowingList,
          emptyIcon: "mdi-book-check-outline",
          emptyText: "Không có phiếu mượn nào đang hoạt động.",
        },
        {
          value: "overdue",
          items: this.overdueList,
          emptyIcon: "mdi-check-circle-outline",
          emptyText: "Không có sách nào quá hạn.",
        },
        {
          value: "incidents",
          items: this.incidentList,
          emptyIcon: "mdi-shield-check-outline",
          emptyText: "Không có sự cố nào cần xử lý.",
        },
        {
          value: "returned",
          items: this.returnedList,
          emptyIcon: "mdi-book-check-outline",
          emptyText: "Chưa có sách nào được trả.",
        },
      ];
    },
  },
  created() {
    this.fetchAll();
  },
  methods: {
    notify(text, type = "success") {
      pushNotify(text, type);
    },
    formatDate(value) {
      if (!value) return "---";
      return new Date(value).toLocaleDateString("vi-VN");
    },
    formatCurrency(value) {
      return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
      }).format(value || 0);
    },
    issueText(code) {
      if (code === "mat_sach") return "Mất sách";
      if (code === "hu_hong") return "Hư hỏng";
      return "Sự cố";
    },
    isOverdue(borrow) {
      if (borrow.trang_thai !== "borrowing" || !borrow.han_tra) return false;
      const due = new Date(borrow.han_tra);
      due.setHours(0, 0, 0, 0);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return today > due;
    },
    calculateFine(borrow) {
      if (!this.isOverdue(borrow)) return 0;
      const due = new Date(borrow.han_tra);
      const days = Math.ceil((new Date() - due) / (1000 * 60 * 60 * 24));
      return Math.max(days, 0) * 5000;
    },
    async fetchAll() {
      this.loading = true;
      try {
        const [borrowRes, userRes, bookRes] = await Promise.all([
          api.get("/api/borrows"),
          api.get("/api/users"),
          api.get("/api/books/details"),
        ]);
        this.borrows = borrowRes.data || [];
        this.readers = (userRes.data || []).filter(
          (u) => u.vai_tro === "reader"
        );
        this.books = bookRes.data || [];
      } catch (error) {
        this.notify(
          "Không thể tải dữ liệu: " +
            (error.response?.data?.message || error.message),
          "error"
        );
      } finally {
        this.loading = false;
      }
    },
    openCreateDialog() {
      const today = new Date();
      const due = new Date(today);
      due.setDate(due.getDate() + 14);
      this.form = {
        readerId: "",
        bookId: "",
        quantity: 1,
        borrowDate: toDateInput(today),
        dueDate: toDateInput(due),
      };
      this.formError = "";
      this.createDialog = true;
    },
    validateForm() {
      if (!this.form.readerId) return "Vui lòng chọn độc giả";
      if (!this.form.bookId) return "Vui lòng chọn sách";

      const book = this.bookOptions.find((b) => b._id === this.form.bookId);
      if (!book) return "Sách không còn để mượn";

      const quantity = Number(this.form.quantity) || 1;
      if (quantity < 1) return "Số lượng phải lớn hơn 0";
      if (quantity > 5) return "Mỗi đầu sách chỉ được mượn tối đa 5 cuốn";
      if (quantity > book.so_luong) {
        return `Sách chỉ còn ${book.so_luong} bản`;
      }

      if (
        this.form.dueDate &&
        new Date(this.form.dueDate) < new Date(this.form.borrowDate)
      ) {
        return "Hạn trả phải sau ngày mượn";
      }

      return "";
    },
    async submitBorrow() {
      this.formError = this.validateForm();
      if (this.formError) return;

      this.saving = true;
      try {
        await api.post("/api/borrows", {
          ma_doc_gia: this.form.readerId,
          ma_sach: this.form.bookId,
          so_luong: Number(this.form.quantity) || 1,
          ngay_muon: this.form.borrowDate,
          han_tra: this.form.dueDate,
          trang_thai: "pending",
        });
        this.createDialog = false;
        this.notify("Đã lập phiếu mượn, chờ duyệt bàn giao.");
        await this.fetchAll();
        this.tab = "pending";
      } catch (error) {
        this.formError =
          error.response?.data?.message || "Không thể tạo phiếu mượn";
      } finally {
        this.saving = false;
      }
    },
    async approveBorrow(borrow) {
      try {
        await api.put(`/api/borrows/${borrow._id}/approve`, {
          trang_thai: "borrowing",
        });
        this.notify("Đã duyệt và xác nhận bàn giao sách.");
        await this.fetchAll();
        this.tab = "borrowing";
      } catch (error) {
        this.notify(
          error.response?.data?.message || "Duyệt phiếu thất bại",
          "error"
        );
      }
    },
    async rejectBorrow(borrow) {
      const ok = await confirmDialog({
        title: "Từ chối yêu cầu mượn",
        message: "Từ chối yêu cầu mượn này?",
        confirmText: "Từ chối",
      });
      if (!ok) return;
      try {
        await api.delete(`/api/borrows/${borrow._id}`);
        this.notify("Đã từ chối yêu cầu mượn.");
        await this.fetchAll();
      } catch (error) {
        this.notify(
          error.response?.data?.message || "Không thể từ chối phiếu",
          "error"
        );
      }
    },
    async returnBorrow(borrow) {
      const ok = await confirmDialog({
        title: "Xác nhận trả sách",
        message: "Xác nhận độc giả đã trả sách?",
        confirmText: "Xác nhận",
        tone: "info",
      });
      if (!ok) return;
      try {
        const today = new Date().toISOString();
        await api.put(`/api/borrows/${borrow._id}/return`, {
          returnDate: today,
          ngay_tra_thuc_te: today,
        });
        this.notify("Đã xác nhận trả sách.");
        await this.fetchAll();
        this.tab = "returned";
      } catch (error) {
        this.notify(
          error.response?.data?.message || "Không thể xác nhận trả sách",
          "error"
        );
      }
    },
    openResolveDialog(borrow) {
      this.selectedBorrow = borrow;
      this.resolveNote = "";
      this.resolveDialog = true;
    },
    async confirmResolve() {
      if (!this.selectedBorrow) return;
      try {
        await api.put(`/api/borrows/${this.selectedBorrow._id}/resolve`, {
          ghi_chu: this.resolveNote,
        });
        this.resolveDialog = false;
        this.notify("Đã giải quyết sự cố và cập nhật kho sách.");
        await this.fetchAll();
        this.tab = "incidents";
      } catch (error) {
        this.notify(
          error.response?.data?.message || "Không thể xử lý sự cố",
          "error"
        );
      }
    },
  },
};
</script>

<style scoped>
.workspace-page {
  min-height: 100vh;
  background: var(--ivory);
}

.workspace-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 22px;
}

.workspace-head h1 {
  margin: 6px 0 6px;
  font-family: var(--font-display);
  font-size: 1.65rem;
  font-weight: 700;
  color: var(--ink);
}

.head-note {
  margin: 0;
  color: var(--muted);
  font-size: 0.84rem;
}

.head-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px;
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: 13px;
}

.stat-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 12px;
}

.stat-icon.warning {
  background: rgba(245, 158, 11, 0.12);
  color: #b45309;
}
.stat-icon.primary {
  background: rgba(179, 18, 23, 0.1);
  color: var(--red);
}
.stat-icon.danger {
  background: rgba(220, 38, 38, 0.1);
  color: #b91c1c;
}
.stat-icon.orange {
  background: rgba(234, 88, 12, 0.12);
  color: #c2410c;
}

.stat-label {
  margin: 0 0 3px;
  color: var(--muted);
  font-size: 0.68rem;
  font-weight: 700 !important;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.stat-value {
  margin: 0;
  font-family: var(--font-display);
  font-size: 1.4rem;
  font-weight: 700;
  color: var(--ink);
}

.workspace-card {
  padding: 4px 4px 18px;
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: 14px;
}

.record-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px;
}

.record {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 15px 16px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 12px;
}

.record-main {
  min-width: 0;
}

.record-book {
  display: flex;
  align-items: flex-start;
  gap: 11px;
}

.book-dot {
  flex: 0 0 auto;
  width: 8px;
  height: 8px;
  margin-top: 7px;
  border-radius: 50%;
  background: var(--red);
}

.record-book h3 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 0.97rem;
  font-weight: 600;
  color: var(--ink);
}

.record-book p {
  margin: 3px 0 0;
  color: var(--muted);
  font-size: 0.76rem;
}

.dot {
  margin: 0 5px;
}

.record-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 16px;
  margin-top: 9px;
  color: var(--ink-soft);
  font-size: 0.74rem;
}

.record-meta b {
  color: var(--muted);
  font-weight: 600;
}

.record-meta .issue {
  color: #c2410c;
  font-weight: 600;
}

.record-meta .fine {
  color: #b91c1c;
  font-weight: 600;
}

.record-actions {
  display: flex;
  flex-shrink: 0;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 56px 16px;
  color: var(--muted);
  font-size: 0.84rem;
}

.empty-state p {
  margin: 0;
}

.dialog-head {
  padding: 24px 24px 0;
}

.dialog-head h2 {
  margin: 5px 0 0;
  font-family: var(--font-display);
  font-size: 1.2rem;
  color: var(--ink);
}

.resolve-book {
  margin: 0 0 14px;
  font-family: var(--font-display);
  font-size: 1rem;
  font-weight: 600;
  color: var(--ink);
}

.resolve-book span {
  color: var(--muted);
  font-family: inherit;
  font-size: 0.8rem;
  font-weight: 400;
}

.resolve-hint {
  margin: 8px 0 0;
  color: var(--muted);
  font-size: 0.76rem;
}

@media (max-width: 900px) {
  .workspace-head {
    flex-direction: column;
    align-items: flex-start;
  }

  .record {
    flex-direction: column;
    align-items: flex-start;
  }

  .record-actions {
    justify-content: flex-start;
  }
}
</style>
