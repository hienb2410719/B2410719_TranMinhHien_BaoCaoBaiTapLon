<template>
  <section v-if="books && books.length" class="shelf-section">
    <div class="wrap">
      <div class="section-head">
        <div>
          <p class="eyebrow">Kho sách</p>
          <h2 class="section-title">Mới trong thư viện</h2>
          <p>Danh mục sách đang có sẵn để bạn đăng ký mượn hôm nay.</p>
        </div>

        <router-link to="/books" class="text-link">
          Mở kho sách
          <v-icon size="18">mdi-arrow-right</v-icon>
        </router-link>
      </div>

      <div class="shelf-grid">
        <router-link
          v-for="book in visibleBooks"
          :key="book._id"
          :to="`/books/${book._id}`"
          class="shelf-item"
        >
          <div class="shelf-cover">
            <v-img
              :src="book.anh_bia || fallbackCover"
              :alt="`Bìa sách ${book.ten_sach}`"
              cover
            ></v-img>
          </div>

          <div class="shelf-info">
            <span class="shelf-tag">
              {{ book.ten_the_loai || book.ten_loai || "Sách" }}
            </span>
            <h3>{{ book.ten_sach }}</h3>
            <p>{{ book.ten_tac_gia || "Đang cập nhật tác giả" }}</p>
          </div>

          <v-icon class="shelf-arrow" size="20">mdi-arrow-top-right</v-icon>
        </router-link>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  books: {
    type: Array,
    default: () => [],
  },
});

const fallbackCover =
  "https://via.placeholder.com/240x340/F3EAE1/B31217?text=Thu+Vien";

const visibleBooks = computed(() => (props.books || []).slice(0, 8));
</script>

<style scoped>
.shelf-section {
  padding: 84px 0;
  background: var(--paper);
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
}

.shelf-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 48px;
}

.shelf-item {
  display: grid;
  grid-template-columns: 74px minmax(0, 1fr) 20px;
  align-items: center;
  gap: 18px;
  padding: 18px 0;
  border-bottom: 1px solid var(--line);
  color: var(--ink);
  text-decoration: none;
}

.shelf-cover {
  width: 74px;
  height: 104px;
  overflow: hidden;
  border: 1px solid var(--line);
  background: var(--ivory-deep);
}

.shelf-cover :deep(.v-img) {
  width: 100%;
  height: 100%;
  transition: transform 0.45s var(--ease);
}

.shelf-item:hover .shelf-cover :deep(.v-img) {
  transform: scale(1.04);
}

.shelf-info {
  min-width: 0;
}

.shelf-tag {
  display: block;
  margin-bottom: 6px;
  color: var(--red);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.shelf-info h3 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 1.02rem;
  font-weight: 600;
  line-height: 1.35;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.shelf-info p {
  margin: 5px 0 0;
  font-size: 0.78rem;
  color: var(--muted);
}

.shelf-arrow {
  color: var(--line-strong);
  transition: color 0.2s ease, transform 0.2s ease;
}

.shelf-item:hover .shelf-arrow {
  color: var(--red);
  transform: translate(2px, -2px);
}

.shelf-item:hover .shelf-info h3 {
  color: var(--red);
}

@media (max-width: 900px) {
  .shelf-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .shelf-section {
    padding: 56px 0;
  }

  .shelf-item {
    grid-template-columns: 64px minmax(0, 1fr) 18px;
    gap: 14px;
  }

  .shelf-cover {
    width: 64px;
    height: 90px;
  }
}
</style>
