<template>
  <section v-if="books && books.length" class="top-books">
    <div class="wrap">
      <div class="section-head">
        <div>
          <p class="eyebrow">Tuyển chọn</p>
          <h2 class="section-title">Sách nổi bật</h2>
          <p>Những đầu sách được độc giả quan tâm nhiều nhất trong thư viện.</p>
        </div>

        <router-link to="/books" class="text-link">
          Xem tất cả sách
          <v-icon size="18">mdi-arrow-right</v-icon>
        </router-link>
      </div>

      <div class="book-grid">
        <router-link
          v-for="book in books"
          :key="book._id"
          :to="`/books/${book._id}`"
          class="book-card"
        >
          <div class="book-cover">
            <v-img
              :src="book.anh_bia || fallbackCover"
              :alt="`Bìa sách ${book.ten_sach}`"
              cover
            >
              <template v-slot:placeholder>
                <div class="d-flex align-center justify-center fill-height">
                  <v-progress-circular
                    indeterminate
                    color="primary"
                    size="26"
                  ></v-progress-circular>
                </div>
              </template>
            </v-img>
          </div>

          <div class="book-body">
            <span v-if="book.the_loai" class="book-tag">
              {{ book.the_loai.ten_the_loai }}
            </span>
            <h3 class="book-name">{{ book.ten_sach }}</h3>
            <p class="book-author">{{ book.ten_tac_gia || "Đang cập nhật" }}</p>

            <span class="card-cta">
              Xem chi tiết
              <v-icon size="16">mdi-arrow-top-right</v-icon>
            </span>
          </div>
        </router-link>
      </div>
    </div>
  </section>
</template>

<script>
export default {
  name: "TopBooks",
  props: {
    books: {
      type: Array,
      required: true,
    },
  },
  data() {
    return {
      fallbackCover:
        "https://via.placeholder.com/400x600/F3EAE1/B31217?text=Thu+Vien",
    };
  },
};
</script>

<style scoped>
.top-books {
  padding: 84px 0;
  background: var(--ivory);
}

.book-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 26px;
}

.book-card {
  display: flex;
  flex-direction: column;
  color: var(--ink);
  text-decoration: none;
  border: 1px solid var(--line);
  background: var(--paper);
  transition: transform 0.28s var(--ease), border-color 0.28s var(--ease),
    box-shadow 0.28s var(--ease);
}

.book-card:hover {
  transform: translateY(-5px);
  border-color: rgba(179, 18, 23, 0.35);
  box-shadow: var(--shadow-soft);
}

.book-cover {
  position: relative;
  aspect-ratio: 3 / 4;
  overflow: hidden;
  background: var(--ivory-deep);
  border-bottom: 1px solid var(--line);
}

.book-cover :deep(.v-img) {
  width: 100%;
  height: 100%;
  transition: transform 0.5s var(--ease);
}

.book-card:hover .book-cover :deep(.v-img) {
  transform: scale(1.035);
}

.book-body {
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: 18px 18px 20px;
}

.book-tag {
  align-self: flex-start;
  margin-bottom: 10px;
  color: var(--red);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.book-name {
  margin: 0;
  font-family: var(--font-display);
  font-size: 1.02rem;
  font-weight: 600;
  line-height: 1.35;
  color: var(--ink);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.book-author {
  margin: 8px 0 18px;
  font-size: 0.78rem;
  color: var(--muted);
}

.card-cta {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: auto;
  padding-top: 12px;
  border-top: 1px solid var(--line);
  color: var(--red);
  font-size: 0.76rem;
  font-weight: 700;
}

.card-cta .v-icon {
  transition: transform 0.25s var(--ease);
}

.book-card:hover .card-cta .v-icon {
  transform: translate(3px, -3px);
}

@media (max-width: 1100px) {
  .book-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 860px) {
  .top-books {
    padding: 64px 0;
  }

  .book-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 520px) {
  .book-grid {
    gap: 14px;
  }

  .book-body {
    padding: 14px 14px 16px;
  }

  .book-name {
    font-size: 0.95rem;
  }

  .card-cta {
    font-size: 0.72rem;
  }
}
</style>
