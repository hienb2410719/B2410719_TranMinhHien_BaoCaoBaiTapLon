<template>
  <section class="features-section">
    <div class="wrap">
      <div class="features-head">
        <div>
          <p class="eyebrow">Tiện ích</p>
          <h2 class="section-title">Mượn sách dễ như đọc sách.</h2>
        </div>
        <p class="features-lede">
          Mọi bước từ tìm sách, đăng ký mượn đến trả sách đều nằm trong cùng một
          tài khoản. Bạn chỉ cần chọn sách và bắt đầu đọc.
        </p>
      </div>

      <div class="feature-grid">
        <article v-for="(feature, index) in features" :key="feature.title" class="feature">
          <div class="feature-top">
            <span class="feature-number">{{ String(index + 1).padStart(2, "0") }}</span>
            <v-icon size="26" class="feature-icon">{{ feature.icon }}</v-icon>
          </div>

          <h3>{{ feature.title }}</h3>
          <p>{{ feature.description }}</p>

          <router-link v-if="feature.link" :to="feature.link" class="feature-link">
            {{ feature.label }}
            <v-icon size="16">mdi-arrow-right</v-icon>
          </router-link>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup>
const features = [
  {
    icon: "mdi-book-search-outline",
    title: "Tìm sách theo nhu cầu",
    description:
      "Lọc theo thể loại, tìm theo tên sách hoặc tác giả và xem thông tin chi tiết trước khi mượn.",
    link: "/books",
    label: "Tra cứu kho sách",
  },
  {
    icon: "mdi-calendar-check-outline",
    title: "Theo dõi hạn trả",
    description:
      "Mỗi phiếu mượn có ngày trả dự kiến rõ ràng, kèm trạng thái để bạn không bỏ lỡ hạn.",
    link: "/borrowed-books",
    label: "Xem lịch sử mượn",
  },
  {
    icon: "mdi-star-circle-outline",
    title: "Đánh giá sau khi đọc",
    description:
      "Chia sẻ cảm nhận và chấm điểm cuốn sách để những độc giả sau chọn được cuốn phù hợp.",
    link: "/books",
    label: "Chọn sách để đánh giá",
  },
  {
    icon: "mdi-account-cog-outline",
    title: "Quản lý tài khoản",
    description:
      "Cập nhật thông tin cá nhân, ảnh đại diện và xem lại những đánh giá bạn đã viết.",
    link: "/profile",
    label: "Mở hồ sơ",
  },
];
</script>

<style scoped>
.features-section {
  padding: 84px 0;
  background: var(--ivory);
}

.features-head {
  display: grid;
  grid-template-columns: 1fr 0.8fr;
  align-items: end;
  gap: 48px;
  margin-bottom: 46px;
}

.features-lede {
  margin: 0;
  max-width: 430px;
  justify-self: end;
  color: var(--muted);
  font-size: 0.95rem;
  line-height: 1.75;
}

.feature-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  border-top: 1px solid var(--line-strong);
  border-bottom: 1px solid var(--line);
}

.feature {
  padding: 28px 24px 30px;
  border-right: 1px solid var(--line);
  transition: background-color 0.25s ease;
}

.feature:last-child {
  border-right: 0;
}

.feature:hover {
  background: var(--paper);
}

.feature-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 30px;
}

.feature-number {
  font-family: var(--font-display);
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--muted);
}

.feature-icon {
  color: var(--red);
}

.feature h3 {
  margin: 0 0 10px;
  font-family: var(--font-display);
  font-size: 1.12rem;
  font-weight: 600;
  line-height: 1.3;
  color: var(--ink);
}

.feature p {
  margin: 0 0 22px;
  color: var(--muted);
  font-size: 0.84rem;
  line-height: 1.7;
}

.feature-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--red);
  font-size: 0.76rem;
  font-weight: 700;
  text-decoration: none;
}

.feature-link .v-icon {
  transition: transform 0.25s var(--ease);
}

.feature-link:hover .v-icon {
  transform: translateX(4px);
}

@media (max-width: 1024px) {
  .feature-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .feature:nth-child(2) {
    border-right: 0;
  }

  .feature:nth-child(-n + 2) {
    border-bottom: 1px solid var(--line);
  }
}

@media (max-width: 860px) {
  .features-section {
    padding: 64px 0;
  }

  .features-head {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .features-lede {
    justify-self: start;
  }
}

@media (max-width: 560px) {
  .feature-grid {
    grid-template-columns: 1fr;
  }

  .feature {
    border-right: 0;
    border-bottom: 1px solid var(--line);
  }

  .feature:last-child {
    border-bottom: 0;
  }
}
</style>
