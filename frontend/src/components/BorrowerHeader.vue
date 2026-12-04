<template>
  <v-app-bar flat height="76" class="site-header" color="white">
    <div class="header-inner">
      <router-link
        :to="isStaffAccount ? '/admin/dashboard' : '/'"
        class="brand"
        :aria-label="
          isStaffAccount ? 'H eBook — Quản lí' : 'H eBook — Trang chủ'
        "
      >
        <span class="brand-mark">
          <v-icon size="22">mdi-bookshelf</v-icon>
        </span>
        <span class="brand-type">
          <strong>H eBook</strong>
          <small>Thư viện số</small>
        </span>
      </router-link>

      <nav class="desktop-nav" aria-label="Điều hướng chính">
        <router-link
          v-if="isStaffAccount"
          to="/admin/dashboard"
          class="nav-link"
          active-class="is-active"
        >
          Quản lí
        </router-link>
        <template v-else>
          <router-link
            to="/"
            class="nav-link"
            :class="{ 'is-active': $route.path === '/' }"
          >
            Trang chủ
          </router-link>
          <router-link to="/books" class="nav-link" active-class="is-active">
            Kho sách
          </router-link>
          <router-link to="/directory" class="nav-link" active-class="is-active">
            Danh mục
          </router-link>
        </template>
        <router-link
          v-if="isLoggedIn && !isStaffAccount"
          to="/borrowed-books"
          class="nav-link"
          active-class="is-active"
        >
          Sách đã mượn
        </router-link>
      </nav>

      <v-spacer></v-spacer>

      <div class="header-actions d-none d-md-flex">
        <v-tooltip text="Dành cho quản trị viên" location="bottom">
          <template v-slot:activator="{ props }">
            <router-link to="/login-admin" custom v-slot="{ href, navigate }">
              <v-btn
                v-bind="props"
                :href="href"
                @click="navigate"
                icon
                variant="text"
                class="admin-link"
                aria-label="Đăng nhập quản trị"
              >
                <v-icon size="21">mdi-shield-crown-outline</v-icon>
              </v-btn>
            </router-link>
          </template>
        </v-tooltip>

        <template v-if="isLoggedIn">
          <v-menu offset-y transition="scale-transition">
            <template v-slot:activator="{ props }">
              <v-btn
                v-bind="props"
                variant="text"
                class="user-menu"
                rounded="pill"
                aria-label="Mở menu tài khoản"
              >
                <v-avatar size="30" class="user-avatar">
                  <v-img
                    :src="user.anh_dai_dien || defaultAvatar"
                    alt="Ảnh đại diện"
                    cover
                  ></v-img>
                </v-avatar>
                <span class="user-name d-none d-lg-inline">
                  {{ user.ho_ten || user.name || "Tài khoản" }}
                </span>
                <v-icon size="18" class="ml-1">mdi-chevron-down</v-icon>
              </v-btn>
            </template>

            <v-list density="compact" elevation="6" rounded="lg" class="menu-panel">
              <v-list-item @click="goToProfile" active-color="primary">
                <template v-slot:prepend>
                  <v-icon size="18" class="mr-2">mdi-account-circle-outline</v-icon>
                </template>
                <v-list-item-title>Thông tin cá nhân</v-list-item-title>
              </v-list-item>

              <v-list-item
                v-if="['admin', 'staff'].includes(user.role)"
                @click="goToDashboard"
                active-color="primary"
              >
                <template v-slot:prepend>
                  <v-icon size="18" class="mr-2">mdi-view-dashboard-outline</v-icon>
                </template>
                <v-list-item-title>Quản lí thư viện</v-list-item-title>
              </v-list-item>

              <v-list-item
                v-if="!['admin', 'staff'].includes(user.role)"
                to="/borrowed-books"
                active-color="primary"
              >
                <template v-slot:prepend>
                  <v-icon size="18" class="mr-2">mdi-book-clock-outline</v-icon>
                </template>
                <v-list-item-title>Sách đã mượn</v-list-item-title>
              </v-list-item>

              <v-divider class="my-1" />

              <v-list-item @click="logout" class="text-error">
                <template v-slot:prepend>
                  <v-icon size="18" class="mr-2">mdi-logout</v-icon>
                </template>
                <v-list-item-title>Đăng xuất</v-list-item-title>
              </v-list-item>
            </v-list>
          </v-menu>
        </template>

        <template v-else>
          <router-link to="/login" custom v-slot="{ href, navigate }">
            <v-btn :href="href" @click="navigate" variant="text" class="login-link">
              Đăng nhập
            </v-btn>
          </router-link>
          <router-link to="/register" custom v-slot="{ href, navigate }">
            <v-btn
              :href="href"
              @click="navigate"
              color="primary"
              variant="flat"
              rounded="lg"
              class="register-btn"
            >
              Đăng ký
            </v-btn>
          </router-link>
        </template>
      </div>

      <v-app-bar-nav-icon
        class="d-md-none nav-toggle"
        aria-label="Mở menu"
        @click="drawer = !drawer"
      ></v-app-bar-nav-icon>
    </div>
  </v-app-bar>

  <v-navigation-drawer
    v-model="drawer"
    temporary
    location="right"
    class="d-md-none mobile-drawer"
  >
    <div class="drawer-brand">
      <div class="d-flex align-center">
        <span class="brand-mark mr-3">
          <v-icon size="20">mdi-bookshelf</v-icon>
        </span>
        <div>
          <div class="drawer-title">H eBook</div>
          <div class="drawer-sub">Mượn sách ngay tại nhà</div>
        </div>
      </div>

      <div v-if="isLoggedIn" class="drawer-user">
        <v-avatar size="38" class="mr-3">
          <v-img :src="user.anh_dai_dien || defaultAvatar" cover></v-img>
        </v-avatar>
        <div>
          <div class="font-weight-bold">{{ user.ho_ten || "Xin chào" }}</div>
          <div class="drawer-sub">{{ user.email }}</div>
        </div>
      </div>
    </div>

    <v-list nav density="comfortable" class="py-3">
      <v-list-item
        v-if="isStaffAccount"
        to="/admin/dashboard"
        link
        active-color="primary"
        @click="drawer = false"
      >
        <template v-slot:prepend>
          <v-icon>mdi-view-dashboard-outline</v-icon>
        </template>
        <v-list-item-title>Quản lí</v-list-item-title>
      </v-list-item>

      <template v-else>
        <v-list-item to="/" link active-color="primary" @click="drawer = false">
          <template v-slot:prepend><v-icon>mdi-home-outline</v-icon></template>
          <v-list-item-title>Trang chủ</v-list-item-title>
        </v-list-item>

        <v-list-item to="/books" link active-color="primary" @click="drawer = false">
          <template v-slot:prepend>
            <v-icon>mdi-book-multiple-outline</v-icon>
          </template>
          <v-list-item-title>Kho sách</v-list-item-title>
        </v-list-item>

        <v-list-item
          to="/directory"
          link
          active-color="primary"
          @click="drawer = false"
        >
          <template v-slot:prepend>
            <v-icon>mdi-library-outline</v-icon>
          </template>
          <v-list-item-title>Danh mục thư viện</v-list-item-title>
        </v-list-item>
      </template>

      <v-list-item
        v-if="isLoggedIn && !isStaffAccount"
        to="/borrowed-books"
        link
        active-color="primary"
        @click="drawer = false"
      >
        <template v-slot:prepend>
          <v-icon>mdi-book-clock-outline</v-icon>
        </template>
        <v-list-item-title>Sách đã mượn</v-list-item-title>
      </v-list-item>

      <v-divider class="my-3" />

      <template v-if="isLoggedIn">
        <v-list-item @click="goToProfile" link active-color="primary">
          <template v-slot:prepend>
            <v-icon>mdi-account-circle-outline</v-icon>
          </template>
          <v-list-item-title>Thông tin cá nhân</v-list-item-title>
        </v-list-item>

        <v-list-item
          v-if="['admin', 'staff'].includes(user.role)"
          @click="goToDashboard"
          link
          active-color="primary"
        >
          <template v-slot:prepend>
            <v-icon>mdi-view-dashboard-outline</v-icon>
          </template>
          <v-list-item-title>Quản lí thư viện</v-list-item-title>
        </v-list-item>

        <v-list-item @click="logout" class="text-error" link>
          <template v-slot:prepend><v-icon>mdi-logout</v-icon></template>
          <v-list-item-title>Đăng xuất</v-list-item-title>
        </v-list-item>
      </template>

      <template v-else>
        <v-list-subheader class="drawer-label">Tài khoản</v-list-subheader>

        <v-list-item to="/login" link active-color="primary" @click="drawer = false">
          <template v-slot:prepend><v-icon>mdi-login</v-icon></template>
          <v-list-item-title>Đăng nhập độc giả</v-list-item-title>
        </v-list-item>

        <v-list-item
          to="/register"
          link
          active-color="primary"
          @click="drawer = false"
        >
          <template v-slot:prepend>
            <v-icon>mdi-account-plus-outline</v-icon>
          </template>
          <v-list-item-title>Đăng ký thành viên</v-list-item-title>
        </v-list-item>

        <v-divider class="my-2"></v-divider>

        <v-list-item to="/login-admin" link @click="drawer = false">
          <template v-slot:prepend>
            <v-icon>mdi-shield-crown-outline</v-icon>
          </template>
          <v-list-item-title>Đăng nhập quản trị</v-list-item-title>
        </v-list-item>
      </template>
    </v-list>
  </v-navigation-drawer>
</template>

<script>
import { authState, logout as clearAuth } from "@/auth";

export default {
  data() {
    return {
      authState,
      defaultAvatar:
        "https://cdn2.fptshop.com.vn/small/avatar_trang_1_cd729c335b.jpg",
      drawer: false,
    };
  },
  computed: {
    isLoggedIn() {
      return authState.isLoggedIn;
    },
    user() {
      return authState.user || {};
    },
    isStaffAccount() {
      return ["admin", "staff"].includes(this.user.role);
    },
  },
  methods: {
    logout() {
      clearAuth();
      this.$router.push("/login");
    },
    goToProfile() {
      this.$router.push("/profile");
      this.drawer = false;
    },
    goToDashboard() {
      this.$router.push("/admin/dashboard");
      this.drawer = false;
    },
  },
};
</script>

<style scoped>
.site-header {
  border-bottom: 1px solid var(--line);
}

.header-inner {
  display: flex;
  align-items: center;
  width: 100%;
  max-width: 1240px;
  margin: 0 auto;
  padding: 0 24px;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  color: var(--ink);
}

.brand-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 11px;
  background: var(--red);
  color: #fff;
  flex: 0 0 auto;
}

.brand-type {
  display: flex;
  flex-direction: column;
  line-height: 1;
}

.brand-type strong {
  font-family: var(--font-display);
  font-size: 1.08rem;
  font-weight: 600;
  letter-spacing: -0.01em;
}

.brand-type small {
  margin-top: 5px;
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: var(--muted);
}

.desktop-nav {
  display: none;
  align-items: center;
  margin-left: 46px;
}

@media (min-width: 960px) {
  .desktop-nav {
    display: flex;
  }
}

.nav-link {
  position: relative;
  padding: 9px 0;
  margin-right: 28px;
  color: var(--ink-soft);
  font-size: 0.9rem;
  font-weight: 500;
  text-decoration: none;
  transition: color 0.2s ease;
}

.nav-link::after {
  content: "";
  position: absolute;
  left: 0;
  bottom: 0;
  width: 100%;
  height: 2px;
  background: var(--red);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.25s var(--ease);
}

.nav-link:hover,
.nav-link.is-active {
  color: var(--red);
}

.nav-link:hover::after,
.nav-link.is-active::after {
  transform: scaleX(1);
}

.header-actions {
  align-items: center;
  gap: 4px;
}

.admin-link {
  color: var(--muted);
}

.admin-link:hover {
  color: var(--red);
}

.user-menu {
  color: var(--ink);
  text-transform: none;
}

.user-avatar {
  border: 1.5px solid var(--red);
}

.user-name {
  max-width: 150px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 500;
}

.login-link {
  margin-right: 4px;
  font-weight: 600;
  color: var(--ink);
}

.register-btn {
  padding-inline: 20px;
  font-weight: 700;
}

.menu-panel {
  border: 1px solid var(--line);
}

.nav-toggle {
  color: var(--ink);
}

.mobile-drawer {
  background: #fff;
}

.drawer-brand {
  padding: 28px 22px 22px;
  background: var(--red);
  color: #fff;
}

.drawer-brand .brand-mark {
  background: rgba(255, 255, 255, 0.16);
}

.drawer-title {
  font-family: var(--font-display);
  font-size: 1.05rem;
  font-weight: 600;
}

.drawer-sub {
  font-size: 0.72rem;
  color: rgba(255, 255, 255, 0.72);
}

.drawer-user {
  display: flex;
  align-items: center;
  margin-top: 22px;
  padding-top: 18px;
  border-top: 1px solid rgba(255, 255, 255, 0.24);
}

.drawer-label {
  color: var(--muted);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}
</style>
