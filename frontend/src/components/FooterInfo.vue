<template>
  <footer class="site-footer">
    <div class="wrap">
      <div class="footer-grid">
        <div class="footer-brand">
          <router-link to="/" class="brand">
            <span class="brand-mark">
              <v-icon size="20">mdi-bookshelf</v-icon>
            </span>
            <span class="brand-name">H eBook</span>
          </router-link>

          <p>
            Kho sách của trường, mở cửa mọi lúc. Tra cứu, mượn và theo dõi hạn
            trả ngay trong một tài khoản.
          </p>
        </div>

        <div class="footer-col">
          <h3>Thư viện</h3>
          <router-link to="/">Trang chủ</router-link>
          <router-link to="/books">Kho sách</router-link>
          <router-link to="/borrowed-books">Sách đã mượn</router-link>
        </div>

        <div class="footer-col">
          <h3>Tài khoản</h3>
          <router-link to="/login">Đăng nhập</router-link>
          <router-link to="/register">Đăng ký</router-link>
          <router-link to="/profile">Hồ sơ cá nhân</router-link>
        </div>

        <div class="footer-col footer-contact">
          <h3>Liên hệ</h3>
          <p>
            <v-icon size="16">mdi-email-outline</v-icon>
            support@hebook.vn
          </p>
          <p>
            <v-icon size="16">mdi-map-marker-outline</v-icon>
            TP. Hồ Chí Minh
          </p>
          <p>
            <v-icon size="16">mdi-clock-outline</v-icon>
            Tra cứu trực tuyến 24/7
          </p>
        </div>
      </div>

      <div class="footer-bottom">
        <span>© {{ year }} H eBook</span>
        <span>Hệ thống mượn sách online</span>
      </div>
    </div>
  </footer>
</template>

<script>
export default {
  name: "FooterInfo",
  data() {
    return {
      year: new Date().getFullYear(),
    };
  },
};
</script>

<style scoped>
.site-footer {
  padding: 72px 0 0;
  background: var(--paper);
  border-top: 1px solid var(--line);
}

.footer-grid {
  display: grid;
  grid-template-columns: 1.6fr 1fr 1fr 1.2fr;
  gap: 48px;
  padding-bottom: 54px;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  color: var(--ink);
  text-decoration: none;
}

.brand-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: var(--red);
  color: #fff;
}

.brand-name {
  font-family: var(--font-display);
  font-size: 1.1rem;
  font-weight: 600;
}

.footer-brand p {
  max-width: 300px;
  margin: 18px 0 0;
  color: var(--muted);
  font-size: 0.86rem;
  line-height: 1.75;
}

.footer-col h3 {
  margin: 4px 0 18px;
  color: var(--ink);
  font-family: var(--font-body);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.footer-col a {
  display: block;
  margin-bottom: 11px;
  color: var(--ink-soft);
  font-size: 0.86rem;
  text-decoration: none;
  transition: color 0.2s ease;
}

.footer-col a:hover {
  color: var(--red);
}

.footer-contact p {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  margin: 0 0 12px;
  color: var(--ink-soft);
  font-size: 0.84rem;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.footer-contact .v-icon {
  margin-top: 2px;
  color: var(--red);
  flex: 0 0 auto;
}

.footer-bottom {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 22px 0 26px;
  border-top: 1px solid var(--line);
  color: var(--muted);
  font-size: 0.76rem;
}

@media (max-width: 960px) {
  .footer-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 38px;
  }
}

@media (max-width: 600px) {
  .site-footer {
    padding-top: 54px;
  }

  .footer-grid {
    grid-template-columns: 1fr;
    gap: 32px;
  }

  .footer-bottom {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
