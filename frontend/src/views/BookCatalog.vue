<template>
  <div class="page catalog-page">
    <section class="page-hero">
      <div class="wrap">
        <p class="eyebrow">Kho sách</p>
        <h1>Thư viện sách</h1>
        <p>
          Tìm theo tên sách, tác giả hoặc thể loại. Mỗi đầu sách đều có thông
          tin chi tiết trước khi bạn đăng ký mượn.
        </p>
      </div>
    </section>

    <div class="wrap">
      <v-card class="filter-bar" flat>
        <v-row dense align="center">
          <v-col cols="12" md="4">
            <v-text-field
              v-model="searchQuery"
              placeholder="Tìm kiếm tên sách hoặc tác giả..."
              prepend-inner-icon="mdi-magnify"
              variant="outlined"
              density="comfortable"
              hide-details
              color="primary"
              @input="filterBooks"
            ></v-text-field>
          </v-col>

          <v-col cols="12" sm="6" md="2">
            <v-select
              v-model="selectedGenre"
              :items="genres"
              label="Thể loại"
              prepend-inner-icon="mdi-shape-outline"
              variant="outlined"
              density="comfortable"
              hide-details
              color="primary"
              @update:modelValue="filterBooks"
            ></v-select>
          </v-col>

          <v-col cols="12" sm="6" md="2">
            <v-select
              v-model="selectedAuthor"
              :items="authors"
              label="Tác giả"
              prepend-inner-icon="mdi-fountain-pen-tip"
              variant="outlined"
              density="comfortable"
              hide-details
              color="primary"
              @update:modelValue="filterBooks"
            ></v-select>
          </v-col>

          <v-col cols="12" sm="6" md="2">
            <v-select
              v-model="selectedPublisher"
              :items="publishers"
              label="Nhà xuất bản"
              prepend-inner-icon="mdi-office-building-outline"
              variant="outlined"
              density="comfortable"
              hide-details
              color="primary"
              @update:modelValue="filterBooks"
            ></v-select>
          </v-col>

          <v-col cols="12" sm="6" md="2">
            <v-select
              v-model="itemsPerPage"
              :items="[10, 20, 50]"
              label="Hiển thị"
              prepend-inner-icon="mdi-format-list-numbered"
              variant="outlined"
              density="comfortable"
              hide-details
              color="primary"
              @update:modelValue="updatePagination"
            ></v-select>
          </v-col>
        </v-row>
      </v-card>

      <div class="results-meta">
        <span>
          <strong>{{ filteredBooks.length }}</strong> đầu sách phù hợp
        </span>
        <v-btn
          v-if="hasActiveFilters"
          variant="text"
          size="small"
          color="primary"
          @click="resetFilters"
        >
          Xóa bộ lọc
        </v-btn>
      </div>

      <div v-if="filteredBooks.length === 0" class="empty-state">
        <v-icon size="54" color="primary">mdi-book-off-outline</v-icon>
        <h3>Không tìm thấy sách phù hợp</h3>
        <p>Thử từ khóa khác hoặc xóa bộ lọc để xem toàn bộ kho sách.</p>
        <v-btn color="primary" variant="flat" @click="resetFilters">
          Xem tất cả sách
        </v-btn>
      </div>

      <v-row v-else class="book-grid">
        <v-col
          v-for="book in paginatedBooks"
          :key="book._id"
          cols="12"
          sm="6"
          md="4"
          lg="3"
        >
          <article class="catalog-card">
            <div class="cover-wrap">
              <v-img
                :src="book.anh_bia"
                :alt="`Bìa sách ${book.ten_sach}`"
                :aspect-ratio="3 / 4"
                cover
                class="catalog-cover"
              >
                <template v-slot:placeholder>
                  <div class="d-flex align-center justify-center fill-height">
                    <v-progress-circular
                      indeterminate
                      color="primary"
                    ></v-progress-circular>
                  </div>
                </template>
              </v-img>

              <span v-if="book.ten_the_loai" class="genre-badge">
                {{ book.ten_the_loai }}
              </span>
            </div>

            <div class="card-body">
              <h3 class="book-title" :title="book.ten_sach">
                {{ book.ten_sach }}
              </h3>

              <p class="book-author">
                <v-icon size="15">mdi-account-edit-outline</v-icon>
                {{ book.ten_tac_gia }}
              </p>

              <div class="card-actions">
                <router-link
                  :to="`/books/${book._id}`"
                  class="detail-link"
                >
                  Chi tiết
                  <v-icon size="16">mdi-arrow-right</v-icon>
                </router-link>

                <v-btn
                  variant="text"
                  density="comfortable"
                  icon
                  color="primary"
                  :aria-label="
                    expanded[book._id] ? 'Ẩn mô tả' : 'Hiện mô tả'
                  "
                  @click="toggleExpand(book._id)"
                >
                  <v-icon
                    :class="{ 'rotate-180': expanded[book._id] }"
                    class="transition-transform"
                  >
                    mdi-chevron-down
                  </v-icon>
                </v-btn>
              </div>
            </div>

            <v-expand-transition>
              <div v-show="expanded[book._id]" class="card-description">
                <span>Mô tả</span>
                <p>{{ book.mo_ta || "Đang cập nhật mô tả..." }}</p>
              </div>
            </v-expand-transition>
          </article>
        </v-col>
      </v-row>

      <div v-if="totalPages > 1" class="pagination-wrap">
        <v-pagination
          v-model="currentPage"
          :length="totalPages"
          :total-visible="5"
          active-color="primary"
          variant="flat"
          rounded="circle"
          @update:modelValue="updatePagination"
        ></v-pagination>
      </div>
    </div>
  </div>
</template>

<script>
import api from "@/services/api.service";

export default {
  name: "BookCatalog",
  data() {
    return {
      searchQuery: "",
      selectedGenre: "Tất cả",
      selectedAuthor: "Tất cả",
      selectedPublisher: "Tất cả",
      itemsPerPage: 12,
      currentPage: 1,
      genres: ["Tất cả"],
      authors: ["Tất cả"],
      publishers: ["Tất cả"],
      categories: [],
      books: [],
      filteredBooks: [],
      expanded: {},
    };
  },
  computed: {
    hasActiveFilters() {
      return (
        !!this.searchQuery ||
        (this.selectedGenre && this.selectedGenre !== "Tất cả") ||
        (this.selectedAuthor && this.selectedAuthor !== "Tất cả") ||
        (this.selectedPublisher && this.selectedPublisher !== "Tất cả")
      );
    },
    totalPages() {
      return Math.ceil(this.filteredBooks.length / this.itemsPerPage);
    },
    paginatedBooks() {
      const start = (this.currentPage - 1) * this.itemsPerPage;
      const end = start + this.itemsPerPage;
      return this.filteredBooks.slice(start, end);
    },
  },
  methods: {
    filterBooks() {
      let filtered = this.books;
      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase();
        filtered = filtered.filter(
          (book) =>
            book.ten_sach.toLowerCase().includes(query) ||
            book.ten_tac_gia.toLowerCase().includes(query)
        );
      }
      if (this.selectedGenre && this.selectedGenre !== "Tất cả") {
        filtered = filtered.filter(
          (book) => book.ten_the_loai === this.selectedGenre
        );
      }
      if (this.selectedAuthor && this.selectedAuthor !== "Tất cả") {
        filtered = filtered.filter(
          (book) => book.ten_tac_gia === this.selectedAuthor
        );
      }
      if (this.selectedPublisher && this.selectedPublisher !== "Tất cả") {
        filtered = filtered.filter(
          (book) => book.ten_nxb === this.selectedPublisher
        );
      }
      this.filteredBooks = filtered;
      this.currentPage = 1;
    },
    resetFilters() {
      this.searchQuery = "";
      this.selectedGenre = "Tất cả";
      this.selectedAuthor = "Tất cả";
      this.selectedPublisher = "Tất cả";
      this.filterBooks();
    },
    applyQueryFilters() {
      const { author, publisher, category } = this.$route.query;

      // Hỗ trợ cả tên thể loại và id thể loại (link cũ)
      let genreName = "Tất cả";
      if (category) {
        if (this.genres.includes(category)) {
          genreName = category;
        } else {
          const matched = this.categories.find(
            (item) => String(item._id) === String(category)
          );
          genreName = matched?.ten_the_loai || "Tất cả";
        }
      }

      this.selectedAuthor = author || "Tất cả";
      this.selectedPublisher = publisher || "Tất cả";
      this.selectedGenre = genreName;
      this.filterBooks();
    },
    updatePagination() {
      this.currentPage = Math.min(this.currentPage, this.totalPages || 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    toggleExpand(bookId) {
      this.expanded = {
        ...this.expanded,
        [bookId]: !this.expanded[bookId],
      };
    },
    async fetchBooksAndGenres() {
      try {
        const [booksRes, categoriesRes] = await Promise.all([
          api.get("/api/books/details"),
          api.get("/api/categories"),
        ]);

        this.books = booksRes.data || [];
        this.categories = categoriesRes.data || [];
        this.genres = [
          "Tất cả",
          ...new Set(this.books.map((g) => g.ten_the_loai).filter(Boolean)),
        ];
        this.authors = [
          "Tất cả",
          ...new Set(this.books.map((b) => b.ten_tac_gia).filter(Boolean)),
        ];
        this.publishers = [
          "Tất cả",
          ...new Set(this.books.map((b) => b.ten_nxb).filter(Boolean)),
        ];
        this.filteredBooks = [...this.books];
      } catch (error) {
        console.error("Lỗi khi tải dữ liệu sách/thể loại:", error);
      }
    },
  },
  watch: {
    "$route.query": {
      handler() {
        this.applyQueryFilters();
      },
    },
  },
  async created() {
    await this.fetchBooksAndGenres();
    this.applyQueryFilters();
  },
};
</script>

<style scoped>
.filter-bar {
  padding: 20px 22px;
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: 14px;
  margin-bottom: 22px;
}

.results-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 26px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--line);
  color: var(--muted);
  font-size: 0.82rem;
}

.results-meta strong {
  color: var(--ink);
  font-family: var(--font-display);
  font-size: 1rem;
}

.book-grid {
  margin-bottom: 8px;
}

.catalog-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: 14px;
  transition: transform 0.28s var(--ease), border-color 0.28s var(--ease),
    box-shadow 0.28s var(--ease);
}

.catalog-card:hover {
  transform: translateY(-5px);
  border-color: rgba(179, 18, 23, 0.35);
  box-shadow: var(--shadow-soft);
}

.cover-wrap {
  position: relative;
  background: var(--ivory-deep);
  border-bottom: 1px solid var(--line);
  overflow: hidden;
}

.catalog-cover {
  transition: transform 0.5s var(--ease);
}

.catalog-card:hover .catalog-cover {
  transform: scale(1.035);
}

.genre-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 2;
  padding: 5px 10px;
  border-radius: 999px;
  background: var(--paper);
  color: var(--red);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  box-shadow: 0 2px 8px rgba(26, 21, 18, 0.12);
}

.card-body {
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: 16px 16px 14px;
}

.book-title {
  margin: 0 0 8px;
  font-family: var(--font-display);
  font-size: 1.02rem;
  font-weight: 600;
  line-height: 1.35;
  color: var(--ink);
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.book-author {
  display: flex;
  align-items: center;
  gap: 5px;
  margin: 0 0 16px;
  color: var(--muted);
  font-size: 0.76rem;
}

.card-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: auto;
  padding-top: 12px;
  border-top: 1px solid var(--line);
}

.detail-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--red);
  font-size: 0.78rem;
  font-weight: 700;
  text-decoration: none;
}

.detail-link .v-icon {
  transition: transform 0.2s var(--ease);
}

.detail-link:hover .v-icon {
  transform: translateX(3px);
}

.card-description {
  padding: 0 16px 16px;
  border-top: 1px solid var(--line);
  background: var(--ivory);
}

.card-description span {
  display: block;
  margin: 12px 0 5px;
  color: var(--red);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.card-description p {
  margin: 0;
  color: var(--muted);
  font-size: 0.78rem;
  line-height: 1.65;
}

.empty-state {
  padding: 72px 20px;
  text-align: center;
  border: 1px dashed var(--line-strong);
  border-radius: 16px;
  background: var(--paper);
}

.empty-state h3 {
  margin: 16px 0 8px;
  font-family: var(--font-display);
  font-size: 1.35rem;
}

.empty-state p {
  margin: 0 0 20px;
  color: var(--muted);
  font-size: 0.86rem;
}

.pagination-wrap {
  display: flex;
  justify-content: center;
  margin-top: 42px;
}

.rotate-180 {
  transform: rotate(180deg);
}

.transition-transform {
  transition: transform 0.3s ease;
}
</style>
