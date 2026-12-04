<template>
  <v-app class="admin-app">
    <v-app-bar elevation="0" height="72" class="admin-header" color="white">
      <v-btn
        icon
        variant="text"
        class="menu-toggle"
        aria-label="Đóng hoặc mở menu"
        @click="drawer = !drawer"
      >
        <v-icon size="24">mdi-menu</v-icon>
      </v-btn>

      <div class="admin-brand">
        <span class="admin-mark">
          <v-icon size="20" color="white">mdi-shield-crown-outline</v-icon>
        </span>
        <div class="admin-brand-text">
          <p>Quản trị thư viện</p>
          <span>Bảng điều khiển</span>
        </div>
      </div>

      <v-spacer></v-spacer>

      <router-link to="/profile" custom v-slot="{ href, navigate }">
        <v-btn
          :href="href"
          @click="navigate"
          variant="text"
          class="header-action d-none d-sm-inline-flex"
        >
          <v-icon start size="18">mdi-account-circle-outline</v-icon>
          Thông tin cá nhân
        </v-btn>
      </router-link>

      <v-btn
        variant="text"
        class="header-action header-action--danger"
        @click="logout"
      >
        <v-icon start size="18">mdi-logout</v-icon>
        <span class="d-none d-sm-inline">Đăng xuất</span>
      </v-btn>
    </v-app-bar>

    <AdminSidebar v-model="drawer" />

    <v-main class="admin-main">
      <v-container fluid class="pa-6">
        <router-view v-slot="{ Component }">
          <v-fade-transition mode="out-in">
            <component :is="Component" />
          </v-fade-transition>
        </router-view>
      </v-container>
    </v-main>
  </v-app>
</template>

<script>
import AdminSidebar from "./AdminSidebar.vue";

export default {
  name: "AdminLayout",
  components: { AdminSidebar },
  data() {
    return {
      drawer: true,
    };
  },
  methods: {
    logout() {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      this.$router.push("/login-admin");
    },
  },
};
</script>

<style scoped>
.admin-app {
  background: var(--ivory);
}

.admin-header {
  border-bottom: 1px solid var(--line);
  background: rgba(255, 255, 255, 0.96) !important;
  backdrop-filter: blur(14px);
  padding-inline: 14px;
}

.menu-toggle {
  color: var(--ink);
  margin-right: 4px;
}

.admin-brand {
  display: flex;
  align-items: center;
  gap: 11px;
}

.admin-mark {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: 11px;
  background: var(--red);
  color: #fff;
  box-shadow: 0 8px 18px -10px rgba(179, 18, 23, 0.75);
}

.admin-mark :deep(.v-icon) {
  color: #fff !important;
}

.admin-brand p {
  margin: 0;
  font-family: var(--font-display);
  font-size: 0.98rem;
  font-weight: 600;
  line-height: 1.1;
  color: var(--ink);
}

.admin-brand-text span {
  display: block;
  margin-top: 4px;
  color: var(--muted);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.header-action {
  color: var(--ink-soft);
  font-weight: 500;
}

.header-action:hover {
  color: var(--red);
}

.header-action--danger {
  color: var(--red);
}

.admin-main {
  background: var(--ivory);
}

@media (max-width: 600px) {
  .admin-brand p {
    font-size: 0.88rem;
  }
}
</style>
