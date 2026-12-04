<template>
  <div class="home">
    <BookSlider :books="sliderBooks" />
    <CategoryCarousel />
    <TopBooks :books="topBooksList" />
    <BookList :books="generalBooksList" />
    <FeatureHighlight />
    <CallToAction />
    <FooterInfo />
  </div>
</template>

<script>
import CategoryCarousel from "@/components/CategoryCarousel.vue";
import BookList from "@/components/BookList.vue";
import FeatureHighlight from "@/components/FeatureHighlight.vue";
import CallToAction from "@/components/CallToAction.vue";
import FooterInfo from "@/components/FooterInfo.vue";
import TopBooks from "@/components/TopBooks.vue";
import BookSlider from "@/components/BookSlider.vue";
import api from "@/services/api.service";

export default {
  name: "BorrowHome",
  components: {
    BookSlider,
    FeatureHighlight,
    BookList,
    FooterInfo,
    CategoryCarousel,
    CallToAction,
    TopBooks,
  },
  data() {
    return {
      sliderBooks: [],
      topBooksList: [],
      generalBooksList: [],
    };
  },
  methods: {
    async fetchGeneralBooks() {
      try {
        const category = this.$route.query.category;
        const response = await api.get("/api/books", {
          params: category ? { category } : {},
        });
        this.generalBooksList = response.data;
      } catch (error) {
        console.error("Lỗi khi tải danh sách sách chung:", error);
        this.generalBooksList = [];
      }
    },

    async fetchFeaturedAndTopBooks() {
      try {
        const response = await api.get("/api/books/featured", {
          params: { limit: 8 },
        });

        this.sliderBooks = response.data.slice(0, 3);
        this.topBooksList = response.data.slice(3);
      } catch (error) {
        console.error("Lỗi khi tải sách nổi bật:", error);
        this.sliderBooks = [];
        this.topBooksList = [];
      }
    },
  },
  watch: {
    "$route.query.category": {
      immediate: true,
      handler() {
        this.fetchGeneralBooks();
      },
    },
  },
  created() {
    this.fetchGeneralBooks();
    this.fetchFeaturedAndTopBooks();
  },
};
</script>

<style scoped>
.home {
  background: var(--ivory);
}
</style>
