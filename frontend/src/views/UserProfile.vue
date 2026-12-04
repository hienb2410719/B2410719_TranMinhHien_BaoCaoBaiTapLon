<template>
  <div class="page profile-page">
    <div v-if="user" class="wrap">
      <section class="profile-hero">
        <p class="eyebrow eyebrow--light">
          {{ isStaffAccount ? "Hồ sơ quản trị" : "Hồ sơ độc giả" }}
        </p>
        <h1>{{ user.ho_ten }}</h1>

        <v-chip class="role-chip" size="small">
          {{ profileRoleLabel }}
        </v-chip>
      </section>

      <div class="profile-card">
        <div class="profile-top">
          <v-avatar size="112" class="profile-avatar">
            <v-img
              :src="user.anh_dai_dien || user.avatar || defaultAvatar"
              alt="Ảnh đại diện"
              cover
            ></v-img>
          </v-avatar>

          <v-btn
            color="primary"
            variant="flat"
            rounded="lg"
            prepend-icon="mdi-account-edit-outline"
            class="edit-btn"
            @click="editProfile"
          >
            Chỉnh sửa hồ sơ
          </v-btn>
        </div>

        <div class="profile-intro">
          <h2>{{ user.ho_ten }}</h2>
          <p>{{ user.email }}</p>
        </div>

        <div class="info-grid">
          <div class="info-item">
            <v-icon size="20">mdi-gender-male-female</v-icon>
            <div>
              <span>Giới tính</span>
              <strong>{{ user.phai || "---" }}</strong>
            </div>
          </div>

          <div class="info-item">
            <v-icon size="20">mdi-cake-variant-outline</v-icon>
            <div>
              <span>Ngày sinh</span>
              <strong>{{ formatDate(user.ngaysinh) }}</strong>
            </div>
          </div>

          <div class="info-item">
            <v-icon size="20">mdi-phone-outline</v-icon>
            <div>
              <span>Số điện thoại</span>
              <strong>{{ user.so_dien_thoai || "---" }}</strong>
            </div>
          </div>

          <div class="info-item">
            <v-icon size="20">mdi-email-outline</v-icon>
            <div>
              <span>Email</span>
              <strong>{{ user.email || "---" }}</strong>
            </div>
          </div>

          <div class="info-item info-item--wide">
            <v-icon size="20">mdi-map-marker-outline</v-icon>
            <div>
              <span>Địa chỉ</span>
              <strong>{{ user.dia_chi || "---" }}</strong>
            </div>
          </div>
        </div>
      </div>

      <template v-if="!isStaffAccount">
        <section class="reviews-block">
          <div class="reviews-head">
            <div>
              <p class="eyebrow">Của bạn</p>
              <h2 class="section-title">Đánh giá đã viết</h2>
            </div>
            <v-fade-transition>
              <v-chip
                v-if="deleteMessage"
                color="success"
                variant="flat"
                size="small"
              >
                <v-icon start size="14">mdi-check-circle</v-icon>
                {{ deleteMessage }}
              </v-chip>
            </v-fade-transition>
          </div>

          <div v-if="reviews.length" class="review-list">
            <article v-for="(review, index) in reviews" :key="index" class="review-item">
              <div class="review-top">
                <h3>{{ review.bookTitle }}</h3>
                <div class="review-actions">
                  <v-btn
                    icon="mdi-pencil-outline"
                    size="x-small"
                    color="primary"
                    variant="text"
                    aria-label="Sửa đánh giá"
                    @click="openEditReview(review)"
                  ></v-btn>
                  <v-btn
                    icon="mdi-delete-outline"
                    size="x-small"
                    color="grey"
                    variant="text"
                    aria-label="Xóa đánh giá"
                    @click="deleteReview(review._id)"
                  ></v-btn>
                </div>
              </div>

              <div class="review-meta">
                <v-rating
                  :model-value="review.rating"
                  color="amber-darken-2"
                  density="compact"
                  size="small"
                  readonly
                  half-increments
                ></v-rating>
                <span>{{ review.date }}</span>
              </div>

              <p class="review-comment">“{{ review.comment }}”</p>
            </article>
          </div>

          <div v-else class="reviews-empty">
            <v-icon size="32" color="primary">mdi-comment-outline</v-icon>
            <p>Bạn chưa viết đánh giá nào.</p>
            <router-link to="/books" class="text-link">
              Chọn một cuốn sách để đánh giá
              <v-icon size="16">mdi-arrow-right</v-icon>
            </router-link>
          </div>
        </section>
      </template>
    </div>

    <v-dialog
      v-model="editDialog"
      max-width="600"
      persistent
      transition="dialog-bottom-transition"
    >
      <v-card class="edit-dialog">
        <div class="dialog-head">
          <p class="eyebrow">Hồ sơ</p>
          <h2>Chỉnh sửa hồ sơ</h2>
        </div>

        <v-card-text class="pt-5">
          <v-alert
            v-if="serverError"
            type="error"
            variant="tonal"
            density="compact"
            class="mb-4"
          >
            {{ serverError }}
          </v-alert>

          <div class="avatar-edit">
            <div class="position-relative">
              <v-avatar size="96" class="edit-avatar">
                <v-img
                  :src="editForm.avatar || user?.avatar || defaultAvatar"
                  cover
                ></v-img>
              </v-avatar>
              <v-btn
                icon="mdi-camera"
                size="small"
                color="primary"
                class="camera-btn"
                aria-label="Đổi ảnh đại diện"
                @click="$refs.fileInput.click()"
              ></v-btn>
              <input
                type="file"
                ref="fileInput"
                accept="image/*"
                class="d-none"
                @change="handleAvatarUpload"
              />
            </div>
          </div>

          <v-row dense>
            <v-col cols="12">
              <v-text-field
                v-model="editForm.name"
                label="Họ và tên"
                variant="outlined"
                density="comfortable"
                color="primary"
                prepend-inner-icon="mdi-account"
              ></v-text-field>
            </v-col>

            <v-col cols="12" sm="6">
              <v-select
                v-model="editForm.phai"
                :items="['Nam', 'Nữ']"
                label="Giới tính"
                variant="outlined"
                density="comfortable"
                color="primary"
                prepend-inner-icon="mdi-gender-male-female"
              ></v-select>
            </v-col>

            <v-col cols="12" sm="6">
              <v-text-field
                v-model="editForm.ngaysinh"
                label="Ngày sinh"
                type="date"
                variant="outlined"
                density="comfortable"
                color="primary"
                prepend-inner-icon="mdi-calendar"
              ></v-text-field>
            </v-col>

            <v-col cols="12" sm="6">
              <v-text-field
                v-model="editForm.phone"
                label="Số điện thoại"
                variant="outlined"
                density="comfortable"
                color="primary"
                prepend-inner-icon="mdi-phone"
              ></v-text-field>
            </v-col>

            <v-col cols="12" sm="6">
              <v-text-field
                v-model="editForm.email"
                label="Email"
                variant="outlined"
                density="comfortable"
                color="primary"
                prepend-inner-icon="mdi-email"
              ></v-text-field>
            </v-col>

            <v-col cols="12">
              <v-text-field
                v-model="editForm.address"
                label="Địa chỉ"
                variant="outlined"
                density="comfortable"
                color="primary"
                prepend-inner-icon="mdi-map-marker"
              ></v-text-field>
            </v-col>
          </v-row>
        </v-card-text>

        <v-card-actions class="pa-5 pt-0">
          <v-spacer></v-spacer>
          <v-btn variant="text" @click="closeDialog">Hủy bỏ</v-btn>
          <v-btn color="primary" variant="flat" @click="saveProfile">
            Lưu thay đổi
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="editReviewDialog" max-width="560">
      <v-card class="edit-dialog">
        <div class="dialog-head">
          <p class="eyebrow">Đánh giá</p>
          <h2>Sửa đánh giá</h2>
        </div>

        <v-card-text class="pt-5">
          <v-alert
            v-if="reviewError"
            type="error"
            variant="tonal"
            density="compact"
            class="mb-4"
          >
            {{ reviewError }}
          </v-alert>

          <p class="review-book-title">
            {{ editingReview?.bookTitle }}
          </p>

          <div class="review-rating">
            <span>Đánh giá</span>
            <v-rating
              v-model="reviewForm.rating"
              color="amber-darken-2"
              density="comfortable"
              size="28"
              half-increments
            ></v-rating>
          </div>

          <v-textarea
            v-model="reviewForm.comment"
            label="Nội dung đánh giá"
            variant="outlined"
            density="comfortable"
            rows="4"
            color="primary"
            counter="1000"
            maxlength="1000"
          ></v-textarea>
        </v-card-text>

        <v-card-actions class="pa-5 pt-0">
          <v-spacer></v-spacer>
          <v-btn variant="text" @click="closeReviewDialog">Hủy bỏ</v-btn>
          <v-btn color="primary" variant="flat" @click="saveReview">
            Lưu đánh giá
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar
      v-model="snackbar"
      color="success"
      timeout="3000"
      location="top right"
      variant="flat"
      elevation="4"
    >
      <div class="d-flex align-center">
        <v-icon start icon="mdi-check-circle" class="mr-2"></v-icon>
        <span class="font-weight-medium">{{ snackbarMessage }}</span>
      </div>
      <template v-slot:actions>
        <v-btn
          color="white"
          variant="text"
          icon="mdi-close"
          @click="snackbar = false"
        ></v-btn>
      </template>
    </v-snackbar>
  </div>
</template>

<script>
import api from "@/services/api.service";
import { uploadToCloundinary } from "@/utils/uploadToCloudinary";
import { confirmDialog } from "@/plugins/notify";

export default {
  name: "UserProfile",
  data() {
    return {
      user: null,
      reviews: [],
      editDialog: false,
      editForm: {
        name: "",
        email: "",
        phone: "",
        address: "",
        phai: "",
        ngaysinh: "",
        avatar: null,
      },
      serverError: "",
      deleteMessage: "",
      editReviewDialog: false,
      editingReview: null,
      reviewError: "",
      reviewForm: {
        rating: 5,
        comment: "",
      },
      defaultAvatar: "https://cdn-icons-png.flaticon.com/512/8345/8345328.png",
      snackbar: false,
      snackbarMessage: "",
    };
  },
  computed: {
    isStaffAccount() {
      return ["admin", "staff"].includes(this.user?.vai_tro);
    },
    profileRoleLabel() {
      if (this.user?.vai_tro === "admin") return "Quản trị viên";
      if (this.user?.vai_tro === "staff") return "Nhân viên thư viện";
      return "Độc giả thân thiết";
    },
  },
  mounted() {
    this.fetchUserProfile();
    this.fetchUserBorrows();
    this.fetchUserComments();
  },
  methods: {
    getStatusColor(status) {
      switch (status) {
        case "pending":
          return "warning";
        case "borrowing":
          return "blue";
        case "returned":
          return "success";
        default:
          return "grey";
      }
    },
    getStatusText(status) {
      switch (status) {
        case "pending":
          return "Chờ duyệt";
        case "borrowing":
          return "Đang mượn";
        case "returned":
          return "Đã trả";
        default:
          return "Không xác định";
      }
    },

    openEditReview(review) {
      this.editingReview = review;
      this.reviewForm = {
        rating: review.rating || 5,
        comment: review.comment || "",
      };
      this.reviewError = "";
      this.editReviewDialog = true;
    },

    closeReviewDialog() {
      this.editReviewDialog = false;
      this.reviewError = "";
    },

    async saveReview() {
      if (!this.editingReview) return;

      if (!this.reviewForm.comment.trim()) {
        this.reviewError = "Vui lòng nhập nội dung đánh giá";
        return;
      }

      try {
        await api.put(`/api/comments/${this.editingReview._id}`, {
          noi_dung: this.reviewForm.comment.trim(),
          ti_le: this.reviewForm.rating,
        });

        this.editingReview.comment = this.reviewForm.comment.trim();
        this.editingReview.rating = this.reviewForm.rating;
        this.editReviewDialog = false;
        this.snackbarMessage = "Cập nhật đánh giá thành công!";
        this.snackbar = true;
      } catch (error) {
        this.reviewError =
          error.response?.data?.message ||
          "Cập nhật đánh giá thất bại. Vui lòng thử lại.";
      }
    },

    async deleteReview(commentId) {
      const ok = await confirmDialog({
        title: "Xoá đánh giá",
        message: "Bạn có chắc muốn xoá đánh giá này?",
        confirmText: "Xoá",
      });
      if (!ok) return;
      try {
        await api.delete(`/api/comments/${commentId}`);
        this.reviews = this.reviews.filter((r) => r._id !== commentId);
        this.deleteMessage = "Đánh giá đã được xoá thành công";
        setTimeout(() => (this.deleteMessage = ""), 3000);
      } catch (error) {
        console.error("Lỗi khi xoá đánh giá:", error);
      }
    },

    async handleAvatarUpload(event) {
      const file = event.target.files[0];
      if (file) {
        try {
          const uploadedUrl = await uploadToCloundinary(file, "image");
          this.editForm.avatar = uploadedUrl;
        } catch (err) {
          console.error("Upload ảnh thất bại:", err);
          this.serverError = "Upload ảnh thất bại. Vui lòng thử lại.";
        }
      }
    },

    editProfile() {
      if (this.user) {
        this.editForm = {
          name: this.user.ho_ten,
          email: this.user.email,
          phone: this.user.so_dien_thoai,
          address: this.user.dia_chi,
          phai: this.user.phai,
          ngaysinh: this.user.ngaysinh
            ? new Date(this.user.ngaysinh).toISOString().split("T")[0]
            : "",
          avatar: this.user.anh_dai_dien || this.user.avatar || "",
        };
        this.editDialog = true;
      }
    },

    closeDialog() {
      this.editDialog = false;
      this.serverError = "";
    },

    async saveProfile() {
      if (
        !this.editForm.name ||
        !this.editForm.email ||
        !this.editForm.phone ||
        !this.editForm.address ||
        !this.editForm.phai ||
        !this.editForm.ngaysinh
      ) {
        this.serverError = "Vui lòng nhập đầy đủ thông tin";
        return;
      }

      const payload = {
        ho_ten: this.editForm.name,
        email: this.editForm.email,
        so_dien_thoai: this.editForm.phone,
        dia_chi: this.editForm.address,
        phai: this.editForm.phai,
        ngaysinh: this.editForm.ngaysinh,
        avatar: this.editForm.avatar || this.user.avatar,
        vai_tro: this.user.vai_tro,
      };

      try {
        const response = await api.put(`/api/users/${this.user._id}`, payload);
        const updated = response.data?.data || response.data;
        this.user = { ...this.user, ...updated };
        this.editDialog = false;
        this.serverError = "";
        this.snackbarMessage = "Cập nhật hồ sơ thành công!";
        this.snackbar = true;
        await this.fetchUserProfile();
      } catch (error) {
        this.serverError =
          error.response?.data?.message ||
          "Cập nhật không thành công. Vui lòng thử lại.";
      }
    },

    async fetchUserProfile() {
      try {
        const response = await api.get("/api/users/profile");
        this.user = response.data;
      } catch (error) {
        console.error("Lỗi khi tải thông tin người dùng:", error);
        this.$router.push("/login");
      }
    },

    async fetchUserComments() {
      try {
        const user = JSON.parse(localStorage.getItem("user"));
        const userId = user?.id;
        if (!userId) return;

        const response = await api.get(`/api/comments/users/${userId}`);
        this.reviews = response.data.map((item) => ({
          bookTitle: item.ten_sach,
          rating: item.ti_le,
          comment: item.noi_dung,
          date: this.formatDate(item.ngay_tao),
          _id: item._id,
        }));
      } catch (error) {
        console.error("Lỗi khi tải đánh giá:", error);
      }
    },

    async fetchUserBorrows() {
      try {
        const user = JSON.parse(localStorage.getItem("user"));
        const userId = user?.id;
        if (!userId) return;

        const response = await api.get(`/api/borrows/user/${userId}`);
        this.borrowedBooks = response.data || [];
      } catch (error) {
        console.error("Lỗi khi tải thông tin mượn:", error);
      }
    },

    formatDate(date) {
      return date ? new Date(date).toLocaleDateString("vi-VN") : "---";
    },
  },
};
</script>

<style scoped>
.profile-page {
  padding-top: 40px;
}

.profile-hero {
  position: relative;
  overflow: hidden;
  padding: 42px 44px 76px;
  background: var(--red);
  color: #fff;
}

.profile-hero::after {
  content: "“";
  position: absolute;
  right: 10px;
  bottom: -110px;
  font-family: var(--font-display);
  font-size: 300px;
  line-height: 1;
  color: rgba(255, 255, 255, 0.08);
  pointer-events: none;
}

.eyebrow--light {
  color: rgba(255, 255, 255, 0.74);
}

.eyebrow--light::before {
  background: rgba(255, 255, 255, 0.5);
}

.profile-hero h1 {
  margin: 0 0 14px;
  font-family: var(--font-display);
  font-size: clamp(2rem, 4vw, 3rem);
  font-weight: 700;
  letter-spacing: -0.035em;
  color: #fff;
}

.role-chip {
  background: rgba(255, 255, 255, 0.16);
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.profile-card {
  position: relative;
  margin-top: -44px;
  padding: 0 44px 36px;
  background: var(--paper);
  border: 1px solid var(--line);
  border-top: 0;
}

.profile-top {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
}

.profile-avatar {
  border: 5px solid var(--paper);
  background: var(--paper);
}

.edit-btn {
  margin-bottom: 20px;
}

.profile-intro {
  margin-bottom: 26px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--line);
}

.profile-intro h2 {
  margin: 20px 0 4px;
  font-family: var(--font-display);
  font-size: 1.3rem;
  font-weight: 700;
}

.profile-intro p {
  margin: 0;
  color: var(--muted);
  font-size: 0.84rem;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 22px 28px;
}

.info-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.info-item .v-icon {
  margin-top: 3px;
  color: var(--red);
  flex: 0 0 auto;
}

.info-item span {
  display: block;
  margin-bottom: 3px;
  color: var(--muted);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.info-item strong {
  color: var(--ink);
  font-size: 0.88rem;
  font-weight: 500;
  overflow-wrap: anywhere;
}

.info-item--wide {
  grid-column: span 4;
}

.reviews-block {
  margin-top: 30px;
  padding: 34px 36px;
  background: var(--paper);
  border: 1px solid var(--line);
}

.reviews-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 12px;
}

.review-list {
  border-top: 1px solid var(--line);
}

.review-item {
  padding: 20px 0;
  border-bottom: 1px solid var(--line);
}

.review-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.review-top h3 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 1rem;
  font-weight: 600;
}

.review-actions {
  display: flex;
  align-items: center;
  gap: 2px;
}

.review-book-title {
  margin: 0 0 16px;
  font-family: var(--font-display);
  font-size: 1.05rem;
  font-weight: 600;
  color: var(--ink);
}

.review-rating {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 14px;
}

.review-rating span {
  color: var(--muted);
  font-size: 0.78rem;
  font-weight: 600;
}

.review-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 6px 0 8px;
}

.review-meta span {
  color: var(--muted);
  font-size: 0.72rem;
}

.review-comment {
  margin: 0;
  color: var(--ink-soft);
  font-size: 0.86rem;
  line-height: 1.7;
}

.reviews-empty {
  padding: 40px 0 26px;
  text-align: center;
  color: var(--muted);
}

.reviews-empty p {
  margin: 10px 0 14px;
  font-size: 0.86rem;
}

.reviews-empty .text-link {
  justify-content: center;
}

.dialog-head {
  padding: 24px 24px 18px;
  border-bottom: 1px solid var(--line);
}

.dialog-head h2 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 1.4rem;
  font-weight: 600;
}

.avatar-edit {
  display: flex;
  justify-content: center;
  margin-bottom: 22px;
}

.edit-avatar {
  border: 3px solid var(--ivory-deep);
}

.camera-btn {
  position: absolute;
  right: -2px;
  bottom: -2px;
}

@media (max-width: 900px) {
  .info-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .info-item--wide {
    grid-column: span 2;
  }
}

@media (max-width: 600px) {
  .profile-page {
    padding-top: 24px;
  }

  .profile-hero {
    padding: 32px 24px 66px;
  }

  .profile-card {
    padding: 0 22px 28px;
  }

  .profile-top {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .edit-btn {
    margin: -8px 0 14px;
    width: 100%;
  }

  .info-grid {
    grid-template-columns: 1fr;
  }

  .info-item--wide {
    grid-column: span 1;
  }

  .reviews-block {
    padding: 26px 22px;
  }
}
</style>
