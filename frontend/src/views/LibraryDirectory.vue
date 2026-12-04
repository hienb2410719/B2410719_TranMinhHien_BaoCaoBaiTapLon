<template>
  <div class="page directory-page">
    <section class="page-hero">
      <div class="wrap">
        <p class="eyebrow">Danh mục thư viện</p>
        <h1>Tác giả, thể loại &amp; nhà xuất bản</h1>
        <p>
          Tra cứu thông tin tác giả, thể loại và nhà xuất bản có trong thư viện,
          sau đó mở danh sách sách tương ứng chỉ với một cú nhấp.
        </p>
      </div>
    </section>

    <div class="wrap directory-wrap">
      <v-card class="directory-toolbar" flat>
        <v-tabs v-model="activeTab" color="primary" align-tabs="start">
          <v-tab value="authors">
            <v-icon start size="18">mdi-fountain-pen-tip</v-icon>
            Tác giả ({{ authors.length }})
          </v-tab>
          <v-tab value="categories">
            <v-icon start size="18">mdi-shape-outline</v-icon>
            Thể loại ({{ categories.length }})
          </v-tab>
          <v-tab value="publishers">
            <v-icon start size="18">mdi-office-building-outline</v-icon>
            Nhà xuất bản ({{ publishers.length }})
          </v-tab>
        </v-tabs>

        <v-text-field
          v-model="search"
          class="directory-search"
          placeholder="Tìm kiếm trong danh mục..."
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          density="comfortable"
          hide-details
          color="primary"
          clearable
        ></v-text-field>
      </v-card>

      <div v-if="loading" class="directory-loading">
        <v-progress-circular indeterminate color="primary"></v-progress-circular>
        <span>Đang tải danh mục...</span>
      </div>

      <template v-else>
        <div v-if="filteredItems.length" class="directory-grid">
          <article
            v-for="item in filteredItems"
            :key="item._id"
            class="directory-card"
          >
            <div class="card-head">
              <span class="card-icon">
                <v-icon size="20">{{ activeIcon }}</v-icon>
              </span>
              <span class="card-count">
                {{ item.bookCount }} sách
              </span>
            </div>

            <h3>{{ item.title }}</h3>

            <p v-if="item.subtitle" class="card-subtitle">
              {{ item.subtitle }}
            </p>

            <p class="card-description">
              {{ item.description || "Thông tin đang được cập nhật." }}
            </p>

            <router-link
              v-if="item.bookCount > 0"
              :to="item.to"
              class="card-link"
            >
              Xem sách
              <v-icon size="16">mdi-arrow-right</v-icon>
            </router-link>
            <span v-else class="card-empty">Chưa có sách</span>
          </article>
        </div>

        <div v-else class="directory-empty">
          <v-icon size="48" color="primary">mdi-text-box-search-outline</v-icon>
          <h3>Không tìm thấy dữ liệu phù hợp</h3>
          <p>Thử từ khóa khác hoặc xóa ô tìm kiếm.</p>
          <v-btn variant="text" color="primary" @click="search = ''">
            Xóa tìm kiếm
          </v-btn>
        </div>
      </template>
    </div>
  </div>
</template>

<script>
import api from "@/services/api.service";

export default {
  name: "LibraryDirectory",
  data() {
    return {
      activeTab: "authors",
      search: "",
      loading: true,
      authors: [],
      categories: [],
      publishers: [],
      books: [],
    };
  },
  computed: {
    activeIcon() {
      return {
        authors: "mdi-fountain-pen-tip",
        categories: "mdi-shape-outline",
        publishers: "mdi-office-building-outline",
      }[this.activeTab];
    },
    bookCounts() {
      return {
        authors: this.countBy("ten_tac_gia"),
        categories: this.countBy("ten_the_loai"),
        publishers: this.countBy("ten_nxb"),
      };
    },
    items() {
      if (this.activeTab === "authors") {
        return this.authors.map((author) => ({
          _id: author._id,
          title: author.ho_ten || "Tác giả chưa đặt tên",
          subtitle: author.quoc_tich || "",
          description: author.tieu_su,
          bookCount: this.bookCounts.authors[author.ho_ten] || 0,
          to: { path: "/books", query: { author: author.ho_ten } },
        }));
      }

      if (this.activeTab === "categories") {
        return this.categories.map((category) => ({
          _id: category._id,
          title: category.ten_the_loai || "Thể loại chưa đặt tên",
          subtitle: "",
          description: category.mo_ta,
          bookCount: this.bookCounts.categories[category.ten_the_loai] || 0,
          to: {
            path: "/books",
            query: { category: category.ten_the_loai },
          },
        }));
      }

      return this.publishers.map((publisher) => ({
        _id: publisher._id,
        title: publisher.ten_nxb || "Nhà xuất bản chưa đặt tên",
        subtitle: publisher.dia_chi || "",
        description: "",
        bookCount: this.bookCounts.publishers[publisher.ten_nxb] || 0,
        to: {
          path: "/books",
          query: { publisher: publisher.ten_nxb },
        },
      }));
    },
    filteredItems() {
      const query = (this.search || "").trim().toLowerCase();
      if (!query) return this.items;

      return this.items.filter((item) =>
        [item.title, item.subtitle, item.description]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(query))
      );
    },
  },
  watch: {
    activeTab() {
      this.search = "";
    },
  },
  async created() {
    await this.fetchDirectory();
  },
  methods: {
    countBy(field) {
      return this.books.reduce((counts, book) => {
        const key = book[field];
        if (key) counts[key] = (counts[key] || 0) + 1;
        return counts;
      }, {});
    },
    async fetchDirectory() {
      this.loading = true;
      try {
        const [authorsRes, categoriesRes, publishersRes, booksRes] =
          await Promise.all([
            api.get("/api/authors"),
            api.get("/api/categories"),
            api.get("/api/publishers"),
            api.get("/api/books/details"),
          ]);

        this.authors = authorsRes.data || [];
        this.categories = categoriesRes.data || [];
        this.publishers = publishersRes.data || [];
        this.books = booksRes.data || [];
      } catch (error) {
        console.error("Lỗi khi tải danh mục thư viện:", error);
      } finally {
        this.loading = false;
      }
    },
  },
};
</script>

<style scoped>
.directory-page {
  background: var(--ivory);
}

.directory-wrap {
  padding-top: 32px;
  padding-bottom: 64px;
}

.directory-toolbar {
  padding: 8px 20px 20px;
  margin-bottom: 26px;
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: 14px;
}

.directory-search {
  max-width: 460px;
  margin-top: 12px;
}

.directory-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 60px 0;
  color: var(--muted);
  font-size: 0.88rem;
}

.directory-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
}

.directory-card {
  display: flex;
  flex-direction: column;
  padding: 22px;
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: 14px;
  transition: transform 0.25s var(--ease), border-color 0.25s var(--ease),
    box-shadow 0.25s var(--ease);
}

.directory-card:hover {
  transform: translateY(-4px);
  border-color: rgba(179, 18, 23, 0.32);
  box-shadow: var(--shadow-soft);
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.card-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: rgba(179, 18, 23, 0.08);
  color: var(--red);
}

.card-count {
  padding: 5px 10px;
  border-radius: 999px;
  background: var(--ivory);
  color: var(--muted);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.directory-card h3 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 1.08rem;
  font-weight: 600;
  color: var(--ink);
}

.card-subtitle {
  margin: 6px 0 0;
  color: var(--red);
  font-size: 0.76rem;
  font-weight: 600;
}

.card-description {
  margin: 10px 0 18px;
  color: var(--ink-soft);
  font-size: 0.82rem;
  line-height: 1.65;
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: auto;
  padding-top: 13px;
  border-top: 1px solid var(--line);
  color: var(--red);
  font-size: 0.78rem;
  font-weight: 700;
  text-decoration: none;
}

.card-empty {
  margin-top: auto;
  padding-top: 13px;
  border-top: 1px solid var(--line);
  color: var(--muted);
  font-size: 0.76rem;
}

.directory-empty {
  padding: 56px 0;
  text-align: center;
  color: var(--muted);
}

.directory-empty h3 {
  margin: 14px 0 6px;
  font-family: var(--font-display);
  font-size: 1.1rem;
  color: var(--ink);
}

.directory-empty p {
  margin: 0 0 12px;
  font-size: 0.85rem;
}

@media (max-width: 960px) {
  .directory-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .directory-grid {
    grid-template-columns: 1fr;
  }
}
</style>
