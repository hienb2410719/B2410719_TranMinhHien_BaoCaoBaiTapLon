<template>
  <div class="page detail-page">
    <div class="wrap">
      <router-link to="/books" class="back-link">
        <v-icon size="18">mdi-arrow-left</v-icon>
        Quay lại kho sách
      </router-link>

      <div v-if="book" class="detail-grid">
        <aside class="cover-column">
          <div class="cover-panel">
            <v-img
              :src="book.anh_bia"
              :alt="`Bìa sách ${book.ten_sach}`"
              class="detail-cover"
              contain
            ></v-img>
          </div>
          <p class="cover-caption">Ảnh bìa từ kho dữ liệu thư viện</p>
        </aside>

        <div class="detail-copy">
          <p class="eyebrow">{{ book.theloai?.ten_the_loai || "Sách" }}</p>
          <h1 class="detail-title">{{ book.ten_sach }}</h1>

          <p class="byline">
            Tác giả
            <strong>{{ book.tacgia?.ho_ten || "Đang cập nhật" }}</strong>
            <span v-if="book.nam_xuat_ban"> · {{ book.nam_xuat_ban }}</span>
          </p>

          <div v-if="isAdmin" class="price-row">
            <span class="price">{{ formatCurrency(book.don_gia) }}</span>
            <span class="price-note">Giá bìa · mức đền bù khi gặp sự cố</span>
          </div>

          <p class="description">{{ book.mo_ta }}</p>

          <dl class="spec-grid">
            <div class="spec">
              <dt>Trạng thái</dt>
              <dd :class="{ 'is-out': book.so_luong <= 0 }">
                {{
                  book.so_luong > 0
                    ? `Còn ${book.so_luong} cuốn`
                    : "Tạm hết sách"
                }}
              </dd>
            </div>
            <div class="spec">
              <dt>Năm xuất bản</dt>
              <dd>{{ book.nam_xuat_ban || "Đang cập nhật" }}</dd>
            </div>
            <div class="spec">
              <dt>Thể loại</dt>
              <dd>{{ book.theloai?.ten_the_loai || "Đang cập nhật" }}</dd>
            </div>
            <div v-if="book.nhaxuatban" class="spec">
              <dt>Nhà xuất bản</dt>
              <dd>{{ book.nhaxuatban.ten_nxb }}</dd>
            </div>
          </dl>

          <div class="detail-actions">
            <v-btn
              color="primary"
              variant="flat"
              size="large"
              rounded="lg"
              class="borrow-btn"
              :disabled="book.so_luong <= 0"
              @click="borrowBook"
            >
              <v-icon start size="19">mdi-book-check-outline</v-icon>
              {{ book.so_luong > 0 ? "Đăng ký mượn sách" : "Tạm hết sách" }}
            </v-btn>
            <p class="borrow-hint">
              Mượn tối đa 5 cuốn mỗi đầu sách · Thời hạn 14 ngày
            </p>
          </div>
        </div>
      </div>

      <div v-else class="detail-loading">
        <v-progress-circular indeterminate color="primary"></v-progress-circular>
        <p>Đang tải thông tin sách...</p>
      </div>

      <section class="reviews-section">
        <div class="section-head">
          <div>
            <p class="eyebrow">Độc giả</p>
            <h2 class="section-title">Đánh giá & nhận xét</h2>
          </div>
          <span class="review-count">
            {{ reviews.length ? `${reviews.length} đánh giá` : "Chưa có đánh giá" }}
          </span>
        </div>

        <div class="reviews-layout">
          <div class="review-list">
            <article
              v-for="(review, index) in reviews"
              :key="index"
              class="review-item"
            >
              <div class="review-head">
                <v-avatar size="38" class="review-avatar">
                  <span>{{ (review.name || "?").charAt(0) }}</span>
                </v-avatar>
                <div class="review-who">
                  <strong>{{ review.name }}</strong>
                  <span>{{ formatReviewDate(review.createAt) }}</span>
                </div>
                <v-rating
                  :model-value="review.rating"
                  :size="17"
                  color="amber-darken-2"
                  readonly
                  density="compact"
                />
              </div>
              <p class="review-text">{{ review.comment }}</p>
            </article>

            <div v-if="!reviews.length" class="no-reviews">
              <v-icon size="34" color="primary">mdi-comment-outline</v-icon>
              <p>Chưa có đánh giá nào cho cuốn sách này.</p>
            </div>
          </div>

          <aside class="review-form">
            <h3>Gửi đánh giá của bạn</h3>
            <p class="form-note">Chia sẻ cảm nhận sau khi đọc cuốn sách này.</p>

            <v-textarea
              v-model="newReview.comment"
              label="Nội dung nhận xét"
              variant="outlined"
              auto-grow
              rows="4"
              color="primary"
              class="mt-4"
            ></v-textarea>

            <div class="rating-row">
              <span>Đánh giá sao</span>
              <v-rating
                v-model="newReview.rating"
                :size="26"
                hover
                color="amber-darken-2"
                density="compact"
              />
            </div>

            <v-btn
              color="primary"
              variant="flat"
              block
              size="large"
              class="submit-review"
              @click="submitReview"
            >
              Gửi đánh giá
            </v-btn>
          </aside>
        </div>
      </section>
    </div>

    <v-dialog v-model="borrowDialog" max-width="520px">
      <v-card class="borrow-dialog">
        <div class="dialog-head">
          <p class="eyebrow">Phiếu mượn</p>
          <h2>Thông tin mượn sách</h2>
        </div>

        <v-card-text class="pt-5">
          <p
            v-if="borrowErrorMessage"
            class="error-note"
          >
            {{ borrowErrorMessage }}
          </p>

          <div class="borrow-book">
            <p class="borrow-book-title">{{ book?.ten_sach }}</p>
            <p v-if="isAdmin" class="borrow-book-price">
              Giá cọc / đền bù: {{ formatCurrency(book?.don_gia) }}
            </p>
          </div>

          <v-text-field
            v-model.number="borrowForm.quantity"
            label="Số lượng muốn mượn"
            type="number"
            min="1"
            max="5"
            variant="outlined"
            density="comfortable"
            color="primary"
            @input="checkQuantity"
          />

          <v-menu
            v-model="dateMenu"
            :close-on-content-click="false"
            transition="scale-transition"
            offset-y
          >
            <template #activator="{ props }">
              <v-text-field
                v-bind="props"
                v-model="borrowForm.borrowDate"
                label="Ngày bắt đầu mượn"
                readonly
                variant="outlined"
                density="comfortable"
                color="primary"
                append-inner-icon="mdi-calendar"
              />
            </template>

            <v-date-picker
              :model-value="borrowForm.borrowDate"
              @update:model-value="onSelectDate"
              :min="minDate"
              color="primary"
            />
          </v-menu>

          <div class="due-note">
            Ngày trả dự kiến (14 ngày): <strong>{{ dueDate }}</strong>
          </div>
        </v-card-text>

        <v-card-actions class="pa-5 pt-0">
          <v-spacer></v-spacer>
          <v-btn variant="text" @click="borrowDialog = false">Hủy</v-btn>
          <v-btn color="primary" variant="flat" @click="confirmBorrow">
            Xác nhận mượn
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import api from "@/services/api.service";
import { isAdmin as checkIsAdmin } from "@/auth";
import notify from "@/plugins/notify";

export default {
  name: "BookDetail",
  data() {
    return {
      book: null,
      reviews: [],
      newReview: {
        name: "",
        comment: "",
        rating: 0,
      },
      borrowDialog: false,
      dateMenu: false,
      borrowForm: {
        quantity: 1,
        borrowDate: new Date().toISOString().substr(0, 10),
      },
      borrowErrorMessage: "",
    };
  },
  computed: {
    isAdmin() {
      return checkIsAdmin();
    },
    minDate() {
      return new Date().toISOString().substr(0, 10);
    },
    dueDate() {
      const borrow = new Date(this.borrowForm.borrowDate);
      const due = new Date(borrow.setDate(borrow.getDate() + 14));
      return due.toISOString().substr(0, 10);
    },
  },
  async created() {
    const bookId = this.$route.params.id;

    try {
      const response = await api.get(`/api/books/${bookId}`);
      this.book = response.data;

      const commentsRes = await api.get(`/api/comments/books/${bookId}`);
      this.reviews = commentsRes.data
        .map((c) => ({
          name: c.user?.ho_ten || "Ẩn danh",
          comment: c.noi_dung,
          rating: c.ti_le || 3,
          createAt: c.ngay_tao,
        }))
        .reverse();
    } catch (error) {
      console.error("Lỗi khi tải chi tiết sách:", error);
    }
  },
  methods: {
    formatCurrency(value) {
      if (!value && value !== 0) return "0 ₫";
      return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
      }).format(value);
    },

    formatReviewDate(value) {
      if (!value) return "";
      return new Date(value).toLocaleString("vi-VN", {
        dateStyle: "short",
        timeStyle: "short",
      });
    },

    checkQuantity() {
      if (this.borrowForm.quantity > 5) {
        this.borrowForm.quantity = 5;
      }
      if (
        this.borrowForm.quantity < 1 &&
        this.borrowForm.quantity !== "" &&
        this.borrowForm.quantity !== null
      ) {
        this.borrowForm.quantity = 1;
      }
    },
    onSelectDate(date) {
      this.borrowForm.borrowDate = date;
      this.dateMenu = false;
    },
    async submitReview() {
      const user = JSON.parse(localStorage.getItem("user"));
      const userId = user?.id;

      if (!this.newReview.comment || this.newReview.rating <= 0) {
        notify.warning("Vui lòng nhập nhận xét và đánh giá.");
        return;
      }

      if (!userId) {
        notify.warning("Vui lòng đăng nhập để gửi đánh giá.");
        return;
      }

      try {
        const payload = {
          ma_doc_gia: userId,
          ma_sach: this.book._id,
          noi_dung: this.newReview.comment,
          ti_le: this.newReview.rating,
        };

        await api.post("/api/comments", payload);

        this.reviews.unshift({
          name: user.name,
          comment: payload.noi_dung,
          rating: payload.ti_le,
          createAt: new Date().toISOString(),
        });

        this.newReview = { comment: "", rating: 0 };
        notify.success("Cảm ơn bạn đã gửi đánh giá!");
      } catch (error) {
        console.error("Lỗi khi gửi đánh giá:", error);
        notify.error("Gửi đánh giá thất bại. Vui lòng thử lại.");
      }
    },
    borrowBook() {
      this.borrowDialog = true;
      this.borrowForm.quantity = 1;
      this.borrowErrorMessage = "";
    },

    async confirmBorrow() {
      const borrowDate = new Date(this.borrowForm.borrowDate);
      const today = new Date();
      this.borrowErrorMessage = "";

      if (borrowDate < new Date(today.toDateString())) {
        this.borrowErrorMessage = "Ngày mượn không được là ngày trong quá khứ.";
        return;
      }

      if (this.borrowForm.quantity <= 0) {
        this.borrowErrorMessage = "Số lượng phải lớn hơn 0.";
        return;
      }
      if (this.borrowForm.quantity > 5) {
        this.borrowErrorMessage =
          "Bạn chỉ được mượn tối đa 5 cuốn cho đầu sách này.";
        return;
      }
      if (this.book.so_luong < this.borrowForm.quantity) {
        this.borrowErrorMessage = `Số lượng trong kho chỉ còn ${this.book.so_luong} cuốn.`;
        return;
      }

      const user = JSON.parse(localStorage.getItem("user"));
      const userId = user?.id;
      if (!userId) {
        this.borrowErrorMessage = "Vui lòng đăng nhập để mượn sách.";
        return;
      }

      try {
        const historyRes = await api.get(`/api/borrows/user/${userId}`);
        const borrowHistory = historyRes.data;

        const now = new Date();
        now.setHours(0, 0, 0, 0);

        const hasOverdue = borrowHistory.some((item) => {
          if (item.trang_thai === "borrowing" && item.han_tra) {
            const dueDate = new Date(item.han_tra);
            dueDate.setHours(0, 0, 0, 0);
            return now > dueDate;
          }
          return false;
        });

        if (hasOverdue) {
          this.borrowErrorMessage =
            "Bạn có sách quá hạn chưa trả. Vui lòng trả sách trước khi mượn tiếp.";
          return;
        }

        await api.post("/api/borrows", {
          ma_doc_gia: userId,
          ma_sach: this.book._id,
          so_luong: this.borrowForm.quantity,
          ngay_muon: this.borrowForm.borrowDate,
          han_tra: this.dueDate,
        });

        notify.success("Đăng ký mượn sách thành công!");
        this.borrowDialog = false;
      } catch (err) {
        console.error(err);
        this.borrowErrorMessage =
          err?.response?.data?.message || "Có lỗi xảy ra khi xử lý.";
      }
    },
  },
};
</script>

<style scoped>
.detail-page {
  padding-top: 36px;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 32px;
  color: var(--muted);
  font-size: 0.82rem;
  font-weight: 500;
  text-decoration: none;
  transition: color 0.2s ease;
}

.back-link:hover {
  color: var(--red);
}

.detail-grid {
  display: grid;
  grid-template-columns: 0.86fr 1.14fr;
  align-items: start;
  gap: 64px;
  padding-bottom: 72px;
}

.cover-column {
  position: sticky;
  top: 104px;
}

.cover-panel {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 500px;
  padding: 38px;
  background: var(--paper);
  border: 1px solid var(--line);
}

.detail-cover {
  max-height: 480px;
  filter: drop-shadow(0 26px 34px rgba(26, 21, 18, 0.24));
}

.cover-caption {
  margin: 12px 0 0;
  color: var(--muted);
  font-size: 0.7rem;
  text-align: center;
}

.detail-title {
  margin: 0 0 14px;
  font-family: var(--font-display);
  font-size: clamp(2.1rem, 3.6vw, 3.3rem);
  font-weight: 600;
  line-height: 1.08;
  letter-spacing: -0.035em;
  color: var(--ink);
}

.byline {
  margin: 0 0 26px;
  color: var(--muted);
  font-size: 0.9rem;
}

.byline strong {
  color: var(--ink);
  font-weight: 600;
}

.price-row {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 12px;
  padding: 18px 0;
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
}

.price {
  color: var(--red);
  font-family: var(--font-display);
  font-size: 1.75rem;
  font-weight: 600;
}

.price-note {
  color: var(--muted);
  font-size: 0.74rem;
}

.description {
  margin: 26px 0;
  color: var(--ink-soft);
  font-size: 0.94rem;
  line-height: 1.8;
  text-align: justify;
}

.spec-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0;
  margin: 0 0 30px;
  border-top: 1px solid var(--line);
}

.spec {
  padding: 14px 16px 14px 0;
  border-bottom: 1px solid var(--line);
}

.spec:nth-child(even) {
  padding-left: 18px;
  border-left: 1px solid var(--line);
}

.spec dt {
  margin-bottom: 4px;
  color: var(--muted);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.spec dd {
  margin: 0;
  color: var(--ink);
  font-size: 0.86rem;
  font-weight: 600;
}

.spec dd.is-out {
  color: var(--red);
}

.detail-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.borrow-btn {
  align-self: flex-start;
  min-height: 54px;
  padding-inline: 28px;
  font-weight: 700;
}

.borrow-hint {
  margin: 0;
  color: var(--muted);
  font-size: 0.74rem;
}

.detail-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  padding: 90px 0;
  color: var(--muted);
}

.reviews-section {
  padding: 54px 0 0;
  border-top: 1px solid var(--line);
}

.review-count {
  color: var(--muted);
  font-size: 0.78rem;
}

.reviews-layout {
  display: grid;
  grid-template-columns: 1.3fr 0.7fr;
  align-items: start;
  gap: 56px;
}

.review-item {
  padding: 22px 0;
  border-bottom: 1px solid var(--line);
}

.review-item:first-child {
  padding-top: 0;
}

.review-head {
  display: flex;
  align-items: center;
  gap: 12px;
}

.review-avatar {
  background: var(--ivory-deep);
  color: var(--red);
  font-family: var(--font-display);
  font-weight: 600;
}

.review-who {
  display: flex;
  flex-direction: column;
  margin-right: auto;
}

.review-who strong {
  font-size: 0.86rem;
  color: var(--ink);
}

.review-who span {
  margin-top: 2px;
  color: var(--muted);
  font-size: 0.7rem;
}

.review-text {
  margin: 12px 0 0 50px;
  color: var(--ink-soft);
  font-size: 0.88rem;
  line-height: 1.7;
}

.no-reviews {
  padding: 34px 0;
  color: var(--muted);
  font-size: 0.86rem;
}

.no-reviews p {
  margin: 8px 0 0;
}

.review-form {
  position: sticky;
  top: 104px;
  padding: 26px;
  background: var(--paper);
  border: 1px solid var(--line);
}

.review-form h3 {
  margin: 0 0 6px;
  font-family: var(--font-display);
  font-size: 1.2rem;
  font-weight: 600;
}

.form-note {
  margin: 0;
  color: var(--muted);
  font-size: 0.8rem;
}

.rating-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 8px 0 20px;
  color: var(--ink-soft);
  font-size: 0.82rem;
}

.submit-review {
  min-height: 48px;
  font-weight: 700;
}

.dialog-head {
  padding: 26px 26px 18px;
  border-bottom: 1px solid var(--line);
}

.dialog-head h2 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 1.5rem;
  font-weight: 600;
}

.borrow-book {
  margin-bottom: 18px;
  padding: 14px 16px;
  background: var(--ivory);
  border-left: 3px solid var(--red);
}

.borrow-book-title {
  margin: 0 0 4px;
  color: var(--ink);
  font-family: var(--font-display);
  font-weight: 600;
}

.borrow-book-price {
  margin: 0;
  color: var(--red);
  font-size: 0.78rem;
  font-weight: 600;
}

.due-note {
  padding: 12px 14px;
  background: var(--red-soft);
  color: var(--red-deep);
  font-size: 0.8rem;
}

.error-note {
  margin: 0 0 14px;
  padding: 10px 12px;
  background: var(--red-soft);
  color: var(--red-deep);
  font-size: 0.8rem;
  font-weight: 500;
}

@media (max-width: 1024px) {
  .detail-grid {
    gap: 40px;
  }

  .reviews-layout {
    grid-template-columns: 1fr;
    gap: 34px;
  }

  .review-form {
    position: static;
  }
}

@media (max-width: 860px) {
  .detail-grid {
    grid-template-columns: 1fr;
  }

  .cover-column {
    position: static;
  }

  .cover-panel {
    min-height: 380px;
  }

  .detail-cover {
    max-height: 360px;
  }
}

@media (max-width: 600px) {
  .spec-grid {
    grid-template-columns: 1fr;
  }

  .spec:nth-child(even) {
    padding-left: 0;
    border-left: 0;
  }

  .borrow-btn {
    width: 100%;
  }

  .review-text {
    margin-left: 0;
  }
}
</style>
