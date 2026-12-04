<template>
  <v-navigation-drawer
    v-model="internalDrawer"
    width="280"
    :rail="rail"
    expand-on-hover
    mobile-breakpoint="960"
    class="admin-sidebar"
  >
    <div class="sidebar-head">
      <p>Danh mục quản trị</p>
      <span>H eBook</span>
    </div>

    <v-list density="comfortable" nav class="px-3 py-2">
      <v-list-item
        v-for="(item, index) in menuItems"
        :key="index"
        :to="item.to"
        rounded="lg"
        class="nav-item mb-1"
        active-class="nav-item--active"
      >
        <template v-slot:prepend>
          <v-icon :icon="item.icon" size="19" class="mr-2"></v-icon>
        </template>
        <v-list-item-title class="nav-title">
          {{ item.title }}
        </v-list-item-title>
      </v-list-item>
    </v-list>

    <template #append>
      <div class="sidebar-foot">
        <router-link to="/profile" class="sidebar-home">
          <v-icon size="17">mdi-account-circle-outline</v-icon>
          Thông tin cá nhân
        </router-link>
      </div>
    </template>
  </v-navigation-drawer>
</template>

<script>
export default {
  name: "AdminSidebar",
  props: {
    modelValue: {
      type: Boolean,
      default: true,
    },
  },
  emits: ["update:modelValue"],
  data() {
    let currentUser = {};
    try {
      currentUser = JSON.parse(localStorage.getItem("user")) || {};
    } catch (error) {
      currentUser = {};
    }

    return {
      rail: false,
      role: currentUser.role || currentUser.vai_tro || "reader",
      allMenuItems: [
        {
          title: "Tổng quan",
          icon: "mdi-view-dashboard-outline",
          to: "/admin/dashboard",
        },
        {
          title: "Bàn làm việc",
          icon: "mdi-briefcase-clock-outline",
          to: "/admin/workspace",
        },
        {
          title: "Người dùng",
          icon: "mdi-account-group-outline",
          to: "/admin/users",
        },
        {
          title: "Sách",
          icon: "mdi-book-open-page-variant-outline",
          to: "/admin/books",
        },
        {
          title: "Thể loại",
          icon: "mdi-shape-outline",
          to: "/admin/categories",
        },
        {
          title: "Nhà xuất bản",
          icon: "mdi-office-building-cog-outline",
          to: "/admin/publishers",
        },
        {
          title: "Tác giả",
          icon: "mdi-fountain-pen-tip",
          to: "/admin/authors",
        },
        {
          title: "Đánh giá",
          icon: "mdi-comment-text-multiple-outline",
          to: "/admin/comments",
        },
        {
          title: "Theo dõi mượn sách",
          icon: "mdi-clipboard-text-clock-outline",
          to: "/admin/borrows",
        },
        {
          title: "Phiếu phạt",
          icon: "mdi-receipt-text-outline",
          to: "/admin/penalties",
        },
      ],
    };
  },
  computed: {
    menuItems() {
      return this.allMenuItems;
    },
    internalDrawer: {
      get() {
        return this.modelValue;
      },
      set(val) {
        this.$emit("update:modelValue", val);
      },
    },
  },
};
</script>

<style scoped>
.admin-sidebar {
  background: var(--paper) !important;
  border-right: 1px solid var(--line);
}

.sidebar-head {
  padding: 24px 24px 12px;
}

.sidebar-head p {
  margin: 0 0 5px;
  color: var(--ink);
  font-family: var(--font-display);
  font-size: 1rem;
  font-weight: 600;
}

.sidebar-head span {
  color: var(--muted);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.nav-item {
  color: var(--ink-soft);
  transition: background-color 0.2s ease, color 0.2s ease;
}

.nav-item:hover {
  background: var(--ivory);
}

.nav-title {
  font-size: 0.86rem;
  font-weight: 500;
}

.nav-item--active {
  background: var(--red) !important;
  color: #fff !important;
  box-shadow: 0 10px 20px -14px rgba(179, 18, 23, 0.7);
}

.nav-item--active :deep(.v-icon),
.nav-item--active :deep(.v-list-item-title) {
  color: #fff !important;
}

.sidebar-foot {
  padding: 14px 22px 20px;
  border-top: 1px solid var(--line);
}

.sidebar-home {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--muted);
  font-size: 0.78rem;
  font-weight: 500;
  text-decoration: none;
}

.sidebar-home:hover {
  color: var(--red);
}
</style>
