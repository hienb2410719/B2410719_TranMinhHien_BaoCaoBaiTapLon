<template>
  <div class="penalty-page">
    <div class="page-head">
      <div>
        <p class="eyebrow">Nghiệp vụ thư viện</p>
        <h1>Phiếu phạt</h1>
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
          color="primary"
          prepend-icon="mdi-plus"
          @click="openCreateDialog"
        >
          Lập phiếu phạt
        </v-btn>
      </div>
    </div>

    <article class="fines-panel">
      <div class="fines-main">
        <div class="fines-head">
          <span class="fines-badge">
            <v-icon size="16">mdi-cash-multiple</v-icon>
            Quỹ phạt thư viện
          </span>
        </div>

        <p class="fines-label">Tổng tiền phạt đã lập</p>
        <p class="fines-value">{{ formatCurrency(totalFineAmount) }}</p>

        <div class="fines-progress">
          <div class="fines-progress__track">
            <span :style="{ width: paidFinePercent + '%' }"></span>
          </div>
          <div class="fines-progress__meta">
            <span>Đã thu {{ paidFinePercent }}%</span>
            <span>{{ totalPenaltyCount }} phiếu phạt</span>
          </div>
        </div>
      </div>

      <div class="fines-split">
        <div class="fines-stat">
          <span class="fines-stat__label">
            <i class="dot paid"></i>
            Đã thu
          </span>
          <strong>{{ formatCurrency(paidFineAmount) }}</strong>
          <small>{{ paidPenalties.length }} phiếu</small>
        </div>
        <div class="fines-stat">
          <span class="fines-stat__label">
            <i class="dot unpaid"></i>
            Chưa thu
          </span>
          <strong>{{ formatCurrency(unpaidAmount) }}</strong>
          <small>{{ unpaidCount }} phiếu</small>
        </div>
      </div>
    </article>

    <v-card class="list-card" flat>
      <div class="toolbar">
        <v-text-field
          v-model="search"
          placeholder="Tìm theo mã phiếu, độc giả, tên sách..."
          prepend-inner-icon="mdi-magnify"
          density="compact"
          variant="outlined"
          hide-details
          bg-color="white"
          color="primary"
          rounded="lg"
          clearable
        />

        <v-select
          v-model="statusFilter"
          :items="statusOptions"
          item-title="title"
          item-value="value"
          label="Trạng thái"
          density="compact"
          variant="outlined"
          hide-details
          bg-color="white"
          color="primary"
          class="status-filter"
        />
      </div>

      <v-table hover class="penalty-table">
        <thead>
          <tr>
            <th>Mã phiếu</th>
            <th>Độc giả</th>
            <th>Sách</th>
            <th>Lý do</th>
            <th>Số tiền</th>
            <th>Ngày lập</th>
            <th>Hạn thanh toán</th>
            <th class="text-center">Trạng thái</th>
            <th>Người lập</th>
            <th class="text-right">Hành động</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="penalty in filteredPenalties" :key="penalty._id">
            <td class="font-mono text-gray-700">{{ penalty.ma_phieu }}</td>
            <td>
              <div class="reader-name">
                {{ penalty.docgia?.ho_ten || "Không xác định" }}
              </div>
              <div class="reader-mail">{{ penalty.docgia?.email }}</div>
            </td>
            <td class="max-w-[180px] truncate" :title="penalty.ten_sach">
              {{ penalty.ten_sach || "---" }}
            </td>
            <td>{{ reasonText(penalty.ly_do) }}</td>
            <td class="font-bold text-primary">
              {{ formatCurrency(penalty.so_tien) }}
            </td>
            <td>{{ formatDate(penalty.ngay_lap) }}</td>
            <td>{{ formatDate(penalty.han_thanh_toan) }}</td>
            <td class="text-center">
              <v-chip
                :color="statusColor(penalty.trang_thai)"
                variant="flat"
                size="small"
                label
                class="font-weight-bold"
              >
                {{ statusText(penalty.trang_thai) }}
              </v-chip>
            </td>
            <td>
              <div class="text-gray-700">
                {{ penalty.nguoi_lap?.ten_nguoi_lap || "---" }}
              </div>
              <div class="reader-mail">
                {{ roleText(penalty.nguoi_lap?.vai_tro) }}
              </div>
            </td>
            <td class="text-right">
              <div class="flex justify-end items-center gap-1">
                <v-btn
                  v-if="penalty.trang_thai === 'chua_thanh_toan'"
                  icon
                  size="small"
                  color="success"
                  variant="tonal"
                  title="Xác nhận đã thu tiền"
                  @click="markPaid(penalty)"
                >
                  <v-icon>mdi-cash-check</v-icon>
                </v-btn>
                <v-btn
                  v-if="penalty.trang_thai === 'chua_thanh_toan'"
                  icon
                  size="small"
                  color="warning"
                  variant="text"
                  title="Hủy phiếu phạt"
                  @click="cancelPenalty(penalty)"
                >
                  <v-icon>mdi-cancel</v-icon>
                </v-btn>
                <v-btn
                  icon
                  size="small"
                  color="error"
                  variant="text"
                  title="Xóa phiếu phạt"
                  @click="deletePenalty(penalty)"
                >
                  <v-icon>mdi-delete-outline</v-icon>
                </v-btn>
              </div>
            </td>
          </tr>
          <tr v-if="filteredPenalties.length === 0">
            <td colspan="10" class="empty-cell">
              <v-icon size="40" color="grey-lighten-2" class="mb-2">
                mdi-receipt-text-outline
              </v-icon>
              <p>Chưa có phiếu phạt nào phù hợp.</p>
            </td>
          </tr>
        </tbody>
      </v-table>
    </v-card>

    <!-- Dialog lập phiếu phạt -->
    <v-dialog v-model="createDialog" max-width="640">
      <v-card class="dialog-card">
        <div class="dialog-head">
          <p class="eyebrow">Phiếu phạt</p>
          <h2>Lập phiếu phạt</h2>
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
                item-title="title"
                item-value="value"
                label="Độc giả *"
                variant="outlined"
                density="comfortable"
                color="primary"
                no-data-text="Chưa có độc giả"
              >
                <template #item="{ props: itemProps, item }">
                  <v-list-item
                    v-bind="itemProps"
                    :subtitle="item.raw.subtitle"
                  />
                </template>
              </v-select>
            </v-col>

            <v-col cols="12">
              <v-select
                v-model="form.borrowId"
                :items="borrowOptions"
                item-title="title"
                item-value="value"
                label="Phiếu mượn liên quan (không bắt buộc)"
                variant="outlined"
                density="comfortable"
                color="primary"
                :disabled="!form.readerId"
                :no-data-text="
                  form.readerId
                    ? 'Độc giả chưa có phiếu mượn'
                    : 'Chọn độc giả trước'
                "
                clearable
              >
                <template #item="{ props: itemProps, item }">
                  <v-list-item
                    v-bind="itemProps"
                    :subtitle="item.raw.subtitle"
                  />
                </template>
              </v-select>
            </v-col>

            <v-col v-if="selectedBorrow" cols="12">
              <div class="borrow-box">
                <v-icon size="18" color="primary" class="mr-2">
                  mdi-book-open-page-variant-outline
                </v-icon>
                <div>
                  <strong>{{ selectedBorrow.sach?.ten_sach }}</strong>
                  <span>
                    {{ statusText(selectedBorrow.trang_thai) }} · Hạn trả
                    {{ formatDate(selectedBorrow.han_tra) }}
                  </span>
                </div>
              </div>
            </v-col>

            <v-col cols="12" sm="6">
              <v-select
                v-model="form.ly_do"
                :items="reasonOptions"
                item-title="title"
                item-value="value"
                label="Lý do phạt *"
                variant="outlined"
                density="comfortable"
                color="primary"
              />
            </v-col>

            <v-col cols="12" sm="6">
              <v-text-field
                v-model.number="form.so_tien"
                label="Số tiền phạt (đ) *"
                type="number"
                min="0"
                step="1000"
                variant="outlined"
                density="comfortable"
                color="primary"
                suffix="đ"
              />
            </v-col>

            <v-col cols="12" sm="6">
              <v-text-field
                v-model="form.han_thanh_toan"
                label="Hạn thanh toán"
                type="date"
                variant="outlined"
                density="comfortable"
                color="primary"
              />
            </v-col>

            <v-col cols="12">
              <v-textarea
                v-model="form.ghi_chu"
                label="Ghi chú"
                rows="2"
                variant="outlined"
                density="comfortable"
                color="primary"
              />
            </v-col>
          </v-row>

          <p class="dialog-hint">
            Có thể lập phiếu phạt không gắn với phiếu mượn bằng cách chọn lý do
            phù hợp và nhập số tiền.
          </p>
        </v-card-text>

        <v-card-actions class="pa-5 pt-0">
          <v-spacer />
          <v-btn variant="text" @click="createDialog = false">Hủy</v-btn>
          <v-btn
            color="primary"
            variant="flat"
            :loading="saving"
            @click="submitPenalty"
          >
            Tạo phiếu phạt
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import api from "@/services/api.service";
import { notify, confirmDialog } from "@/plugins/notify";

const route = useRoute();
const router = useRouter();

const penalties = ref([]);
const readers = ref([]);
const borrows = ref([]);
const loading = ref(false);
const saving = ref(false);

const search = ref("");
const statusFilter = ref("all");

const createDialog = ref(false);
const formError = ref("");

const buildEmptyForm = () => {
  const due = new Date();
  due.setDate(due.getDate() + 14);
  return {
    readerId: "",
    borrowId: "",
    ly_do: "qua_han",
    so_tien: 0,
    han_thanh_toan: toDateInput(due),
    ghi_chu: "",
  };
};

const form = ref(buildEmptyForm());

const statusOptions = [
  { value: "all", title: "Tất cả trạng thái" },
  { value: "chua_thanh_toan", title: "Chưa thanh toán" },
  { value: "da_thanh_toan", title: "Đã thanh toán" },
  { value: "huy", title: "Đã hủy" },
];

const reasonOptions = [
  { value: "qua_han", title: "Quá hạn trả sách" },
  { value: "mat_sach", title: "Làm mất sách" },
  { value: "hu_hong", title: "Làm hư hỏng sách" },
  { value: "khac", title: "Vi phạm khác" },
];

function toDateInput(date) {
  const d = new Date(date);
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

const readerOptions = computed(() =>
  readers.value
    .map((reader) => ({
      value: reader._id,
      title: reader.ho_ten || "Độc giả",
      subtitle: reader.email || "",
    }))
    .sort((a, b) => a.title.localeCompare(b.title, "vi"))
);

const readerBorrows = computed(() =>
  borrows.value.filter(
    (borrow) => String(borrow.docgia?._id) === String(form.value.readerId)
  )
);

const borrowOptions = computed(() =>
  readerBorrows.value.map((borrow) => ({
    value: borrow._id,
    title: borrow.sach?.ten_sach || "Phiếu mượn",
    subtitle: `${statusText(borrow.trang_thai)} · Hạn trả ${formatDate(
      borrow.han_tra
    )}`,
  }))
);

const selectedBorrow = computed(
  () =>
    borrows.value.find(
      (borrow) => String(borrow._id) === String(form.value.borrowId)
    ) || null
);

const filteredPenalties = computed(() => {
  const q = search.value.trim().toLowerCase();

  return penalties.value.filter((penalty) => {
    const matchStatus =
      statusFilter.value === "all" ||
      penalty.trang_thai === statusFilter.value;

    if (!matchStatus) return false;
    if (!q) return true;

    return [
      penalty.ma_phieu,
      penalty.docgia?.ho_ten,
      penalty.docgia?.email,
      penalty.ten_sach,
      reasonText(penalty.ly_do),
    ]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(q));
  });
});

const unpaidPenalties = computed(() =>
  penalties.value.filter((penalty) => penalty.trang_thai === "chua_thanh_toan")
);

const unpaidCount = computed(() => unpaidPenalties.value.length);

const unpaidAmount = computed(() =>
  unpaidPenalties.value.reduce(
    (total, penalty) => total + (Number(penalty.so_tien) || 0),
    0
  )
);

const paidPenalties = computed(() =>
  penalties.value.filter((penalty) => penalty.trang_thai === "da_thanh_toan")
);

const paidFineAmount = computed(() =>
  paidPenalties.value.reduce(
    (total, penalty) => total + (Number(penalty.so_tien) || 0),
    0
  )
);

const validPenalties = computed(() =>
  penalties.value.filter((penalty) => penalty.trang_thai !== "huy")
);

const totalPenaltyCount = computed(() => validPenalties.value.length);

const totalFineAmount = computed(() =>
  validPenalties.value.reduce(
    (total, penalty) => total + (Number(penalty.so_tien) || 0),
    0
  )
);

const paidFinePercent = computed(() => {
  if (!totalFineAmount.value) return 0;
  return Math.min(
    100,
    Math.round((paidFineAmount.value / totalFineAmount.value) * 100)
  );
});

watch(
  () => form.value.readerId,
  () => {
    form.value.borrowId = "";
  }
);

watch(
  () => form.value.borrowId,
  (id) => {
    if (!id) return;
    const borrow = borrows.value.find(
      (item) => String(item._id) === String(id)
    );
    if (!borrow) return;

    if (borrow.loai_su_co === "mat_sach") {
      form.value.ly_do = "mat_sach";
    } else if (borrow.loai_su_co === "hu_hong") {
      form.value.ly_do = "hu_hong";
    } else {
      form.value.ly_do = "qua_han";
    }

    const suggested = suggestFine(borrow);
    if (suggested > 0) form.value.so_tien = suggested;
  }
);

function suggestFine(borrow) {
  const compensation = Number(borrow.phi_den_bu) || 0;
  if (compensation > 0) return compensation;

  const storedFine = Number(borrow.tien_phat) || 0;
  if (storedFine > 0) return storedFine;

  const due = borrow.han_tra ? new Date(borrow.han_tra) : null;
  if (!due) return 0;

  let compareDate = new Date();
  if (["returned", "da_xu_ly"].includes(borrow.trang_thai)) {
    const paidDate = borrow.ngay_tra_thuc_te || borrow.ngay_tra;
    if (!paidDate) return 0;
    compareDate = new Date(paidDate);
  }

  due.setHours(0, 0, 0, 0);
  compareDate.setHours(0, 0, 0, 0);

  if (compareDate <= due) return 0;
  const days = Math.ceil((compareDate - due) / (1000 * 60 * 60 * 24));
  return days * 5000;
}

function formatCurrency(value) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(Number(value) || 0);
}

function formatDate(value) {
  if (!value) return "---";
  return new Date(value).toLocaleDateString("vi-VN");
}

function statusText(status) {
  const map = {
    chua_thanh_toan: "Chưa thanh toán",
    da_thanh_toan: "Đã thanh toán",
    huy: "Đã hủy",
    pending: "Chờ duyệt",
    borrowing: "Đang mượn",
    returned: "Đã trả",
    gap_su_co: "Gặp sự cố",
    da_xu_ly: "Đã xử lý",
  };
  return map[status] || status || "---";
}

function statusColor(status) {
  const map = {
    chua_thanh_toan: "warning",
    da_thanh_toan: "success",
    huy: "grey",
  };
  return map[status] || "grey";
}

function reasonText(reason) {
  const map = {
    qua_han: "Quá hạn trả sách",
    mat_sach: "Làm mất sách",
    hu_hong: "Làm hư hỏng sách",
    khac: "Vi phạm khác",
  };
  return map[reason] || reason || "---";
}

function roleText(role) {
  if (role === "admin") return "Quản trị viên";
  if (role === "staff") return "Nhân viên";
  return "";
}

async function fetchAll() {
  loading.value = true;
  try {
    const [penaltyRes, userRes, borrowRes] = await Promise.all([
      api.get("/api/penalties"),
      api.get("/api/users"),
      api.get("/api/borrows"),
    ]);

    penalties.value = penaltyRes.data || [];
    readers.value = (userRes.data || []).filter(
      (user) => (user.vai_tro || "reader") === "reader"
    );
    borrows.value = borrowRes.data || [];
  } catch (error) {
    notify(
      "Không thể tải dữ liệu phiếu phạt: " +
        (error.response?.data?.message || error.message),
      "error"
    );
  } finally {
    loading.value = false;
  }
}

function openCreateDialog() {
  form.value = buildEmptyForm();
  formError.value = "";
  createDialog.value = true;
}

function validateForm() {
  if (!form.value.readerId) return "Vui lòng chọn độc giả";
  if (!reasonOptions.some((item) => item.value === form.value.ly_do)) {
    return "Vui lòng chọn lý do phạt";
  }

  const amount = Number(form.value.so_tien);
  if (!Number.isFinite(amount) || amount <= 0) {
    return "Số tiền phạt phải lớn hơn 0";
  }

  return "";
}

async function submitPenalty() {
  formError.value = validateForm();
  if (formError.value) return;

  saving.value = true;
  try {
    await api.post("/api/penalties", {
      ma_doc_gia: form.value.readerId,
      ma_phieu_muon: form.value.borrowId || null,
      ly_do: form.value.ly_do,
      so_tien: Number(form.value.so_tien),
      han_thanh_toan: form.value.han_thanh_toan || null,
      ghi_chu: form.value.ghi_chu,
    });

    notify("Đã lập phiếu phạt thành công.");
    createDialog.value = false;
    await fetchAll();
  } catch (error) {
    formError.value =
      error.response?.data?.message || "Không thể lập phiếu phạt";
  } finally {
    saving.value = false;
  }
}

async function markPaid(penalty) {
  const ok = await confirmDialog({
    title: "Xác nhận thu tiền",
    message: `Xác nhận đã thu ${formatCurrency(
      penalty.so_tien
    )} cho phiếu ${penalty.ma_phieu}?`,
    confirmText: "Đã thu tiền",
    tone: "info",
  });
  if (!ok) return;

  try {
    await api.put(`/api/penalties/${penalty._id}`, {
      trang_thai: "da_thanh_toan",
    });
    notify("Đã cập nhật phiếu phạt sang trạng thái đã thanh toán.");
    await fetchAll();
  } catch (error) {
    notify(
      error.response?.data?.message || "Không thể cập nhật phiếu phạt",
      "error"
    );
  }
}

async function cancelPenalty(penalty) {
  const ok = await confirmDialog({
    title: "Hủy phiếu phạt",
    message: `Hủy phiếu phạt ${penalty.ma_phieu}?`,
    confirmText: "Hủy phiếu",
  });
  if (!ok) return;

  try {
    await api.put(`/api/penalties/${penalty._id}`, {
      trang_thai: "huy",
    });
    notify("Đã hủy phiếu phạt.");
    await fetchAll();
  } catch (error) {
    notify(
      error.response?.data?.message || "Không thể hủy phiếu phạt",
      "error"
    );
  }
}

async function deletePenalty(penalty) {
  const ok = await confirmDialog({
    title: "Xóa phiếu phạt",
    message: `Bạn có chắc muốn xóa phiếu ${penalty.ma_phieu}?`,
    confirmText: "Xóa",
  });
  if (!ok) return;

  try {
    await api.delete(`/api/penalties/${penalty._id}`);
    notify("Đã xóa phiếu phạt.");
    await fetchAll();
  } catch (error) {
    notify(
      error.response?.data?.message || "Không thể xóa phiếu phạt",
      "error"
    );
  }
}

onMounted(async () => {
  await fetchAll();

  if (route.query.create === "1") {
    openCreateDialog();
    router.replace({ path: route.path, query: {} });
  }
});
</script>

<style scoped>
.penalty-page {
  width: 100%;
}

.page-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 22px;
}

.page-head h1 {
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

.fines-panel {
  position: relative;
  display: grid;
  grid-template-columns: 1.15fr 1fr;
  align-items: center;
  gap: 28px;
  margin-bottom: 18px;
  padding: 24px 26px;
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

.fines-label {
  margin: 18px 0 4px;
  color: rgba(255, 255, 255, 0.76);
  font-size: 0.78rem;
}

.fines-value {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(1.8rem, 3.4vw, 2.6rem);
  font-weight: 700;
  line-height: 1.05;
  letter-spacing: -0.02em;
}

.fines-progress {
  margin-top: 18px;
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
}

.fines-stat {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 14px 16px;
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
  font-size: 1.05rem;
  font-weight: 700;
}

.fines-stat small {
  color: rgba(255, 255, 255, 0.65);
  font-size: 0.68rem;
}

.list-card {
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: 14px;
  overflow: hidden;
}

.toolbar {
  display: flex;
  gap: 12px;
  padding: 16px;
  background: var(--ivory);
  border-bottom: 1px solid var(--line);
}

.status-filter {
  max-width: 230px;
}

.penalty-table :deep(th) {
  font-weight: 700 !important;
  color: var(--muted) !important;
  white-space: nowrap;
}

.penalty-table :deep(td) {
  padding: 12px 16px !important;
  vertical-align: middle;
}

.reader-name {
  font-weight: 600;
  color: var(--ink);
  white-space: nowrap;
}

.reader-mail {
  color: var(--muted);
  font-size: 0.72rem;
}

.empty-cell {
  padding: 42px 16px !important;
  text-align: center;
  color: var(--muted);
}

.empty-cell p {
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

.dialog-hint {
  margin: 10px 0 0;
  color: var(--muted);
  font-size: 0.74rem;
}

.borrow-box {
  display: flex;
  align-items: flex-start;
  gap: 4px;
  padding: 12px 14px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--ivory);
}

.borrow-box strong {
  display: block;
  color: var(--ink);
  font-size: 0.86rem;
}

.borrow-box span {
  display: block;
  margin-top: 2px;
  color: var(--muted);
  font-size: 0.74rem;
}

@media (max-width: 900px) {
  .page-head {
    flex-direction: column;
    align-items: flex-start;
  }

  .fines-panel {
    grid-template-columns: 1fr;
    gap: 18px;
  }

  .toolbar {
    flex-direction: column;
  }

  .status-filter {
    max-width: none;
  }
}

@media (max-width: 520px) {
  .fines-split {
    grid-template-columns: 1fr;
  }
}
</style>
