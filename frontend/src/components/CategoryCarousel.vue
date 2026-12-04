<template>
  <section class="category-section">
    <div class="wrap">
      <div class="section-head">
        <div>
          <p class="eyebrow">Danh mục</p>
          <h2 class="section-title">Tìm theo thể loại</h2>
          <p>Chọn một thể loại để thu hẹp kho sách và tìm cuốn phù hợp nhanh hơn.</p>
        </div>

        <router-link to="/books" class="text-link">
          Xem toàn bộ kho sách
          <v-icon size="18">mdi-arrow-right</v-icon>
        </router-link>
      </div>

      <div class="category-row">
        <button
          type="button"
          class="category-pill"
          :class="{ 'is-active': !route.query.category }"
          @click="clearCategory"
        >
          Tất cả
        </button>

        <button
          v-for="category in categories"
          :key="category._id"
          type="button"
          class="category-pill"
          :class="{
            'is-active': route.query.category === category.ten_the_loai,
          }"
          :aria-pressed="route.query.category === category.ten_the_loai"
          @click="selectCategory(category)"
        >
          {{ category.ten_the_loai }}
        </button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted } from "vue";
import api from "@/services/api.service";
import { useRouter, useRoute } from "vue-router";

const router = useRouter();
const route = useRoute();

const categories = ref([]);

const selectCategory = (category) => {
  if (route.query.category === category.ten_the_loai) {
    router.push({ path: "/books" });
  } else {
    router.push({
      path: "/books",
      query: { category: category.ten_the_loai },
    });
  }
};

const clearCategory = () => {
  router.push({ path: "/books" });
};

const fetchCategories = async () => {
  try {
    const response = await api.get("/api/categories");
    categories.value = response.data;
  } catch (error) {
    console.error("Lỗi khi lấy danh sách thể loại:", error);
  }
};

onMounted(() => {
  fetchCategories();
});
</script>

<style scoped>
.category-section {
  padding: 56px 0;
  background: var(--paper);
  border-bottom: 1px solid var(--line);
}

.category-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.category-pill {
  padding: 11px 20px;
  border: 1px solid var(--line-strong);
  border-radius: 999px;
  background: transparent;
  color: var(--ink-soft);
  font-family: var(--font-body);
  font-size: 0.86rem;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 0.2s ease, background-color 0.2s ease,
    color 0.2s ease, transform 0.2s ease;
}

.category-pill:hover {
  border-color: var(--red);
  color: var(--red);
  transform: translateY(-2px);
}

.category-pill.is-active {
  border-color: var(--red);
  background: var(--red);
  color: #fff;
  font-weight: 600;
}

@media (max-width: 600px) {
  .category-section {
    padding: 44px 0;
  }

  .category-pill {
    padding: 10px 16px;
    font-size: 0.82rem;
  }
}
</style>
