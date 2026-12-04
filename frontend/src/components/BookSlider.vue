<template>
  <section class="hero">
    <div class="wrap hero-grid">
      <div class="hero-copy hero-enter">
        <p class="eyebrow">H eBook · CT449</p>

        <h1 class="hero-title">
          Mượn sách hay,
          <span>ngay tại nhà.</span>
        </h1>

        <p class="hero-lede">
          Tra cứu kho sách, đăng ký mượn và theo dõi hạn trả trong một nơi duy
          nhất. Không cần xếp hàng, không cần đến tận kệ sách.
        </p>

        <div class="hero-facts">
          <div class="fact">
            <strong>14</strong>
            <span>ngày mỗi lượt mượn</span>
          </div>
          <div class="fact">
            <strong>05</strong>
            <span>cuốn tối đa mỗi đầu sách</span>
          </div>
          <div class="fact">
            <strong>24/7</strong>
            <span>tra cứu mọi lúc</span>
          </div>
        </div>

        <div class="hero-actions">
          <v-btn
            to="/books"
            color="primary"
            variant="flat"
            size="large"
            rounded="lg"
            class="hero-cta"
          >
            Tìm sách ngay
            <v-icon end size="18">mdi-arrow-right</v-icon>
          </v-btn>

          <v-btn
            v-if="!isLoggedIn"
            to="/register"
            variant="text"
            size="large"
            class="hero-secondary"
          >
            Tạo tài khoản
          </v-btn>
          <v-btn
            v-else
            to="/borrowed-books"
            variant="text"
            size="large"
            class="hero-secondary"
          >
            Sách đã mượn
            <v-icon end size="18">mdi-arrow-right</v-icon>
          </v-btn>
        </div>
      </div>

      <div class="hero-stage hero-enter hero-enter--late">
        <div class="cover-frame">
          <span class="cover-index">
            {{ String(activeIndex + 1).padStart(2, "0") }}
            <em>/ {{ String(heroBooks.length).padStart(2, "0") }}</em>
          </span>

          <transition name="cover-fade" mode="out-in">
            <v-img
              :key="activeBook.key"
              :src="activeBook.cover"
              :alt="`Bìa sách ${activeBook.title}`"
              class="hero-cover"
              contain
            ></v-img>
          </transition>
        </div>

        <div class="cover-caption">
          <div>
            <p class="cover-title">{{ activeBook.title }}</p>
            <p class="cover-author">{{ activeBook.author }}</p>
          </div>
          <v-btn
            v-if="activeBook.id"
            :to="`/books/${activeBook.id}`"
            variant="text"
            size="small"
            class="cover-link"
          >
            Xem sách
            <v-icon end size="16">mdi-arrow-top-right</v-icon>
          </v-btn>
        </div>

        <div class="cover-thumbs" role="tablist" aria-label="Chọn sách nổi bật">
          <button
            v-for="(book, index) in heroBooks"
            :key="book.key"
            type="button"
            class="thumb"
            :class="{ 'is-active': index === activeIndex }"
            :aria-label="`Xem ${book.title}`"
            :aria-pressed="index === activeIndex"
            @click="activeIndex = index"
          >
            <v-img :src="book.cover" cover></v-img>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
const FALLBACK_BOOKS = [
  {
    key: "fallback-1",
    id: "",
    title: "Những cuốn sách làm nên một thư viện",
    author: "Tuyển chọn của thư viện",
    cover:
      "https://www.nxbtre.com.vn/Images/Book/nxbtre_full_21042022_030444.jpg",
  },
  {
    key: "fallback-2",
    id: "",
    title: "Đọc để hiểu hơn về thế giới",
    author: "Tủ sách tri thức",
    cover:
      "https://marketplace.canva.com/EAD5DFBuM78/1/0/1003w/canva-c%E1%BA%B7p-%C4%91%C3%B4i-trong-c%E1%BB%8F-khoa-h%E1%BB%8Dc-vi%E1%BB%85n-t%C6%B0%E1%BB%9Fng-s%C3%A1ch-b%C3%ACa-eRK4o7m6a6c.jpg",
  },
  {
    key: "fallback-3",
    id: "",
    title: "Một cuốn sách, một hành trình",
    author: "Góc đọc mỗi ngày",
    cover:
      "https://image.api.playstation.com/vulcan/img/rnd/202007/1305/oNkLAxLkFuLVcaJ6XpaNkkNb.png",
  },
];

const FALLBACK_COVER =
  "https://via.placeholder.com/400x600/F3EAE1/B31217?text=Thu+Vien";

export default {
  name: "BookSlider",
  props: {
    books: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      activeIndex: 0,
      isLoggedIn: !!localStorage.getItem("token"),
    };
  },
  computed: {
    heroBooks() {
      if (!this.books || !this.books.length) {
        return FALLBACK_BOOKS;
      }

      return this.books.slice(0, 4).map((book) => ({
        key: book._id || book.id || book.ten_sach,
        id: book._id || book.id || "",
        title: book.ten_sach || book.title || "Sách trong thư viện",
        author: book.ten_tac_gia || book.author || "Đang cập nhật tác giả",
        cover: book.anh_bia || book.image || FALLBACK_COVER,
      }));
    },
    activeBook() {
      return this.heroBooks[this.activeIndex] || this.heroBooks[0];
    },
  },
  watch: {
    books() {
      this.activeIndex = 0;
    },
  },
};
</script>

<style scoped>
.hero {
  position: relative;
  display: flex;
  align-items: center;
  min-height: calc(100vh - 76px);
  padding: 72px 0 64px;
  background: var(--ivory);
  border-bottom: 1px solid var(--line);
  overflow: hidden;
}

.hero::after {
  content: "";
  position: absolute;
  right: -120px;
  bottom: -160px;
  width: 420px;
  height: 420px;
  border: 1px solid var(--line);
  border-radius: 50%;
  pointer-events: none;
}

.hero-grid {
  display: grid;
  grid-template-columns: 1.02fr 0.98fr;
  align-items: center;
  gap: 72px;
}

.hero-title {
  margin: 0 0 24px;
  font-family: var(--font-display);
  font-size: clamp(2.6rem, 5.2vw, 4.6rem);
  font-weight: 600;
  line-height: 1.02;
  letter-spacing: -0.045em;
  color: var(--ink);
}

.hero-title span {
  display: block;
  color: var(--red);
  font-style: italic;
  font-weight: 500;
}

.hero-lede {
  max-width: 480px;
  margin: 0 0 34px;
  color: var(--ink-soft);
  font-size: 1.02rem;
  line-height: 1.75;
}

.hero-facts {
  display: flex;
  flex-wrap: wrap;
  gap: 0;
  margin-bottom: 38px;
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
}

.fact {
  flex: 1 1 0;
  min-width: 130px;
  padding: 18px 20px 18px 0;
}

.fact + .fact {
  padding-left: 20px;
  border-left: 1px solid var(--line);
}

.fact strong {
  display: block;
  font-family: var(--font-display);
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--red);
  line-height: 1;
}

.fact span {
  display: block;
  margin-top: 7px;
  color: var(--muted);
  font-size: 0.76rem;
  line-height: 1.35;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.hero-cta {
  min-height: 54px;
  padding-inline: 28px;
  font-weight: 700;
}

.hero-secondary {
  color: var(--ink);
  font-weight: 600;
}

.hero-stage {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  max-width: 430px;
  margin-left: auto;
}

.cover-frame {
  position: relative;
  z-index: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  height: 430px;
  background: var(--paper);
  border: 1px solid var(--line);
}

.cover-frame::before {
  content: "";
  position: absolute;
  z-index: -1;
  inset: -14px;
  background: var(--red);
}

.cover-index {
  position: absolute;
  top: 16px;
  left: 18px;
  font-family: var(--font-display);
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--ink);
}

.cover-index em {
  font-style: normal;
  font-family: var(--font-body);
  font-size: 0.68rem;
  font-weight: 600;
  color: var(--muted);
}

.hero-cover {
  width: 100%;
  height: 100%;
  max-height: none;
  filter: drop-shadow(0 24px 30px rgba(26, 21, 18, 0.24));
}

.cover-caption {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 18px;
  padding-top: 8px;
}

.cover-title {
  margin: 0;
  font-family: var(--font-body);
  font-size: 1.12rem;
  font-weight: 700;
  letter-spacing: -0.01em;
  line-height: 1.35;
  color: var(--ink);
}

.cover-author {
  margin: 5px 0 0;
  font-size: 0.8rem;
  color: var(--muted);
}

.cover-link {
  flex: 0 0 auto;
  color: var(--red);
  font-weight: 700;
}

.cover-thumbs {
  display: flex;
  gap: 10px;
}

.thumb {
  width: 52px;
  height: 72px;
  padding: 0;
  border: 1px solid var(--line);
  background: var(--paper);
  cursor: pointer;
  overflow: hidden;
  opacity: 0.6;
  transition: opacity 0.2s ease, border-color 0.2s ease, transform 0.2s ease;
}

.thumb:hover {
  opacity: 1;
  transform: translateY(-2px);
}

.thumb.is-active {
  opacity: 1;
  border-color: var(--red);
  box-shadow: 0 0 0 1px var(--red);
}

.thumb :deep(.v-img) {
  width: 100%;
  height: 100%;
}

.cover-fade-enter-active,
.cover-fade-leave-active {
  transition: opacity 0.28s ease, transform 0.28s ease;
}

.cover-fade-enter-from {
  opacity: 0;
  transform: translateY(8px);
}

.cover-fade-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

@media (max-width: 960px) {
  .hero {
    min-height: 0;
    padding: 56px 0 64px;
  }

  .hero-grid {
    grid-template-columns: 1fr;
    gap: 48px;
  }

  .hero-stage {
    margin: 0 auto;
  }

  .hero-lede {
    max-width: 620px;
  }
}

@media (max-width: 600px) {
  .hero {
    padding: 40px 0 52px;
  }

  .hero-title {
    font-size: clamp(2.3rem, 10vw, 3rem);
  }

  .hero-facts {
    flex-direction: column;
  }

  .fact {
    padding: 14px 0;
    min-width: 0;
  }

  .fact + .fact {
    padding-left: 0;
    border-left: 0;
    border-top: 1px solid var(--line);
  }

  .hero-actions .v-btn {
    width: 100%;
  }

  .cover-frame {
    height: 340px;
    padding: 18px;
  }

  .cover-frame::before {
    inset: -10px;
  }

  .hero-cover {
    max-height: none;
  }

  .cover-caption {
    flex-direction: column;
    gap: 8px;
  }
}
</style>
